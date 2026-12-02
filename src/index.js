/**
 * Student Life Ministry website Worker.
 * Static files in public/ are served by Cloudflare's asset handler
 * (with public/_redirects, public/_headers and 404.html).
 * Only /api/* requests reach this code.
 */
import { handleContact } from "./contact.js";

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/contact") {
      if (request.method !== "POST") {
        return new Response("Method Not Allowed", { status: 405, headers: { Allow: "POST" } });
      }
      return handleContact(request, env);
    }

    // Anything else under /api/ that isn't a real endpoint.
    if (url.pathname.startsWith("/api/")) {
      return new Response("Not Found", { status: 404 });
    }

    return env.ASSETS.fetch(request);
  },
};
