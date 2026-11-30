---
name: project-popup
description: >-
  Use this skill whenever maintaining, updating, debugging, or extending the Project section popup modal system
  (specifically the Osaka project detail modal, the endless infinite carousel, mixed-media photo/video viewer,
  optical chevron buttons, Fira Code typography, and responsive controls) of Calista's scrapbook portfolio.
---

# Calista's Scrapbook — Project Section Popup Modal & Endless Carousel Guide

This skill documents the exact architecture, markup structure, CSS layout, JavaScript controller, and design standards for the **Project Section Detail Popup Modal (`#projectOsakaModal`)** and its **Endless Infinite Carousel Slider** in Calista's scrapbook portfolio website.

---

## 1. Overview & Visual Design

When a user clicks on the Osaka project card (`preview-osaka.png` / `.project-card-top`) within the Project section (`#project`), a custom popup modal appears with a two-column presentation:
- **Left Column**: Proportional 3:4 mixed-media photo & video carousel on a warm beige background (`#ECE7DF`), featuring endless infinite sliding, optically balanced circular navigation buttons, and a frosted dot indicator capsule.
- **Right Column**: Project story and metadata set in clean **Fira Code** typography (title, category, narrative description, and an outbound Instagram link button).

---

## 2. Component Hierarchy & DOM Structure

```text
#projectOsakaModal.project-modal-backdrop (Fixed overlay, backdrop-filter blur)
 └── .project-modal-card (Max 960px, min 500px, 4px radius, entrance scale animation)
      ├── #closeProjectModal.project-modal-close (Top-right "×" button)
      │
      ├── .project-modal-left (Beige #ECE7DF container, 48% width)
      │    └── #osakaCarousel.project-carousel
      │         └── .project-carousel-wrapper (3:4 aspect ratio, max-height 490px)
      │              ├── .project-carousel-viewport (overflow: hidden, 4px radius)
      │              │    └── #osakaCarouselTrack.project-carousel-track (flex, transform transition)
      │              │         ├── .project-carousel-slide.carousel-clone (Prepend clone: Slide 10)
      │              │         ├── .project-carousel-slide.active (Slide 1: osaka-1.png)
      │              │         ├── ... (Slides 2 to 9: mixed images & videos)
      │              │         ├── .project-carousel-slide (Slide 10: osaka-10.png)
      │              │         └── .project-carousel-slide.carousel-clone (Append clone: Slide 1)
      │              │
      │              ├── #osakaCarouselPrev.project-carousel-btn.prev-btn (Circle button, anchored at left edge)
      │              ├── #osakaCarouselNext.project-carousel-btn.next-btn (Circle button, anchored at right edge)
      │              └── #osakaCarouselDots.project-carousel-dots (Frosted capsule inside photo frame)
      │                   └── .carousel-dot (10 dots, active dot expands to 14px)
      │
      └── .project-modal-right (White #FFFFFF container, 52% width)
           ├── .project-modal-header
           │    ├── #projectModalTitle.project-modal-title ("UNFOLD JOY\nACROSS OSAKA")
           │    └── .project-modal-category ("TRAVEL POSTER & BROCHURE")
           ├── .project-modal-body
           │    ├── <p> (Project background & objectives)
           │    └── <p> (Design narrative & storytelling)
           └── .project-modal-footer
                └── a.project-modal-link ("MORE ABOUT THIS ↗" outbound link)
```

---

## 3. Typography & Styling Specifications

All text inside the right panel adheres strictly to **Fira Code**:

| Element | Selector | Font Family | Size | Weight | Case / Transform | Letter Spacing | Color |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Project Title** | `.project-modal-title` | `'Fira Code', monospace` | 30pt (~32px) | 600 (Semibold) | ALL CAPS | Normal | `#3C3028` |
| **Category** | `.project-modal-category` | `'Fira Code', monospace` | 18pt (~18px) | 400 (Regular) | ALL CAPS | `0.08em` | `#5A473B` |
| **Background Story** | `.project-modal-body p` | `'Fira Code', monospace` | 14pt (~14px) | 400 (Regular) | Sentence case | Normal | `#5A473B` |
| **Outbound Button** | `.project-modal-link` | `'Fira Code', monospace` | 12pt (~12px) | 600 (Semibold) | ALL CAPS | `0.06em` | `#C4707E` |

