# Bornflake · Birth Snowflake

Turns a name, date, time and place of birth into a one-of-one snow crystal, grown from the
real weather record, on a print-ready certificate with a verifiable QR code.

[Create a free preview](https://bornflake.com/create?utm_source=github&utm_medium=referral&utm_campaign=readme) · [Ver prévia grátis em português](https://bornflake.com/pt/create?utm_source=github&utm_medium=referral&utm_campaign=readme) · [Birthday gift ideas](https://bornflake.com/birthday-gift?utm_source=github&utm_medium=referral&utm_campaign=readme)

[<img src="public/examples/sofia-540.webp" alt="Sample Bornflake birth snowflake certificate for Sofia" width="270">](https://bornflake.com/examples?utm_source=github&utm_medium=referral&utm_campaign=readme)

## New release · Explore a birthday before making a print

What did the sky look like on the day you were born? Try the [historical weather lookup](https://bornflake.com/birth-weather?utm_source=github&utm_medium=referral&utm_campaign=discovery&utm_content=weather) or [estimate the lunar phase](https://bornflake.com/moon-phase?utm_source=github&utm_medium=referral&utm_campaign=discovery&utm_content=moon). For a quick gift, [turn two dates into a pair of snowflakes](https://bornflake.com/couple-snowflakes?utm_source=github&utm_medium=referral&utm_campaign=discovery&utm_content=couple) and save the artwork for free.

The pair uses date-based illustrations. The paid, print-ready certificate uses a crystal simulation driven by historical weather. You can preview it before buying.

**Em português** · [Consulte o clima do seu nascimento](https://bornflake.com/pt/birth-weather?utm_source=github&utm_medium=referral&utm_campaign=discovery&utm_content=clima), [crie um cartão de aniversário grátis](https://bornflake.com/pt/birthday-card?utm_source=github&utm_medium=referral&utm_campaign=discovery&utm_content=cartao) ou [explore as 13 ferramentas](https://bornflake.com/pt/tools?utm_source=github&utm_medium=referral&utm_campaign=discovery&utm_content=ferramentas).

## Run locally

    npm install
    npm start            # http://localhost:3000  (demo checkout until Dodo Payments is configured)
    node scripts/sample.js "Sao Paulo" 1995-12-25 x "Full Name" hd   # x = time unknown

## How it works

1. **Weather** (`src/weather.js`): Open-Meteo geocoding + ERA5 reanalysis archive: hourly
   temperature, humidity, dew point, pressure, cloud layers, wind, rain/snow, from 1940 to
   about a week ago, anywhere on Earth.
2. **Weather: growth conditions** (`src/crystal.js`): the Nakaya diagram: cloud temperature
   picks the habit (stars near −15 °C, plates/prisms either side), supersaturation picks how
   branched it is, pressure sets the diffusion rate. For warm births the air is lifted to the
   cloud layer above the freezing level (standard 6.5 °C/km lapse rate).
3. **Growth** (`src/sim.js`, `native/gg.c`: `native/gg.wasm`): the Gravner-Griffeath
   mesoscopic snow-crystal model (vapour diffusion, freezing, attachment, melting on a
   hexagonal lattice), which produces real facets, ridges, ribs and sector lines. Parameters
   change stage by stage as the crystal grows: each hour after birth is a band of growth.
   Unknown birth time: the whole 24 h of the day is used. Only one 30° wedge is simulated
   and unfolded by symmetry. Grid radius 800 cells; a crystal takes 15 s - 2.5 min to grow.
   The compiled `gg.wasm` is committed; rebuild with `npm run build:wasm` (needs clang + wasm-ld).
   **Forms** (`src/crystal.js` picks, `src/shapes.js` builds): the weather sets the odds of
   each crystal form and the certificate's serial draws one:

   | Form | When it is likely | How it is made |
   |---|---|---|
   | Six-fold plates, stars, dendrites | always the majority; most near −15 °C | grown by the model |
   | Triangular plate / star | more likely near −2 °C | grown as a plate, then its six corners are moved to those of a clipped triangle (`triangulate`) |
   | Twelve-branched star | a few percent everywhere | two grown stars overlaid 30° apart (twinning) |
   | Solid / hollow column | −3…−10 °C or below −22 °C, drier air | built as a side-on hexagonal prism (`columnar`) |
   | Needle | moist air near −5 °C | built |
   | Capped column | hours spent in both a column and a plate regime | built |
   | Bullet rosette | cold, high cloud (below −22 °C) | built |

   The columnar forms are three-dimensional and cannot come out of the flat growth model, so
   they are constructed geometrically with seeded detail: sloped prism facets, stepped end
   faces, funnel-shaped hollows with terraces, trapped air bubbles, growth lines and bands.
   A capped column's two end plates are real grown crystals, drawn foreshortened on the column.
   Triangular plates also carry growth rings taken from the order in which their cells froze.
   This crisp relief travels in the crystal's optional `detail` field, which the renderer adds unblurred.
   `FORCE_FORM=<planar|triangular|twelve|column|needle|capped|rosette>` overrides the draw , 
   **for testing only**: never set it in production, it changes which crystal a certificate re-grows.
4. **Render + certificate** (`src/render.js`, `src/poster.js`): dark-field "photomicrograph"
   shading of the simulated ice thickness on pure black; 5400 × 7200 px PNG (18 × 24 in at 300 dpi). One fixed layout:
   black panel, name / date / place bottom-left, QR + website bottom-right.
5. **Verification** (`src/cert.js`): the QR holds the birth details, the certificate's random
   serial and an HMAC signature. `/v/<token>` checks the signature and re-grows the crystal live.
6. **Uniqueness** (`src/registry.js`): every order gets a random serial that seeds the crystal's
   individual growth path, so identical birth details still give different crystals. On issue,
   a hash of the crystal's shape is recorded in `data/issued.txt` (shape hash + certificate
   number only: no personal data); a shape that is already taken is refused and re-grown.
   **Back this file up**: it is the uniqueness guarantee. With a Vercel Blob store connected,
   the registry is kept there instead (one small blob per issued crystal).

## Configuration (environment variables)

| Variable | Purpose |
|---|---|
| `BASE_URL` | Public site URL, e.g. `https://yourdomain.com`: printed into every QR code. Set before selling. |
| `CERT_SECRET` | Signing key (any long random string). **Back it up**: if lost, old certificates stop verifying. |
| `SITE_NAME` | Text printed under the QR code. Defaults to the host of `BASE_URL`. |
| `DODO_API_KEY` | Dodo Payments API key. Without it the site is in demo mode (free downloads) locally, and refuses downloads in production. |
| `DODO_ENV` | `live` (default) or `test`: which Dodo Payments mode the key belongs to. |
| `PAYPAL_CLIENT_ID`, `PAYPAL_CLIENT_SECRET` | PayPal REST app credentials. When both are set, PayPal is the checkout instead of Dodo Payments. |
| `PAYPAL_ENV` | `sandbox` (default) or `live`: which PayPal environment the credentials belong to. |
| `MERCADOPAGO_ACCESS_TOKEN` | Mercado Pago access token. When set, visitors from Brazil pay through Mercado Pago Checkout Pro (card or Pix, BRL) and everyone else through the main checkout. |
| `PAYMENTS` | Optional: `paypal` or `dodo` to force one checkout when both are configured. |
| `COUPONS` | Optional promo codes as `CODE:percent` or `CODE:percent:once`, comma separated. Default `10OFF:10,LOREN:100:once`. A `once` code works for one certificate only (recorded in the registry); a 100% code must be `once` and skips the payment provider. With Dodo Payments a discount with the same code must exist there. |
| `BLOB_READ_WRITE_TOKEN` | Set automatically when a Vercel Blob store is connected; the registry then lives there. |
| `BLOB_ACCESS` | `private` (default) or `public`: must match how the Blob store was created. |
| `REGISTRY_FILE` | Registry file when no Blob store is connected. Default `data/issued.txt`. |

## Payments (Dodo Payments)

Prices are local: `src/prices.js` maps the visitor's country (Vercel's `x-vercel-ip-country`
header) to one of the one-time products in the Dodo Payments catalog (USD 19 by default,
BRL 49 in Brazil, and so on; tax is included in the price). The buy button asks
`/api/checkout` for a Dodo checkout session that carries the signed order in the payment's
`metadata`, and sends the buyer to Dodo's checkout page. Dodo returns the buyer to the site
with `payment_id` and `status`; the page then requests `/download?pay=<payment id>`, and the
server asks Dodo's API whether that payment succeeded and which order it carries, and only
then grows and streams the print file. No webhook is needed.

### PayPal

With `PAYPAL_CLIENT_ID` and `PAYPAL_CLIENT_SECRET` set, `/api/checkout` creates a PayPal order
(Orders v2, intent CAPTURE) whose `custom_id` is the SHA-256 of the signed order token, and
sends the buyer to PayPal. The token itself waits in the browser's localStorage. PayPal returns
the buyer with its order id; `/download?pp=<id>&o=<token>` checks the hash, captures the
payment if it is only approved, and renders the file once the capture is completed. With
PayPal the site owner is the seller (no merchant of record), and the terms, privacy and refund
pages say so. Countries whose currency PayPal does not settle pay the USD 19 price.

## Deploying on Vercel

`vercel.json` routes everything to one function (`api/index.js`: the Express app) with a
300 s limit and bundles `src/`, `native/` (the wasm) and `fonts/`. Static files come from `public/`.

1. Import the GitHub repo in Vercel (framework preset: Other; no build command).
2. Storage: create a **Blob** store and connect it to the project (this is the registry).
3. Add the environment variables above (Production): `BASE_URL`, `CERT_SECRET`, `SITE_NAME`,
   `DODO_API_KEY`.
4. Add the domain under Settings: Domains.
5. Deploy, then buy one certificate once Dodo Payments has enabled live payments on the account.

On Vercel nothing is kept between requests: the preview grows the crystal once, and after
payment the print file is grown again (one to three minutes) and streamed to the buyer.
Limits that matter: Hobby gives 300 s, 2 GB and 1 vCPU per request; Pro gives up to 800 s,
4 GB and 2 vCPU (raise `maxDuration` in `vercel.json` on Pro). A print render peaked at
about 0.35 GB and 120 s on the development machine.

## Before launch

- The Dodo Payments checks were tested against a stand-in API only: a real checkout has not
  been opened, because live payments were not yet enabled on the account.
- Slow crystals take up to ~2.5 min on a fast core; on Vercel's 1 vCPU they may approach the
  300 s Hobby limit. Lower `maxSteps` in `src/sim.js` or use Pro if renders time out.
- Open-Meteo's free tier is non-commercial; a paid API plan is needed to sell.
- Add rate limiting on `/api/preview` (Vercel Firewall: rate limit rule): each preview costs
  up to a few minutes of CPU.
- The growth algorithm must stay frozen once certificates are sold, or old QR codes will
  re-grow a different crystal. Version it (`v` field in the token) before changing anything.

## Languages and search engines

- The site is six short pages (home, `/create`, `/examples`, `/how-it-works`, `/gift`, `/faq`), each in English (no prefix), Portuguese (`/pt/...`), Spanish (`/es/...`), French (`/fr/...`), German (`/de/...`) and Italian (`/it/...`). All copy lives in `src/i18n.js`; `src/page.js` renders the pages.
- `/` picks the language from a `lang` cookie (set by the footer links), then the visitor's country (`x-vercel-ip-country`), then the browser's `Accept-Language`, then English. Non-English visitors are redirected to their language's address.
- Each page carries a canonical link, `hreflang` alternates, Open Graph and Twitter tags, and JSON-LD (Organization, WebSite, Product, FAQPage). `/robots.txt` and `/sitemap.xml` are generated from `BASE_URL`.
- The gallery images in `public/examples` use invented names and are made with `scripts/gallery.js`. Their QR code opens the home page; they are not issued certificates.
