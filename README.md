# Nadir & Afroz — Wedding Invitation

A static website (no build step). Everything personal lives in **`config.js`**.

## Files
| File | Purpose |
|---|---|
| `config.js` | Names, wording, events, venues, theme, Gmail address, feature switches |
| `index.html`, `styles.css`, `script.js` | The site itself (rarely need editing) |
| `guests.html` | Makes personalised links (`?guest=Name`) to send on WhatsApp |
| `monogram.png` | N&A monogram (seal, favicon, link preview) |

## What you can change in `config.js`
- **Theme:** `"emerald"`, `"burgundy"`, `"navy"`, or your own colours.
- **Switches:** door intro, gold sparkle, countdown, photo gallery, message form, share buttons, Urdu toggle.
- **Events:** add/remove/reorder; each gets a date card, Directions and an "Add to calendar" (.ics) button.
- **Venues:** edit `mapQuery` (add the street address) for a more accurate map pin.
- **Photos:** add entries to `photos` and a gallery section appears.
- **Music:** set `music: "audio/file.mp3"`; it starts when a guest taps the door.
- **Personal links:** open `guests.html`, type names, share the generated links. `?lang=ur` opens the site with Urdu headings, `?skipintro` skips the doors.

After changing names, also update the `<title>` and `og:` tags in `index.html` — link previews (WhatsApp etc.) read those, not `config.js`.

## Receiving guest messages in Gmail (FormSubmit)
1. In `config.js` set `email: "yourname@gmail.com"`.
2. Publish the site, open it and send **one test message**.
3. FormSubmit emails you an activation link — click it. From then on every message arrives in your inbox.
4. Optional: after activating, replace the address in `config.js` with the private random code FormSubmit gives you, so your email isn't visible in the page source.

If sending fails, the guest sees a link to send the same message by regular email instead.

## Deploy on GitHub Pages
```
git add . && git commit -m "Wedding invitation site"
git branch -M main
git remote add origin https://github.com/<username>/<repo>.git
git push -u origin main
```
Then **Settings → Pages → Deploy from a branch → `main` / root**. The site goes live at `https://<username>.github.io/<repo>/`.
