# Crown & Curls

Read [the style guide](docs/style-guide.md) and [the site plan](docs/site-plan.md) before changing the website. Use those two documents as the source of truth for the design and product scope. Update the relevant document when a decision changes.

- Build in SvelteKit with TypeScript. Keep public routes under `src/routes/(public)` and extend the shared rules in `src/lib/site.css`.
- Use `src/lib/catalog.ts` for service names, slugs, durations and images. Keep each photograph tied to the service it depicts.
- The salon is a simulation in Ugbowo, Benin City. Only a stylist confirms an appointment after checking the diary. Obtain a source or an explicit simulation decision for any new business fact.
- Write public copy with a purpose and give service pages practical detail. Use the shared type, colour, spacing and motion rules. Review every new photo on desktop and phone, with the full finished style visible.
- Run `npm run check`, `npm run lint` and `npm test` (which builds the site and runs the Playwright smoke tests on desktop, phone and reduced motion). Run `npm run format` to apply Prettier. Verify changed routes and interactions in the browser at desktop and mobile widths, including reduced motion where relevant.
