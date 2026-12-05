import { describe, expect, it } from "vitest";
import { initialWallet, readWallet, rollover } from "./model";
import {
  entryMetrics,
  fieldsFor,
  mergePlan,
  planOverview,
  readPlan,
  type Answers,
  type PlanEntry,
  type Topic,
} from "./planner";
const row = (topic: Topic, answers: Answers, id = topic as string): PlanEntry => ({
  id,
  topic,
  answers,
  currency: "$",
  updatedAt: 1,
  deleted: false,
});
const metrics = (entry: PlanEntry) =>
  Object.fromEntries(entryMetrics(entry, [], "$", "2026-12-05").map((m) => [m.label, m.value]));
describe("optional finance plan", () => {
  it("keeps the existing wallet when a stored plan is absent or partially invalid", () => {
    const wallet = { ...initialWallet(), budget: 2100 };
    const { plan, planNext, ...old } = wallet;
    expect(readWallet(JSON.stringify(old))).toMatchObject({
      plan: [],
      planNext: "income",
      budget: 2100,
    });
    expect(
      readPlan([
        null,
        {},
        row("income", { name: "Side job", amount: "-7", frequency: "sometimes" }),
      ]),
    ).toEqual([row("income", { name: "Side job" })]);
  });
  it("keeps unknown amounts distinct from explicitly entered zero", () => {
    expect(planOverview([row("accounts", { name: "Cash" })], "$").worth).toBeNull();
    expect(planOverview([row("accounts", { balance: "0" })], "$").worth).toBe(0);
    expect(metrics(row("goals", { target: "100" }))).toEqual({});
  });
  it("validates real calendar dates, positive bounds and optional fields", () => {
    const inputs = { name: "Rent", due: "2026-02-31", amount: "1e50", autopay: "Maybe" };
    expect(readPlan([row("bills", inputs)])[0]?.answers).toEqual({ name: "Rent" });
    expect(fieldsFor("bills").length).toBe(6);
  });
  it("distinguishes biweekly and twice-monthly pay and avoids adding savings goals to assets", () => {
    const pay = row("income", { amount: "1200", frequency: "Every two weeks" });
    const bills = row("bills", { amount: "120", frequency: "Yearly" });
    const debt = row("debts", { payment: "90", balance: "250" });
    const others = [
      row("accounts", { balance: "1000" }),
      row("investments", { value: "500" }),
      row("goals", { saved: "100" }),
    ];
    expect(planOverview([pay, bills, debt, ...others], "$")).toEqual({ flow: 2500, worth: 1250 });
    expect(metrics(row("income", { amount: "1200", frequency: "Twice a month" }))).toEqual({
      "Monthly equivalent": 2400,
    });
  });
  it("excludes other currencies, deleted records and unknown inputs from aggregates", () => {
    expect(
      planOverview(
        [
          { ...row("accounts", { balance: "120" }), currency: "LBP" },
          { ...row("accounts", { balance: "100" }), deleted: true },
        ],
        "$",
      ).worth,
    ).toBeNull();
    expect(
      planOverview(
        [row("income", { amount: "5" }), row("bills", { amount: "100", frequency: "Monthly" })],
        "$",
      ).flow,
    ).toBeNull();
  });
  it("filters category spending by month, category and recorded currency", () => {
    const entry = row("budgets", { category: "Food", limit: "50" });
    const spend = { day: "2026-12-01", category: "Food", amount: 65, currency: "$" };
    const expenses = [
      spend,
      { ...spend, currency: "LBP" },
      { ...spend, day: "2026-11-30" },
      { ...spend, category: "Rent" },
    ];
    expect(entryMetrics(entry, expenses, "LBP", "2026-12-05")).toEqual([
      { label: "Logged this month", value: 65 },
      { label: "Over budget", value: 15 },
    ]);
  });
  it("handles zero-interest debt and payments that cannot cover interest", () => {
    expect(
      metrics(row("debts", { balance: "1000", apr: "0", payment: "100" }))["Est. payoff time"],
    ).toBe(10);
    expect(
      metrics(row("debts", { balance: "1000", apr: "12", payment: "10" }))["Est. payoff time"],
    ).toBeUndefined();
    expect(
      metrics(row("debts", { balance: "1000", apr: "12", payment: "100" }))["Est. payoff time"],
    ).toBe(11);
  });
  it("derives goal progress, deadline savings and emergency coverage without dividing by zero", () => {
    expect(
      metrics(
        row("goals", { target: "900", saved: "300", due: "2026-12-15", contribution: "200" }),
      ),
    ).toEqual({
      "Still to save": 600,
      Funded: (300 / 900) * 100,
      "At planned pace": 3,
      "Daily amount to target date": 60,
    });
    expect(
      metrics(row("reserves", { saved: "100", target: "200", due: "2026-12-05" })),
    ).not.toHaveProperty("Daily amount to target date");
    expect(metrics(row("emergency", { saved: "600", essentials: "300", months: "4" }))).toEqual({
      "Essentials covered": 2,
      "Target reserve": 1200,
      "Still to save": 600,
    });
  });
  it("keeps the newer offline edit or deletion and preserves independent entries", () => {
    const old = row("investments", { value: "200" });
    const removed = { ...old, updatedAt: 3, deleted: true, answers: {} };
    const cash = row("accounts", { balance: "100" });
    expect(mergePlan([old, cash], [removed])).toEqual([removed, cash]);
    expect(mergePlan([removed], [old])).toEqual([removed]);
    expect(readPlan([{ ...removed, answers: { name: "Old personal data" } }])).toEqual([removed]);
  });
  it("does not credit sample allowances as money saved during skipped setup", () => {
    const sample = { ...initialWallet(), onboarded: true, sampleBudget: true };
    expect(rollover(sample)).toMatchObject({ deposits: [], xp: 0, coins: 0 });
  });
});
