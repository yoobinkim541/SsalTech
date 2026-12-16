import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { SITE_URL, addDays, allRegistered, kstToday, mondayOf, parseWeek, type Dorm, type WeekMenu, type Ymd } from "./menu";

const TIMEOUT_MS = 15_000;
const HOUR = 3600;

/** 생활관 사이트에서 한 주(월~일)를 받아 파싱한다. 항상 월요일로 요청한다. 직접 부르지 말고 cachedWeek 를 쓴다. */
async function fetchWeek(dorm: Dorm, monday: Ymd): Promise<WeekMenu> {
  const [year, month, day] = monday.split("-").map(Number);
  const form = new URLSearchParams({ foodtype: dorm, year: String(year), month: String(month), day: String(day) });
  const res = await fetch(SITE_URL, {
    method: "POST",
    body: form,
    headers: { "Content-Type": "application/x-www-form-urlencoded", "User-Agent": "dorm-menu" },
    signal: AbortSignal.timeout(TIMEOUT_MS),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`생활관 사이트가 HTTP ${res.status}로 응답했습니다`);
  return { dorm, monday, days: parseWeek(await res.text(), monday), fetchedAt: new Date().toISOString() };
}

export type WeekRange = "past" | "current" | "far";

/** 사이트에 부담을 주지 않으려고 다음 주보다 먼 주는 요청하지 않는다. */
export function rangeOf(monday: Ymd, today = kstToday()): WeekRange {
  const thisMonday = mondayOf(today);
  if (monday < thisMonday) return "past";
  return monday > addDays(thisMonday, 7) ? "far" : "current";
}

/** 캐시 시간(초). 지난 주는 바뀌지 않고, 다 올라온 주는 12시간, 미등록 날이 있는 주는 3시간마다 다시 받는다. */
function maxAgeOf(week: WeekMenu, range: WeekRange): number {
  return range === "past" ? 7 * 24 * HOUR : allRegistered(week) ? 12 * HOUR : 3 * HOUR;
}

export function cacheControl(week: WeekMenu, range: WeekRange): string {
  return `public, max-age=300, s-maxage=${maxAgeOf(week, range)}, stale-while-revalidate=${HOUR}`;
}

// ---------- 서버 캐시 ----------
//
// 생활관 사이트는 짧은 시간에 요청이 몰리면 그 IP 를 막는다(2026-12 hermes·집 회선이 막혔다). 그래서 사이트는
// 이 캐시만 부르고, 식단 API·알림·첫 화면·공유 미리보기·상태 점검이 모두 여기서 읽는다.
// - 받은 주는 maxAgeOf 동안 그대로 쓰고, 지나면 남은 사본을 바로 주면서 뒤에서 한 번만 다시 받는다.
// - 받기에 실패하면 FAIL_MIN 부터 두 배씩 FAIL_MAX 까지 다시 묻지 않는다. 그동안 사본이 있으면 사본을 준다.
// - 사이트로 가는 요청은 한 번에 하나, GAP_MS 간격으로만 보낸다.
// - SSALTECH_CACHE_DIR 이 있으면(hermes) 받은 주를 파일로 남겨 다시 시작해도 사이트를 부르지 않는다.

const FAIL_MIN = 5 * 60_000;
const FAIL_MAX = 60 * 60_000;
const GAP_MS = 2_000;
const CACHE_DIR = process.env.SSALTECH_CACHE_DIR;

interface Entry {
  week?: WeekMenu;
  /** 이 시각까지는 다시 받지 않는다(epoch ms). */
  until: number;
  inflight?: Promise<WeekMenu>;
  error?: string;
  failures: number;
  retryAt: number;
}

const weeks = new Map<string, Entry>();
let queue: Promise<unknown> = Promise.resolve();

function gap(): Promise<void> {
  const { promise, resolve } = Promise.withResolvers<void>();
  setTimeout(resolve, GAP_MS);
  return promise;
}

/** 사이트로 가는 요청을 한 줄로 세운다. */
function queued<T>(run: () => Promise<T>): Promise<T> {
  const p = queue.then(run);
  queue = p.then(gap, gap);
  return p;
}

const fileOf = (key: string) => `${CACHE_DIR}/week-${key.replace(":", "_")}.json`;

async function loadEntry(key: string): Promise<Entry> {
  const hit = weeks.get(key);
  if (hit) return hit;
  const entry: Entry = { until: 0, failures: 0, retryAt: 0 };
  if (CACHE_DIR) {
    try {
      const week = JSON.parse(await readFile(fileOf(key), "utf8")) as WeekMenu;
      entry.week = week;
      entry.until = Date.parse(week.fetchedAt) + maxAgeOf(week, rangeOf(week.monday)) * 1000;
    } catch {
      /* 아직 받은 적 없음 */
    }
  }
  // 같은 주를 동시에 처음 물어도 항목은 하나만 남긴다.
  const raced = weeks.get(key);
  if (raced) return raced;
  weeks.set(key, entry);
  return entry;
}

async function saveWeek(key: string, week: WeekMenu) {
  if (!CACHE_DIR) return;
  try {
    await mkdir(CACHE_DIR, { recursive: true });
    const tmp = `${fileOf(key)}.tmp`;
    await writeFile(tmp, JSON.stringify(week));
    await rename(tmp, fileOf(key));
  } catch (e) {
    console.warn("week cache write failed", key, e);
  }
}

function refresh(key: string, entry: Entry, dorm: Dorm, monday: Ymd): Promise<WeekMenu> {
  if (entry.inflight) return entry.inflight;
  const p = queued(() => fetchWeek(dorm, monday)).then(
    (week) => {
      entry.week = week;
      entry.until = Date.now() + maxAgeOf(week, rangeOf(monday)) * 1000;
      entry.error = undefined;
      entry.failures = 0;
      entry.retryAt = 0;
      void saveWeek(key, week);
      return week;
    },
    (e: unknown) => {
      entry.error = e instanceof Error ? e.message : String(e);
      entry.retryAt = Date.now() + Math.min(FAIL_MAX, FAIL_MIN * 2 ** entry.failures);
      entry.failures++;
      throw e;
    },
  );
  entry.inflight = p.finally(() => {
    entry.inflight = undefined;
  });
  entry.inflight.catch(() => undefined);
  return entry.inflight;
}

/** 한 주 식단. 캐시가 새것이면 그대로, 오래됐으면 사본을 주면서 뒤에서 다시 받고, 사본이 없을 때만 기다린다. */
export async function cachedWeek(dorm: Dorm, monday: Ymd): Promise<WeekMenu> {
  const key = `${dorm}:${monday}`;
  const entry = await loadEntry(key);
  const now = Date.now();
  if (entry.week && entry.until > now) return entry.week;
  const canFetch = now >= entry.retryAt;
  if (entry.week) {
    if (canFetch) refresh(key, entry, dorm, monday).catch(() => undefined);
    return entry.week;
  }
  if (entry.inflight) return entry.inflight;
  if (!canFetch) throw new Error(`생활관 사이트를 읽지 못했습니다(${entry.error ?? "알 수 없음"}). 잠시 뒤 다시 시도합니다`);
  return refresh(key, entry, dorm, monday);
}

/** 상태 점검용: 그 주를 캐시에서 읽고, 마지막으로 다시 받기에 실패했으면 그 오류를 함께 준다. */
export async function weekHealth(dorm: Dorm, monday: Ymd): Promise<{ days: number; error?: string; fetchedAt?: string }> {
  const week = await cachedWeek(dorm, monday);
  const error = weeks.get(`${dorm}:${monday}`)?.error;
  return { days: week.days.length, fetchedAt: week.fetchedAt, ...(error ? { error } : {}) };
}
