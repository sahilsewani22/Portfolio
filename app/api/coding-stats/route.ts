import { NextResponse } from "next/server";
import { coding, codingDemo } from "@/components/portfolio-data";
import type { CodingStats } from "@/components/coding-types";

/* Live Codeforces + LeetCode stats.
   Fetched on the server (no CORS problems, no keys), cached for 60 s so the site
   stays fast and the upstream APIs are never hammered. */
export const dynamic = "force-dynamic";

const TTL = 60_000;
let cache: { at: number; body: CodingStats } | null = null;

interface CFSubmission { verdict?: string; creationTimeSeconds: number; problem: { contestId: number; index: string; name: string; rating?: number } }
interface CFRatingChange { newRating: number }
interface LCRecent { title: string; titleSlug: string; timestamp: string }
interface LCCount { difficulty: string; count: number }

const get = async (url: string) => {
  const res = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(9000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
};

async function codeforces(handle: string): Promise<CodingStats["codeforces"]> {
  if (!handle) return { status: "unconfigured" };
  try {
    const [info, subs, rating] = await Promise.all([
      get(`https://codeforces.com/api/user.info?handles=${encodeURIComponent(handle)}`),
      get(`https://codeforces.com/api/user.status?handle=${encodeURIComponent(handle)}&from=1&count=10000`),
      get(`https://codeforces.com/api/user.rating?handle=${encodeURIComponent(handle)}`).catch(() => ({ result: [] })),
    ]);
    if (info.status !== "OK") throw new Error(info.comment || "Codeforces error");
    const u = info.result[0];

    const solvedKeys = new Set<string>();
    const recent: { name: string; rating: number | null; at: number; url: string }[] = [];
    for (const s of subs.result as CFSubmission[]) {
      if (s.verdict !== "OK") continue;
      const key = `${s.problem.contestId}${s.problem.index}`;
      if (solvedKeys.has(key)) continue;
      solvedKeys.add(key);
      if (recent.length < 5) {
        recent.push({
          name: s.problem.name,
          rating: s.problem.rating ?? null,
          at: s.creationTimeSeconds * 1000,
          url: `https://codeforces.com/problemset/problem/${s.problem.contestId}/${s.problem.index}`,
        });
      }
    }
    const hist = (rating.result as CFRatingChange[]).map((x) => x.newRating);
    return {
      status: "ok",
      data: {
        handle: u.handle,
        rating: u.rating ?? null,
        maxRating: u.maxRating ?? null,
        rank: u.rank ?? null,
        maxRank: u.maxRank ?? null,
        solved: solvedKeys.size,
        contests: hist.length,
        history: hist.slice(-24),
        recent,
        profileUrl: `https://codeforces.com/profile/${u.handle}`,
      },
    };
  } catch (e) {
    return { status: "error", message: e instanceof Error ? e.message : "Could not reach Codeforces" };
  }
}

const LC_QUERY = `
query stats($u: String!) {
  allQuestionsCount { difficulty count }
  matchedUser(username: $u) {
    username
    profile { ranking }
    submitStatsGlobal { acSubmissionNum { difficulty count } }
    userCalendar { streak totalActiveDays submissionCalendar }
  }
  recentAcSubmissionList(username: $u, limit: 5) { title titleSlug timestamp }
  userContestRanking(username: $u) { rating }
}`;

async function leetcode(username: string): Promise<CodingStats["leetcode"]> {
  if (!username) return { status: "unconfigured" };
  try {
    const res = await fetch("https://leetcode.com/graphql", {
      method: "POST",
      cache: "no-store",
      signal: AbortSignal.timeout(9000),
      headers: { "Content-Type": "application/json", Referer: "https://leetcode.com", "User-Agent": "Mozilla/5.0 (portfolio)" },
      body: JSON.stringify({ query: LC_QUERY, variables: { u: username } }),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    const d = json.data;
    if (!d?.matchedUser) throw new Error("LeetCode user not found");

    const pick = (arr: LCCount[], k: string) => arr.find((x) => x.difficulty === k)?.count ?? 0;
    const ac = d.matchedUser.submitStatsGlobal.acSubmissionNum;
    const all = d.allQuestionsCount;
    let calendar: Record<string, number> = {};
    try {
      calendar = JSON.parse(d.matchedUser.userCalendar?.submissionCalendar || "{}");
    } catch {}

    return {
      status: "ok",
      data: {
        username: d.matchedUser.username,
        solved: { all: pick(ac, "All"), easy: pick(ac, "Easy"), medium: pick(ac, "Medium"), hard: pick(ac, "Hard") },
        totals: { all: pick(all, "All"), easy: pick(all, "Easy"), medium: pick(all, "Medium"), hard: pick(all, "Hard") },
        ranking: d.matchedUser.profile?.ranking ?? null,
        contestRating: d.userContestRanking?.rating ? Math.round(d.userContestRanking.rating) : null,
        streak: d.matchedUser.userCalendar?.streak ?? 0,
        activeDays: d.matchedUser.userCalendar?.totalActiveDays ?? 0,
        calendar,
        recent: ((d.recentAcSubmissionList ?? []) as LCRecent[]).map((r) => ({
          name: r.title,
          at: Number(r.timestamp) * 1000,
          url: `https://leetcode.com/problems/${r.titleSlug}/`,
        })),
        profileUrl: `https://leetcode.com/u/${d.matchedUser.username}/`,
      },
    };
  } catch (e) {
    return { status: "error", message: e instanceof Error ? e.message : "Could not reach LeetCode" };
  }
}

/* Made-up numbers so the section can be previewed with `npm run dev` before real handles exist. Never used in production. */
function sample(): CodingStats {
  const now = Date.now();
  const day = 86400;
  const calendar: Record<string, number> = {};
  for (let i = 0; i < 154; i++) {
    const n = Math.round(Math.max(0, Math.sin(i * 1.7) * 3 + Math.cos(i * 0.45) * 2 + 1.2));
    if (n) calendar[String(Math.floor(now / 1000 / day) * day - i * day)] = n;
  }
  const mins = (m: number) => now - m * 60_000;
  return {
    updatedAt: now,
    demo: true,
    codeforces: {
      status: "ok",
      data: {
        handle: "your_handle", rating: 1342, maxRating: 1389, rank: "pupil", maxRank: "pupil", solved: 187, contests: 14,
        history: [800, 861, 934, 902, 1011, 1098, 1065, 1150, 1204, 1187, 1263, 1310, 1289, 1342],
        recent: [
          { name: "Watermelon", rating: 800, at: mins(42), url: "https://codeforces.com/problemset/problem/4/A" },
          { name: "Way Too Long Words", rating: 800, at: mins(190), url: "https://codeforces.com/problemset/problem/71/A" },
          { name: "Team", rating: 800, at: mins(1500), url: "https://codeforces.com/problemset/problem/231/A" },
        ],
        profileUrl: "https://codeforces.com",
      },
    },
    leetcode: {
      status: "ok",
      data: {
        username: "your_username", solved: { all: 214, easy: 121, medium: 82, hard: 11 },
        totals: { all: 3600, easy: 900, medium: 1900, hard: 800 }, ranking: 184230, contestRating: 1612, streak: 9, activeDays: 96,
        calendar,
        recent: [
          { name: "Two Sum", at: mins(25), url: "https://leetcode.com/problems/two-sum/" },
          { name: "Merge Intervals", at: mins(320), url: "https://leetcode.com/problems/merge-intervals/" },
          { name: "Valid Parentheses", at: mins(1700), url: "https://leetcode.com/problems/valid-parentheses/" },
        ],
        profileUrl: "https://leetcode.com",
      },
    },
  };
}

export async function GET() {
  if (codingDemo) return NextResponse.json(sample(), { headers: { "Cache-Control": "no-store" } });
  if (cache && Date.now() - cache.at < TTL) {
    return NextResponse.json(cache.body, { headers: { "Cache-Control": "no-store" } });
  }
  const cf = coding.codeforces.handle.trim();
  const lc = coding.leetcode.username.trim();
  const [codeforcesData, leetcodeData] = await Promise.all([codeforces(cf), leetcode(lc)]);
  const body: CodingStats = { updatedAt: Date.now(), codeforces: codeforcesData, leetcode: leetcodeData };

  /* don't cache a total failure — let the next visitor retry straight away */
  const failed = [codeforcesData, leetcodeData].every((x) => x.status === "error");
  if (!failed) cache = { at: Date.now(), body };
  else if (cache) return NextResponse.json(cache.body, { headers: { "Cache-Control": "no-store" } });
  return NextResponse.json(body, { headers: { "Cache-Control": "no-store" } });
}