### Color & Geometry Tokens
- **Backdrop**: `rgba(26, 17, 13, 0.72)` with `backdrop-filter: blur(5px)`
- **Card Background**: `#FFFFFF`, `border-radius: 4px`, `box-shadow: 0 24px 60px rgba(0, 0, 0, 0.45)`
- **Left Panel**: Background `#ECE7DF`, `padding: 16px 20px`
- **Photo Container (`.project-carousel-wrapper`)**: `aspect-ratio: 3 / 4; max-height: 490px; max-width: calc(100% - 36px);`
- **Slide Background**: `#FAF8F5`, `box-shadow: 0 4px 20px rgba(0, 0, 0, 0.12)`

---

## 4. Optical Chevron Button Alignment

Because chevrons (`<` and `>`) possess non-uniform visual mass and vertex curvature relative to circular perimeters, standard mathematical bounding-box centering causes chevrons to appear visually uncentered. The polyline coordinates are shifted to achieve optical balance:

### Button Specifications
- **Button Size**: `36px × 36px`, `border-radius: 50%`, `background: rgba(255, 255, 255, 0.95)`, `box-shadow: 0 4px 14px rgba(0, 0, 0, 0.22)`
- **SVG Frame**: `viewBox="0 0 24 24" width="28" height="28" stroke-width="2.8"`
- **Left Button (`#osakaCarouselPrev`)**:
  - Anchored at `left: -30px; transform: translate(-50%, -50%);`
  - Optically shifted polyline:
    ```html
    <polyline points="13.5 18 7.5 12 13.5 6"></polyline>
    ```
- **Right Button (`#osakaCarouselNext`)**:
  - Anchored at `right: -30px; transform: translate(50%, -50%);`
  - Optically shifted polyline:
    ```html
    <polyline points="10.5 18 16.5 12 10.5 6"></polyline>
    ```

---

## 5. Dot Indicators Floating Capsule

The dot indicators are placed **inside** `.project-carousel-wrapper` so they float directly on the bottom edge of the photo rather than being detached in the beige container:
- **Container (`.project-carousel-dots`)**:
  - `position: absolute; bottom: 12px; left: 50%; transform: translateX(-50%); z-index: 10;`
  - Frosted capsule backdrop: `background: rgba(255, 255, 255, 0.7); backdrop-filter: blur(4px); padding: 4px 8px; border-radius: 12px;`
- **Inactive Dot**: `width: 6px; height: 6px; border-radius: 50%; background: rgba(85, 68, 56, 0.35);`
- **Active Dot**: `width: 14px; border-radius: 4px; background: #5A473B;`

---

## 6. Endless Infinite Carousel Architecture (`assets/jss/project.js`)

The carousel employs a 2-clone buffer technique for infinite bi-directional sliding without rewinds.

### Track Layout ($N = 10$)
$$\text{Track Elements: } [\text{Clone of Slide 10}] \underbrace{[\text{Slide 1}] \ldots [\text{Slide 10}]}_{10 \text{ Real Slides}} [\text{Clone of Slide 1}]$$
- Total elements in track: $N + 2 = 12$
- Initial `currentTrackIndex`: `1` (`translateX(-100%)`, pointing to real Slide 1)

### Navigation & Boundary Reset Lifecycle
1. **Forward Slide (`nextSlide()`)**:
   - Slides from Slide 10 (`trackIndex = 10`) to `firstClone` (`trackIndex = 11`) with smooth `0.4s` transition.
   - Dot indicator immediately highlights Dot 1 (`realIndex = 0`).
   - On `transitionend`:
     - Instantly sets `currentTrackIndex = 1` and `translateX(-100%)` with `transition: none`.
     - Forces reflow (`void track.offsetHeight`) and restores smooth transition for subsequent slides.
