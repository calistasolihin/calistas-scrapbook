---
name: scrapbook-section
description: >-
  Use this skill whenever maintaining, updating, debugging, or extending the Create Your Own Scrapbook section
  of Calista's portfolio. Covers the 16:9 scrapbook workspace layout, 3 overlapping folder tabs, draggable and rotatable
  elements, polaroid camera integration, trash drag-and-drop, reset confirmation, and canvas export.
---

# Calista's Scrapbook — Create Your Own Scrapbook Section Guide

This skill documents the architecture, asset palette organization, dragging/transformation interactions, camera integration, and export rendering for the **Create Your Own Scrapbook section (`#scrapbook`)**.

---

## 1. Visual Design & Layout Architecture

The section is styled with a dark brown textured background (`assets/images/scrapbook/scrapbook-bg.png`) and locks into a proportional **16:9 stage (`.scrapbook-builder-stage`)** matching the visual references.

### Structure Overview
```text
.scrapbook-section (Full viewport width & height, brown texture background)
 └── .scrapbook-builder-stage (16:9 aspect-ratio, max-width: 177.78vh, max-height: 56.25vw)
      ├── .scrapbook-section-title ("CREATE YOUR OWN SCRAPBOOK!")
      ├── .folders-wrapper (Left side: 3 overlapping folders with tab switching)
      │    ├── #folder1 (Soft Pink: Letters A-Z, Note Paper, Clips, Tapes, 6 Background Papers)
      │    ├── #folder2 (Medium Pink: 10 Buttons, 5 Wax Seals, 8 Postage Stamps, 6 Plushies, 10 Patches)
      │    └── #folder3 (Brown: 4 Flowers, 4 Vinyls, Camera, Cassette, Polaroid, Ribbons, Stickers)
      ├── .scrapbook-workspace (Right side: large textured paper area)
      │    └── #scrapbookPaper -> #scrapbookElementsCanvas
      └── .scrapbook-controls-bar (Bottom controls)
           ├── #scrapbookTrash (Drag-and-drop trash can)
           ├── #scrapbookReset (Reset confirmation)
           └── #takePicBtn (High-res PNG export modal)
```

---

## 2. Key Components & Interactions

### 1. Folder Tab Stacking
- Three folder assets (`folder-softpink.png`, `folder-pink.png`, `folder-brown.png`) sit at the same origin.
- The 3 tab trigger buttons on the right edge switch the active folder by adjusting `.is-active` and `z-index`.
- Only the stacking order changes; positions remain locked.

### 2. Spawning & Dragging Elements
- Clicking any item inside a folder creates a new clone on `#scrapbookElementsCanvas`.
- Uses unified Pointer Events (`pointerdown`, `pointermove`, `pointerup`).
- Selected elements show transform handles:
  - **Top Handle**: Drag to rotate.
  - **Bottom-Right Handle**: Drag to resize.
  - **Top-Right Handle (`×`)**: Quick remove.
- Dragging over `#scrapbookTrash` highlights the trash can; releasing over it removes the instance.

### 3. Special Polaroid Element
- Clicking `polaroid.png` in Folder 3 opens `#polaroidModal`.
- **Option A (Take a Picture)**: Uses `navigator.mediaDevices.getUserMedia` for a live camera feed and snapshot capture.
- **Option B (Upload a Picture)**: Uses a file picker to insert a custom photo into the polaroid aperture.

### 4. Background Paper Selection
- Folder 1 contains 6 paper swatches: Pink Linen, Brown Polka Dot, White Pink Dots, Dark Blue Stars, Brown Kraft, and Denim Blue.
- Clicking any swatch updates the paper background texture.

### 5. Take A Pic (Canvas Export)
- Clicking `picture-button.png` renders `#scrapbookElementsCanvas` onto an HTML5 `<canvas>` at high resolution (1400 × 1005).
- Opens `#exportModal`:
  - **Save Image**: Downloads `calista-scrapbook-[timestamp].png`.
  - **Send via Email**: Validates email and submits to `window.SCRAPBOOK_EMAIL_ENDPOINT` if configured, or displays informative guidance without faking success.

---

## 3. File Organization
- **HTML**: `index.html` (under `<section id="scrapbook" class="scrapbook-section">`).
- **CSS**: `assets/css/scrapbook.css`.
- **JavaScript**: `assets/jss/scrapbook.js`.
- **Assets**: `assets/images/scrapbook/`.
