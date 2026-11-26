#!/usr/bin/env node
// Writes the most recent films (newest first) from the published "films watched" sheet to _data/now/film.json.
// Only the title, year and date are kept: the sheet also has ratings, thoughts and who I watched with.
import fs from "fs";

const COUNT = 3;
const OMDB_KEY = process.env.OMDB_API_KEY; // optional: without it (or on a miss) the link is an IMDb search
const url = process.env.FILM_CSV_URL;
if (!url) {
  console.error("Missing FILM_CSV_URL");
  process.exit(1);
}

// Minimal CSV parser: quoted fields can contain commas, doubled quotes and newlines.
function parseCsv(text) {
  const rows = [];
  let row = [], field = "", quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") { row.push(field); field = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(field); field = "";
      if (row.some((f) => f !== "")) rows.push(row);
      row = [];
    } else field += c;
  }
  row.push(field);
  if (row.some((f) => f !== "")) rows.push(row);
  return rows;
}

const searchUrl = (title, year) =>
  `https://www.imdb.com/find/?q=${encodeURIComponent(`${title} ${year || ""}`.trim())}&s=tt&ttype=ft`;

// Look the IMDb ID up by title and year. Any miss or error falls back to a search link.
async function imdbUrl(title, year) {
  if (OMDB_KEY) {
    try {
      const q = new URLSearchParams({ apikey: OMDB_KEY, t: title, type: "movie" });
      if (year) q.set("y", year);
      const res = await fetch(`https://www.omdbapi.com/?${q}`, { signal: AbortSignal.timeout(10000) });
      const json = await res.json();
      if (json.Response === "True" && /^tt\d+$/.test(json.imdbID)) {
        return `https://www.imdb.com/title/${json.imdbID}/`;
      }
    } catch {
      // fall through to the search link
    }
  }
  return searchUrl(title, year);
}

try {
  const res = await fetch(url, { signal: AbortSignal.timeout(10000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const [header, ...rows] = parseCsv(await res.text());
  const col = (name) => header.indexOf(name);
  if (rows.length === 0 || col("Title") < 0) throw new Error("No films found");

  // New films are appended, so the last rows are the latest. "Date watched" is dd/mm/yyyy.
  const output = await Promise.all(
    rows.slice(-COUNT).reverse().map(async (row) => {
      const [d, m, y] = (row[col("Date watched")] || "").split("/");
      const title = row[col("Title")];
      const year = row[col("Release year")] || null;
      return {
        title,
        year,
        watched: y ? `${y}-${m.padStart(2, "0")}-${d.padStart(2, "0")}` : null,
        url: await imdbUrl(title, year),
      };
    }),
  );

  fs.mkdirSync("_data/now", { recursive: true });
  fs.writeFileSync("_data/now/film.json", JSON.stringify(output, null, 2) + "\n");
  console.log(`Latest films: ${output.map((f) => f.title).join("; ")}`);
} catch (err) {
  console.error(`Failed to fetch the film list: ${err.message}`);
  process.exit(1);
}
