// Amounts are entered in the wallet currency in use when a record is created.
export type Field = {
  key: string;
  label: string;
  kind: "text" | "amount" | "date" | "choice" | "category";
  options?: readonly string[];
  max?: number;
};
const name = (label: string): Field => ({ key: "name", label, kind: "text" });
const amount = (key: string, label: string, max = 1e12): Field => ({
  key,
  label,
  kind: "amount",
  max,
});
const choice = (key: string, label: string, options: readonly string[]): Field => ({
  key,
  label,
  kind: "choice",
  options,
});
const date = (key: string, label: string): Field => ({ key, label, kind: "date" });
const periods = {
  Weekly: 52,
  "Every two weeks": 26,
  "Twice a month": 24,
  Monthly: 12,
  Quarterly: 4,
  Yearly: 1,
};
const frequency = choice("frequency", "How often?", Object.keys(periods));

export const topics = {
  income: {
    title: "Income",
    hint: "List one source at a time. For variable pay, use a typical amount.",
    fields: [
      name("What do you call this income source?"),
      choice("type", "What kind of income is it?", [
        "Salary",
        "Freelance",
        "Benefits",
        "Pension",
        "Other",
      ]),
      amount("amount", "How much do you receive after deductions?"),
      frequency,
      date("due", "When do you expect the next payment?"),
    ],
  },
  bills: {
    title: "Bills & subscriptions",
    hint: "Add rent, utilities or a renewal. Enter loan payments under Debts.",
    fields: [
      name("Which bill or subscription is this?"),
      choice("type", "What kind of bill is it?", [
        "Essential bill",
        "Subscription",
        "Insurance premium",
        "Other",
      ]),
      amount("amount", "How much is each payment?"),
      frequency,
      date("due", "When is the next payment due?"),
      choice("autopay", "How is it paid?", ["Automatically", "Manually"]),
    ],
  },
  budgets: {
    title: "Category budgets",
    hint: "Compare a monthly limit with expenses you already log in PocketSpark.",
    fields: [
      { key: "category", label: "Which spending category?", kind: "category" } as Field,
      amount("limit", "How much would you like to spend per month?"),
    ],
  },
  goals: {
    title: "Savings goals",
    hint: "Plan one goal and see the gap between your target and what you have saved.",
    fields: [
      name("What are you saving for?"),
      amount("target", "How much do you need?"),
      amount("saved", "How much is set aside already?"),
      amount("contribution", "How much could you add each month?"),
      date("due", "When would you like to reach it?"),
    ],
  },
  debts: {
    title: "Debt payoff",
    hint: "Estimate repayment for one balance using a fixed rate and monthly payments.",
    fields: [
      name("Which debt are you tracking?"),
      choice("type", "What kind of debt?", [
        "Credit card",
        "Personal loan",
        "Student loan",
        "Mortgage",
        "Other",
      ]),
      amount("balance", "How much do you still owe?"),
      amount("apr", "What is the annual interest rate (%)?", 1000),
      amount("payment", "What is your planned monthly payment?"),
      date("due", "When is the next payment due?"),
    ],
  },
  accounts: {
    title: "Cash & other assets",
    hint: "Enter a manual balance. Record investments in Investments and amounts you owe in Debts.",
    fields: [
      name("What nickname would you like to use?"),
      choice("type", "What type of asset is this?", [
        "Cash",
        "Current account",
        "Savings account",
        "Property",
        "Other asset",
      ]),
      amount("balance", "What is its current balance or value?"),
      date("asOf", "When did you check that value?"),
    ],
  },
  investments: {
    title: "Investments & retirement",
    hint: "Use a total for a portfolio or one holding. Count each investment once.",
    fields: [
      name("What investment are you tracking?"),
      choice("type", "What kind of holding?", [
        "Retirement account",
        "Fund or ETF",
        "Shares",
        "Bonds",
        "Other",
      ]),
      amount("value", "What is its current value?"),
      amount("cost", "What is the cost basis of the current holding?"),
      date("asOf", "When was it valued?"),
    ],
  },
  emergency: {
    title: "Emergency fund",
    hint: "Compare your accessible savings with your monthly essentials. This is a savings target, so it adds no assets to net worth.",
    fields: [
      name("What would you like to call this fund?"),
      amount("saved", "How much could you access in an emergency?"),
      amount("essentials", "How much do essentials cost each month?"),
      amount("months", "How many months would you like to cover?", 120),
    ],
  },
  reserves: {
    title: "Taxes & annual costs",
    hint: "Set money aside for a known cost, such as a tax installment, school fees or an insurance renewal.",
    fields: [
      name("What cost are you preparing for?"),
      amount("target", "How much do you expect to pay?"),
      amount("saved", "How much have you set aside?"),
      date("due", "When will you need the money?"),
    ],
  },
} satisfies Record<string, { title: string; hint: string; fields: Field[] }>;

