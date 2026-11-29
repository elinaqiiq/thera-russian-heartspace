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

## Project architecture
- Apply the browser theme through a synchronous root-head script and semantic CSS tokens; hydrate controls afterwards to avoid a wrong-theme first paint.
- Keep sleep and food journals in separate owner-only tables accessed through authenticated server functions with private no-store; never add them to registry exports or AI context.
- Keep public content in separate TanStack leaf routes and shared navigation in the root shell so each page has its own URL and metadata.
- Embed the existing hosted conversation in an iframe with a permanent external fallback link; do not proxy conversations or copy them into booking data.
- Keep service availability in a shared browser-safe module; booking stays unavailable until confirmed specialist data and a real submission destination exist.
- Keep breathing timing and questionnaire scoring in browser-safe wellbeing utilities with tests; run practices and transient questionnaire answers locally without saving health responses.
- Keep every specialist ever listed in the shared directory with a bookable flag; public lists and new requests use bookable ones only, history labels use the full directory, so past requests never lose their specialist.
- Anonymous feedback is insert-only for visitors; owners read it through a security-definer function gated by the existing registry admin table, never by plain sign-in.
