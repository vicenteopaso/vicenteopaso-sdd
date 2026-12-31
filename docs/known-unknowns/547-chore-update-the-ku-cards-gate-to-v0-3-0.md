# 547: chore: update the KU Cards gate to v0.3.0

The answers of [pull request 547](https://github.com/vicenteopaso/vicenteopaso-sdd/pull/547).

### KU-14: What did you assume and never check?

I assumed that Claude Code picks up the new `AGENTS.md` now that `CLAUDE.md` is gone. Its documentation says so from version 2.1.277, and 2.1.358 is installed here. My own test in a throwaway folder settled nothing: a `CLAUDE.md` in the same place was not picked up either.

Follow-up: none, `.github/copilot-instructions.md` and the pull request template name the same file, and the check asks the questions whatever the agent has read.

### KU-05: Who can do something now that they could not do before?

`vicenteopaso/ku-cards-gate/save` gets `contents: write` and `pull-requests: write` in `.github/workflows/ku-cards-save.yml`. It runs after a push to `main` or when somebody starts it by hand, checks out nothing, and is pinned to a commit. I read the source of the save action, but not every module that it loads.

### KU-08: What does the pipeline no longer stop?

`pr-template-check` in `.github/workflows/pr-template.yml` no longer looks at the title and sections of a pull request from the branch `ku-cards/entries` in this repository. Anyone with write access could use that branch name to avoid it. It is not one of the required checks, and those still run.

### KU-11: What happens at ten times the load?

`timeout-minutes: 10` limits one save run. There is no concurrency group on purpose, so ten merges in a row start ten runs that retry when another was faster. The tests of the gate cover that with a fake repository, and I ran them, but nothing here has tried it on the real GitHub.

Follow-up: none, a run that fails can be started again by hand with the number of the pull request, so no answer is lost.

### KU-22: Which input would break this?

A merge whose commit message tells GitHub to skip workflows: the save run never starts, and the answers stay only in the description. A description that holds a known kind of key also stops the save, on purpose. In both cases somebody can start the workflow by hand.

Follow-up: none, `README.md` in this pull request describes that manual start.

### KU-23: What did you look up, and what did you only remember?

I looked up the changelog, the configuration page and the templates of v0.3.0, the rules for `main`, the Actions settings of this repository, and when Claude Code reads `AGENTS.md`. I relied on memory for how GitHub evaluates the `if` in `pr-template.yml`: I only checked that the file is valid YAML.
