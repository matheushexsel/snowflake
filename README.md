# Birth Snowflake

Turns a name, date, time and place of birth into a one-of-one snow crystal, grown from the
real weather record, on a print-ready certificate with a verifiable QR code.

    npm install
    npm start            # http://localhost:3000  (demo checkout until Stripe is configured)
    node scripts/sample.js "Sao Paulo" 1995-12-25 x "Full Name" hd   # x = time unknown

## How it works

1. **Weather** (`src/weather.js`) — Open-Meteo geocoding + ERA5 reanalysis archive: hourly
   temperature, humidity, dew point, pressure, cloud layers, wind, rain/snow, from 1940 to
   about a week ago, anywhere on Earth.
2. **Weather → growth conditions** (`src/crystal.js`) — the Nakaya diagram: cloud temperature
   picks the habit (stars near −15 °C, plates/prisms either side), supersaturation picks how
   branched it is, pressure sets the diffusion rate. For warm births the air is lifted to the
   cloud layer above the freezing level (standard 6.5 °C/km lapse rate).
3. **Growth** (`src/sim.js`) — Reiter's hexagonal cellular automaton (vapour diffusion +
   freezing), with parameters that change as the crystal grows: each hour after birth is one
   radial band. Unknown birth time → the whole 24 h of the day is used.
4. **Render + certificate** (`src/render.js`, `src/poster.js`) — dark-field "photomicrograph"
   shading on pure black; 5400 × 7200 px PNG (18 × 24 in at 300 dpi). One fixed layout:
   black panel, name / date / place bottom-left, QR + website bottom-right.
5. **Verification** (`src/cert.js`) — the QR holds the birth details, the certificate's random
   serial and an HMAC signature. `/v/<token>` checks the signature and re-grows the crystal live.
6. **Uniqueness** (`src/registry.js`) — every order gets a random serial that seeds the crystal's
   individual growth path, so identical birth details still give different crystals. On issue,
   a hash of the crystal's shape is recorded in `data/issued.txt` (shape hash + certificate
   number only — no personal data); a shape that is already taken is refused and re-grown.
   **Back this file up** — it is the uniqueness guarantee.

## Configuration (environment variables)

| Variable | Purpose |
|---|---|
| `BASE_URL` | Public site URL — printed into every QR code. Set before selling. |
| `CERT_SECRET` | Signing key. **Back it up**: if lost, old certificates stop verifying. |
| `STRIPE_SECRET_KEY` | Enables real Stripe Checkout. Without it, downloads are free (demo). |
| `PRICE_CENTS` | Default `1900`. |
| `SITE_NAME` | Text printed under the QR code. Defaults to the host of `BASE_URL`. |
| `REGISTRY_FILE` | Where issued-crystal fingerprints are kept. Default `data/issued.txt`. |

## Before launch

- Stripe path is written but has not been run against a real Stripe account.
- Open-Meteo's free tier is non-commercial; a paid API plan is needed to sell.
- Fonts used on the certificate: Inter, Bitstream Charter, JetBrains Mono — install on the server.
- Add rate limiting on `/api/preview` (each preview costs ~10 s of CPU).
- The growth algorithm must stay frozen once certificates are sold, or old QR codes will
  re-grow a different crystal. Version it (`v` field in the token) before changing anything.
