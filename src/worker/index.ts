import { checkedReport } from "../engine/report";
import { allowedArchive } from "../sources/address";
import { askModel, helpRequest } from "./help";

const MONTH = 60 * 60 * 24 * 30;
const LARGEST = { archive: 15_000_000, report: 600_000, help: 30_000 };

const problem = (status: number, error: string) => Response.json({ error }, { status });

async function json(request: Request, limit: number): Promise<unknown> {
  if (Number(request.headers.get("content-length") ?? limit + 1) > limit) return undefined;
  const text = await request.text();
  if (text.length > limit) return undefined;
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}

/** Passes one page of a mailing-list archive on to the browser, which does the reading. */
async function archive(address: string, context: ExecutionContext): Promise<Response> {
  const url = allowedArchive(address);
  if (!url) return problem(400, "Handover only reads known mailing-list archives.");
  const cache = await caches.open("archive");
  const saved = await cache.match(url);
  if (saved) return saved;

  let answer: Response;
  try {
    answer = await fetch(url, {
      headers: { "user-agent": "Handover (reads public mailing lists for maintainers)" },
      redirect: "manual",
      signal: AbortSignal.timeout(25_000),
    });
  } catch {
    return problem(502, "The archive did not answer in time.");
  }
  if (answer.status === 404) return problem(404, "The archive has no such page.");
  if (answer.status === 403) return problem(403, "The archive does not allow programs to read it.");
  if (!answer.ok || !answer.body) return problem(502, "The archive did not answer.");
  if (Number(answer.headers.get("content-length") ?? 0) > LARGEST.archive) {
    return problem(413, "This part of the archive is too large.");
  }
  // Never shown as a page of this site, whatever the archive calls it.
  const page = new Response(answer.body, {
    headers: {
      "content-type": "application/octet-stream",
      "x-content-type-options": "nosniff",
      "content-security-policy": "sandbox",
      "cache-control": `public, max-age=${/msg\d+\.html$/.test(url.pathname) ? 604800 : 3600}`,
    },
  });
  context.waitUntil(cache.put(url, page.clone()));
  return page;
}

async function route(request: Request, env: Env, context: ExecutionContext): Promise<Response> {
  const { pathname, searchParams } = new URL(request.url);
  const at = `${request.method} ${pathname}`;
  if (at === "GET /api/health") {
    return Response.json({ ok: true, model: Boolean(env.ADAPTION_API_KEY) });
  }

  const visitor = request.headers.get("cf-connecting-ip") ?? "unknown";
  const reading = at === "GET /api/archive";
  const { success } = await (reading ? env.ARCHIVE_LIMIT : env.LIMIT).limit({ key: visitor });
  if (!success) return problem(429, "Too many requests. Please wait a minute.");

  if (reading) return archive(searchParams.get("url") ?? "", context);

  if (at === "POST /api/reports") {
    const report = checkedReport(await json(request, LARGEST.report));
    if (!report) return problem(400, "This report could not be read.");
    const id = crypto.randomUUID().replaceAll("-", "");
    await env.REPORTS.put(id, JSON.stringify(report), { expirationTtl: MONTH });
    return Response.json({ id }, { status: 201 });
  }
  const id = at.match(/^GET \/api\/reports\/([0-9a-f]{32})$/)?.[1];
  if (id) {
    const report = await env.REPORTS.get(id);
    if (!report) return problem(404, "This report does not exist or has expired.");
    return new Response(report, { headers: { "content-type": "application/json" } });
  }

  if (at === "POST /api/help") {
    const help = helpRequest(await json(request, LARGEST.help));
    if (!help) return problem(400, "This request could not be read.");
    const written = env.ADAPTION_API_KEY
      ? await askModel(help, env.ADAPTION_API_KEY).catch((error) => {
          console.error("The model did not answer", error);
          return undefined;
        })
      : undefined;
    // Without a model the pages use their own templates.
    return written ? Response.json(written) : new Response(null, { status: 204 });
  }
  return problem(404, "There is nothing at this address.");
}

export default {
  fetch: (request, env, context) => route(request, env, context),
} satisfies ExportedHandler<Env>;
