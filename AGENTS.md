# Neweb development

- Begin with the existing scene-driven TypeScript engine and its playground.
- Use the pinned maintenance tools via `deno task --config tools/maintenance.json --cwd .`.
- View the next Plantool ticket/context, claim ready leaves, and record precise
  acceptance evidence. Verify current Git revision and keep the plan in Git.
- Preserve the original scene/engine semantics; avoid speculative rewriting.
- Use Deno-first, strict TypeScript for new code; pin dependencies and scope
  permissions. Do not run legacy `-A` scripts or publicly expose the editor/RPC
  before the local trust boundary has been verified.
- Keep old UI experiments as reference until a canonical editor is determined.
- Use seed checks for import integrity only, actual tests for runtime behavior.
- Architecture/quality findings are advisory and may be incomplete due to the
  original external import map. Do not publish raw context packs.
- Use separate branch, reviewed changes and exact CI. Never add private sample
  data, raw archives, credentials or generated cache to Git or Pages.
- No license selection or public app hosting without the owner's decision.
