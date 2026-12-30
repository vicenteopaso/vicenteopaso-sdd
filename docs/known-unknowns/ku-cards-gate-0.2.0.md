# Update the KU Cards gate to v0.2.0

## Known unknowns

### KU-14 What did you assume and never check?

I assumed that the code behind the `v0.2.0` tag does what its changelog says. I read the changelog and compared the templates between the two tags, but I did not review the action's source, which runs here with `pull-requests: write`.

### KU-08 What does the pipeline no longer stop?

The new pin in `.github/workflows/ku-cards.yml` is more lenient, going by the changelog. A repeated ledger answer of eight words or fewer now passes, and KU-01, KU-10 and KU-13 ask in fewer cases. The mode is still `block`.

### KU-11 What happens at ten times the load?

The `concurrency` group still separates pull requests by number, so more of them means more runs side by side, and a newer push cancels the older run of the same one. The `github.ref` fallback is not used by this workflow, which only triggers on `pull_request`.

### KU-18 Which instruction did you not follow, and why?

I was asked to write `docs/known-unknowns` wherever the two copied files name the folder. In `.github/ku-cards.md` I left "`known-unknowns` for `true`" as it is, because it names the gate's default folder and changing it would make the sentence wrong.

### KU-16 What did you add that nobody asked for?

Nothing beyond the pin, the group, the schema URL, the two copied files, the pointer sentence and this ledger entry.

### KU-24 What does this make slower, larger or harder?

The new pointer in `.github/copilot-instructions.md` sends an assistant to the cards file before every push, not only when it edits a description, so follow-up pushes take a little more work. I did not time the new check against the old one.
