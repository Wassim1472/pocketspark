<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

- Keep financial calculations and state transitions in a pure domain module with focused tests, so UI changes cannot alter budget rules silently.
- Hydrate local spending state after mounting and persist only after hydration, preventing SSR mismatches and accidental data overwrites.
- Keep all four app tabs within the index experience and use accessible dialogs for logging and settings, preserving the offline single-screen workflow.

- Extend the existing version-one device wallet with defaulted fields on read rather than changing its storage key, so upgrades preserve offline history.
- Keep behavioral-finance presentation in focused panels using the pure wallet model, so check-ins, impulse claims and derived metrics share tested rules.
- Keep optional account sessions in one root provider, and authenticate every server function independently; route gating alone cannot protect RPC data.
- Sync wallet snapshots and normalized rows atomically with revision checks; isolate account caches from guest wallets to prevent cross-account data exposure.
- Store privileged roles separately and grant Founder access only after verified email ownership; trial and Pro changes are server-authorized.
- Keep glass surfaces token-based and depth motion in a presentation-only hook using individual CSS rotation, so reveal transforms and wallet behavior remain unchanged.
