// Fastest nested JSON flattener to dotted CSV.
//
// Reads a JSON array of objects from the only .in file in /input
// (or $MAKEFUN_INPUT_DIR) and writes a CSV table to
// /output/<id>.out (or $MAKEFUN_OUTPUT_DIR).  With no input file
// it falls back to stdin/stdout for local runs.
//
// Contract, exactly:
// * nested plain objects flatten into dotted column names
//   (a.b.c); a key holding a dot names the same column as the
//   nested path; empty objects name no column;
// * arrays stay whole as compact JSON.stringify text, strings
//   are their decoded text, numbers/booleans their JSON form,
//   null and missing fields are empty cells (null still names
//   its column);
// * columns are every name any row has, sorted with JavaScript's
//   default string order (UTF-16 code units);
// * a field is quoted exactly when it holds a comma, a double
//   quote, LF or CR, with inner quotes doubled; every line,
//   header included, ends with one LF; [] gives one LF and a
//   table with no columns gives an empty line per row.
//
// Method: one JSON.parse, one recursive walk per row.  Columns
// get an index in first-seen order in a Map (so __proto__ and
// constructor are ordinary names); each row keeps a sparse list
// of [columnIndex, finishedCsvField] pairs, fields being quoted
// once, at flatten time.  After the header sort maps each index
// to its final position, each row is materialised as an array of
// empty strings with its cells placed, and joined once.

import { readFileSync, readdirSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const NEEDS_QUOTES = /[",\n\r]/;

function csvField(text) {
  if (!NEEDS_QUOTES.test(text)) return text;
  return '"' + text.replace(/"/g, '""') + '"';
}

function solve(text) {
  const rows = JSON.parse(text);
  const columnIndex = new Map(); // name -> first-seen index
  const columnNames = [];
  const sparseRows = new Array(rows.length);

  const walk = (obj, prefix, cells) => {
    for (const key of Object.keys(obj)) {
      const value = obj[key];
      const name = prefix === "" ? key : prefix + "." + key;
      if (value !== null && typeof value === "object" && !Array.isArray(value)) {
        walk(value, name, cells);
      } else {
        let idx = columnIndex.get(name);
        if (idx === undefined) {
          idx = columnNames.length;
          columnIndex.set(name, idx);
          columnNames.push(name);
        }
        let cell;
        if (value === null) cell = "";
        else if (typeof value === "string") cell = csvField(value);
        else if (typeof value === "object") cell = csvField(JSON.stringify(value));
        else cell = String(value); // number or boolean: JSON form
        cells.push(idx, cell);
      }
    }
  };

  for (let r = 0; r < rows.length; r++) {
    const cells = [];
    walk(rows[r], "", cells);
    sparseRows[r] = cells;
  }

  const sorted = columnNames.slice().sort();
  const position = new Array(columnNames.length);
  for (let i = 0; i < sorted.length; i++) {
    position[columnIndex.get(sorted[i])] = i;
  }

  const lines = new Array(rows.length + 1);
  lines[0] = sorted.map(csvField).join(",");
  const width = sorted.length;
  for (let r = 0; r < rows.length; r++) {
    const out = new Array(width).fill("");
    const cells = sparseRows[r];
    for (let i = 0; i < cells.length; i += 2) {
      out[position[cells[i]]] = cells[i + 1];
    }
    lines[r + 1] = out.join(",");
  }
  return lines.join("\n") + "\n";
}

const inDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
let names = [];
try {
  names = readdirSync(inDir).filter((f) => f.endsWith(".in")).sort();
} catch {
  names = [];
}
if (names.length > 0) {
  const data = readFileSync(join(inDir, names[0]), "utf8");
  mkdirSync(outDir, { recursive: true });
  writeFileSync(join(outDir, names[0].slice(0, -3) + ".out"), solve(data));
} else {
  writeFileSync(1, solve(readFileSync(0, "utf8")));
}
