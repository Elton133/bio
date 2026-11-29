# Stack page (disabled)

"The Wiring": a matrix of every tool against the projects and roles that used it.
Folders starting with `_` are not routed by Next.js, so this page is off the site.

To bring it back: move this folder to `app/stack/` (its styles are still in `app/systems.css`,
section "stack: the wiring"), add "STACK" back to the `nav` array in `app/_components/SiteShell.tsx`
and to `routeMeta` in `app/_data/site.ts`, and remove the `/stack` redirect in `next.config.ts`.
