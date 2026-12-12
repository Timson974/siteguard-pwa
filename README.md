# SiteGuard PWA

Object / PPE detection in the browser. YOLOv8 runs **on the device** through onnxruntime-web (WASM): no server, no uploads, works offline after the first load.

- Default model: YOLOv8n (COCO, 80 classes, `models/yolov8n.onnx`).
- **Your own SiteGuard model:** `yolo export model=best.pt format=onnx imgsz=640 opset=12`, then Model tab -> choose the .onnx, class names are read from the file automatically (or type them from `data.yaml` in order), Load. Stored on the device.
- Class names that start with `no_`, `no-` or `without` (e.g. `no_helmet`) raise a red violation banner.
- Class tab: which classes the model knows, and checkboxes to hide some on screen.
- Camera (rear by default), photo test, RU / EN / KK.

Limits: YOLOv8-style output `[1, 4+nc, N]` only (not end2end / YOLOv10). Single-threaded WASM: roughly 3-10 fps for the nano model on a phone; use input size 320 for speed.
Run over HTTPS or `python3 -m http.server`. GitHub Pages: deploy from `main`, root.
Third party: onnxruntime-web 1.20.1 (MIT) in `vendor/`, YOLOv8n weights (AGPL-3.0, Ultralytics). Kazakh text needs proofreading.
