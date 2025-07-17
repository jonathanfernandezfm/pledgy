import { buildLoyaltyWhere } from "@/lib/loyalties";
import { db } from "@/mocks/db";
import { type PledgeData } from "@/schemas/UserPatreon";
import { type PrismaClient } from "@prisma/client";
import createPrismaMock from "prisma-mock";

describe("entitlement loyalties logic", () => {
  const prismaMock = createPrismaMock(db) as PrismaClient;

  const march20 = new Date("2025-03-20T00:00Z").toString();
  const april3 = new Date("2025-04-03T00:00Z").toString();
  const may10 = new Date("2025-05-10T00:00Z").toString();
  const july20 = new Date("2025-07-20T23:59Z").toString();
  const ago2 = new Date("2025-08-02T23:59Z").toString();

  test("Subscription April to May: royalty february", async () => {
    const where = buildLoyaltyWhere({
      history: [
        { type: "start", date: april3, tierId: "tier1" },
        { type: "end", date: may10, tierId: "tier1" },
      ],
    } as PledgeData);

    const returned = await prismaMock.item.findMany({ where: { status: "published", OR: where } });

    expect(returned.length).toBe(1);
    expect(returned[0]?.title).toBe("Test item February 2025");
  });

  test("Subscription May to July: returns Loyalty March and February", async () => {
    const where = buildLoyaltyWhere({
      history: [
        { type: "start", date: may10, tierId: "tier1" },
        { type: "end", date: ago2, tierId: "tier1" },
      ],
    } as PledgeData);

    const returned = await prismaMock.item.findMany({ where: { status: "published", OR: where } });

    expect(returned.length).toBe(2);
    expect(returned[0]?.title).toBe("Test item February 2025");
    expect(returned[1]?.title).toBe("Test item March");
  });

  test("Subscription May to July: returns Loyalty March and February", async () => {
    const where = buildLoyaltyWhere({
      history: [
        { type: "start", date: may10, tierId: "tier1" },
        { type: "end", date: july20, tierId: "tier1" },
      ],
    } as PledgeData);

    const returned = await prismaMock.item.findMany({ where: { status: "published", OR: where } });

    expect(returned.length).toBe(2);
    expect(returned[0]?.title).toBe("Test item February 2025");
    expect(returned[1]?.title).toBe("Test item March");
  });

  test("Subscription March to August returns X", async () => {
    const where = buildLoyaltyWhere({
      history: [
        { type: "start", date: march20, tierId: "tier1" },
        { type: "end", date: ago2, tierId: "tier1" },
      ],
    } as PledgeData);

    expect(where).toStrictEqual([
      {
        AND: [{ isReward: true }, { rewardTier: { has: "tier1" } }, { year: 2024 }, { month: 8 }],
      },
      {
        AND: [{ isReward: true }, { rewardTier: { has: "tier1" } }, { year: 2024 }, { month: 9 }],
      },
      {
        AND: [{ isReward: true }, { rewardTier: { has: "tier1" } }, { year: 2024 }, { month: 10 }],
      },
      {
        AND: [{ isReward: true }, { rewardTier: { has: "tier1" } }, { year: 2024 }, { month: 11 }],
      },
      {
        AND: [{ isReward: true }, { rewardTier: { has: "tier1" } }, { year: 2025 }, { month: 0 }],
      },
    ]);
  });
});
