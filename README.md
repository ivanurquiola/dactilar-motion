# Dactilar · Motion site

A motion redesign of [dactilar.agency](https://dactilar.agency/) that keeps the original brand (purple and orange gradients, #ffcc33 yellow, Poppins and Bebas Neue, and the neon fingerprint) and tells the agency's story with scroll-driven films.

**Live:** https://ivanurquiola.github.io/dactilar-motion/

## What's inside

- **Loader:** a fingerprint draws its ridges in time with the real load progress, then opens with a circular reveal.
- **Hero film:** one continuous 15 s shot, cut into three scroll chapters. Darts hit a neon fingerprint, the camera dives into its ridges, and they turn into a city of light where cars of light flow along every road, then the camera swoops down and races along a highway (an 8 s Seedance extension).
- **Services:** a pinned horizontal rail on desktop and a swipe carousel on phones. Each card has a looping clip.
- **Portfolio:** a pinned reel. Each case opens from a ripple (a circle on desktop, a slide on phones), with rolling counters and progress bars.
- **Impact:** a canvas globe with pins and arcs across the Americas and Europe.
- **About:** a manifesto whose words light up as you scroll.
- **Closing film:** a dart hits the centre of the print, scrubbed by scroll, followed by a contact form that opens an email.

The films, loops and key images were generated with Higgsfield (Seedance 2.5 and GPT Image) and AI-upscaled to true 1080p (portfolio images to 4K, served as responsive WebP). The moving car lights are baked onto the roads by `tools/bake-car-lights.py` (structure tensor + optical flow).

## Phone performance

- Separate clips for phones: 540 px wide, every frame a keyframe, so scrubbing never stalls.
- Videos load only when they are close to the screen and play only while visible.
- The globe uses fewer dots, a capped pixel ratio and 30 fps on phones, and stops when off screen.
- No blur, grain or blend modes. Animations use only transform and opacity, and the layout uses `svh` units.
- Honors `prefers-reduced-motion`.

## Run

```bash
npm install
npm run dev       # local
npm run build     # production build in dist/
npm run deploy    # build and publish dist/ to the gh-pages branch
npm run build:cpanel  # static build with relative paths + .htaccess for cPanel hosting
```

Stack: Vite, React 19 and TypeScript, with no animation libraries.

> Contact details (email, phone, socials) are placeholders: edit `src/components/contact-data.ts`.

Full project history and decisions (Spanish): [docs/PROYECTO.md](docs/PROYECTO.md).
