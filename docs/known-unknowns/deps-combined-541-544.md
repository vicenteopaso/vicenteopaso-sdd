# Bump eight development and runtime dependencies plus minimatch in one pull request

## Known unknowns

### KU-14 What did you assume and never check?

I took the release notes of the nine bumped packages on trust and did not read their source changes. I ran lint, typecheck, unit tests and knip on the merged lockfile, but no preview deployment, so how `@sentry/nextjs` 11.29.0 and `deepl-node` 2.2.0 behave against their live services is untested.

### KU-20 Which part are you least sure of?

The lockfile. Git merged the two Dependabot versions of `pnpm-lock.yaml` without conflicts, and a frozen install accepted the result, but I did not regenerate it from scratch to compare. The minimatch update also moves `brace-expansion` to 5.1.6, which I did not look into.

### KU-21 What did you try that did not work?

Adding the minimatch update to the Dependabot branch of 541 was stopped by my local git hook, because that branch was behind the base branch, so this went into a new branch. `pnpm audit` also did not come back clean at first: it flagged js-yaml 3.15.2, so the lockfile now takes 3.15.3 and `glob` 14.0.9. One moderate `glob` finding remains, patched only in a new major version.
