// The pages repeat some of the race data as plain HTML, so they work without JavaScript.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { races } from "../race-model.js";

const page = name => readFileSync(new URL("../" + name, import.meta.url), "utf8");
const text = html => html.replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
const clock = t => Math.floor(t / 60) + ":" + (Math.round((t % 60) * 10) / 10).toFixed(1).padStart(4, "0");
const lengths = { 1.25: "1¼", 1.5: "1½", 2.5: "2½" };

test("the results table matches the race model", () => {
  const table = page("races.html").match(/<table class="results">[\s\S]*?<\/table>/)[0];
  const rows = [...table.split("<tbody>")[1].matchAll(/<tr>([\s\S]*?)<\/tr>/g)]
    .map(([, row]) => [...row.matchAll(/<t[hd][^>]*>([\s\S]*?)<\/t[hd]>/g)].map(cell => text(cell[1])));
  assert.deepEqual(rows, races.map(({ name, date, course, metres, going, field, time, last, margin, rival }) => {
    const size = Math.abs(margin);
    const by = margin === "nose" ? "a nose" : (lengths[size] ?? size) + " lengths";
    return [
      name + " " + date,
      course + ", " + metres.toLocaleString("en-US") + " m " + going[0].toUpperCase() + going.slice(1) + " turf, " + field + " runners",
      clock(time) + " Last 600 m in " + last.toFixed(1),
      margin < 0 ? "Second, " + by + " behind " + rival : "Won by " + by + (rival ? " from " + rival : ""),
    ];
  }));
});

test("the odds chart is right before its script runs", () => {
  const cells = [...page("horse.html").matchAll(/data-odds="([\d.]+)"[^>]*style="--at: ([\d.]+)".*?<b>([\d.]+)<\/b>/g)];
  assert.equal(cells.length, races.length);
  for (const [, odds, at, shown] of cells) {
    assert.equal(shown, odds);
    assert.ok(Math.abs(at - (odds - 1) / 4) < 0.001);
  }
});

test("every gallery picture has a copy for visitors without scripts", () => {
  const grid = page("gallery.html").split('id="compare"')[0];
  const later = [...grid.matchAll(/<img data-src="([^"]+)"/g)].map(match => match[1]);
  const copies = [...grid.matchAll(/<noscript><img src="([^"]+)"/g)].map(match => match[1]);
  assert.ok(later.length > 0);
  assert.deepEqual(copies, later);
});

test("the horse page has its family notes and figures in plain HTML too", () => {
  const html = page("horse.html");
  const notes = [...html.matchAll(/data-note="([^"]*)" data-ref="(\d+)"[^>]*>([^<]*)</g)].map(([, note, ref, name]) => name + ". " + note + ref);
  const list = html.match(/<ul class="relatives">[\s\S]*?<\/ul>/)[0];
  assert.equal(notes.length, 15);
  assert.deepEqual([...list.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/g)].map(match => text(match[1])), notes);
  const figures = [...html.matchAll(/<th scope="row">([^<]*)<\/th><td data-odds="([\d.]+)" data-weight="(\d+)" data-last="([\d.]+)"/g)]
    .map(([, name, odds, weight, last]) => name + odds + weight + " kg" + last + " s");
  const table = html.match(/<table class="figures">[\s\S]*?<\/table>/)[0];
  assert.deepEqual([...table.matchAll(/<tr>([\s\S]*?)<\/tr>/g)].slice(1).map(match => text(match[1])), figures);
  races.forEach((race, i) => assert.ok(figures[i].endsWith(race.last.toFixed(1) + " s")));
});
