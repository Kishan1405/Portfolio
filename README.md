# Kishan Viradiya · Portfolio

Personal portfolio. Plain HTML, CSS and JavaScript: no framework, no build step.
Design inspired by [Kathyaini Chirrareddigari's portfolio](https://www.kathyainicreddy.com/); all code, pixel art and copy here are original.

## Features
- **Live pixel sky**: follows the time of day in Rajkot and real weather from [Open-Meteo](https://open-meteo.com) (free, no API key). Clouds, sun/moon, stars, birds, rain.
- **Window blind + pull cord**: pull (or click) the cord and a slatted roller blind rolls down over the sky, with synthesised sound (cord tug, slat clicks, fabric whoosh, thud); pull again and it rolls back up. The cord rides the blind, peeks it on hover and can reverse mid-roll. Choice is remembered.
- **Typewriter greeting**: Namaste, Kem cho, then Good Morning/Afternoon/Evening.
- **Hover notes** on the italic headline phrases, draggable sticker tags, timeline ruler.
- **Section rail** with scroll-spy (desktop).
- **Live project mocks**: animated PitWall agent pipeline and F1 Apex streaming RAG chat.
- **Pixel portrait**: click the polaroid to pixelate the photo (k-means palette + dither).
- **Film reel**: procedural pixel scenes; winds sideways as you scroll, drag, or use arrow keys. Hover a frame for its story.
- **Data-bit cursor trail**: pixel 0s and 1s fall off the cursor.
- **AI garden**: pixel bots, chat bubbles, brains, GPU chips and AI sparkles grow at the bottom. Hover (or touch and hold) and the cursor becomes a DATA bucket that pours bits on them: they wake up, light up, grow and talk. Overfeed one and it hallucinates.
- **Lo-fi music**: generated live with the Web Audio API (no audio files).
- **Shortcuts**: `B` blueprint mode, `M` music, `S` sky.
- Responsive, keyboard accessible, respects `prefers-reduced-motion`.

## Edit content
All text lives in [`js/data.js`](js/data.js): headline, traits, projects, recognition, bio, film-reel stories, links.
- Real project screenshots: add `img: "assets/your-shot.png"` to a `work` item; it replaces the animated mock.
- Photo: `assets/kishan.jpg` (portrait 4:5). Resume: `assets/Kishan_Viradiya_Resume.pdf`.
- City/weather: `city` and `geo` in `data.js`.

## Run locally
```bash
python3 -m http.server 8000
```
Then open http://localhost:8000 (a server is needed so the photo can be pixelated on canvas).

## Deploy
Any static host works. Vercel: import the repo, framework preset "Other", no build command. GitHub Pages: Settings, Pages, deploy from branch root.

## Structure
```
index.html        page shell
css/style.css     all styles
js/data.js        content
js/pixel.js       sprite + dither helpers, pixel icons
js/sky.js         live sky
js/reel.js        film reel scenes + winding
js/garden.js      AI garden + data bucket
js/trail.js       data-bit cursor trail
js/music.js       generative music + sound effects
js/main.js        rendering + interactions
assets/           photo, resume, favicon
```
