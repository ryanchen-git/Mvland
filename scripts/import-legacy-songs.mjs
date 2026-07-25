import { readFile } from "node:fs/promises";
import { resolve } from "node:path";

const envPath = resolve(".env.local");
const dataPath = resolve("supabase/.generated/legacy-songs.json");

function readEnvironment(text) {
  return Object.fromEntries(
    text
      .split(/\r?\n/)
      .filter((line) => line && !line.startsWith("#") && line.includes("="))
      .map((line) => {
        const separator = line.indexOf("=");
        return [line.slice(0, separator), line.slice(separator + 1)];
      }),
  );
}

const environment = readEnvironment(await readFile(envPath, "utf8"));
const projectUrl = environment.NEXT_PUBLIC_SUPABASE_URL;
const publishableKey = environment.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

if (!projectUrl || !publishableKey) {
  throw new Error("NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY must be set in .env.local.");
}

const songs = JSON.parse(await readFile(dataPath, "utf8"));
const batches = Array.from({ length: Math.ceil(songs.length / 25) }, (_, index) => songs.slice(index * 25, index * 25 + 25));
const headers = {
  apikey: publishableKey,
  Authorization: `Bearer ${publishableKey}`,
  "Content-Type": "application/json",
};
let imported = 0;

for (let index = 0; index < batches.length; index += 6) {
  const results = await Promise.all(
    batches.slice(index, index + 6).map(async (rows) => {
      const response = await fetch(`${projectUrl}/rest/v1/rpc/import_legacy_songs`, {
        method: "POST",
        headers,
        body: JSON.stringify({ rows }),
      });

      if (!response.ok) throw new Error(`Import batch failed with HTTP ${response.status}.`);
      return Number(await response.json());
    }),
  );

  imported += results.reduce((total, count) => total + count, 0);
}

console.log(JSON.stringify({ imported, batches: batches.length }));
