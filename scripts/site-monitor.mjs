#!/usr/bin/env node
/**
 * FitMyPix 무인 라이브 감시 스크립트 (`npm run monitor`)
 * - 핵심 파일(`robots.txt`, `sitemap.xml`) 및 sitemap 전체 URL `200 OK` 검증
 * - `www → 루트` 301 리다이렉트(쿼리스트링 유지) 검증
 * - `http:// → https://` 리다이렉트 점검 (기본 경고, `--strict-https` 시 실패 처리)
 * - 보안/애드센스 헤더(`COOP`/`COEP` 미사용) 검증
 * - 로컬 AI 워커 및 외부 CDN(MODNet FP16 / ONNX Runtime Web) 가용성 검증
 */

const SITE_URL = (process.env.SITE_URL || "https://fitmypix.com").replace(
  /\/+$/,
  ""
);
const STRICT_HTTPS = process.argv.includes("--strict-https");
const TIMEOUT_MS = 12_000;
const CONCURRENCY = 6;
const MIN_SITEMAP_URLS = 50;

const AI_ENDPOINTS = [
  {
    name: "MODNet Worker",
    url: `${SITE_URL}/workers/modnet-worker.js`,
    method: "GET",
  },
  {
    name: "ONNX Runtime Web CDN",
    url: "https://cdn.jsdelivr.net/npm/onnxruntime-web@1.31.1/dist/ort.min.js",
    method: "HEAD",
  },
  {
    name: "MODNet FP16 ONNX Model",
    url: "https://huggingface.co/Xenova/modnet/resolve/main/onnx/model_fp16.onnx",
    method: "HEAD",
  },
];

const failures = [];
const warnings = [];

async function fetchWithTimeout(url, options = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    return await fetch(url, {
      ...options,
      signal: controller.signal,
      headers: {
        "user-agent": "FitMyPix-SiteMonitor/1.0",
        ...(options.headers || {}),
      },
    });
  } finally {
    clearTimeout(timer);
  }
}

async function runInBatches(items, size, fn) {
  const results = [];
  for (let i = 0; i < items.length; i += size) {
    const chunk = items.slice(i, i + size);
    const settled = await Promise.all(chunk.map(fn));
    results.push(...settled);
  }
  return results;
}

async function checkRobotsAndHeaders() {
  const start = Date.now();
  try {
    const homeRes = await fetchWithTimeout(`${SITE_URL}/`, {
      method: "HEAD",
      redirect: "manual",
    });
    const ttfb = Date.now() - start;
    if (homeRes.status !== 200) {
      failures.push(`홈페이지 상태 이상: ${homeRes.status} (${SITE_URL}/)`);
    } else {
      console.log(`✅ [HOME] 200 OK (${ttfb}ms)`);
    }

    const coop = homeRes.headers.get("cross-origin-opener-policy");
    const coep = homeRes.headers.get("cross-origin-embedder-policy");
    if (coop || coep) {
      failures.push(
        `애드센스 충돌 위험 헤더 감지: COOP=${coop || "none"}, COEP=${coep || "none"}`
      );
    } else {
      console.log("✅ [HEADERS] COOP/COEP 미사용 확인 (애드센스 안전)");
    }
  } catch (err) {
    failures.push(`홈페이지 접속 실패: ${err.message}`);
  }

  try {
    const robotsRes = await fetchWithTimeout(`${SITE_URL}/robots.txt`);
    const text = await robotsRes.text();
    if (robotsRes.status !== 200) {
      failures.push(`robots.txt 상태 이상: ${robotsRes.status}`);
    } else if (!text.includes(`${SITE_URL}/sitemap.xml`)) {
      failures.push(`robots.txt에 Sitemap URL(${SITE_URL}/sitemap.xml) 누락`);
    } else {
      console.log("✅ [ROBOTS] 200 OK & Sitemap 경로 정상");
    }
  } catch (err) {
    failures.push(`robots.txt 접속 실패: ${err.message}`);
  }
}

