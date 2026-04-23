# 🍉 Project Citrullus: The Kinetic Watermelon

An Awwwards-level scrollytelling experience built with **Next.js 14**, **Framer Motion**, and **HTML5 Canvas**. This project treats an organic object with the precision of a luxury tech product, featuring a 120-frame scroll-linked image sequence of a watermelon falling, rotating, and bursting in high-fidelity slow motion.

## 🚀 Experience the Precision
- **Seamless Void:** Visuals blended perfectly with a `#050505` background for a floating effect.
- **Buttery Smooth:** `useSpring` interpolation ensures zero-jitter frame scrubbing.
- **Cinematic Beats:** Text overlays synchronized with the physics of the fall and impact.
- **High Performance:** Preloaded WebP sequences with a custom luxury loading UI.

## 🛠 Tech Stack
- **Framework:** Next.js 14 (App Router)
- **Animation:** Framer Motion
- **Styling:** Tailwind CSS
- **Engine:** HTML5 Canvas API
- **Language:** TypeScript

## 📂 Project Structure
- `/app/page.tsx`: The main layout and scrollytelling orchestration.
- `/components/WatermelonCanvas.tsx`: The high-performance canvas engine.
- `/app/globals.css`: Custom luxury scrollbars and typography base.
- `/public/sequence/`: Directory for `frame_0.webp` through `frame_119.webp`.

## 🎨 Visual Direction
- **Typography:** Inter / SF Pro (Heavy tracking for subtitles, tight for headings).
- **Colors:** - Background: `#050505`
  - Accents: `text-white/90` (Headings), `text-white/60` (Body)
- **Feel:** Minimalist, Industrial, Luxury.

## 🏁 Getting Started
1. **Clone the repo:** `git clone https://github.com/your-username/project-citrullus.git`
2. **Install dependencies:** `npm install`
3. **Add Assets:** Place your 120-frame image sequence in `/public/sequence/` named `frame_N.webp`.
4. **Run Dev:** `npm run dev`

---
*Developed by Diwakar Nagar | Inspired by the intersection of nature and engineering.*
