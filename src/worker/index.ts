export default {
  async fetch(request) {
    const { pathname } = new URL(request.url);
    if (pathname === "/api/health") return Response.json({ ok: true });
    return Response.json({ error: "There is nothing at this address." }, { status: 404 });
  },
} satisfies ExportedHandler<Env>;
