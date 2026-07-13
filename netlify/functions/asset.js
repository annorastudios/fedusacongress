import { assetsStore, requireAdmin } from "./_shared.js";

export default async (req) => {
  try {
    const url = new URL(req.url);
    requireAdmin(url.searchParams.get("pin"));
    const key = url.searchParams.get("key");
    if (!key) return new Response("Missing key", { status: 400 });
    const store = assetsStore();
    const data = await store.get(key, { type: "arrayBuffer" });
    if (!data) return new Response("Not found", { status: 404 });
    const meta = await store.getMetadata(key);
    return new Response(data, { headers: { "content-type": meta?.metadata?.contentType || "application/octet-stream", "cache-control": "private, max-age=300" } });
  } catch (error) {
    return new Response(error.message, { status: 401 });
  }
};
