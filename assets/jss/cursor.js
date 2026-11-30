// ==========================================================================
// CUSTOM CURSOR — 29.3 × 42.2 px
// Follows mouse, stays active over all elements, never disappears inside page.
// ==========================================================================

(function () {
    "use strict";

    // Create cursor element and append to <body>
    const cursor = document.createElement("div");
    cursor.id = "custom-cursor";
    document.body.appendChild(cursor);

    let curX = -9999;
    let curY = -9999;
    let rafId = null;

    // Apply position via transform (GPU-accelerated, no layout thrash)
    function updatePosition() {
        cursor.style.transform = `translate(${curX}px, ${curY}px)`;
        rafId = null;
    }

    document.addEventListener("mousemove", (e) => {
        curX = e.clientX;
        curY = e.clientY;
        if (!rafId) {
            rafId = requestAnimationFrame(updatePosition);
        }
    }, { passive: true });

    // Hide when mouse leaves the browser viewport
    document.addEventListener("mouseleave", () => {
        cursor.style.opacity = "0";
    });

    // Show when mouse enters the browser viewport
    document.addEventListener("mouseenter", () => {
        cursor.style.opacity = "1";
    });

})();
