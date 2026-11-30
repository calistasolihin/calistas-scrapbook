---
name: contact-section
description: >-
  Use this skill whenever maintaining, updating, debugging, or extending the Contact section
  and envelope scroll-reveal animation of Calista's scrapbook portfolio. Covers the 200vh scrollable
  container, 100vh sticky viewport, envelope layer order (z-index 1-6), Frame A to Frame B scroll
  interpolation, business card interactive outbound links (Instagram, LinkedIn, Mailto), background
  sizing (100% auto uncropped), and responsive mobile adaptations.
---

# Calista's Scrapbook — Contact Section Guide

This skill documents the architecture, exact positioning calculations, scroll animation engine, layering standards, interactive outbound links, and maintenance procedures for the **Contact Section (`#contact`)** of Calista's scrapbook portfolio website.

---

## 1. Visual Design & Viewport Architecture

The Contact section is a single-section scroll-driven interactive reveal built with plain vanilla HTML, CSS, and JavaScript (zero external libraries, CDNs, or frameworks).

### Viewport & Scroll Structure

```text
#contact.contact-section (height: 200vh, min-height: 200vh, background: #F1EEE9)
 └── .contact-sticky-viewport (position: sticky; top: 0; width: 100vw; height: 100vh; overflow: hidden)
      ├── Background: assets/images/contact/contact-bg.png (background-size: 100% auto; position: center bottom)
      └── .envelope-group#envelopeGroup (width: 38.8vw, drops 10% height from Frame A to B)
           ├── Layer 1: .back-envelope (z-index: 1, base envelope container)
           ├── Layer 2: .item-card (z-index: 2, business card with 4 interactive outbound links)
           ├── Layer 3: .item-photo (z-index: 3, profile polaroid photo)
           ├── Layer 4: .item-message (z-index: 4, warm message lace doily)
           ├── Layer 5: .front-envelope (z-index: 5, semi-transparent 88% opacity overlay)
           └── Layer 6: .item-flower (z-index: 6, white flower, always on top)
```

1. **Outer Scroll Container (`#contact.contact-section`)**:
   - `height: 200vh; min-height: 200vh;`
   - Scrollable height allows visitors to smoothly scrub progress $p \in [0, 1]$.
   - Background: solid warm off-white `#F1EEE9`.
   - **Crucial Rule**: Parent containers (`html, body`) must use `overflow-x: clip;` (not `hidden`), otherwise CSS `position: sticky` will fail to lock.

2. **Sticky Viewport (`.contact-sticky-viewport`)**:
   - `position: sticky; top: 0; left: 0; width: 100vw; height: 100vh; overflow: hidden;`
   - **Background Image**: `assets/images/contact/contact-bg.png` (`3360 × 1750px`, 1.92:1 aspect ratio) featuring the decorative script watermark outline *"Calista Solihin"*.
   - **Background Sizing Rule**: Must use `background-size: 100% auto; background-position: center bottom; background-repeat: no-repeat;`. Never use `background-size: cover;` as it crops the left and right letters on standard 16:10 / 16:9 laptop screens.

3. **Envelope Group Container (`.envelope-group`)**:
   - `width: 38.8vw;` (82vw on mobile $\le 768\text{px}$).
   - `left: calc(49.3vw - (38.8vw / 2));` (horizontally centered at 49.3% of viewport).
   - `top: 6vh;` (8vh on mobile).
   - Animates vertically: drops down by **10% of its own height** from Frame A to Frame B via `translate3d(0, groupDropY, 0)`.
   - `pointer-events: none;` on the group container; interactive child elements explicitly enable `pointer-events: auto;`.

---

## 2. Layer Order & Stacking Reference

Strict layer ordering must be maintained using CSS `z-index` (never clipping paths):

