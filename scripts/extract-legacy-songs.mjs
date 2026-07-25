import { mkdir, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

const sourcePath = resolve("legacy-php/database/mvland.sql");
const outputDirectory = resolve("supabase/.generated");
const outputPath = resolve(outputDirectory, "legacy-songs.sql");
const reportPath = resolve(outputDirectory, "legacy-songs-report.json");
const dataPath = resolve(outputDirectory, "legacy-songs.json");
const insertPrefix = "INSERT INTO `songs` (`id`, `name`, `singer`, `type`, `mv_url`, `lyric`, `description`, `combine1`, `combine2`, `unique_id`, `date`, `modify_date`, `comments`, `favorites`, `views`, `active`) VALUES";

const categoryByLegacyType = {
  male: "male",
  female: "female",
  group: "group",
};

function findStatementEnd(text, start) {
  let quoted = false;

  for (let index = start; index < text.length; index += 1) {
    if (text[index] === "'") {
      if (quoted && text[index + 1] === "'") {
        index += 1;
      } else if (text[index - 1] !== "\\") {
        quoted = !quoted;
      }
    } else if (!quoted && text[index] === ";") {
      return index;
    }
  }

  throw new Error("Could not find the end of a legacy songs INSERT statement.");
}

function splitTopLevel(text) {
  const values = [];
  let quoted = false;
  let depth = 0;
  let start = 0;

  for (let index = 0; index < text.length; index += 1) {
    const character = text[index];
    if (character === "'") {
      if (quoted && text[index + 1] === "'") {
        index += 1;
      } else if (text[index - 1] !== "\\") {
        quoted = !quoted;
      }
    } else if (!quoted && character === "(") {
      depth += 1;
    } else if (!quoted && character === ")") {
      depth -= 1;
    } else if (!quoted && depth === 0 && character === ",") {
      values.push(text.slice(start, index).trim());
      start = index + 1;
    }
  }

  values.push(text.slice(start).trim());
  return values;
}

function parseTuples(valuesSql) {
  const tuples = [];
  let quoted = false;
  let depth = 0;
  let start = -1;

  for (let index = 0; index < valuesSql.length; index += 1) {
    const character = valuesSql[index];
    if (character === "'") {
      if (quoted && valuesSql[index + 1] === "'") {
        index += 1;
      } else if (valuesSql[index - 1] !== "\\") {
        quoted = !quoted;
      }
    } else if (!quoted && character === "(") {
      if (depth === 0) start = index + 1;
      depth += 1;
    } else if (!quoted && character === ")") {
      depth -= 1;
      if (depth === 0) tuples.push(splitTopLevel(valuesSql.slice(start, index)));
    }
  }

  return tuples;
}

function decodeMySqlString(value) {
  if (value === "NULL") return null;
  if (!value.startsWith("'")) return value;

  const unquoted = value.slice(1, -1).replace(/''/g, "'");
  return unquoted.replace(/\\([0bnrtZ\\'"%_])/g, (_, escape) => {
    const escaped = { 0: "\0", b: "\b", n: "\n", r: "\r", t: "\t", Z: "\u001a" };
    return escaped[escape] ?? escape;
  });
}

function sqlString(value) {
  if (value === null || value === undefined || value === "") return "null";
  return `'${String(value).replace(/\u0000/g, "").replace(/'/g, "''")}'`;
}

function normalizeText(value) {
  return String(value ?? "").replace(/\u0000/g, "").trim();
}

function getYouTubeId(value) {
  const match = normalizeText(value).match(/(?:youtube\.com\/(?:v|embed)\/|youtu\.be\/)([A-Za-z0-9_-]{11})/i);
  return match?.[1] ?? null;
}

function toTimestamp(value) {
  const normalized = normalizeText(value);
  return /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(normalized) ? `${normalized.replace(" ", "T")}+00:00` : null;
}

function toNonNegativeInteger(value) {
  return Math.max(0, Number.parseInt(value, 10) || 0);
}

function makeSong(values) {
  const [legacyId, title, singer, type, mvUrl, lyrics, description, , , , createdAt, , comments, favorites, views, active] = values.map(decodeMySqlString);
  const youtubeId = getYouTubeId(mvUrl);
  const category = categoryByLegacyType[normalizeText(type)];
  const parsedLegacyId = Number.parseInt(legacyId, 10);

  if (!Number.isSafeInteger(parsedLegacyId) || !youtubeId || !category) return null;

  return {
    legacyId: parsedLegacyId,
    title: normalizeText(title).slice(0, 120),
    singer: normalizeText(singer).slice(0, 120),
    category,
    youtubeId,
    lyrics: normalizeText(lyrics) || null,
    description: normalizeText(description) || null,
    views: toNonNegativeInteger(views),
    favorites: toNonNegativeInteger(favorites),
    comments: toNonNegativeInteger(comments),
    isPublished: Number.parseInt(active, 10) === 1,
    createdAt: toTimestamp(createdAt),
  };
}

function toSqlRow(song) {
  return `(${song.legacyId}, ${sqlString(`legacy-${song.legacyId}`)}, ${sqlString(song.title)}, ${sqlString(song.singer)}, ${sqlString(song.category)}::public.song_category, ${sqlString(song.youtubeId)}, ${sqlString(song.lyrics)}, ${sqlString(song.description)}, ${song.views}, ${song.favorites}, ${song.comments}, ${song.isPublished}, ${sqlString(song.createdAt)}, ${sqlString(song.createdAt)})`;
}

function buildSql(songs) {
  const columns = "legacy_id, slug, title, singer, category, youtube_id, lyrics, description, views, favorites_count, comments_count, is_published, published_at, created_at";
  const updateColumns = "slug = excluded.slug, title = excluded.title, singer = excluded.singer, category = excluded.category, youtube_id = excluded.youtube_id, lyrics = excluded.lyrics, description = excluded.description, views = excluded.views, favorites_count = excluded.favorites_count, comments_count = excluded.comments_count, is_published = excluded.is_published, published_at = excluded.published_at";
  const batches = [];

  for (let index = 0; index < songs.length; index += 100) {
    batches.push(`insert into public.songs (${columns}) values\n${songs.slice(index, index + 100).map(toSqlRow).join(",\n")}\non conflict (legacy_id) do update set ${updateColumns};`);
  }

  return [
    "-- Generated from legacy-php/database/mvland.sql. Do not edit manually.",
    "-- Imports public song content only; no member, password, email, IP, or comment-author data is included.",
    "begin;",
    ...batches,
    "commit;",
    "",
  ].join("\n");
}

const dump = await readFile(sourcePath, "utf8");
const songs = [];
const rejected = [];
let cursor = 0;
let sourceRows = 0;

while (true) {
  const statementStart = dump.indexOf(insertPrefix, cursor);
  if (statementStart === -1) break;
  const statementEnd = findStatementEnd(dump, statementStart);
  const valuesStart = dump.indexOf("\n", statementStart) + 1;

  for (const values of parseTuples(dump.slice(valuesStart, statementEnd))) {
    sourceRows += 1;
    const song = makeSong(values);
    if (song) songs.push(song);
    else rejected.push(Number.parseInt(decodeMySqlString(values[0]), 10) || null);
  }

  cursor = statementEnd + 1;
}

await mkdir(outputDirectory, { recursive: true });
await writeFile(outputPath, buildSql(songs));
await writeFile(dataPath, `${JSON.stringify(songs)}\n`);
await writeFile(reportPath, `${JSON.stringify({ sourceRows, importedRows: songs.length, rejectedRows: rejected.length, rejectedLegacyIds: rejected }, null, 2)}\n`);

console.log(JSON.stringify({ sourceRows, importedRows: songs.length, rejectedRows: rejected.length, outputPath, dataPath, reportPath }));
