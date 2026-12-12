// YOLOv8 in the browser via onnxruntime-web (WASM). Output layout: [1, 4+nc, N] (cx,cy,w,h + class scores).
import * as ort from "../vendor/ort.wasm.min.mjs"; // onnxruntime-web 1.20.1, self-hosted (works offline)
ort.env.wasm.wasmPaths = new URL("../vendor/", import.meta.url).href;
ort.env.wasm.numThreads = 1; // GitHub Pages cannot set the headers multithreading needs

export async function loadModel(source) {
  const session = await ort.InferenceSession.create(source, { executionProviders: ["wasm"], graphOptimizationLevel: "all" });
  return session;
}

const work = document.createElement("canvas");
const wctx = work.getContext("2d", { willReadFrequently: true });

function preprocess(src, sw, sh, size) {
  work.width = work.height = size;
  const r = Math.min(size / sw, size / sh);
  const nw = Math.round(sw * r), nh = Math.round(sh * r);
  const dx = Math.floor((size - nw) / 2), dy = Math.floor((size - nh) / 2);
  wctx.fillStyle = "rgb(114,114,114)";
  wctx.fillRect(0, 0, size, size);
  wctx.drawImage(src, 0, 0, sw, sh, dx, dy, nw, nh);
  const px = wctx.getImageData(0, 0, size, size).data;
  const n = size * size, out = new Float32Array(3 * n);
  for (let i = 0; i < n; i++) {
    out[i] = px[i * 4] / 255;
    out[n + i] = px[i * 4 + 1] / 255;
    out[2 * n + i] = px[i * 4 + 2] / 255;
  }
  return { tensor: new ort.Tensor("float32", out, [1, 3, size, size]), r, dx, dy };
}

function iou(a, b) {
  const x1 = Math.max(a.x1, b.x1), y1 = Math.max(a.y1, b.y1), x2 = Math.min(a.x2, b.x2), y2 = Math.min(a.y2, b.y2);
  const inter = Math.max(0, x2 - x1) * Math.max(0, y2 - y1);
  return inter / ((a.x2 - a.x1) * (a.y2 - a.y1) + (b.x2 - b.x1) * (b.y2 - b.y1) - inter + 1e-9);
}

export async function detect(session, src, sw, sh, { size = 640, conf = 0.35, iouThr = 0.45 } = {}) {
  const { tensor, r, dx, dy } = preprocess(src, sw, sh, size);
  const res = await session.run({ [session.inputNames[0]]: tensor });
  const out = res[session.outputNames[0]];
  const [, C, N] = out.dims;
  if (out.dims.length !== 3 || C < 5 || N < C) throw new Error("Unsupported output " + out.dims.join("x") + " (need YOLOv8-style [1,4+nc,N])");
  const nc = C - 4, d = out.data, boxes = [];
  for (let i = 0; i < N; i++) {
    let best = 0, cls = -1;
    for (let c = 0; c < nc; c++) { const v = d[(4 + c) * N + i]; if (v > best) { best = v; cls = c; } }
    if (best < conf) continue;
    const cx = d[i], cy = d[N + i], w = d[2 * N + i], h = d[3 * N + i];
    boxes.push({
      x1: Math.max(0, (cx - w / 2 - dx) / r), y1: Math.max(0, (cy - h / 2 - dy) / r),
      x2: Math.min(sw, (cx + w / 2 - dx) / r), y2: Math.min(sh, (cy + h / 2 - dy) / r), score: best, cls,
    });
  }
  boxes.sort((a, b) => b.score - a.score);
  const keep = [];
  for (const b of boxes) if (!keep.some((k) => k.cls === b.cls && iou(k, b) > iouThr)) keep.push(b);
  return { boxes: keep, nc };
}
