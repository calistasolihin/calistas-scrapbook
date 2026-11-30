---
name: about-section
description: >-
  Use this skill whenever maintaining, updating, debugging, or extending the About Me section
  of Calista's scrapbook portfolio. Covers the 100vw x 100vh viewport layout, the 16:9 proportional stage,
  scroll-margin-top navbar overlay, the 6 clickable interactive elements, the Web Audio API sound effect,
  and the scrapbook popup modal system.
---

# Calista's Scrapbook — About Me Section Guide

This skill documents the architecture, exact positioning calculations, interactive behaviors, audio synthesis, and design standards for the **About Me section (`#about`)** of Calista's scrapbook portfolio website.

---

## 1. Visual Design & Viewport Architecture

The About Me section is a full-viewport digital scrapbook composition based on a **3840 × 2160 (16:9)** master canvas. It is designed to fit the viewport edge-to-edge (`100vw × 100vh`) without distortion or unintended scrollbars.

### Two-Layer Responsive Layout Pattern

```text
.about-section (100vw × 100vh, background: about-me-bg.png cover, scroll-margin-top: 0)
 └── .about-stage (16:9 aspect-ratio, max-width: 177.78vh, max-height: 56.25vw)
      ├── .about-title (Non-clickable cursive "About Me" heading)
      ├── .about-star (Non-clickable decorative silver stars)
      ├── .about-clickable (5 individual interactive scrapbook elements: selfie, envelope, camera, vinyl-pink, movie-poster)
      └── .about-modal-backdrop (Scrapbook card popup modal)
```

1. **Outer Viewport Container (`.about-section`)**:
   - `width: 100vw; height: 100vh; min-height: 100vh; overflow: hidden;`
   - Background: `assets/images/about me/about-me-bg.png` (`#F1EDE9` cream background with brown lace trim along the bottom edge).
   - **`scroll-margin-top: 0;`**: Overrides the global scroll padding so that clicking the "ABOUT" navigation link smoothly scrolls the page to align `#about` at `y = 0`, allowing the fixed navigation bar to **overlap** the top portion of the section directly (matching the Home section behavior).

2. **Proportional Canvas Stage (`.about-stage`)**:
   - `width: 100%; height: 100%; max-width: 177.78vh; max-height: 56.25vw; aspect-ratio: 16 / 9; position: relative;`
   - All internal elements are absolutely positioned using **percentages relative to the 3840 × 2160 canvas**.
   - Ensures that all assets maintain their exact relative scale, proportions, and placement on any screen size.

---

## 2. Asset Coordinate & Positioning Reference

Percentage positions are derived from the 3840 × 2160 canvas:
$$\text{left } \% = \left(\frac{x}{3840}\right) \times 100, \quad \text{top } \% = \left(\frac{y}{2160}\right) \times 100, \quad \text{width } \% = \left(\frac{w}{3840}\right) \times 100$$

| Element | File Path | Canvas Coordinates | CSS Coordinates | z-index | Type |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Cream Lace Background** | `assets/images/about me/about-me-bg.png` | `0, 0` (2880 × 1620) | `background-size: cover;` | 0 | Static Background |
| **"About Me" Title** | `assets/images/about me/about-title.png` | `x: 1310, y: 260, w: 1246` | `left: 34.11%; top: 12.04%; width: 32.45%;` | 5 | Non-clickable Heading |
| **Star: Top-Left** | `assets/images/home/bintang-silver.png` | `x: 1054, y: 260, w: 93` | `left: 27.45%; top: 12.04%; width: 2.42%;` | 6 | Decorative Star |
| **Star: Top-Right** | `assets/images/home/bintang-silver.png` | `x: 2836, y: 320, w: 91` | `left: 73.85%; top: 14.81%; width: 2.37%;` | 6 | Decorative Star |
| **Star: Bottom-Left** | `assets/images/home/bintang-silver.png` | `x: 254, y: 1730, w: 93` | `left: 6.61%; top: 80.09%; width: 2.42%;` | 6 | Decorative Star |
| **Star: Bottom-Right** | `assets/images/home/bintang-silver.png` | `x: 3044, y: 1784, w: 91` | `left: 79.27%; top: 82.59%; width: 2.37%;` | 6 | Decorative Star |
| **Floral Postage Stamp** | `assets/images/about me/stamp-pink.png` | `x: 234, y: 276, w: 467` | `left: 6.09%; top: 12.78%; width: 12.16%;` | 10 | Decorative Postage Stamp (Non-clickable) |
| **Pink Vinyl Record** | `assets/images/about me/vinyl-pink.png` | `x: 168, y: 900, w: 733` | `left: 4.38%; top: 41.67%; width: 19.09%;` | 12 | **Clickable Item** (`vinyl-pink`) |
| **Vintage Cyber-shot Camera** | `assets/images/about me/camera.png` | `x: 495, y: 530, w: 960` | `left: 12.89%; top: 24.54%; width: 25.00%;` | 15 | **Clickable Item** (`camera`) |
| **Movie Poster Slideshow** | `assets/images/about me/movie poster/movie-poster[1-8].png` | `x: 852, y: 1200, w: 549` | `left: 22.19%; top: 55.56%; width: 14.30%;` | 16 | **Clickable Item** (`movie-poster`, 1s slideshow) |
| **Embroidered Heart 1** | `assets/images/about me/hati1.png` | `x: 530, y: 1640, w: 235` | `left: 13.80%; top: 75.93%; width: 6.12%;` | 18 | Decorative Heart Patch (Non-clickable) |
| **Polaroid Selfie** | `assets/images/about me/selfie-about.png` | `x: 1450, y: 680, w: 951` | `left: 37.76%; top: 31.48%; width: 24.77%;` | 17 | **Clickable Item** (`selfie`) |
| **Polka Dot Ribbon Bow** | `assets/images/about me/ribbon-polkadot.png` | `x: 1250, y: 1500, w: 701` | `left: 32.55%; top: 69.44%; width: 18.26%;` | 22 | Decorative Ribbon Bow (Non-clickable) |
| **Rom&nd Lip Tint** | `assets/images/about me/liptint.png` | `x: 2200, y: 1200, w: 333` | `left: 57.29%; top: 55.56%; width: 8.67%;` | 24 | Decorative Lip Tint (Non-clickable) |
| **Pressed Pink Flower** | `assets/images/about me/flower-pink.png` | `x: 2350, y: 500, w: 651` | `left: 61.20%; top: 23.15%; width: 16.95%;` | 20 | Decorative Pink Flower (Non-clickable) |
| **Brown Envelope & Note** | `assets/images/about me/envelope-about.png` | `x: 2650, y: 500, w: 1001` | `left: 69.01%; top: 23.15%; width: 26.07%;` | 14 | **Clickable Item** (`envelope`) |
| **Embroidered Heart 2** | `assets/images/about me/hati2.png` | `x: 3300, y: 382, w: 341` | `left: 85.94%; top: 17.69%; width: 8.88%;` | 26 | Decorative Heart Patch (Non-clickable) |
| **Cream Wax Seal** | `assets/images/about me/stamp-cream.png` | `x: 3350, y: 1400, w: 387` | `left: 87.24%; top: 64.81%; width: 10.08%;` | 28 | Decorative Wax Seal (Non-clickable) |
| **"TAP ELEMENTS" Hint** | Text | Center stage | `left: 50%; top: 88.5%; transform: translateX(-50%);` | 10 | Static Hint Text |

