// Ultralytics writes class names into the ONNX file as metadata ("names": "{0: 'helmet', 1: 'vest'}").
// metadata_props sit at the end of the file, so decoding the tail is enough.
export function readClassNames(bytes) {
  const tail = bytes.subarray(Math.max(0, bytes.length - 65536));
  const text = new TextDecoder("utf-8", { fatal: false }).decode(tail);
  const m = text.match(/\{\s*0\s*:[^}]*\}/);
  if (!m) return null;
  const out = [];
  for (const p of m[0].matchAll(/(\d+)\s*:\s*(?:'((?:[^'\\]|\\.)*)'|"((?:[^"\\]|\\.)*)")/g)) out[+p[1]] = (p[2] ?? p[3]).replace(/\\(['"\\])/g, "$1");
  return out.length && out.every((x) => typeof x === "string") ? out : null;
}