| Layer | Element | Selector | z-index | Opacity | Pointer Events | Description |
| :---: | :--- | :--- | :---: | :---: | :---: | :--- |
| **1** | Back Envelope | `.back-envelope` | `1` | `1.0` | `none` | Base PNG (1560 × 1806) defining size and open back flap |
| **2** | Business Card | `.item-card` | `2` | `1.0` | `auto` | Dark brown card containing 4 clickable outbound links |
| **3** | Profile Photo | `.item-photo` | `3` | `1.0` | `none` | Polaroid selfie photo |
| **4** | Warm Message | `.item-message` | `4` | `1.0` | `none` | White lace doily with printed note |
| **5** | Front Envelope | `.front-envelope` | `5` | `0.88` | `none` | Semi-transparent pink envelope front |
| **6** | White Flower | `.item-flower` | `6` | `1.0` | `none` | Decorative flower on bottom-right of doily |

> [!IMPORTANT]
> **Pointer Events Rule**: Decorative layers (`.front-envelope`, `.item-photo`, `.item-message`, `.item-flower`) MUST have `pointer-events: none`. This guarantees that transparent PNG bounding boxes never intercept or block clicks on the business card links underneath.

---

## 3. Envelope Alignment & Asset Calibration

The front and back envelope assets are exported separately on a **1560 × 1806px** canvas:
- `assets/images/contact/back-envelope.png`
- `assets/images/contact/front-envelope.png`

### Alignment Calibration
- `front-envelope.png` was calibrated by shifting it **-21px horizontally** relative to Canva's raw export so that its left vertex ($x=40$) and right flap fold ($x=1506$ at $y=720$) match `back-envelope.png` $1:1$ down to the pixel.
- Both assets share the exact same `1560 × 1806` bounding box and overlap seamlessly with `top: 0; left: 0; width: 100%; height: 100%;`.

---

## 4. Scroll Animation Engine & Coordinates

The animation is driven by vanilla JavaScript in `assets/jss/contact.js` inside a `requestAnimationFrame` loop on `window.scroll`.

### Easing & Interpolation
- Movement uses standard **`easeOutCubic`**:
  $$t_{\text{eased}} = 1 - (1 - t)^3$$
- Items interpolate in **position space** (center percentages of envelope box width and height):
  $$\text{cx} = \text{lerp}(\text{frameA.x}, \text{frameB.x}, t_{\text{eased}})$$
  $$\text{cy} = \text{lerp}(\text{frameA.y}, \text{frameB.y}, t_{\text{eased}})$$
  $$\text{tx} = (\text{cx} / 100) \times \text{envW} - (\text{itemW} / 2)$$
  $$\text{ty} = (\text{cy} / 100) \times \text{envH} - (\text{itemH} / 2)$$
- Only accelerated via `transform: translate3d(tx, ty, 0)` with `will-change: transform`.

### Staggered Progress Timeline & Coordinates

| Item | Selector | Width % | Start $p$ | End $p$ | Frame A Center $(x, y)$ | Frame B Center $(x, y)$ | Rotation |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **Envelope Group** | `#envelopeGroup` | `38.8vw` | `0.00` | `1.00` | `top: 6vh` | Moves down by $+10\%$ height | `0°` |
| **Warm Message** | `.item-message` | `85.0%` | `0.00` | `0.60` | `(49.0%, 60.0%)` | `(47.0%, 37.0%)` | `0°` (pre-tilted $-9°$) |
| **Business Card** | `.item-card` | `50.0%` | `0.10` | `0.70` | `(29.0%, 44.0%)` | `(0.0%, 22.0%)` | `0°` (pre-tilted $-14°$) |
| **Profile Photo** | `.item-photo` | `46.0%` | `0.20` | `0.90` | `(70.0%, 70.0%)` | `(94.0%, 14.0%)` | `0°` (pre-tilted $+14°$) |
| **White Flower** | `.item-flower` | `27.0%` | `0.30` | `1.00` | `(55.0%, 80.0%)` | `(79.0%, 50.0%)` | `0°` |

> [!NOTE]
> - `photo.frameA.x` is set to **`70.0%`** (not `88.0%` or `72.0%`) so that the polaroid photo remains completely inside the envelope pocket ($x \le 93.0\%$) before scrolling begins.
> - **Card Trajectory Arc**: The business card follows a decoupled curved trajectory where it first lifts vertically out of the envelope pocket ($cy = 44\% \to 22\%$) before arcing smoothly to the left ($cx = 29\% \to 0\%$). This prevents the card from penetrating or clipping through the envelope's left sealed seam during scroll.
> - **Photo Trajectory Arc**: The polaroid photo similarly follows a decoupled trajectory where it lifts vertically out of the envelope pocket first ($cy = 70\% \to 14\%$) before fanning outward to the right ($cx = 70\% \to 94\%$). This prevents the photo from ever protruding through or cutting across the envelope's right side seam while inside the pocket.

