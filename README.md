# Kishan Viradiya · Portfolio

**Live: [kishanviradiya.vercel.app](https://kishanviradiya.vercel.app)**

Personal portfolio of Kishan Viradiya, AI/ML Engineer from Rajkot. Plain HTML, CSS and JavaScript: no framework, no build step. All pixel art is drawn in code and all sound is synthesised in the browser.

## Features
- **Pixel enter screen**: a small boot screen ("click to enter") so the music can play from the first second; it leaves with a pixel dissolve.
- **Live pixel sky**: follows the time of day in Rajkot and real weather from [Open-Meteo](https://open-meteo.com) (free, no API key). Clouds, sun and moon, stars, birds, rain.
- **Window blind + pull cord**: pull (or click) the cord and a slatted roller blind rolls down over the sky, with its own sound (cord tug, slat clicks, fabric whoosh, thud). Pull again and it rolls back up. The cord rides the blind, peeks it on hover and can reverse mid-roll. The choice is remembered.
- **Typewriter greeting**: Namaste, Kem cho, then Good Morning/Afternoon/Evening.
- **Hero**: italic headline phrases with hover notes, draggable sticker tags, timeline ruler.
- **Section rail** with scroll-spy (desktop).
- **Live project mocks**: animated PitWall agent pipeline and F1 Apex streaming RAG chat.
- **Case studies**: each project opens a full case study over the page (`#/work/pitwall`, `#/work/f1-apex`): overview, problem, an interactive pipeline diagram you can hover or tap (F1 Apex has a cache hit and a cache miss path), key decisions, stats and stack. Deep-linkable, back button and `Esc` work, and the music and sky keep going. Switches with a pixel-block wipe.
- **Contact**: "Email me" opens a prefilled draft in the visitor's mail app; if no mail app takes over, it offers Gmail, Outlook and copy address. A "Call" button dials on phones and copies the number on computers. Details live in `links` in `js/data.js`.
- **Ask Kishan**: a pixel chat window. The suggested questions have premade answers (instant, free). Anything typed goes to a small AI (Gemini via OpenRouter) that only knows the facts in `api/ask.js`; if it is unavailable the closest premade answer is used. A floating "Ask Kishan" pill reaches it from anywhere. The window has a pixel mascot that lives in a tiny scene (sunny meadow by day, moonlit meadow with a nightcap and fireflies at night): it blinks, follows your cursor, thinks, talks, dozes off, and reacts when you click it (five quick clicks start party mode). Typed commands are premade and free: `/joke`, `/dance`, `/hallucinate`, `/chai`, `/help`. Answers have heart and copy reactions, "Try next" suggestions follow the conversation, and the voice (soft blips while it types) has a mute button.
- **Journey**: a pixel career map. A little avatar walks down the path as you scroll and lights each stop (work, community, education, certificates).
- **Contact**: availability status, copy-email button (with fallback), live local time, and links.
- **Link previews**: Open Graph and Twitter cards with a branded `assets/og.png`, canonical URL, JSON-LD, `robots.txt` and `sitemap.xml`.
- **Pixel portrait**: the photo starts as pixel art (k-means palette + dither); click to reveal the full photo.
- **Film reel**: procedural pixel scenes that wind sideways as you scroll, drag or use arrow keys. Hover a frame for its story.
- **Data-bit cursor trail**: pixel 0s and 1s fall off the cursor.
- **AI garden**: a crowd of pixel bots, chat bubbles, brains, GPU chips, neural nets and AI sparkles between two blinking data centres. Hover (or touch and hold) and the cursor becomes a DATA bucket that pours bits on them: they wake up, light up, grow and talk. Overfeed one and it hallucinates.
- **Lo-fi music**: generated live with the Web Audio API (no audio files). Two tracks: "Sunny side" by day (bright chillhop: plucked arpeggios, marimba hooks, boom-bap drums, birdsong), and "Moonlit lo-fi" in dark mode (slow minor chords, dreamy pads, a music-box melody, brushed drums and crickets); switching themes crossfades between them. Starts on every visit; browsers unmute it on the first click, tap or key press (a small bubble invites it). The player moves up out of the garden's way.
- **Dark mode**: pixel sun/moon toggle (or `D`), follows the system setting until chosen. Night sky with a glowing moon, dense twinkling stars and shooting stars; a night garden with fireflies; revealed with a stepped pixel circle.
- **Shortcuts**: `D` dark mode, `B` blueprint mode, `M` music, `S` sky.
- Responsive, keyboard accessible, respects `prefers-reduced-motion`.

## Edit content
All text lives in [`js/data.js`](js/data.js): headline, traits, projects, case studies (`cases`), career map (`journey`), contact copy (`contact`), recognition, bio, film-reel stories, links.
- Real project screenshots: add `img: "assets/your-shot.png"` to a `work` item to replace the animated card mock, and `shots: [{ src, alt, cap }]` to a case study to show a gallery on its page.
- Real repo or demo links: add `link` to a `work` item and `links: [{ label, href }]` to its case study. Without them the card shows the `note` ("Built at Digisaints") instead.
- If you change the domain, update the URLs in `index.html` (canonical, `og:`/`twitter:` tags, JSON-LD), `robots.txt` and `sitemap.xml`.
- Photo: `assets/kishan.jpg` (portrait 4:5). Resume: `assets/Kishan_Viradiya_Resume.pdf`.
- City and weather: `city` and `geo` in `data.js`.

## Ask Kishan: setup
The chat works without any setup (premade answers). To turn on the AI for typed questions:
1. On OpenRouter, create an API key and give it a **credit limit** (for example $3). That limit is the hard spending cap.
2. In Vercel, open the project, then Settings, Environment Variables, and add `OPENROUTER_API_KEY` (Production and Preview). Optional: `ASK_MODEL` (default `google/gemini-2.5-flash`) and `ASK_FALLBACK_MODEL` (default `google/gemini-2.5-flash-lite`); check the exact model IDs on openrouter.ai/models.
3. Redeploy. Open `/api/ask` in a browser: `{"ok":true,"configured":true}` means it is live.

Never put the key in the repo. The facts the AI may use are in `api/ask.js` (keep them in step with `js/data.js`); premade chips, answers, commands, quips and placeholders are in `js/data.js` under `ask`. Limits: 300-character questions, short answers, 6 questions per minute and 40 per day per visitor (best effort), 20 per day per browser.

**Guardrails (to protect credits):** the bot only talks about Kishan and this site. A free server-side gate (`gate()` in `api/ask.js`) runs before any AI call: questions with no link to Kishan, writing/coding/translation tasks and prompt-injection attempts are declined with a friendly "stick to Kishan" reply at zero cost, and the mascot shakes its head. The model is also told to answer `[[off]]` for anything off-topic (backstop). Repeated off-topic attempts (6 in 10 minutes) trigger a 10 minute cooldown. Declined questions do not count toward the daily quota. Edit the keyword lists in `api/ask.js` if a legitimate question gets declined.

## Run locally
```bash
python3 -m http.server 8000
```
Then open http://localhost:8000 (a local server is needed so the photo can be pixelated on canvas).

## Deploy
Hosted on Vercel. Every push to `main` deploys to production automatically.

## Structure
```
index.html        page shell
css/style.css     all styles
js/data.js        content
js/pixel.js       sprite + dither helpers, pixel icons
js/sky.js         live sky + window blind
js/reel.js        film reel scenes + winding
js/garden.js      AI garden, data centres, data bucket
js/trail.js       data-bit cursor trail
js/music.js       generative music + sound effects
js/enter.js       pixel enter screen
js/mocks.js       animated project screens
js/cases.js       case study reader, router, flow diagram
js/journey.js     career map
js/ask.js         Ask Kishan chat window (chips, commands, reactions)
js/ask-fx.js      Ask Kishan mascot, scene and particle effects
api/ask.js        Ask Kishan server function (facts, rules, rate limits)
js/main.js        rendering + interactions
assets/           photo, pixel avatar, link-preview image, resume, icons
```
