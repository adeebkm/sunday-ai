# Sunday AI — home page

The public home page for Sunday AI and its first tool, Sunday Meeting, with the waiting-list form.

- `index.html`, `styles.css`, `app.js` — the page. No build step.
- The 3D scene is plain WebGL in `app.js`. Smooth scrolling is Lenis and the scroll animations are GSAP, both loaded from their official CDNs with pinned versions and integrity hashes.
- The waiting-list form posts to the Sunday Meeting licence server (`/v1/waitlist`). Sign-ups appear on the server's admin page.
- Download and setup lives at https://adeebkm.github.io/sunday-meeting-download/

Made by Adeeb.
