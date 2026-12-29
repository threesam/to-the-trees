# To the Trees

Use Node 24.15 or later in the Node 24 series and pnpm 10.29.3. Set PUBLIC_SANITY_PROJECT_ID and PUBLIC_SANITY_DATASET to the public film dataset in a local .env file or the hosting environment.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Install Chromium with `pnpm exec playwright install chromium`. The browser tests read the public film from Sanity and stub external widgets. Run `pnpm check`, `pnpm lint`, `pnpm test` and `pnpm build` before release. Netlify builds the site with the SvelteKit adapter. Check the film title, watch and support links, trailer and credits on a preview.

On the production domain only, Umami tracks the homepage, Watch now with a hero or sticky placement, and Support on Patreon. A click indicates interest. It cannot establish a sale or a pledge. Use `/?test` for a visit that skips the tracker.
