# Profile: web-generic
kind: web

Covers non-React web front ends: Vue/Nuxt, Angular, Svelte/SvelteKit, Solid/SolidStart, Astro, and server-rendered
templates (Rails/Django/Laravel views, HTMX). Project.md overrides any default; `web-react.md` holds the React
specifics and the same web verification applies.

## Architecture
- Server state through the framework's data layer (Nuxt `useFetch`/Pinia Colada, Angular services + signals /
  RxJS, SvelteKit `load`, TanStack Query adapters, Astro server fetch). HTTP client in one place; DTO → view model
  mapping in that layer, never in components/templates.
- Smart vs presentational components (Angular container/presentational, Vue composables + dumb components, Svelte
  stores outside components). Presentational components take props and emit events only.
- SSR/SSG: data for above-the-fold content fetched on the server; browser-only APIs guarded (`import.meta.client`,
  `isPlatformBrowser`, `browser` from `$app/environment`); per-route head metadata (title, description, canonical,
  lang/dir, OG, JSON-LD where the page had it).
- Forms through the repo's form system (VeeValidate, Angular Reactive Forms, Superforms…) with a schema validator.
- Styling through the design system and tokens; logical properties for RTL; no raw hex/magic numbers.
- TypeScript strict where the repo uses TS: no `any`, `import type`, path aliases.

## Commands (defaults if project.md is silent)
lint `npx eslint --fix <files>` · typecheck `npx vue-tsc --noEmit` / `npx ng build` / `npx svelte-check` /
`npx astro check` · test `npx vitest run` / `npx ng test --watch=false` · e2e `npx playwright test`.

## Verification
Same as `web-react.md`: visual-verifier + a11y-auditor via Chrome DevTools MCP, breakpoints from the repo else
375/768/1280, plus `references/platform-verification.md` §web (Lighthouse/Core Web Vitals when a perf budget is set).

## Release
Per `references/release.md` §web: preview deploy per PR, feature flags for risky changes, cutover/rollout as
project.md defines.

## Structure checklist
- [ ] Smart/presentational split respected
- [ ] All server state through the data layer; mapping there; schemas at boundaries
- [ ] SSR guards and per-route head metadata (SSR/SSG apps)
- [ ] Forms through the repo's form system
- [ ] Placement + naming match project conventions
- [ ] Reused existing components; tokens only; RTL-safe
- [ ] Component test per state (empty/loading/error/filled); data-layer unit tests
