/* eslint-disable no-undef */
// FitMyPix MODNet FP16 (Apache 2.0) Local Background Removal Web Worker
// Uses onnxruntime-web (MIT) single-threaded WASM + WebGPU (no COOP/COEP required)

const ORT_VERSION = "1.31.1";
const ORT_CDN_BASE = `https://cdn.jsdelivr.net/npm/onnxruntime-web@${ORT_VERSION}/dist/`;
const MODNET_FP16_URL =
  "https://huggingface.co/Xenova/modnet/resolve/main/onnx/model_fp16.onnx";
const CACHE_NAME = "fitmypix-modnet-fp16-v1";

let sessionPromise = null;

function postProgress(percent, stage) {
  self.postMessage({ type: "progress", percent, stage });
}

async function fetchModnetModelBytes() {
  if (typeof caches !== "undefined") {
    try {
      const cache = await caches.open(CACHE_NAME);
      const cached = await cache.match(MODNET_FP16_URL);
      if (cached) {
        postProgress(78, "cached");
        const buf = await cached.arrayBuffer();
        return new Uint8Array(buf);
      }
    } catch {
      // Cache API unavailable (e.g. private browsing) — continue with fetch
    }
  }

  const response = await fetch(MODNET_FP16_URL);
  if (!response.ok) {
    throw new Error(`MODNet model download failed (${response.status})`);
  }

  const total = Number(response.headers.get("content-length") || 0);
  const reader = response.body ? response.body.getReader() : null;
  let bytes;

  if (reader && total > 0) {
    const chunks = [];
    let loaded = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value) {
        chunks.push(value);
        loaded += value.byteLength;
        const pct = Math.min(76, 15 + Math.round((loaded / total) * 61));
        postProgress(pct, "downloading");
      }
    }
    bytes = new Uint8Array(loaded);
    let offset = 0;
    for (const chunk of chunks) {
      bytes.set(chunk, offset);
      offset += chunk.byteLength;
    }
  } else {
    const buf = await response.arrayBuffer();
    bytes = new Uint8Array(buf);
    postProgress(76, "downloading");
  }

  if (typeof caches !== "undefined") {
    try {
      const cache = await caches.open(CACHE_NAME);
      await cache.put(
        MODNET_FP16_URL,
        new Response(bytes.slice().buffer, {
          headers: { "Content-Type": "application/octet-stream" },
        })
      );
    } catch {
      // Ignore cache write errors
    }
  }

  return bytes;
}

async function getSession() {
  if (sessionPromise) {
    return sessionPromise;
  }

  sessionPromise = (async () => {
    postProgress(8, "runtime");
    importScripts(`${ORT_CDN_BASE}ort.min.js`);

    if (!self.ort) {
      throw new Error("onnxruntime-web failed to initialize in worker.");
    }

    // Single-threaded WASM ensures zero COOP/COEP header requirement (AdSense safe)
    self.ort.env.wasm.wasmPaths = ORT_CDN_BASE;
    self.ort.env.wasm.numThreads = 1;
    self.ort.env.wasm.simd = true;

    postProgress(15, "downloading");
    const modelBytes = await fetchModnetModelBytes();
    postProgress(84, "initializing");

    let session;
    try {
      session = await self.ort.InferenceSession.create(modelBytes.slice(), {
        executionProviders: ["webgpu", "wasm"],
        graphOptimizationLevel: "all",
      });
    } catch {
      session = await self.ort.InferenceSession.create(modelBytes.slice(), {
        executionProviders: ["wasm"],
        graphOptimizationLevel: "all",
      });
    }

    postProgress(92, "ready");
    return session;
  })();

  try {
    return await sessionPromise;
  } catch (err) {
    sessionPromise = null;
    throw err;
  }
}

self.onmessage = async (event) => {
  const msg = event.data;
  if (!msg || msg.type !== "infer") return;

  const { id, rgbaBuffer, width, height } = msg;
  try {
    const session = await getSession();
    postProgress(94, "inferring");

    const rgba = new Uint8ClampedArray(rgbaBuffer);
    const area = width * height;
    const inputData = new Float32Array(3 * area);

    // MODNet expects NCHW [1, 3, H, W] normalized to [-1, 1]
    for (let i = 0; i < area; i += 1) {
      const idx = i * 4;
      inputData[i] = rgba[idx] / 127.5 - 1.0;
      inputData[area + i] = rgba[idx + 1] / 127.5 - 1.0;
      inputData[area * 2 + i] = rgba[idx + 2] / 127.5 - 1.0;
    }

    const inputName = session.inputNames[0] || "input";
    const outputName = session.outputNames[0] || "output";
    const inputTensor = new self.ort.Tensor("float32", inputData, [
      1,
      3,
      height,
      width,
    ]);

    const feeds = {};
    feeds[inputName] = inputTensor;
    const results = await session.run(feeds);
    const outTensor = results[outputName] || Object.values(results)[0];

    const matte = new Float32Array(outTensor.data.length);
    matte.set(outTensor.data);

    postProgress(100, "done");
    self.postMessage(
      {
        type: "result",
        id,
        matteBuffer: matte.buffer,
        width,
        height,
      },
      [matte.buffer]
    );
  } catch (err) {
    self.postMessage({
      type: "error",
      id,
      message: err instanceof Error ? err.message : String(err),
    });
  }
};
