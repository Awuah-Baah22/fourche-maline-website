# Fourche Maline Energy Ltd — website

Static website built with plain HTML, CSS and vanilla JavaScript. No build step, no frameworks.

## Pages
| File | Page |
| --- | --- |
| `index.html` | Home (engineering-led hero, IATA band, engineering services, how we work, services slider, about, HR & Manpower) |
| `about.html` | About (mission, vision, purpose, values) |
| `services.html` | All services |
| `travel.html` | Services › Travel & logistics (air ticketing, hotels, tours, airline logo strip) |
| `logistics.html` | Logistics, ground transport and fleet |
| `compliance.html` | Services › Permits & compliance |
| `operations.html` | Services › Operations support |
| `workforce.html` | HR & Manpower |
| `partners.html` | Partners (Altrad Sparrows, CypherCrescent, Engineered Fire Piping) |
| `contact.html` | Contact form + map |

Shared files: `assets/css/styles.css`, `assets/js/main.js`, logos in `assets/img/`, fonts in `assets/fonts/`.

## Run it
Open `index.html` in a browser, or serve the folder (recommended, so the map and fonts load exactly as live):

```
python -m http.server 8000
```
then visit http://localhost:8000

## Deploy
Live at https://fourchemalineenergy.com (Cloudflare Pages in the company Cloudflare account, deploying from the `main` branch of Dos-Santos-Limited/fourche-maline-website). Nothing to compile: the whole folder is the site. `www.fourchemalineenergy.com` redirects to the main address through a Cloudflare Redirect Rule (set in the dashboard, not in this repo).

Site files for search engines and hosting:
- `sitemap.xml` and `robots.txt` list the pages for Google. Every address in them, and in each page's `canonical`, `og:` and `twitter:` tags and JSON-LD, uses `https://fourchemalineenergy.com`. If the domain ever changes, replace it in all of those places.
- Visits are counted by Cloudflare Web Analytics (switched on in the Cloudflare Pages project; Cloudflare adds its own script to each page). The policy in `_headers` allows `static.cloudflareinsights.com` (script) and `cloudflareinsights.com` (data). It sets no cookies; the privacy notice mentions it.
- `404.html` is shown by Cloudflare Pages for any missing page.
- `_headers` sets security headers (including a Content Security Policy) and caching on Cloudflare Pages. If you add a new outside service (fonts, images, scripts, embeds), add its address to the policy or the browser will block it.
- `favicon.ico`, `site.webmanifest` plus `assets/img/icon-192.png`, `icon-512.png`, `apple-touch-icon.png` and `favicon-32.png` give the site its app icon on phones.
- Fonts (Montserrat, Playfair Display italic) are served from `assets/fonts/` (Latin subset, SIL Open Font License), not Google Fonts. `styles.css` also defines size-matched Arial/Georgia fallbacks so text does not jump while the fonts load. The fonts are deliberately not preloaded: on a slow phone connection a preload competed with the stylesheet and delayed the first paint by about 1.6 s, while the size-matched fallbacks already keep the layout still.
- `assets/img/og-image.jpg` (1200x630) is the preview picture shown when a link is shared on WhatsApp, LinkedIn, Facebook or X.

## Contact form
- All five fields are required; an empty or invalid field shows a warning at the top and a message under the field.
- Phone accepts digits only (letters are blocked; pasted text keeps only the digits). The country code is picked separately; a leading 0 is optional and dropped, leaving 7-12 digits, which covers every country in the list.
- Forms send through Web3Forms (free). Two inboxes: Ticketing & Logistics, Hotel Reservations, Travel & Tours and Car Rentals & Fleet Management go to ticketing@fourche-maline.com; every other service goes to procurement@fourche-maline.com (the only email shown on the site). Paste each inbox's Web3Forms key into `INBOXES` at the top of the form code in `assets/js/main.js`; the list of travel services is `TICKETING_SERVICES` just below it. Keys are made at https://web3forms.com and are safe to publish.
- A hidden spam-trap field (`botcheck`) stops simple bots. The button shows "Sending..."; on success a thank-you dialog opens, on failure an error message appears.
- If no key is set, the form falls back to opening the visitor's email app with the request addressed to the right inbox and the subject `REQUEST | <service>`.
- Logistics requests (crew movement, transport, cargo to site) use the service "Logistics" and go to procurement@; car rental requests use "Car Rentals & Fleet Management" and go to ticketing@. The Logistics page and the Travel page's "Moving people or equipment?" button pre-select "Logistics".
- Links can pre-select a service, e.g. `contact.html?service=Car%20Rentals`.

## Map
`contact.html` embeds Google Maps at Agyir House, Nii Nortei Nyanchie St, West Airport Residential, Accra (5.6150035, -0.1951282). "Get directions" opens Google Maps navigation to the same point.

## Photos
Photos are served from the Unsplash CDN (free to use under the Unsplash License) at the size each screen needs (`srcset`), in modern formats, and lazy-loaded below the fold, so pages stay fast. To use your own photos, replace the `src`/`srcset` of the relevant `<img>`.

Engineered Fire Piping photos and logo (partner material from firepiping.com) are stored locally in `assets/img/partners/` as compressed WebP at 640 and 1200 px. Airline logos on the Travel page are loaded from pics.avs.io by IATA airline code (e.g. `https://pics.avs.io/240/80/EK.png`); to add an airline, copy one `<li>` in the marquee and change the code and name.

## Updating the header or footer
The header and footer are repeated in each page. If you change a menu link or phone number, update it in all ten HTML files (search-and-replace works well).

## Cache busting
CSS and JS are linked with `?v=1.7`. After editing them, bump the number in each page so returning visitors get the new version.
