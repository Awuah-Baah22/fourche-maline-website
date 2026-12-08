# Fourche Maline Energy Ltd — website

Static website built with plain HTML, CSS and vanilla JavaScript. No build step, no frameworks.

## Pages
| File | Page |
| --- | --- |
| `index.html` | Home (engineering-led hero, IATA band, engineering services, how we work, services slider, about, HR & Manpower) |
| `about.html` | About (mission, vision, purpose, values) |
| `services.html` | All services |
| `travel.html` | Services › Travel & logistics (air ticketing, hotels, tours, airline logo strip) |
| `logistics.html` | Logistics + route enquiry form |
| `compliance.html` | Services › Permits & compliance |
| `operations.html` | Services › Operations support |
| `workforce.html` | HR & Manpower |
| `partners.html` | Partners (Altrad Sparrows, CypherCrescent, Engineered Fire Piping) |
| `contact.html` | Contact form + map |

Shared files: `assets/css/styles.css`, `assets/js/main.js`, logos in `assets/img/`.

## Run it
Open `index.html` in a browser, or serve the folder (recommended, so the map and fonts load exactly as live):

```
python -m http.server 8000
```
then visit http://localhost:8000

## Deploy
Hosted on Cloudflare Pages (https://fourche-maline-website.pages.dev). Nothing to compile: the whole folder is the site.

Site files for search engines and hosting:
- `sitemap.xml` and `robots.txt` list the pages for Google. If the site moves to its own domain, replace `https://fourche-maline-website.pages.dev` in these two files and in the `canonical`, `og:` and `twitter:` tags and JSON-LD of every page.
- `404.html` is shown by Cloudflare Pages for any missing page.
- `_headers` sets security headers (including a Content Security Policy) and caching on Cloudflare Pages. If you add a new outside service (fonts, images, scripts, embeds), add its address to the policy or the browser will block it.
- `favicon.ico`, `site.webmanifest` plus `assets/img/icon-192.png`, `icon-512.png`, `apple-touch-icon.png` and `favicon-32.png` give the site its app icon on phones.
- `assets/img/og-image.jpg` (1200x630) is the preview picture shown when a link is shared on WhatsApp, LinkedIn, Facebook or X.

## Contact form
- All five fields are required; an empty or invalid field shows a warning at the top and a message under the field.
- Phone accepts digits only and must be exactly 10 digits (letters are blocked; pasted text keeps only the digits).
- Forms send through Web3Forms (free). Paste the access keys into `FORM_KEYS` at the top of the form code in `assets/js/main.js`: `ticketing` for ticketing@fourche-maline.com and, optionally, `procurement` for procurement@fourche-maline.com. Keys are made at https://web3forms.com and are safe to publish.
- A hidden spam-trap field (`botcheck`) stops simple bots. The button shows "Sending..." and a success or error message appears.
- If no key is set, the form falls back to opening the visitor's email app with the request addressed to ticketing@fourche-maline.com (Procurement requests go to procurement@fourche-maline.com) and the subject `REQUEST | <service> | <name>`.
- The route enquiry form on `logistics.html` works the same way and sends `ROUTE ENQUIRY | <from> to <to> | <name>` to ticketing@fourche-maline.com. Return date and extra details are optional; travel dates cannot be in the past.
- Links can pre-select a service, e.g. `contact.html?service=Car%20Rentals`.

## Map
`contact.html` embeds Google Maps at Agyir House, Nii Nortei Nyanchie St, West Airport Residential, Accra (5.6150035, -0.1951282). "Get directions" opens Google Maps navigation to the same point.

## Photos
Photos are served from the Unsplash CDN (free to use under the Unsplash License) at the size each screen needs (`srcset`), in modern formats, and lazy-loaded below the fold, so pages stay fast. To use your own photos, replace the `src`/`srcset` of the relevant `<img>`.

Engineered Fire Piping photos and logo (partner material from firepiping.com) are stored locally in `assets/img/partners/` as compressed WebP at 640 and 1200 px. Airline logos on the Travel page are loaded from pics.avs.io by IATA airline code (e.g. `https://pics.avs.io/240/80/EK.png`); to add an airline, copy one `<li>` in the marquee and change the code and name.

## Updating the header or footer
The header and footer are repeated in each page. If you change a menu link or phone number, update it in all ten HTML files (search-and-replace works well).

## Cache busting
CSS and JS are linked with `?v=1.2`. After editing them, bump the number in each page so returning visitors get the new version.
