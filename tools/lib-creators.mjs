// Utilidades compartidas de la Creators API de Amazon (Amazon.es, credenciales EU v3.2).
// Las claves NO estan en git: viven en .env.local de cada repo (ver setup-device.ps1).
import { readFileSync, existsSync } from "node:fs";
import { join, resolve } from "node:path";

export const ROOT = resolve(import.meta.dirname, "..", ".."); // carpeta que contiene los 5 repos
export const REPOS = ["cuidatumascota", "fitnessfacil", "guiadelpiscina", "juguetestem", "emprendedigital"];
export const MARKET = "www.amazon.es";
export const TAG = "cclaserdepi01-21";
const BASE = "https://creatorsapi.amazon";
const RES = ["itemInfo.title", "images.primary.large", "offersV2.listings.availability", "offersV2.listings.merchantInfo"];

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** Carga CREATORS_CLIENT_ID/SECRET del .env.local de la carpeta actual o del primer repo que lo tenga. */
export function cargarEnv() {
  for (const d of [process.cwd(), ...REPOS.map((r) => join(ROOT, r))]) {
    const f = join(d, ".env.local");
    if (existsSync(f)) { try { process.loadEnvFile(f); } catch { /* ignorar */ } if (process.env.CREATORS_CLIENT_ID) return f; }
  }
  return null;
}

export async function pedirToken() {
  const id = process.env.CREATORS_CLIENT_ID, sec = process.env.CREATORS_CLIENT_SECRET;
  if (!id || !sec) throw new Error("Faltan CREATORS_CLIENT_ID/CREATORS_CLIENT_SECRET (ejecuta tools\\setup-device.ps1)");
  const r = await fetch("https://api.amazon.co.uk/auth/o2/token", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ grant_type: "client_credentials", client_id: id, client_secret: sec, scope: "creatorsapi::default" }),
  });
  const t = await r.text();
  if (!r.ok) throw new Error(`token HTTP ${r.status} ${t.slice(0, 200)}`);
  return JSON.parse(t).access_token;
}

async function llamar(token, op, body) {
  for (let intento = 1; intento <= 4; intento++) {
    const r = await fetch(`${BASE}/catalog/v1/${op}`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json", "x-marketplace": MARKET },
      body: JSON.stringify({ ...body, marketplace: MARKET, partnerTag: TAG, resources: RES }),
    });
    const t = await r.text();
    if (r.ok) return JSON.parse(t);
    if ((r.status === 429 || r.status >= 500) && intento < 4) { await sleep(2000 * 2 ** intento); continue; }
    throw new Error(`${op} HTTP ${r.status} ${t.slice(0, 300)}`);
  }
}

/** Normaliza un item de la API. apto = vendido por Amazon directamente + con stock. */
export function leerItem(it) {
  const l = it.offersV2?.listings?.[0];
  const merchant = typeof l?.merchantInfo?.name === "string" ? l.merchantInfo.name : null;
  const availability = l?.availability?.type ?? null;
  return {
    asin: it.asin, title: it.itemInfo?.title?.displayValue ?? null, image: it.images?.primary?.large?.url ?? null,
    merchant, availability,
    apto: !!l && /^amazon(\.es)?$/i.test((merchant ?? "").trim()) && /^IN_STOCK/.test(availability ?? ""),
  };
}

export async function buscar(token, keywords, itemCount = 10) {
  const j = await llamar(token, "searchItems", { keywords, itemCount });
  return (j.searchResult?.items ?? j.items ?? []).map(leerItem);
}

export async function verificar(token, asins) {
  const j = await llamar(token, "getItems", { itemIds: asins, itemIdType: "ASIN" });
  return (j.itemsResult?.items ?? j.items ?? []).map(leerItem);
}

/** ASIN que ya estan en data/products.ts de un repo. */
export function asinsDelCatalogo(repo) {
  const f = join(ROOT, repo, "data", "products.ts");
  if (!existsSync(f)) return new Set();
  return new Set([...readFileSync(f, "utf8").matchAll(/asin:\s*"([A-Z0-9]{10})"/g)].map((m) => m[1]));
}
