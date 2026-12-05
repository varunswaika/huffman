// The demo page's JavaScript: the committed huffman.wasm, called the way the
// page calls it, on the page's own example text; and the page opens on the
// finished tree, not an empty state. Run with `make test-web` (Node only).
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { analyze } from "../../web/analyze.js";

const web = new URL("../../web/", import.meta.url);
const html = readFileSync(new URL("index.html", web), "utf8");
const example = html.match(/<textarea id="text"[^>]*>([^<]*)<\/textarea>/)[1];
const { instance } = await WebAssembly.instantiate(readFileSync(new URL("huffman.wasm", web)));
const model = analyze(instance.exports, new TextEncoder().encode(example));

test("the example text gives a full tree and a prefix-free code", () => {
  assert.equal(example, "she sells sea shells by the sea shore");
  assert.equal(model.bytes, 37);
  assert.equal(model.symbols.length, 11);
  assert.equal(model.merges.length, model.symbols.length - 1);
  const codes = model.symbols.map((s) => s.code);
  for (const a of codes)
    for (const b of codes) if (a !== b) assert.ok(!b.startsWith(a), `${a} starts ${b}`);
  const bits = model.symbols.reduce((sum, s) => sum + s.count * s.code.length, 0);
  assert.equal(bits, 114);
});

test("the page opens on the finished tree", () => {
  const app = readFileSync(new URL("app.js", web), "utf8");
  const refresh = app.slice(app.indexOf("function refresh()"), app.indexOf("function play()"));
  assert.match(refresh, /go\(model\.merges\.length\)/);
  assert.doesNotMatch(app.slice(app.indexOf("async function main()")), /play\(\)/);
});
