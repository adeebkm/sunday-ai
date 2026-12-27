# sunwit home page

The public home page for Sunwit (sundayai.adeebkm.in, GitHub Pages). Plain HTML, CSS and JS. No build step.

Built on a friend's layout and interactions, rebranded to the Sunwit brand kit v2:
- Colours: Sun #FFA62B, Ember #C2410C, Ink #1A1830, Cream #FFF8EC, Mist #EDE6D8, plus the app's own supporting shades. Text on a Sun button is always Ink.
- Type: Bricolage Grotesque for headings, Inter for everything else (self-hosted in fonts/, OFL). No italics, no all caps.
- Wordmark: lowercase "sunwit" with a Sun dot on the i. Logo: logo.svg (full mark), favicon.svg (small mark).
- Words: grade 5 to 7, none of the banned words (see the brand kit's Voice page).

Files: index.html, styles.css (the brand layer is at the end), script.js (demos + waitlist), fonts/, logo.svg, favicon.svg, CNAME.

Waitlist: the form posts {email, use, platform, website} to
https://sunday-meeting-licence.sunday-meeting-licence.workers.dev/v1/waitlist.
Sign-ups show in the licence admin page under "Waiting list" (with CSV export).
If the site moves to a new domain, add that domain to SITES in licence-server/src/index.js, or the form will be blocked by CORS.

Preview locally: python3 -m http.server 8797, then open http://127.0.0.1:8797/
