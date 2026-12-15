/** Reading and writing .glb files: a JSON part that describes everything, and one part with all the numbers. */
import { readFileSync, writeFileSync } from "node:fs";

const FLOAT = 5126;
const BYTE = 5121;
const SHORT = 5123;

export function readGlb(path) {
  const file = readFileSync(path);
  const length = file.readUInt32LE(12);
  return { json: JSON.parse(file.subarray(20, 20 + length).toString("utf8")), bin: file.subarray(28 + length, 28 + length + file.readUInt32LE(20 + length)) };
}

/** The numbers of one accessor, as a copy. Works only for numbers that lie next to each other, which is checked. */
export function readNumbers({ json, bin }, index, perItem) {
  const at = json.accessors[index];
  const view = json.bufferViews[at.bufferView];
  if (at.componentType !== FLOAT || (view.byteStride ?? perItem * 4) !== perItem * 4) throw new Error(`accessor ${index} is not a plain list of floats`);
  const start = bin.byteOffset + (view.byteOffset ?? 0) + (at.byteOffset ?? 0);
  return new Float32Array(bin.buffer.slice(start, start + at.count * perItem * 4));
}

/** A file that grows: start from a read one, or from nothing. */
export function growingGlb({ json, bin } = { json: { asset: { version: "2.0" } }, bin: Buffer.alloc(0) }) {
  const out = { accessors: [], bufferViews: [], nodes: [], scene: 0, scenes: [{ nodes: [] }], ...structuredClone(json) };
  const parts = [bin];
  const addBytes = (bytes, extra = {}) => {
    const byteOffset = parts.reduce((sum, p) => sum + p.length, 0);
    parts.push(Buffer.concat([bytes, Buffer.alloc((4 - (bytes.length % 4)) % 4)]));
    return out.bufferViews.push({ buffer: 0, byteOffset, byteLength: bytes.length, ...extra }) - 1;
  };
  const addNumbers = (array, type, count, extra = {}) => {
    const componentType = { Float32Array: FLOAT, Uint8Array: BYTE, Uint16Array: SHORT }[array.constructor.name];
    const bufferView = addBytes(Buffer.from(array.buffer, array.byteOffset, array.byteLength));
    return out.accessors.push({ bufferView, componentType, count, type, ...extra }) - 1;
  };
  return { json: out, addBytes, addNumbers, write: (path) => writeFileSync(path, toGlb(out, Buffer.concat(parts))) };
}

function toGlb(json, bin) {
  const text = Buffer.from(JSON.stringify({ ...json, buffers: [{ byteLength: bin.length }] }));
  const head = Buffer.concat([text, Buffer.alloc((4 - (text.length % 4)) % 4, " ")]);
  const header = Buffer.alloc(20);
  header.write("glTF", 0);
  header.writeUInt32LE(2, 4);
  header.writeUInt32LE(28 + head.length + bin.length, 8);
  header.writeUInt32LE(head.length, 12);
  header.write("JSON", 16);
  const binHeader = Buffer.alloc(8);
  binHeader.writeUInt32LE(bin.length, 0);
  binHeader.write("BIN\0", 4);
  return Buffer.concat([header, head, binHeader, bin]);
}
