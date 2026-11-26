/* Shape of /api/coding-stats — shared by the API route and the Coding section. */
export type Status<T> = { status: "ok"; data: T } | { status: "unconfigured" } | { status: "error"; message: string };

export interface CodingStats {
  updatedAt: number;
  /** true when showing made-up sample numbers (local preview only) */
  demo?: boolean;
  codeforces: Status<{
    handle: string;
    rating: number | null;
    maxRating: number | null;
    rank: string | null;
    maxRank: string | null;
    solved: number;
    contests: number;
    history: number[];
    recent: { name: string; rating: number | null; at: number; url: string }[];
    profileUrl: string;
  }>;
  leetcode: Status<{
    username: string;
    solved: { all: number; easy: number; medium: number; hard: number };
    totals: { all: number; easy: number; medium: number; hard: number };
    ranking: number | null;
    contestRating: number | null;
    streak: number;
    activeDays: number;
    calendar: Record<string, number>;
    recent: { name: string; at: number; url: string }[];
    profileUrl: string;
  }>;
}
