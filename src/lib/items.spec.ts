import { buildEntitlementWhere } from "@/lib/db-helper";
import { db } from "@/mocks/db";
import { type PledgeData } from "@/schemas/UserPatreon";
import { type PrismaClient } from "@prisma/client";
import createPrismaMock from "prisma-mock";

describe("entitlement logic", () => {
  const prismaMock = createPrismaMock(db) as PrismaClient;

  const feb20 = new Date("2025-02-20T00:00Z").toString();
  const feb22 = new Date("2025-02-22T00:00Z").toString();
  const march20 = new Date("2025-03-20T00:00Z").toString();
  const march30 = new Date("2025-03-30T00:00Z").toString();
  const april1 = new Date("2025-04-01T00:00Z").toString();
  const april3 = new Date("2025-04-03T00:00Z").toString();
  const may10 = new Date("2025-05-10T00:00Z").toString();
  const may30 = new Date("2025-05-30T00:00Z").toString();
  const june10 = new Date("2025-06-10T00:00Z").toString();
  const june20 = new Date("2025-06-20T23:59Z").toString();
  const june22 = new Date("2025-06-22T00:00Z").toString();
  const june26 = new Date("2025-06-26T00:00Z").toString();
  const july03 = new Date("2025-07-03T23:59Z").toString();

  test("Subscription Feb 20-22: returns only february items", async () => {
    const where = buildEntitlementWhere({
      history: [
        { type: "start", date: feb20, tierId: "tier1" },
        { type: "end", date: feb22, tierId: "tier1" },
      ],
    } as PledgeData);

    const returned = await prismaMock.item.findMany({ where: { status: "published", OR: where } });

    expect(returned.length).toBe(1);
    expect(returned[0]?.title).toBe("Test item February 2025");
  });

  test("Subscription March 20-30: returns march and feb items", async () => {
    const where = buildEntitlementWhere({
      history: [
        { type: "start", date: march20, tierId: "tier1" },
        { type: "end", date: march30, tierId: "tier1" },
      ],
    } as PledgeData);

    const returned = await prismaMock.item.findMany({ where: { status: "published", OR: where } });

    expect(returned.length).toBe(2);
    expect(returned[0]?.title).toBe("Test item February 2025");
    expect(returned[1]?.title).toBe("Test item March");
  });

  test("Subscription April 1-3: returns only april (and march) items", async () => {
    const where = buildEntitlementWhere({
      history: [
        { type: "start", date: april1, tierId: "tier1" },
        { type: "end", date: april3, tierId: "tier1" },
      ],
    } as PledgeData);

    const returned = await prismaMock.item.findMany({ where: { status: "published", OR: where } });

    expect(returned.length).toBe(2);
    expect(returned[0]?.title).toBe("Test item March");
    expect(returned[1]?.title).toBe("Test item April");
  });

  test("Subscription May 10-30 returns only may (and april) items", async () => {
    const where = buildEntitlementWhere({
      history: [
        { type: "start", date: may10, tierId: "tier1" },
        { type: "end", date: may30, tierId: "tier1" },
      ],
    } as PledgeData);

    const returned = await prismaMock.item.findMany({ where: { status: "published", OR: where } });

    expect(returned.length).toBe(3);
    expect(returned[0]?.title).toBe("Test item April");
    expect(returned[1]?.title).toBe("Test item only May tier 1");
    expect(returned[2]?.title).toBe("Test item only May 2");
  });

  test("Subscription May 30-Jun 10 returns only april, may and june items", async () => {
    const where = buildEntitlementWhere({
      history: [
        { type: "start", date: may30, tierId: "tier1" },
        { type: "end", date: june10, tierId: "tier1" },
      ],
    } as PledgeData);

    const returned = await prismaMock.item.findMany({ where: { status: "published", OR: where } });

    expect(returned.length).toBe(4);
    expect(returned[0]?.title).toBe("Test item April");
    expect(returned[1]?.title).toBe("Test item only May tier 1");
    expect(returned[2]?.title).toBe("Test item only May 2");
    expect(returned[3]?.title).toBe("Test item only Jun 2");
  });

  test("Subscription Jun 10-20 returns only may", async () => {
    const where = buildEntitlementWhere({
      history: [
        { type: "start", date: june10, tierId: "tier1" },
        { type: "end", date: june20, tierId: "tier1" },
      ],
    } as PledgeData);

    const returned = await prismaMock.item.findMany({ where: { status: "published", OR: where } });

    expect(returned.length).toBe(3);
    expect(returned[0]?.title).toBe("Test item only May tier 1");
    expect(returned[1]?.title).toBe("Test item only May 2");
    expect(returned[2]?.title).toBe("Test item only Jun 2");
  });

  test("Subscription July 3 to now: returns july and June", async () => {
    const where = buildEntitlementWhere({
      history: [{ type: "start", date: july03, tierId: "tier1" }],
    } as PledgeData);

    const returned = await prismaMock.item.findMany({ where: { status: "published", OR: where } });

    expect(returned.length).toBe(2);
    expect(returned[0]?.title).toBe("Test item only Jun 2");
    expect(returned[1]?.title).toBe("Test item only July 22");
  });

  // test("Subscription with jun july timeframes: returns multiple", async () => {
  //   const where = buildEntitlementWhere({
  //     history: [
  //       { type: "start", date: june22, tierId: "tier1" },
  //       { type: "end", date: june26, tierId: "tier1" },
  //       { type: "start", date: july03, tierId: "tier1" },
  //     ],
  //   } as PledgeData);

  //   const returned = await prismaMock.item.findMany({ where: { status: "published", OR: where } });

  //   expect(returned.length).toBe(2);
  //   expect(returned[0]?.title).toBe("Test item only Jun 2");
  //   expect(returned[1]?.title).toBe("Test item only July 22");
  // });
});
