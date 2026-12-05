# PocketSpark

A daily spending wallet with an optional personal finance planner. Use the existing GitHub repository and VS Code for local development. The app keeps its existing Supabase account integration.

## Run it locally

Open this folder in VS Code. In the integrated terminal, run the following commands with Node.js 24 and npm installed.

```sh
npm ci
npm run dev
```

Open the local URL printed in the terminal. Choose **Skip setup for now** to explore the sample daily budget, or set a budget in your currency. Open **Today → Open money plan** to add income, bills, budgets, goals, debts, assets, investments, emergency savings or annual reserves. Choose a topic directly or use the optional guided questions.

Guest entries persist in that browser. Signing in transfers a guest wallet to the account for backup. The committed Supabase configuration gives project administrators access to backed-up profile snapshots, including planner entries. For a release, check sign-in, backup and sign-out using two test accounts on a staging Supabase project with the intended database policies.

## Check a change

```sh
npm test
npx tsc --noEmit
npm run build
```

The finance calculations and data upgrades live in `src/lib/pocketvault`. The planner interface lives in `src/components/pocketvault/money-plan.tsx`. The next feature groups and the questions that would support each one are in [the roadmap](roadmap.md).
