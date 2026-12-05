import { useState } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MoneyPlan } from "./money-plan";
import { initialWallet } from "@/lib/pocketvault/model";
import { topicOrder } from "@/lib/pocketvault/planner";

function TestWallet() {
  const [wallet, setWallet] = useState(initialWallet);
  return <MoneyPlan wallet={wallet} setWallet={setWallet} close={() => {}} />;
}

afterEach(cleanup);
describe("guided questions", () => {
  it("can skip every section and restart without creating financial records", () => {
    render(<TestWallet />);
    fireEvent.click(screen.getByRole("button", { name: "Guide me through my finances" }));
    for (const _topic of topicOrder)
      fireEvent.click(screen.getByRole("button", { name: "Skip section" }));
    expect(screen.getByRole("button", { name: "Restart guided questions" })).toBeInTheDocument();
    expect(screen.getAllByText("—")).toHaveLength(2);
    expect(screen.queryByText("1 entry")).not.toBeInTheDocument();
  });
  it("saves a single optional answer, then resumes from the following section", () => {
    render(<TestWallet />);
    fireEvent.click(screen.getByRole("button", { name: "Guide me through my finances" }));
    fireEvent.change(screen.getByLabelText("What do you call this income source?"), {
      target: { value: "Weekend work" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Save & finish later" }));
    expect(screen.getByRole("button", { name: "Income 1 entry" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Continue guided questions" }));
    expect(screen.getByRole("heading", { name: "Bills & subscriptions" })).toBeInTheDocument();
  });
});
