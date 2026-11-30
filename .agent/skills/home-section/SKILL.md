---
name: home-section
description: >-
  Use this skill whenever maintaining, updating, debugging, or extending the Home / Hero section
  of Calista's scrapbook portfolio. Covers the 100vw x 100vh viewport layout, the 16:9 proportional stage,
  exact asset coordinates, absolute positioning percentages, and floating elements.
---

# Calista's Scrapbook — Home / Hero Section Guide

This skill documents the exact architecture, coordinate calculations, responsive scaling, and design guidelines for the **Home / Hero section** of Calista's scrapbook portfolio website.

---

## 1. Visual Design & Viewport Architecture

The Home section is a digital scrapbook composition based on a **2880 × 1620 (16:9)** master canvas. It is designed to fit the viewport edge-to-edge (`100vw × 100vh`) without distortion, letterboxing, or unwanted scrollbars.

### Two-Layer Responsive Layout Pattern

```text
.home-hero (100vw × 100vh, background: dark-bg.png cover)
 └── .scrapbook-stage (16:9 aspect-ratio, max-width: 177.78vh, max-height: 56.25vw)
      ├── .scrapbook-title-wrapper (Center SVG title)
      ├── .scrapbook-item (Butterflies, Polaroids, Ribbon, Stars)
      └── .scroll-explore (Scroll to explore link)
```

1. **Outer Viewport Container (`.home-hero`)**:
   - `width: 100vw; height: 100vh; overflow: hidden; scroll-margin-top: 0;`
   - Background image: `assets/images/home/dark-bg.png` with `background-size: cover; background-position: center;`.
   - On screens wider than 16:9 (ultrawide) or taller than 16:9 (mobile/portrait), the seamless chalkboard texture fills the entire visible screen.
   - Initial load landing behavior: `history.scrollRestoration = 'manual'` and instant reset to `(0, 0)` ensures any initial visit or page reload directly opens at the Home landing page.

2. **Proportional Canvas Stage (`.scrapbook-stage`)**:
   - `width: 100%; height: 100%; max-width: 177.78vh; max-height: 56.25vw; aspect-ratio: 16 / 9; position: relative;`
   - All internal scrapbook elements are absolutely positioned using **percentages relative to the 2880 × 1620 stage**.
   - This strictly guarantees that items **never shift, crop, or distort** relative to each other on any display size.

---

## 2. Scrapbook Asset Coordinate & Positioning Reference

All percentage positions are calculated from the master canvas:
$$\text{left } \% = \left(\frac{x}{2880}\right) \times 100, \quad \text{top } \% = \left(\frac{y}{1620}\right) \times 100, \quad \text{width } \% = \left(\frac{w}{2880}\right) \times 100$$