---

## 5. Interactive Business Card Outbound Links

The business card (`.item-card`) contains 4 interactive outbound links mapped over the text printed on `bussiness-card.png` (748 × 580px).

### Link Targets & Specifications

| Text Label | Link Destination | Attributes | CSS Class |
| :--- | :--- | :--- | :--- |
| **`@calistasolihin`** | `https://www.instagram.com/calistasolihin?utm_source=ig_web_button_share_sheet&bqrl=ZDNlZDc0MzIxNw==` | `target="_blank"` `rel="noopener noreferrer"` | `.link-calistasolihin` |
| **`@artbycals`** | `https://www.instagram.com/artbycals?utm_source=ig_web_button_share_sheet&lqvp=ZDNlZDc0MzIxNw==` | `target="_blank"` `rel="noopener noreferrer"` | `.link-artbycals` |
| **`calistasolihinn@gmail.com`** | `mailto:calistasolihinn@gmail.com` | Opens default mail client | `.link-email` |
| **`LinkedIn`** | `https://www.linkedin.com/in/calista-solihin` | `target="_blank"` `rel="noopener noreferrer"` | `.link-linkedin` |

### Tilted Coordinate Mapping (-14.8° Tilt)

Because the business card is pre-rotated at `-14.8°`, each `.card-link` hit area is positioned using center percentages and `transform: translate(-50%, -50%) rotate(-14.8deg)`:

```css
.card-link.link-calistasolihin {
    left: 30.89%;
    top: 41.46%;
    width: 41.71%;
    height: 7.07%;
    transform: translate(-50%, -50%) rotate(-14.8deg);
}

.card-link.link-artbycals {
    left: 69.02%;
    top: 28.46%;
    width: 28.07%;
    height: 7.07%;
    transform: translate(-50%, -50%) rotate(-14.8deg);
}

.card-link.link-email {
    left: 50.82%;
    top: 54.02%;
    width: 66.44%;
    height: 7.59%;
    transform: translate(-50%, -50%) rotate(-14.8deg);
}

.card-link.link-linkedin {
    left: 54.44%;
    top: 71.68%;
    width: 22.33%;
    height: 6.9%;
    transform: translate(-50%, -50%) rotate(-14.8deg);
}
```

### Hover State
- Clean, soft translucent pill highlight: `background-color: rgba(255, 255, 255, 0.22);` with `border-radius: 4px;`.
- **No dotted borders**: Dotted/dashed outlines are intentionally omitted (`outline: none;`).

---

## 6. Accessibility & Reduced Motion

- **`prefers-reduced-motion: reduce`**:
  - The scroll pinning is disabled (`height: auto !important;`).
  - Renders **Frame B** directly in normal page flow (`render(1.0)`).
- **Semantics**:
  - All outbound links feature descriptive `aria-label` and `title` attributes.
  - Links open in new tabs securely with `rel="noopener noreferrer"`.

---

## 7. Files & Versioning Reference

| File | Purpose | Cache Buster Param |
| :--- | :--- | :--- |
| `index.html` | Section markup (lines ~1970–1995) | Main entrypoint |
| `assets/css/contact.css` | Sticky layout, layers, link coordinates | `?v=20261130f` |
| `assets/jss/contact.js` | Scroll measurement, lerp engine, CONFIG | `?v=20261130d` |
| `assets/images/contact/back-envelope.png` | Back envelope base graphic (1560 × 1806) | Unversioned |
| `assets/images/contact/front-envelope.png` | Shifted -21px aligned front layer | `?v=2` |
| `assets/images/contact/contact-bg.png` | Script watermark background (3360 × 1750) | Unversioned |
| `envelope-reveal/` | Standalone prototype copy for isolated testing | Mirrored |
