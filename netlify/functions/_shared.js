import { getStore } from "@netlify/blobs";
import QRCode from "qrcode";
import crypto from "node:crypto";

export const recordsStore = () => getStore("fedusa-records");
export const assetsStore = () => getStore("fedusa-assets");

export function json(data, status=200, headers={}) {
  return new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json", ...headers } });
}

export function requireAdmin(pin) {
  const expected = process.env.ADMIN_PIN;
  if (!expected) throw new Error("ADMIN_PIN is not configured in Netlify.");
  if (!pin || pin !== expected) throw new Error("Invalid admin PIN.");
}

export function id(prefix) {
  return `${prefix}-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;
}

export function dataUrlToBuffer(dataUrl) {
  const match = /^data:([^;]+);base64,(.+)$/.exec(dataUrl || "");
  if (!match) throw new Error("Invalid uploaded image.");
  return { mime: match[1], buffer: Buffer.from(match[2], "base64") };
}

export async function makeQr(text) {
  return QRCode.toBuffer(text, { type: "png", width: 600, margin: 2, errorCorrectionLevel: "H" });
}

export async function readAllDelegates() {
  const store = recordsStore();
  const index = (await store.get("delegates-index", { type: "json" })) || [];
  const rows = [];
  for (const key of index) {
    const row = await store.get(key, { type: "json" });
    if (row) rows.push(row);
  }
  return rows.sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt));
}
