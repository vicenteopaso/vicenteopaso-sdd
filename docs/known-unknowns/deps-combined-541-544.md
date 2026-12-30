# Bump eight development and runtime dependencies plus minimatch in one pull request

## Known unknowns

### KU-14 What did you assume and never check?

I took the release notes of the nine bumped packages on trust and did not read their source changes. I ran lint, typecheck, unit tests and knip on the merged lockfile, but no preview deployment, so how `@sentry/nextjs` 11.29.0 and `deepl-node` 2.2.0 behave against their live services is untested.