async function checkRedirects() {
  try {
    const wwwUrl = `https://www.${new URL(SITE_URL).host}/test?a=1`;
    const expected = `${SITE_URL}/test?a=1`;
    const res = await fetchWithTimeout(wwwUrl, {
      method: "HEAD",
      redirect: "manual",
    });
    const loc = res.headers.get("location");
    if (res.status !== 301 || loc !== expected) {
      failures.push(
        `www → 루트 리다이렉트 이상: status=${res.status}, location=${loc}`
      );
    } else {
      console.log(`✅ [REDIRECT www→root] 301 → ${loc}`);
    }
  } catch (err) {
    failures.push(`www 리다이렉트 확인 실패: ${err.message}`);
  }

  try {
    const httpUrl = `http://${new URL(SITE_URL).host}/`;
    const res = await fetchWithTimeout(httpUrl, {
      method: "HEAD",
      redirect: "manual",
    });
    const loc = res.headers.get("location");
    const isValid =
      (res.status === 301 || res.status === 308) &&
      typeof loc === "string" &&
      loc.startsWith(`${SITE_URL}/`);

    if (!isValid) {
      const msg = `http:// → https:// 강제 리다이렉트 미설정 (status=${res.status}, location=${loc || "none"}). Cloudflare SSL/TLS → Edge Certificates → Always Use HTTPS 활성화를 권장합니다.`;
      if (STRICT_HTTPS) {
        failures.push(msg);
      } else {
        warnings.push(msg);
        console.warn(`⚠️  [REDIRECT http→https] ${msg}`);
      }
    } else {
      console.log(`✅ [REDIRECT http→https] ${res.status} → ${loc}`);
    }
  } catch (err) {
    warnings.push(`http→https 확인 실패: ${err.message}`);
  }
}

async function checkSitemapUrls() {
  let urls = [];
  try {
    const res = await fetchWithTimeout(`${SITE_URL}/sitemap.xml`);
    if (res.status !== 200) {
      failures.push(`sitemap.xml 상태 이상: ${res.status}`);
      return;
    }
    const xml = await res.text();
    urls = Array.from(xml.matchAll(/<loc>([^<]+)<\/loc>/g)).map((m) =>
      m[1].trim()
    );
    if (urls.length < MIN_SITEMAP_URLS) {
      failures.push(
        `sitemap.xml URL 수 부족: ${urls.length}개 (최소 ${MIN_SITEMAP_URLS}개 예상)`
      );
    }
    console.log(`ℹ️  [SITEMAP] 총 ${urls.length}개 URL 점검 시작`);
  } catch (err) {
    failures.push(`sitemap.xml 조회 실패: ${err.message}`);
    return;
  }

  let badCount = 0;
  await runInBatches(urls, CONCURRENCY, async (url) => {
    try {
      const res = await fetchWithTimeout(url, {
        method: "GET",
        redirect: "manual",
      });
      if (res.status !== 200) {
        badCount += 1;
        failures.push(`페이지 응답 이상: ${res.status} ${url}`);
      }
    } catch (err) {
      badCount += 1;
      failures.push(`페이지 접속 실패: ${url} (${err.message})`);
    }
  });

  if (badCount === 0) {
    console.log(`✅ [SITEMAP] ${urls.length}/${urls.length}개 URL 전부 200 OK`);
  }
}

async function checkAiEndpoints() {
  for (const endpoint of AI_ENDPOINTS) {
    const start = Date.now();
    try {
      const res = await fetchWithTimeout(endpoint.url, {
        method: endpoint.method,
        redirect: "follow",
      });
      const elapsed = Date.now() - start;
      if (res.status !== 200) {
        failures.push(
          `AI 리소스 이상 [${endpoint.name}]: ${res.status} (${endpoint.url})`
        );
      } else {
        console.log(`✅ [AI] ${endpoint.name}: 200 OK (${elapsed}ms)`);
      }
    } catch (err) {
      failures.push(
        `AI 리소스 접속 실패 [${endpoint.name}]: ${err.message}`
      );
    }
  }
}

async function main() {
  console.log(`=== FitMyPix Live Monitor: ${SITE_URL} ===`);
  await checkRobotsAndHeaders();
  await checkRedirects();
  await checkSitemapUrls();
  await checkAiEndpoints();

  console.log("\n=== Summary ===");
  console.log(`Warnings: ${warnings.length}`);
  console.log(`Failures: ${failures.length}`);

  if (warnings.length > 0) {
    for (const w of warnings) {
      console.warn(`- WARN: ${w}`);
    }
  }

  if (failures.length > 0) {
    for (const f of failures) {
      console.error(`- FAIL: ${f}`);
    }
    process.exit(1);
  }

  console.log("ALL CRITICAL CHECKS PASSED.");
}

main().catch((err) => {
  console.error("Monitor crashed:", err);
  process.exit(1);
});