2. **Backward Slide (`prevSlide()`)**:
   - Slides from Slide 1 (`trackIndex = 1`) to `lastClone` (`trackIndex = 0`) with smooth `0.4s` transition.
   - Dot indicator immediately highlights Dot 10 (`realIndex = 9`).
   - On `transitionend`:
     - Instantly sets `currentTrackIndex = 10` and `translateX(-1000%)` with `transition: none`.
     - Forces reflow and restores smooth transition.
3. **Transition Guard**:
   - `isTransitioning` flag prevents click-spamming or rapid-key queuing from disrupting boundary resets.
4. **Mixed Media Video Handling**:
   - Whenever an active slide changes, any `<video>` element on that slide has `currentTime = 0` and is auto-played (muted).
   - All videos on non-active slides are automatically paused.
   - When the modal is closed, all videos in the track are paused immediately.
5. **Multi-Input Controls**:
   - **Click**: Prev / Next buttons.
   - **Dots**: Clicking any `.carousel-dot` jumps directly to `realIdx + 1`.
   - **Keyboard**: Left (`ArrowLeft`) and Right (`ArrowRight`) arrow keys navigate slides; `Escape` closes the modal.
   - **Touch Gestures**: Horizontal swipe (`touchstart` & `touchend` with $>40\text{px}$ threshold).

---

## 7. Modal Lifecycle & Audio Integration

### Opening Modal (`openOsakaModal()`)
1. Triggered on click of `.project-card-top` (`preview-osaka.png`):
   ```javascript
   if (card.classList.contains("project-card-top") || card.getAttribute("data-title") === "Osaka" || card.querySelector('img[src*="preview-osaka"]')) {
       openOsakaModal();
       return;
   }
   ```
2. Adds `.is-open` class to `#projectOsakaModal` and sets `aria-hidden="false"`.
3. Locks body scrolling: `document.body.style.overflow = "hidden"`.
4. Resets carousel to Slide 1 (`currentTrackIndex = 1`, `translateX(-100%)`) without animation artifacts.
5. Plays tactile sound feedback via `window.soundManager.playPaperSound()` or `playPopSound()`.

### Closing Modal (`closeOsakaModal()`)
1. Removes `.is-open` class and restores body scrolling: `document.body.style.overflow = ""`.
2. Pauses all videos in the track.
3. Closes on: close button click (`#closeProjectModal`), backdrop click outside card, or `Escape` key press.

---

## 8. Carousel Transition Modes

The modal carousel engine supports two distinct transition modes:
1. **Smooth Slide Mode (`slideTransition: true`)**:
   - Used for **Osaka**, **FD UPH**, and **Hello Bakmie**.
   - Uses `0.4s cubic-bezier(0.25, 1, 0.5, 1)` sliding animation with cloned boundary buffer slides for continuous infinite looping.
2. **Instant Cut Mode (`slideTransition: false`)**:
   - Used for **Recipe Book**, **Made For More**, and **Childhood & Play**.
   - Removes sliding transition entirely (`transition: none !important`), enabling instant, tactile slideshow cuts between pages/photos without animation delay.

---

## 9. Extension Guide: Adding Popups for Other Projects

To add detail popups for remaining project cards:
1. Create a modal backdrop container `#project{Name}Modal` in `index.html` following the structure of existing modals.
2. In `assets/jss/project.js`, register the modal using `setupProjectModal`:
   ```javascript
   const myProjectModalHandler = setupProjectModal("projectMyProjectModal", "closeMyProjectModal", "myProjectCarousel", {
       slideTransition: true // or false for instant cut
   });
   ```
3. Connect the card click in `cards.forEach`:
   ```javascript
   if (card.classList.contains("project-card-...") || card.getAttribute("data-title") === "...") {
       if (myProjectModalHandler) myProjectModalHandler.openModal();
       return;
   }
   ```
4. Keep the consistent **Fira Code** typography scale and color tokens for seamless visual coherence.
