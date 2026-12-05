// The one call into huffman.wasm, kept apart from the drawing so tests can run it.

/** Calls the Rust library and returns its JSON description of the code for `bytes`. */
export function analyze(wasm, bytes) {
  const { memory, huff_alloc, huff_free, huff_analyze } = wasm;
  const source = huff_alloc(bytes.length);
  new Uint8Array(memory.buffer, source, bytes.length).set(bytes);
  const result = huff_analyze(source, bytes.length);
  huff_free(source, bytes.length);
  const length = new DataView(memory.buffer).getUint32(result, true);
  const json = new TextDecoder().decode(new Uint8Array(memory.buffer, result + 4, length));
  huff_free(result, 4 + length);
  return JSON.parse(json);
}
