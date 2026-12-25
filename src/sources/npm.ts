import { type KeyHistory, keyHistory } from "../engine/keys";
import { SourceError } from "./types";

const NAME = /^(@[a-z0-9~-][a-z0-9._~-]*\/)?[a-z0-9~-][a-z0-9._~-]*$/i;

/** Accepts a package name or its npm address. */
export function packageName(input: string): string | undefined {
  const text = input
    .trim()
    .replace(/^(https?:\/\/)?(www\.)?(npmjs\.com\/package|npmx\.dev\/package)\//i, "");
  const name = text.replace(/\/v\/.*$|[?#].*$/, "").replace(/\/$/, "");
  return NAME.test(name) && name.length <= 214 ? name : undefined;
}

export async function npm(input: string, signal?: AbortSignal): Promise<KeyHistory> {
  const name = packageName(input);
  if (!name) throw new SourceError("Write the name of an npm package, such as event-stream.");
  const response = await fetch(`https://registry.npmjs.org/${name.replace("/", "%2f")}`, {
    signal: signal ?? null,
  });
  if (response.status === 404) throw new SourceError(`npm has no package called ${name}.`);
  if (!response.ok) throw new SourceError("npm did not answer. Please try again.");
  return keyHistory(await response.json());
}