export type Topic = keyof typeof topics;
export const topicOrder = Object.keys(topics) as Topic[];
export type Answers = Record<string, string>;
export type PlanEntry = {
  id: string;
  topic: Topic;
  currency: string;
  answers: Answers;
  updatedAt: number;
  deleted: boolean;
};
type Expense = { day: string; category: string; amount: number; currency?: string };
export const fieldsFor = (topic: Topic): Field[] => topics[topic].fields;

export function validAnswer(field: Field, value: string): boolean {
  if (!value) return true;
  if (field.kind === "choice") return field.options?.includes(value) === true;
  if (field.kind === "amount")
    return /^\d+(\.\d{1,2})?$/.test(value) && Number(value) <= (field.max ?? 1e12);
  if (field.kind === "date") {
    const time = Date.parse(value + "T00:00:00Z");
    return (
      /^\d{4}-\d{2}-\d{2}$/.test(value) &&
      Number.isFinite(time) &&
      new Date(time).toISOString().slice(0, 10) === value
    );
  }
  return value.trim().length > 0 && value.length <= 80;
}

export function readPlan(value: unknown): PlanEntry[] {
  if (!Array.isArray(value)) return [];
  const entries: PlanEntry[] = [];
  for (const item of value) {
    if (
      !item ||
      typeof item.id !== "string" ||
      !item.id ||
      !Object.hasOwn(topics, item.topic) ||
      typeof item.currency !== "string" ||
      !item.currency.trim() ||
      item.currency.length > 8 ||
      !Number.isSafeInteger(item.updatedAt) ||
      item.updatedAt < 0 ||
      !item.answers ||
      typeof item.answers !== "object"
    )
      continue;
    const topic = item.topic as Topic;
    const answers: Answers = {};
    if (!item.deleted)
      for (const field of fieldsFor(topic)) {
        const answer = item.answers[field.key];
        if (typeof answer === "string" && answer && validAnswer(field, answer))
          answers[field.key] = answer;
      }
    if (item.deleted === true || Object.keys(answers).length)
      entries.push({
        id: item.id,
        topic,
        currency: item.currency,
        updatedAt: item.updatedAt,
        deleted: item.deleted === true,
        answers,
      });
  }
  return mergePlan(entries, []);
}

// The newer record wins. A deletion keeps only its ID and metadata so offline devices can reconcile it.
export function mergePlan(preferred: PlanEntry[], incoming: PlanEntry[]): PlanEntry[] {
  const byId = new Map<string, PlanEntry>();
  for (const entry of [...preferred, ...incoming]) {
    const prior = byId.get(entry.id);
    if (
      !prior ||
      entry.updatedAt > prior.updatedAt ||
      (entry.updatedAt === prior.updatedAt && entry.deleted)
    )
      byId.set(entry.id, entry);
  }
  return [...byId.values()];
}
export function contributeToGoal(goal: PlanEntry, amount: string, now: number): PlanEntry {
  if (goal.deleted || goal.topic !== "goals" || !/^\d+(\.\d{1,2})?$/.test(amount)) return goal;
  const cents = Math.round(Number(amount) * 100);
  const total = cents + Math.round(Number(goal.answers['saved'] || 0) * 100);
  if (cents <= 0 || !Number.isSafeInteger(total) || total > 1e14) return goal;
  return {
    ...goal,
    answers: { ...goal.answers, saved: String(total / 100) },
    updatedAt: Math.max(now, goal.updatedAt + 1),
  };
}

export const entryName = (entry: PlanEntry) =>
  entry.answers["name"] ||
  entry.answers["category"] ||
  entry.answers["type"] ||
  topics[entry.topic].title;