| Element | File Path | Canvas $x, y$ | Asset Size | CSS Absolute Coordinates | z-index | Notes |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Dark Texture Background** | `assets/images/home/dark-bg.png` | `0, 0` | 2880 × 1620 | `background-size: cover;` | 0 | Seamless dark brown chalkboard |
| **Center Script Title** | `assets/images/home/home-title.png` | `186, -94` | 2682 × 1589 | SVG `viewBox="0 0 2880 1620"` | 10 | "Calista's scrapbook" pink title |
| **Lace Butterflies** | `assets/images/home/kupu.png` | `213, 292` | 408 × 429 | `left: 7.40%; top: 18.02%; width: 14.17%;` | 5 | Lace texture with drop-shadow |
| **Selfie Polaroid** | `assets/images/home/selfie.png` | `213, 981` | 425 × 483 | `left: 7.40%; top: 60.56%; width: 14.76%;` | 6 | Pink washi tape (tilt -17.2° baked in) |
| **Mirror Selfie Polaroid** | `assets/images/home/mirrorselfie.png` | `2277, 302` | 465 × 528 | `left: 79.06%; top: 18.64%; width: 16.15%;` | 6 | Checkered tape (tilt +11.5° baked in) |
| **White Lace Ribbon** | `assets/images/home/pita-putih.png` | `1895, 1080` | 504 × 446 | `left: 65.80%; top: 66.67%; width: 17.50%;` | 5 | White ribbon bow drop-shadow |
| **Star: Top-Center** | `assets/images/home/bintang-silver.png` | `1688, 289` | 122 × 120 | `left: 58.61%; top: 17.84%; width: 4.24%;` | 7 | Twinkle animation (delay 0s) |
| **Star: Mid-Left** | `assets/images/home/bintang-silver.png` | `635, 791` | 122 × 120 | `left: 22.05%; top: 48.83%; width: 4.24%;` | 7 | Twinkle animation (delay 0.9s) |
| **Star: Bottom-Center** | `assets/images/home/bintang-silver.png` | `1029, 1399` | 122 × 120 | `left: 35.73%; top: 86.36%; width: 4.24%;` | 7 | Twinkle animation (delay 1.8s) |
| **Star: Right Ribbon** | `assets/images/home/bintang-silver.png` | `2569, 1115` | 122 × 120 | `left: 89.20%; top: 68.83%; width: 4.24%;` | 7 | Twinkle animation (delay 2.7s) |
| **Scroll to Explore** | HTML text link (`#about`) | `1440, 1526` | Auto | `left: 50%; transform: translateX(-50%); bottom: 4.8%;` | 15 | Smooth scroll navigation to `#about` |
| **Floating Sound Button** | `assets/images/sound-icon.png` | Viewport | 84 × 84 | `position: fixed; bottom: clamp(20px, 3vw, 36px); right: clamp(20px, 3vw, 36px);` | 9999 | Fixed across all sections |

---

## 3. HTML Structure Reference

```html
<!-- HOME / HERO SECTION -->
<section id="home" class="home-hero" aria-label="Calista's Scrapbook Home">
    <div class="scrapbook-stage">

        <!-- 1. Center Title -->
        <div class="scrapbook-title-wrapper">
            <svg class="handwriting-svg" viewBox="0 0 2880 1620" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Calista's scrapbook title">
                <image href="assets/images/home/home-title.png" x="186" y="-94" width="2682" height="1589" />
            </svg>
        </div>

        <!-- 2. Lace Butterflies (Top-Left) -->
        <img src="assets/images/home/kupu.png" class="scrapbook-item item-butterflies" alt="Lace Butterflies" loading="eager">

        <!-- 3. Polaroid Selfie with Pink Washi Tape (Bottom-Left) -->
        <img src="assets/images/home/selfie.png" class="scrapbook-item item-selfie" alt="Calista Selfie Polaroid" loading="eager">

        <!-- 4. Polaroid Mirror Selfie with Checkered Washi Tape (Top-Right) -->
        <img src="assets/images/home/mirrorselfie.png" class="scrapbook-item item-mirrorselfie" alt="Calista Mirror Selfie Polaroid" loading="eager">

        <!-- 5. White Lace Ribbon Bow (Bottom-Right) -->
        <img src="assets/images/home/pita-putih.png" class="scrapbook-item item-ribbon" alt="White Lace Ribbon Bow" loading="eager">

        <!-- 6. Silver Sparkle Stars -->
        <img src="assets/images/home/bintang-silver.png" class="scrapbook-item item-star star-top-center" alt="Silver Star" loading="eager">
        <img src="assets/images/home/bintang-silver.png" class="scrapbook-item item-star star-mid-left" alt="Silver Star" loading="eager">
        <img src="assets/images/home/bintang-silver.png" class="scrapbook-item item-star star-bottom-center" alt="Silver Star" loading="eager">
        <img src="assets/images/home/bintang-silver.png" class="scrapbook-item item-star star-right-ribbon" alt="Silver Star" loading="eager">

        <!-- 7. SCROLL TO EXPLORE (Bottom Center) -->
        <a href="#about" class="scroll-explore" aria-label="Scroll to explore portfolio">
            <span>SCROLL TO EXPLORE</span>
        </a>

    </div>
</section>

<!-- Global Floating Action Button (placed at <body> level) -->
<button class="sound-button" aria-label="Toggle background audio" aria-pressed="false">
    <img src="assets/images/sound-icon.png" alt="Sound toggle icon">
</button>
```

