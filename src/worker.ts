import server from "@astrojs/cloudflare/entrypoints/server";

interface WorkerContext {
  waitUntil(promise: Promise<unknown>): void;
  passThroughOnException(): void;
}

export default {
  async fetch(request: Request, env: unknown, context: WorkerContext) {
    const url = new URL(request.url);
    if (url.protocol === "http:" && url.hostname === "primayuda.dev") {
      url.protocol = "https:";
      if (url.port === "80") url.port = "";
      return Response.redirect(url.href, 301);
    }
    return server.fetch(request, env, context);
  },
};
