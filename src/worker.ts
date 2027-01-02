import server from "@astrojs/cloudflare/entrypoints/server";

interface WorkerContext {
  waitUntil(promise: Promise<unknown>): void;
  passThroughOnException(): void;
}

interface WorkerEnv {
  ASSETS?: { fetch(request: Request): Promise<Response> };
}

export default {
  async fetch(request: Request, env: WorkerEnv, context: WorkerContext) {
    const url = new URL(request.url);
    if (url.protocol === "http:" && url.hostname === "primayuda.dev") {
      url.protocol = "https:";
      if (url.port === "80") url.port = "";
      return Response.redirect(url.href, 301);
    }
    // File URLs under /blog would otherwise match the essay route and 404.
    if (url.pathname.includes(".") && env.ASSETS) {
      const asset = await env.ASSETS.fetch(request);
      if (asset.status !== 404) return asset;
    }
    return server.fetch(request, env, context);
  },
};
