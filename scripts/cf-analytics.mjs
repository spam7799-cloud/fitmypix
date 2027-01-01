#!/usr/bin/env node
/**
 * scripts/cf-analytics.mjs
 *
 * FitMyPix(fitmypix.com) Cloudflare Web Analytics (RUM) 최근 N일 접속기록·Core Web Vitals 조회 (읽기 전용)
 * - 프로젝트 루트의 .env / .env.local만 독립적으로 로드합니다.
 * - 사용법: npm run analytics -- [--days 7]
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, "..");
const FITMYPIX_SITE_TAG = "da4f73f48b104223858fb086064a2c5e";

function loadLocalEnv(rootDir) {
  const candidates = [".env", ".env.local"];
  let loaded = false;

  for (const name of candidates) {
    const filePath = path.join(rootDir, name);
    if (!fs.existsSync(filePath)) continue;
    loaded = true;
    const raw = fs.readFileSync(filePath, "utf8");
    for (const line of raw.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const eqIdx = trimmed.indexOf("=");
      if (eqIdx <= 0) continue;
      const key = trimmed.slice(0, eqIdx).trim();
      let val = trimmed.slice(eqIdx + 1).trim();
      if (
        (val.startsWith('"') && val.endsWith('"')) ||
        (val.startsWith("'") && val.endsWith("'"))
      ) {
        val = val.slice(1, -1);
      }
      if (!(key in process.env)) {
        process.env[key] = val;
      }
    }
  }

  return loaded;
}

const hasLocalEnvFile = loadLocalEnv(ROOT_DIR);

const TOKEN = (process.env.CLOUDFLARE_ANALYTICS_TOKEN || "").trim();
const ACCOUNT_ID = (process.env.CLOUDFLARE_ACCOUNT_ID || "").trim();

const args = process.argv.slice(2);
const daysIdx = args.indexOf("--days");
const DAYS = Math.max(
  1,
  Math.min(30, Number(daysIdx !== -1 ? args[daysIdx + 1] : 7) || 7)
);

if (!TOKEN || !ACCOUNT_ID) {
  console.error(
    "\n[cf-analytics] Cloudflare 분석용 환경변수가 설정되지 않았습니다."
  );
  if (!hasLocalEnvFile) {
    console.error(
      "  1) 프로젝트 루트의 `.env.example`을 `.env`로 복사해 주세요."
    );
  } else {
    console.error(
      "  1) 프로젝트 루트의 `.env` 파일에서 아래 값이 비어 있는지 확인해 주세요."
    );
  }
  console.error(
    "  2) 최소 권한 읽기 전용 토큰(Analytics Read, Account Analytics Read, Account Settings Read)을 발급해"
  );
  console.error(
    "     `CLOUDFLARE_ANALYTICS_TOKEN` 및 `CLOUDFLARE_ACCOUNT_ID`에 입력한 뒤 다시 `npm run analytics`를 실행하세요.\n"
  );
  process.exit(1);
}

async function cfGraphQL(query, variables) {
  const res = await fetch("https://api.cloudflare.com/client/v4/graphql", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ query, variables }),
  });
  const data = await res.json();
  if (!res.ok || (data.errors && data.errors.length > 0)) {
    throw new Error(`GraphQL error: ${JSON.stringify(data.errors || data)}`);
  }
  return data.data;
}

async function main() {
  const now = new Date();
  const sinceIso = new Date(now.getTime() - DAYS * 86400 * 1000).toISOString();
  const untilIso = now.toISOString();

  console.log(
    `\n=== fitmypix.com Cloudflare Web Analytics (최근 ${DAYS}일: ${sinceIso.slice(0, 10)} ~ ${untilIso.slice(0, 10)}) ===\n`
  );

  const query = `
    query($acc: String!, $tag: String!, $since: Time!, $until: Time!) {
      viewer {
        accounts(filter: { accountTag: $acc }) {
          summary: rumPageloadEventsAdaptiveGroups(
            limit: 1
            filter: { siteTag: $tag, datetime_geq: $since, datetime_leq: $until }
          ) {
            count
            sum { visits }
          }
          daily: rumPageloadEventsAdaptiveGroups(
            limit: 31
            filter: { siteTag: $tag, datetime_geq: $since, datetime_leq: $until }
            orderBy: [date_ASC]
          ) {
            count
            sum { visits }
            dimensions { date }
          }
          pages: rumPageloadEventsAdaptiveGroups(
            limit: 50
            filter: { siteTag: $tag, datetime_geq: $since, datetime_leq: $until }
            orderBy: [count_DESC]
          ) {
            count
            sum { visits }
            dimensions { requestPath }
          }
          refs: rumPageloadEventsAdaptiveGroups(
            limit: 10
            filter: { siteTag: $tag, datetime_geq: $since, datetime_leq: $until }
            orderBy: [count_DESC]
          ) {
            count
            sum { visits }
            dimensions { refererHost }
          }
          countries: rumPageloadEventsAdaptiveGroups(
            limit: 10
            filter: { siteTag: $tag, datetime_geq: $since, datetime_leq: $until }
            orderBy: [count_DESC]
          ) {
            count
            sum { visits }
            dimensions { countryName }
          }
          devices: rumPageloadEventsAdaptiveGroups(
            limit: 5
            filter: { siteTag: $tag, datetime_geq: $since, datetime_leq: $until }
            orderBy: [count_DESC]
          ) {
            count
            sum { visits }
            dimensions { deviceType }
          }
          vitals: rumWebVitalsEventsAdaptiveGroups(
            limit: 1
            filter: { siteTag: $tag, datetime_geq: $since, datetime_leq: $until }
          ) {
            quantiles {
              largestContentfulPaintP75
              interactionToNextPaintP75
              cumulativeLayoutShiftP75
              firstContentfulPaintP75
            }
          }
        }
      }
    }
  `;

  const data = await cfGraphQL(query, {
    acc: ACCOUNT_ID,
    tag: FITMYPIX_SITE_TAG,
    since: sinceIso,
    until: untilIso,
  });

  const acc = data?.viewer?.accounts?.[0] || {};
  const pv = acc.summary?.[0]?.count || 0;
  const visits = acc.summary?.[0]?.sum?.visits || 0;
  const v = acc.vitals?.[0]?.quantiles || {};

  const fmtMs = (val) => {
    if (!val) return "-";
    const ms = val > 10000 ? val / 1000 : val;
    return `${Math.round(ms)}ms`;
  };
  console.log(
    `실제 페이지뷰: ${pv} / 방문(Visits): ${visits} / 방문당 페이지뷰: ${visits ? (pv / visits).toFixed(2) : "0.00"}`
  );
  console.log(
    `Core Web Vitals (p75): LCP ${fmtMs(v.largestContentfulPaintP75)} | INP ${fmtMs(v.interactionToNextPaintP75)} | CLS ${v.cumulativeLayoutShiftP75 != null ? Number(v.cumulativeLayoutShiftP75).toFixed(3) : "-"} | FCP ${fmtMs(v.firstContentfulPaintP75)}`
  );

  console.log("\n### 일별 추이 (RUM)");
  for (const r of acc.daily || []) {
    console.log(
      `- ${r.dimensions.date}: PV ${r.count} (방문 ${r.sum.visits})`
    );
  }

  const catMap = new Map();
  const langMap = {
    KO: { pv: 0, visits: 0 },
    EN: { pv: 0, visits: 0 },
    ZH: { pv: 0, visits: 0 },
  };
  const classify = (p) => {
    const clean = (p || "/").replace(/\/+$/, "") || "/";
    if (clean === "/" || clean === "/en" || clean === "/zh")
      return "메인 홈 (/, /en, /zh)";
    if (clean.includes("passport-photo"))
      return "AI 여권사진 메이커 (/passport-photo)";
    if (clean.includes("remove-background"))
      return "AI 배경 제거·변경 (/remove-background)";
    if (clean.includes("face-blur"))
      return "AI 얼굴 모자이크 (/face-blur)";
    if (clean.includes("id-masking"))
      return "신분증·서류 OCR 마스킹 (/id-masking)";
    if (clean.includes("heic")) return "아이폰 HEIC 변환 (/heic-to-jpg)";
    if (clean.includes("compress") || clean.includes("signature"))
      return "용량 압축·서명 (/compress-photo 등)";
    if (
      clean.includes("gov24") ||
      clean.includes("driver-license") ||
      clean.includes("qnet") ||
      clean.includes("civil") ||
      clean.includes("resume") ||
      clean.includes("history") ||
      clean.includes("insurance")
    )
      return "국내 관공서·시험·민원 프리셋";
    if (
      clean.includes("ds-160") ||
      clean.includes("visa") ||
      clean.includes("cova") ||
      clean.includes("k-eta") ||
      clean.includes("dv-lottery")
    )
      return "해외 비자·이민 프리셋";
    if (
      clean.includes("about") ||
      clean.includes("privacy") ||
      clean.includes("terms") ||
      clean.includes("refund")
    )
      return "정책·안내 페이지";
    return "기타 프리셋/경로";
  };

  for (const r of acc.pages || []) {
    const p = r.dimensions.requestPath || "/";
    const c = classify(p);
    const prev = catMap.get(c) || { pv: 0, visits: 0 };
    prev.pv += r.count;
    prev.visits += r.sum.visits;
    catMap.set(c, prev);
    const lang = p.startsWith("/en") ? "EN" : p.startsWith("/zh") ? "ZH" : "KO";
    langMap[lang].pv += r.count;
    langMap[lang].visits += r.sum.visits;
  }

  console.log("\n### 메뉴 카테고리별 집계");
  for (const [k, s] of [...catMap.entries()].sort(
    (a, b) => b[1].pv - a[1].pv
  )) {
    const share = pv ? ((s.pv / pv) * 100).toFixed(1) : "0.0";
    console.log(`- ${k}: PV ${s.pv} (${share}%) | 방문 ${s.visits}`);
  }

  console.log("\n### 언어별 집계");
  for (const [lang, s] of Object.entries(langMap)) {
    const share = pv ? ((s.pv / pv) * 100).toFixed(1) : "0.0";
    console.log(`- ${lang}: PV ${s.pv} (${share}%) | 방문 ${s.visits}`);
  }

  console.log("\n### 전체 경로 상세 (TOP 50)");
  for (const r of acc.pages || []) {
    console.log(
      `- ${r.dimensions.requestPath || "/"}: PV ${r.count} (방문 ${r.sum.visits})`
    );
  }

  console.log("\n### 유입 경로 (Referrer) TOP 10");
  for (const r of acc.refs || []) {
    console.log(
      `- ${r.dimensions.refererHost || "(직접 유입 / Direct)"}: PV ${r.count} (방문 ${r.sum.visits})`
    );
  }

  console.log("\n### 기기 유형");
  for (const r of acc.devices || []) {
    console.log(
      `- ${r.dimensions.deviceType}: PV ${r.count} (방문 ${r.sum.visits})`
    );
  }

  console.log("\n### 실제 방문 국가");
  for (const r of acc.countries || []) {
    console.log(
      `- ${r.dimensions.countryName}: PV ${r.count} (방문 ${r.sum.visits})`
    );
  }
}

main().catch((err) => {
  console.error("[ERR]", err.message || err);
  process.exit(1);
});
