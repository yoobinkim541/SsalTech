import type { CampusData, SourceResult } from "@/lib/campus";
import { fetchBrandMenu } from "@/lib/sources/notion";
import { fetchTechnopark } from "@/lib/sources/technopark";

const HOUR = 3600;

const settle = <T,>(p: Promise<T>): Promise<SourceResult<T>> => p.catch((e: unknown) => ({ error: e instanceof Error ? e.message : String(e) }));

let cached: { p: Promise<{ data: CampusData; maxAge: number }>; until: number } | null = null;

/**
 * GET /api/campus → 학교 식당 메뉴: ST:Table·ST:Dining 메뉴판(가격), 테크노파크 이번 주 식단표 이미지.
 * 출처마다 따로 실패한다. 메뉴판은 잘 안 바뀌어 6시간, 하나라도 실패하면 10분만 캐시한다.
 * 앞단에 CDN 캐시가 없어 서버 프로세스 안에도 같은 시간만큼 둔다(동시 요청은 한 번만 받는다).
 */
export async function GET() {
  if (!cached || cached.until <= Date.now()) {
    const entry = {
      p: Promise.all([settle(fetchBrandMenu("sttable")), settle(fetchBrandMenu("stdining")), settle(fetchTechnopark())]).then(([sttable, stdining, technopark]) => {
        const data: CampusData = { sttable, stdining, technopark, fetchedAt: new Date().toISOString() };
        const maxAge = [sttable, stdining, technopark].some((r) => "error" in r) ? 600 : 6 * HOUR;
        entry.until = Date.now() + maxAge * 1000;
        return { data, maxAge };
      }),
      until: Date.now() + 60_000,
    };
    cached = entry;
  }
  const { data, maxAge } = await cached.p;
  return Response.json(data, { headers: { "Cache-Control": `public, max-age=300, s-maxage=${maxAge}, stale-while-revalidate=${HOUR}` } });
}
