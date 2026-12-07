# Count project guidance

## Working with Gene

- This is Gene's Count project. The React frontend lesson advances the existing Count application and its eventual AWS deployment; local work is a development and verification step toward that goal.
- For frontend lessons, consult [Gene's Count React frontend roadmap](https://docs.google.com/document/d/1HqCqbx8zI_SnytESVXQvRZ8xcrXDLk7UpHk5vlTY9ik). Gene had the roadmap created for this project; do not attribute it to Dom. Follow Gene's current direction when it changes the priority or scope.
- Before suggesting a next step, inspect the relevant current code and established progress. Check the visible editor when needed, including unsaved changes if accessible; distinguish it from the saved file. If the current state cannot be verified, say so. Do not ask Gene to repeat completed work.
- Explain the purpose and effect of a change, its exact location, and unfamiliar terms before asking Gene to make it. Connect each step to the roadmap and let him do the hands-on work in manageable pieces unless he asks the agent to make the change.
- When Gene asks about a specific line or concept, answer that question directly and follow his pace. Do not skip the roadmap's user-facing goals to take a convenient shortcut without explaining and agreeing on the change in approach.

## Project and deployment

- Preserve Gene's existing changes and untracked files. Inspect the working tree and relevant code before edits.
- Distinguish local source, local runtime, CI, published container images, and the deployed AWS service. Verify the applicable environment before reporting an outcome; a local success does not prove AWS was updated.
- Explain where addresses run and which environment they target. Do not treat localhost configuration as the production frontend configuration; inspect the actual hosting and auth setup before deciding production origins.
- Avoid exposing secrets or committing environment files. Inspect endpoint behavior before requests that could change data.
- [docs/AGENTS.template.md](docs/AGENTS.template.md) is a proposed deployment workflow, not an adopted policy. Consult it when planning a release, but do not silently treat the entire draft as approved.
