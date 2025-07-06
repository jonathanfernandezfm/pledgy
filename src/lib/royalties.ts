import { type PledgeData } from "@/schemas/UserPatreon";
import { type Prisma } from "@prisma/client";

/** A clean, continuous subscription period */
interface Period {
  tierId?: string | null;
  startIdx: number; // month index
  endIdx: number | null; // month index
}

function strToIdx(iso: string) {
  const y = Number(iso.slice(0, 4));
  const m = Number(iso.slice(5, 7)); // 1‑based
  return y * 12 + (m - 1);
}
function idxToYM(idx: number) {
  const year = Math.floor(idx / 12);
  const month = (idx % 12) + 1; // 1‑based for DB
  return { year, month };
}

function eventsToPeriods(data: PledgeData, nowIdx: number): Period[] {
  const sorted = [...data.history].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  const out: Period[] = [];
  let open: Period | null = null;

  for (const e of sorted) {
    if (e.type === "start") {
      open = { startIdx: strToIdx(new Date(e.date).toISOString()), endIdx: null, tierId: e.tierId };
    } else if (e.type === "end" && open) {
      open.endIdx = strToIdx(new Date(e.date).toISOString());
      out.push(open);
      open = null;
    }
  }

  if (open) {
    open.endIdx = nowIdx;
    out.push(open);
  }
  return out;
}

function unlockedMonths(p: Period) {
  const N = p.endIdx! - p.startIdx + 1; // streak length
  const first = p.endIdx! - (2 * N - 1); // earliest unlock
  const last = p.endIdx! - (N + 1); // stop at current‑1
  const res: { year: number; month: number; tierId?: string | null }[] = [];

  for (let i = first; i <= last; i++) res.push({ ...idxToYM(i), tierId: p.tierId });
  return res;
}

export function buildRoyaltyWhere(data: PledgeData, now: Date = new Date()): Prisma.ItemWhereInput[] {
  const nowIdx = strToIdx(now.toISOString()); // today’s calendar month
  const periods = eventsToPeriods(data, nowIdx);
  const unlocked = new Set<string>();

  for (const p of periods) for (const m of unlockedMonths(p)) unlocked.add(`${m.tierId}|${m.year}|${m.month}`);

  const clauses = [...unlocked].map((key) => {
    const [tierId, y, m] = key.split("|");
    return {
      AND: [{ isReward: true }, { rewardTier: { has: tierId } }, { year: Number(y) }, { month: Number(m) - 1 }],
    };
  });

  return clauses.length ? clauses : [];
}