const number = (a: Answers, key: string) => (a[key] ? Number(a[key]) : null);
function monthly(a: Answers) {
  const value = number(a, "amount");
  const period = a["frequency"];
  return value !== null && period && Object.hasOwn(periods, period)
    ? (value * periods[period as keyof typeof periods]) / 12
    : null;
}
export type Metric = { label: string; value: number; unit?: string };
export function entryMetrics(
  entry: PlanEntry,
  expenses: Expense[],
  walletCurrency: string,
  today: string,
): Metric[] {
  const a = entry.answers;
  const get = (key: string) => number(a, key);
  const metrics: Metric[] = [];
  const add = (label: string, value: number | null, unit?: string) => {
    if (value !== null && Number.isFinite(value))
      metrics.push(unit ? { label, value, unit } : { label, value });
  };
  switch (entry.topic) {
    case "income":
    case "bills":
      add("Monthly equivalent", monthly(a));
      break;
    case "budgets": {
      if (!a["category"]) break;
      const spent = expenses
        .filter(
          (e) =>
            (e.currency ?? walletCurrency) === entry.currency &&
            e.category === a["category"] &&
            e.day.slice(0, 7) === today.slice(0, 7),
        )
        .reduce((sum, e) => sum + e.amount, 0);
      add("Logged this month", spent);
      const limit = get("limit");
      if (limit !== null)
        add(spent > limit ? "Over budget" : "Left this month", Math.abs(limit - spent));
      break;
    }
    case "goals":
    case "reserves": {
      const target = get("target"),
        saved = get("saved"),
        contribution = get("contribution");
      if (target === null || saved === null) break;
      const gap = Math.max(0, target - saved);
      add("Still to save", gap);
      if (target > 0) add("Funded", Math.min(100, (saved / target) * 100), "%");
      if (contribution !== null && contribution > 0)
        add("At planned pace", Math.ceil(gap / contribution), "months");
      if (a["due"]) {
        const days =
          (Date.parse(a["due"] + "T00:00:00Z") - Date.parse(today + "T00:00:00Z")) / 86400000;
        if (days > 0) add("Daily amount to target date", gap / days);
      }
      break;
    }
    case "debts": {
      const balance = get("balance"),
        apr = get("apr"),
        payment = get("payment");
      add("Outstanding", balance);
      if (balance === null || apr === null || payment === null || balance === 0) break;
      const rate = apr / 1200,
        interest = balance * rate;
      add("Est. first month’s interest", interest);
      if (payment > interest)
        add(
          "Est. payoff time",
          Math.ceil(
            rate === 0 ? balance / payment : -Math.log1p(-interest / payment) / Math.log1p(rate),
          ),
          "months",
        );
      break;
    }
    case "accounts":
      add("Asset value", get("balance"));
      break;
    case "investments": {
      const value = get("value"),
        cost = get("cost");
      add("Market value", value);
      if (value !== null && cost !== null) add("Value less cost basis", value - cost);
      break;
    }
    case "emergency": {
      const saved = get("saved"),
        essentials = get("essentials"),
        months = get("months");
      if (essentials !== null && essentials > 0 && saved !== null)
        add("Essentials covered", saved / essentials, "months");
      if (essentials !== null && months !== null) {
        add("Target reserve", essentials * months);
        if (saved !== null) add("Still to save", Math.max(0, essentials * months - saved));
      }
    }
  }
  return metrics;
}

export function planOverview(entries: PlanEntry[], currency: string) {
  const rows = entries.filter((e) => !e.deleted && e.currency === currency);
  const flowRows = rows.filter((e) => ["income", "bills", "debts"].includes(e.topic));
  const worthRows = rows.filter((e) => ["accounts", "investments", "debts"].includes(e.topic));
  function sum(items: PlanEntry[], get: (e: PlanEntry) => number | null) {
    if (!items.length) return null;
    let total = 0;
    for (const item of items) {
      const amount = get(item);
      if (amount === null) return null;
      total += amount;
    }
    return total;
  }
  const flow = sum(flowRows, (e) => {
    const value = e.topic === "debts" ? number(e.answers, "payment") : monthly(e.answers);
    return value === null || e.topic === "income" ? value : -value;
  });
  const worth = sum(worthRows, (e) => {
    const value = number(e.answers, e.topic === "investments" ? "value" : "balance");
    return value === null || e.topic !== "debts" ? value : -value;
  });
  return { flow, worth };
}