---

## 4. Key Rules for Agents & Developers

1. **Never Flatten Foreground Elements**:
   Do not merge the polaroids, butterflies, ribbon, or stars back into `dark-bg.png`. They must remain discrete HTML elements to preserve interactivity, hover animations, and high-resolution rendering.

2. **Preserve Path Resolution**:
   - From root `index.html`: Reference files via `assets/images/...`, `assets/css/...`, and `assets/jss/...`.
   - From `assets/css/*.css`: Reference files via `../images/...` and `../fonts/...`.

3. **Stage Proportions Must Not Break**:
   Do not remove `aspect-ratio: 16 / 9; max-width: 177.78vh; max-height: 56.25vw;` from `.scrapbook-stage`. This rule prevents asset overlap or clipping when users resize their browser.

4. **Floating Button Scope**:
   `.sound-button` is intentionally `position: fixed;` with `z-index: 9999;` located outside `#home` so it floats gracefully throughout the entire portfolio page.

5. **Custom Cursor Coordination**:
   The custom cursor (`assets/css/cursor.css` and `assets/jss/cursor.js`) uses `z-index: 999999; pointer-events: none;`. Any interactive elements (buttons, links) must remain interactive underneath without custom cursor conflict.

---

## 5. Animations & Interactive Dynamics

The Home section features rich, organic micro-interactions designed to avoid feeling like a flat presentation slide:

1. **Continuous Organic Micro-Movements**:
   - **Butterflies (`.item-butterflies`)**: Rhythmic 3D fluttering (`butterflyFlutter` 5s loop) with simulated wing flap scaling and soft hover takeoff (`butterflyExcited`).
   - **Polaroid Photos (`.item-selfie`, `.item-mirrorselfie`)**: Breathing paper floats with offset tilts (`polaroidFloatLeft`, `polaroidFloatRight`). On hover, they elevate with physical depth shadows (`drop-shadow(0 28px 50px rgba(0, 0, 0, 0.65))`).
   - **White Ribbon Bow (`.item-ribbon`)**: Delicate cloth floating sway (`ribbonFloat`).
   - **Silver Stars (`.item-star`)**: Dynamic twinkle with rotation, plus spinning flare on hover (`starHoverSpin`).
   - **Center Script Title (`.scrapbook-title-wrapper`)**: Subtle ambient breathing pulse.

2. **Multiplane Mouse Parallax**:
   - GPU-composited parallax dynamically adjusts `--mouse-x` and `--mouse-y` CSS variables on `#home` via a lerped `requestAnimationFrame` loop.
   - Distinct depth layers: Foreground stars drift fastest (-26px), butterflies drift with flutter (-22px), polaroids drift in opposing directions (18px / -16px), and title maintains subtle foreground depth (8px).
   - Automatically pauses via `IntersectionObserver` when scrolled out of view.

3. **Tactile Spring Bounce & Sound Feedback**:
   - Clicking any element triggers an elastic spring reaction (`.is-tapped` via `tapSpring`).
   - Sound synthesis: Polaroids and ribbon play authentic paper rustle (`playPaperSound`), butterflies play adhesive sticker peel (`playStickerSound`), and stars play clean pop chimes (`playClickSound`).

4. **Stardust Trail & Sparkle Bursts**:
   - Cursor movement across `#home` generates delicate stardust particles that sparkle and fade.
   - Clicking any scrapbook item emits a radial burst of silver star particles (`createSparkleBurst`).
