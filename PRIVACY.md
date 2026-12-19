# Privacy

Ghiras is built for children, so it collects nothing.

- **No accounts, no sign-in, no email, no real names.** Children choose a short nickname and a drawn avatar. Photos cannot be uploaded.
- **All data stays on the device** in the browser's IndexedDB: profiles, progress, garden, settings. Nothing is sent to any server.
- **No analytics, no ads, no trackers, no third-party scripts, no cookies.** Fonts and images are served from the same site. The Content-Security-Policy blocks connections to other origins.
- **Narration** uses the browser's built-in speech engine on the device for educational text only.
- **Export/import:** parents can download a JSON backup and restore it. The file stays wherever the parent saves it. Imported files are size-limited and strictly validated.
- **Deletion:** parents can reset or delete a profile, or delete all local data, from the parents page (each action asks for confirmation). Clearing the browser's site data also removes everything.
- **Parent PIN** is an optional casual barrier stored as a salted hash on the device. It is not strong security.
- **Hosting:** the static host (Cloudflare Pages, when deployed) may keep standard technical server logs (IP address, user agent) as part of serving files. Ghiras itself adds no logging.

Questions: contact the project owner (to be added before public launch).