---

## 3. Interactive Scrapbook Popup Card & Audio Architecture

### Interaction Flow
1. **User Click or Tap**:
   - Clicking any `.about-clickable` button triggers `showPopup(itemKey, clickedButton)` in `assets/jss/about.js`.
   - Plays a playful tactile click sound via the native **Web Audio API**.
   - Adds `.is-active-item` to the clicked element (giving it a soft drop-shadow highlight).
2. **Card Display**:
   - Displays `.about-modal-backdrop` with `is-open` class.
   - Clean, minimal handwritten card layout: washi tape, card header (category tag & script title), card divider, and footer hint are removed so the popup modal focuses purely on the center-aligned story paragraph (`#popupStory`) and the camera photo carousel.
3. **Switching Items**:
   - Clicking another item while the popup is open triggers an in-place micro-transition (`.is-updating`) without closing the modal backdrop.
4. **Closing Behaviors**:
   - Clicking the close button (`#closeAboutModal`).
   - Clicking the outer backdrop (`#aboutModal`).
   - Pressing the `Escape` key on desktop.

### Web Audio API Synthesizer
- Built in `assets/jss/about.js`.
- Uses a dual sound layer:
  1. Soft sine wave frequency sweep (920Hz $\rightarrow$ 340Hz over 0.08s) for playful pop tone.
  2. Bandpassed noise burst (1600Hz over 0.025s) for authentic paper/scrapbook texture.
- **Rules**: Zero external audio files, no autoplay, and only triggers upon user interaction.

### Story Customization
All story text is stored in `ABOUT_ITEMS_DATA` within `assets/jss/about.js`:
```javascript
const ABOUT_ITEMS_DATA = {
    'camera': {
        title: 'Vintage Cyber-shot Camera',
        tag: 'Photography & Memories',
        story: '...'
    },
    // ... other 10 items
};
```

### Camera Photo Carousel
- When `camera` (`Vintage Cyber-shot Camera`) is clicked, the modal reveals an integrated photo carousel (`#aboutCameraCarousel`).
- **Asset directory**: `assets/images/about me/carousel/` containing 10 photos (`photo-1.JPG`, `photo-2.jpg`, `photo-3.JPG`, `photo-4.jpg`, `photo-5.jpg`, `photo-6.JPG`, `photo-7.JPG`, `photo-8.jpg`, `photo-9.jpg`, `photo-10.jpg`).
- **Aspect Ratio & Uncropped Rendering**: All photos render at their true original aspect ratios (`object-fit: contain; max-width: 100%; max-height: 100%`) with flex centering and horizontal arrow padding (`padding: 10px 42px`) so neither portrait nor landscape photos are cropped.
- **Controls**:
  - Chevron buttons: previous (`#aboutCarouselPrev`) and next (`#aboutCarouselNext`) with infinite circular navigation.
  - Dot indicators (`.about-carousel-dot`) reflecting active slide with direct jump capability.
  - Keyboard navigation: `ArrowLeft` / `ArrowRight` when modal is open and camera carousel is visible.
  - Touch support: left/right swipe gestures for mobile devices.
  - Interactive audio: triggers `playScrapbookClick()` on slide change.
  - Reset: automatically resets to slide 0 when closing modal or switching to other items.

### Envelope Skills Graphic
- When `envelope` (`Handwritten Envelope & Note`) is clicked, the modal reveals the creative tools graphic (`#aboutEnvelopeSkills` displaying `assets/images/about me/skills.png`).
- Displays uncropped below the updated story text, seamlessly hidden when other pop-up stories are active.

---

## 4. Key Files & Separation of Concerns

- **HTML Structure**: `index.html` (under `<section id="about" class="about-section">`).
- **CSS Styling**: `assets/css/about.css` (linked in `<head>`).
- **JavaScript & Audio**: `assets/jss/about.js` (linked before `</body>`).
- **Image Assets**: `assets/images/about me/` and `assets/images/about me/carousel/` directories.
