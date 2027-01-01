# HANDOFF: Open Hardware Guild website

Last updated: 2027-01-01 (serious redesign, DEPLOYED from branch `feat/serious-redesign`)

## What this is

A one-page static site for the Open Hardware Guild, the relaunch of Absurd
Industries as an open hardware community for India. Live domain:
`openhardwareguild.org`. **The redesign is live, but this branch is not committed or
merged. Do not deploy from `main` until it is, or the old design comes back.**

Goal of the redesign: same values, but taken seriously as people doing real
hardware work, without being dull. Balu's reference for the mood is
armatureailabs.com. We borrow the mood (near-black, italic serif headings, mono
text, ruled lines, pixelated photos), not their fonts, text or pictures.

No build step. Plain HTML, CSS and one small script. Only the fonts (Fraunces,
IBM Plex Mono, Archivo) load from another site.

## Files

- `public/index.html`: the whole page. Only `public/` gets uploaded.
- `public/style.css`: all styling.
- `public/main.js`: phone menu, pixel photos, the rotating hero photos (list is in
  this file under "changing photos"), and the board that assembles on scroll.
- `serve.py`: local preview server. Not uploaded.
- `public/assets/images/projects/corydora-{back,core,front,mask,silk}.svg`: the real
  CoryDora v1.2 board, exported per layer with `kicad-cli` 10.0.1 from
  github.com/balub/CoryDora and recoloured. CERN-OHL-S-2.0, attribution inside.
- `public/assets/images/projects/*.webp` and `work/*.webp`: photos from the
  `absurd-industries` repo.
- **When you change style.css or main.js**, raise the `?v=` number in
  `index.html`, or returning visitors may get the old file.

## Hosting

- **Where it runs:** Cloudflare Workers, serving files only, with no server code.
  The account is the single one under balub997@gmail.com.
- **Addresses (all verified serving the page, HTTP 200, 2026-10-08 20:08):** https://openhardwareguild.org, https://www.openhardwareguild.org,
  and https://openhardwareguild.balub997.workers.dev.
- **Deploy:** run `npx wrangler deploy` from the project root. There is no
  automatic deploy on git push yet.
- **Undo a bad deploy:** `npx wrangler rollback`.
- **Latest deploy:** 2027-01-01, version `e77ff5eb-3d7a-4411-b573-7223066dc3ca`. Adds the
  rotating hero photos and recording thumbnails. All live files match local.
- **Redesign deploy:** 2027-01-01, version `77cf6822-6082-4c15-8ddf-2bf0bf6c81f0`.
  All three addresses and every file checked against local. The version before it was
  `1417492e-d66e-47fc-b05c-c4e07068c3e7`; to go back: `npx wrangler rollback 1417492e-d66e-47fc-b05c-c4e07068c3e7`.
- **First deploy:** 2026-10-08, version `988cbb83-f957-41d5-92b0-5fa4a3831f01`.
- **Fragile point:** just after the first deploy, the workers.dev address served
  the page right away. The domain resolved to Cloudflare, but curl failed with
  `sslv3 alert handshake failure`. That means the security certificate was still
  being issued. It clears by itself within minutes. Don't redeploy to fix it.
- **Why not GitHub Pages:** the domain is already on Cloudflare, so this avoids
  any DNS setup. An earlier `CNAME` file for GitHub Pages was removed.

## Status per section

| Section | State |
|---|---|
| Projects | 4 real projects: CoryDora, Makerville Badge, Minirack, JigIt. Licences and files checked against each GitHub repo on 2027-01-01. **Maintainers not yet asked** (jace, Makerville, shreekumar3d). |
| Events | None upcoming, and the page says so. 8 real past recordings with thumbnails, saved locally from YouTube in `assets/images/recordings/`. |
| How we operate | Same 6 principles. Still says the formal processes aren't written. |
| Organisers | Needed: Srinivasan's photo (shows an "S"), a calmer photo of Amit, links for both. |
| Friends | SillyCuts added (its logo is from the sillycuts repo) to the same 7 orgs, now a still row. **Not confirmed with them under the new name.** |
| Join | Email only. |

## Defaults chosen, please confirm

- **Contact email is balu@usevader.dev.** It was the only published address, taken
  from `CODE_OF_CONDUCT.md`. All contact buttons use it. Replace it if the Guild
  gets its own address.
- **Empty placeholders are gone.** Discussion, announcements and repositories
  links were removed until they exist. The Absurd Discord is still not linked.
- **British spelling** ("organiser", "licence").
- **Glyph, Lampy and Explorer are not listed**: no public repo link was found for them.

## How it was verified (2027-01-01)

- Headless Chrome at 7 widths, 320 to 1920px: no sideways scroll, nothing
  sticking out, no broken section links. Phone menu and pause button work.
- Checked by eye at 1366 and 390px.
- Outside links answered 200. The old Vader link, uservader.com, does not
  exist. Changed to usevader.dev.
- **Not verified:** Safari, a real phone, keyboard-only use, email buttons,
  the reduced-motion setting, speed on slow phones.

## Fragile findings

- `python3 -m http.server` drops requests when many files load at once. Symptom:
  missing images, possibly missing styles. Use `serve.py`.
- PCB Cupid's logo has white lettering. `.badge` shows only its green badge.
- KiCad's exports do not mark unplated holes. They are added by radius
  (0.875, 1.1 and 2.0 mm), or they look like gold pads.

## Not done

- Not committed or merged. No social preview image. No auto-deploy.

## Next steps, in priority order

1. Confirm the contact email. Ask the three project maintainers.
2. Get photos of Amit and Srinivasan.
3. Commit this branch and merge it to `main`.
4. Add a discussion channel and a social preview image.

## Check a change didn't break anything

    cd ~/projects/mix/hardwareguild
    python3 serve.py   # open http://localhost:8765, resize to phone width
    npx wrangler deploy --dry-run
    curl -sI https://openhardwareguild.org/ | head -1   # after deploy: HTTP/2 200
