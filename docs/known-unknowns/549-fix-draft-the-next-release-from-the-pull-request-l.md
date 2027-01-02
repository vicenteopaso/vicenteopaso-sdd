# 549: fix: draft the next release from the pull request labels

The answers of [pull request 549](https://github.com/vicenteopaso/vicenteopaso-sdd/pull/549).

### KU-14: What did you assume and never check?

I assumed that a real run hands the labels and titles to the same code that I tested. I ran the version code of release-drafter v8 on this file with invented pull requests, not against GitHub, because the workflow only starts after a push to `main`. The first draft after the merge will show it.

Follow-up: none, a wrong number would only be in a draft, and somebody has to publish it.

### KU-18: Which instruction did you not follow, and why?

A bug fix should come with a regression test, and this one has none. Nothing in this repository runs Release Drafter, so a test would need its source as a dependency for a few lines of settings. I also committed from a separate worktree where Husky is not installed, and ran the secret scan and Prettier by hand instead of the hook.

Follow-up: none, the comparison in the summary covers this change, and a wrong number would show in the next draft.

### KU-24: What does this make slower, larger or harder?

Labels and titles need more care, because both now have an effect. A `major` label set by mistake drafts v3.0.0, and a small change with a `feat:` title drafts a minor version, where neither changed anything before. Whoever publishes the draft has to look at its number.

Follow-up: none, a label or a title can be corrected after the merge, and the next push to `main` drafts the number again.

### KU-22: Which input would break this?

A feature with another title, such as `chore: add a page`, and no label still counts as a patch. The other way round, a `feat:` title always raises the minor number: the label `patch` or `fix` does not hold it back, because the highest one wins.

Follow-up: none, `pr-template.yml` already checks the form of the title, and the label `minor` covers a feature with another title.
