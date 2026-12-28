# Contributing to prompt-cache-sort

## First PR in 2 Minutes
1. Create `src/optimizers/<name>.ts` implementing `CacheOptimizer`.
2. Register it in `src/optimizers/registry.ts`.
3. Add a determinism test in `tests/cache.test.mjs`.
4. Run `npm run typecheck && npm run build && npm test`.
5. Open a PR.
