import { useEffect, useRef, useState } from "react";
import type { Dispatch, SetStateAction } from "react";
import {
  ArrowDownLeft,
  ArrowRight,
  Banknote,
  CalendarDays,
  ChartNoAxesColumnIncreasing,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  Landmark,
  ListFilter,
  Pencil,
  Plus,
  Receipt,
  ShieldCheck,
  Target,
  Trash2,
  WalletCards,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { categories } from "@/lib/pocketvault/categories";
import type { Wallet } from "@/lib/pocketvault/model";
import {
  entryMetrics,
  entryName,
  fieldsFor,
  mergePlan,
  planOverview,
  topicOrder,
  topics,
  validAnswer,
  type Answers,
  type PlanEntry,
  type Topic,
} from "@/lib/pocketvault/planner";

const icons = {
  income: Banknote,
  bills: Receipt,
  budgets: ListFilter,
  goals: Target,
  debts: CreditCard,
  accounts: Landmark,
  investments: ChartNoAxesColumnIncreasing,
  emergency: ShieldCheck,
  reserves: CalendarDays,
};
const currencyAmount = (currency: string, amount: number) =>
  currency + " " + amount.toLocaleString(undefined, { maximumFractionDigits: 2 });
type Editor = { topic: Topic; guided: boolean; entry?: PlanEntry };
type Props = {
  initialSection?: Topic | null;
  storage?: "guest" | "account" | "preview";
  wallet: Wallet;
  setWallet: Dispatch<SetStateAction<Wallet>>;
  close: () => void;
};

export function MoneyPlan({ wallet, setWallet, close, initialSection = null, storage = "guest" }: Props) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [section, setSection] = useState<Topic | null>(initialSection);
  const [editor, setEditor] = useState<Editor | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [currency, setCurrency] = useState(wallet.currency);
  useEffect(() => {
    const heading = headingRef.current;
    if (heading) {
      heading.closest('[role="dialog"]')?.scrollTo?.({ top: 0 });
      heading.focus({ preventScroll: true });
    }
  }, [editor, section]);
  const rows = wallet.plan.filter((e) => !e.deleted);
  const currencies = [...new Set([wallet.currency, ...rows.map((e) => e.currency)])];
  const totals = planOverview(rows, currency);
  const nextDates = rows
    .filter(
      (e) =>
        e.answers["due"] &&
        e.currency === currency &&
        ["income", "bills", "debts", "reserves"].includes(e.topic),
    )
    .sort((a, b) => a.answers["due"]!.localeCompare(b.answers["due"]!));
  function guidedEditor(topic: Topic): Editor {
    const entry = rows.find((e) => e.topic === topic);
    return entry ? { topic, guided: true, entry } : { topic, guided: true };
  }
  function advance(entry: PlanEntry | null, finish: boolean) {
    if (!editor) return;
    const next = topicOrder[topicOrder.indexOf(editor.topic) + 1] ?? null;
    setWallet((s) => ({
      ...s,
      plan: entry ? mergePlan([entry], s.plan) : s.plan,
      planNext: editor.guided ? (finish && !entry ? editor.topic : next) : s.planNext,
    }));
    setEditor(editor.guided && next && !finish ? guidedEditor(next) : null);
  }
  function remove(entry: PlanEntry) {
    const deleted = {
      ...entry,
      deleted: true,
      answers: {},
      updatedAt: Math.max(Date.now(), entry.updatedAt + 1),
    };
    setWallet((s) => ({ ...s, plan: mergePlan([deleted], s.plan) }));
    setDeleting(null);
  }
  const heading = editor
    ? topics[editor.topic].title
    : section
      ? topics[section].title
      : "Your money plan";
  const description = editor
    ? topics[editor.topic].hint
    : section
      ? topics[section].hint
      : "Start with one money question, or choose an area to explore.";
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) close();
      }}
    >
      <DialogContent className="modal-content plan-dialog">
        <header className="plan-heading">
          {(section || editor) && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                if (editor) setEditor(null);
                else setSection(null);
                setDeleting(null);
              }}
            >
              <ChevronLeft />
              Back
            </Button>
          )}
          <DialogTitle ref={headingRef} tabIndex={-1} className="font-display text-2xl">
            {heading}
          </DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </header>
        {editor ? (
          <PlanForm
            key={editor.entry?.id ?? editor.topic}
            editor={editor}
            wallet={wallet}
            save={advance}
          />
        ) : section ? (
          <>
            <Button variant="vault" onClick={() => setEditor({ topic: section, guided: false })}>
              <Plus />
              Add entry
            </Button>
            {!rows.some((e) => e.topic === section) && (
              <p className="plan-empty">
                Your first entry can be as simple as a name or an amount.
              </p>
            )}
            {rows
              .filter((e) => e.topic === section)
              .map((e) => (
                <article className="plan-record" key={e.id}>
                  <div className="flex items-center justify-between gap-2">
                    <h3>{entryName(e)}</h3>
                    <span className="plan-currency">{e.currency}</span>
                  </div>
                  <dl className="plan-answers">
                    {fieldsFor(e.topic)
                      .filter((f) => e.answers[f.key] && f.key !== "name")
                      .map((f) => (
                        <div key={f.key}>
                          <dt>{f.label}</dt>
                          <dd>{e.answers[f.key]}</dd>
                        </div>
                      ))}
                  </dl>
                  <dl className="plan-metrics">
                    {entryMetrics(e, wallet.expenses, wallet.currency, wallet.day).map((m) => (
                      <div key={m.label}>
                        <dt>{m.label}</dt>
                        <dd>
                          {m.unit
                            ? m.value.toLocaleString(undefined, { maximumFractionDigits: 2 }) +
                              " " +
                              m.unit
                            : currencyAmount(e.currency, m.value)}
                        </dd>
                      </div>
                    ))}
                  </dl>
                  {e.topic === "debts" &&
                    e.answers["apr"] &&
                    e.answers["payment"] &&
                    Number(e.answers["balance"]) > 0 &&
                    Number(e.answers["payment"]) <=
                      (Number(e.answers["balance"]) * Number(e.answers["apr"])) / 1200 && (
                      <p className="text-sm text-warning">
                        This payment does not reduce the balance at the entered rate.
                      </p>
                    )}
                  {e.topic === "debts" && (
                    <p className="text-xs text-muted-foreground">
                      Estimate assumes a fixed APR, monthly interest, and no fees or new borrowing.
                    </p>
                  )}
                  <div className="flex flex-wrap gap-2">
                    {deleting === e.id ? (
                      <>
                        <Button size="sm" variant="destructive" onClick={() => remove(e)}>
                          Confirm removal
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => setDeleting(null)}>
                          Cancel
                        </Button>
                      </>
                    ) : (
                      <>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setDeleting(null);
                            setEditor({ topic: section, entry: e, guided: false });
                          }}
                        >
                          <Pencil />
                          Edit
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => setDeleting(e.id)}>
                          <Trash2 />
                          Remove
                        </Button>
                      </>
                    )}
                  </div>
                </article>
              ))}
          </>
        ) : (
          <>
            <div className="plan-summary">
              <div>
                <span>
                  <ArrowDownLeft size={16} />
                  Monthly cash flow
                </span>
                <strong>
                  {totals.flow === null ? "—" : currencyAmount(currency, totals.flow)}
                </strong>
                <p>Listed income less bills and debt payments.</p>
              </div>
              <div>
                <span>
                  <WalletCards size={16} />
                  Tracked net worth
                </span>
                <strong>
                  {totals.worth === null ? "—" : currencyAmount(currency, totals.worth)}
                </strong>
                <p>Listed assets and investments less debt balances.</p>
              </div>
            </div>
            {currencies.length > 1 && (
              <label className="form-label">
                Totals currency
                <select
                  className="form-input"
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                >
                  {currencies.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </label>
            )}
            <p className="text-xs text-muted-foreground">
              A dash means there are no entries for that total or a figure is missing. Totals use
              only the amounts you list.
            </p>
            <Button
              variant="vault"
              onClick={() => setEditor(guidedEditor(wallet.planNext ?? "income"))}
            >
              {wallet.planNext === null
                ? "Restart guided questions"
                : wallet.planNext === "income"
                  ? "Guide me through my finances"
                  : "Continue guided questions"}
              <ArrowRight />
            </Button>
            <div className="plan-topics">
              {topicOrder.map((t) => {
                const Icon = icons[t],
                  count = rows.filter((e) => e.topic === t).length;
                return (
                  <button type="button" key={t} onClick={() => setSection(t)}>
                    <Icon size={19} />
                    <span>
                      {topics[t].title}
                      {count > 0 && (
                        <small>
                          {count} {count === 1 ? "entry" : "entries"}
                        </small>
                      )}
                    </span>
                    <ChevronRight size={14} />
                  </button>
                );
              })}
            </div>
            {nextDates.length > 0 && (
              <section className="plan-record">
                <h3>Payment dates</h3>
                <p className="text-xs text-muted-foreground">
                  Dates you entered. Update the next date after each payment.
                </p>
                <ul className="plan-dates">
                  {nextDates.map((e) => (
                    <li key={e.id}>
                      <button
                        onClick={() => {
                          setSection(e.topic);
                          setEditor({ topic: e.topic, entry: e, guided: false });
                        }}
                      >
                        {entryName(e)}
                      </button>
                      <time dateTime={e.answers["due"]}>
                        {e.answers["due"]! < wallet.day ? "Past · " : ""}
                        {e.answers["due"]}
                      </time>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </>
        )}
        <p className="text-xs text-muted-foreground">
          {storage === "account"
            ? "Saved on this device and included in your account backup. Project administrators can read backed-up entries."
            : storage === "guest"
              ? "Guest entries are saved in this browser. Signing in includes them in your account backup, which project administrators can read."
              : "Preview entries last until you reload or close this page."}
        </p>
      </DialogContent>
    </Dialog>
  );
}

function PlanForm({
  editor,
  wallet,
  save,
}: {
  editor: Editor;
  wallet: Wallet;
  save: (entry: PlanEntry | null, finish: boolean) => void;
}) {
  const [answers, setAnswers] = useState<Answers>({ ...editor.entry?.answers });
  const [error, setError] = useState("");
  const fields = fieldsFor(editor.topic);
  const currency = editor.entry?.currency ?? wallet.currency;
  function submit(finish: boolean) {
    const clean: Answers = {};
    for (const field of fields) {
      const value = answers[field.key]?.trim();
      if (!value) continue;
      if (!validAnswer(field, value)) {
        setError("Check this answer: " + field.label);
        document.getElementById("plan-" + field.key)?.focus();
        return;
      }
      clean[field.key] = value;
    }
    if (!Object.keys(clean).length) {
      if (editor.guided && !editor.entry) {
        save(null, finish);
        return;
      }
      setError("Enter one answer to save this entry. You can leave the other questions blank.");
      return;
    }
    save(
      {
        id: editor.entry?.id ?? crypto.randomUUID(),
        topic: editor.topic,
        currency,
        answers: clean,
        updatedAt: Math.max(Date.now(), (editor.entry?.updatedAt ?? 0) + 1),
        deleted: false,
      },
      finish,
    );
  }
  return (
    <form
      className="plan-form"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        submit(false);
      }}
    >
      <p className="text-xs text-muted-foreground">
        {editor.guided && (
          <>
            Section {topicOrder.indexOf(editor.topic) + 1} of {topicOrder.length}.{" "}
          </>
        )}
        Every question is optional. Enter amounts in {currency}.
      </p>
      {editor.topic === "income" &&
        currency === wallet.currency &&
        wallet.profile.monthlyIncome !== null && (
          <Button
            type="button"
            variant="outline"
            onClick={() =>
              setAnswers((a) => ({
                ...a,
                amount: String(wallet.profile.monthlyIncome),
                frequency: "Monthly",
              }))
            }
          >
            Use monthly income from Settings
          </Button>
        )}
      {editor.topic === "emergency" &&
        currency === wallet.currency &&
        wallet.profile.fixedCosts !== null && (
          <Button
            type="button"
            variant="outline"
            onClick={() =>
              setAnswers((a) => ({ ...a, essentials: String(wallet.profile.fixedCosts) }))
            }
          >
            Use essential costs from Settings
          </Button>
        )}
      {fields.map((f) => {
        const id = "plan-" + f.key,
          value = answers[f.key] ?? "";
        const update = (value: string) => {
          setAnswers((a) => ({ ...a, [f.key]: value }));
          setError("");
        };
        return (
          <div key={f.key}>
            <label htmlFor={id} className="form-label">
              {f.label}
            </label>
            {f.kind === "choice" || f.kind === "category" ? (
              <select
                className="form-input"
                id={id}
                value={value}
                onChange={(e) => update(e.target.value)}
              >
                <option value="">Skip this question</option>
                {(f.kind === "category"
                  ? [
                      ...new Set([
                        ...categories.map((c) => c.name),
                        ...wallet.customCategories,
                        ...(value ? [value] : []),
                      ]),
                    ]
                  : f.options
                )?.map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            ) : (
              <input
                id={id}
                className="form-input"
                type={f.kind === "date" ? "date" : "text"}
                inputMode={f.kind === "amount" ? "decimal" : "text"}
                maxLength={f.kind === "amount" ? 20 : 80}
                value={value}
                placeholder="Optional"
                onChange={(e) => update(e.target.value)}
              />
            )}
          </div>
        );
      })}
      {error && (
        <p className="text-sm text-warning" role="alert">
          {error}
        </p>
      )}
      <div className="plan-actions">
        <Button variant="vault" type="submit">
          {editor.guided && editor.topic !== topicOrder.at(-1) ? "Save & continue" : "Save entry"}
          <ArrowRight />
        </Button>
        {editor.guided && (
          <>
            <Button type="button" variant="outline" onClick={() => save(null, false)}>
              Skip section
            </Button>
            <Button type="button" variant="ghost" onClick={() => submit(true)}>
              Save & finish later
            </Button>
          </>
        )}
      </div>
    </form>
  );
}
