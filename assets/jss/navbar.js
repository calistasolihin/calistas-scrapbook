// ==========================================================================
// NAVBAR COMPONENT LOGIC
// - Active section highlighting on scroll via IntersectionObserver
// - Mobile hamburger toggle & auto-close
// - Smooth scroll navigation
// - Website landing page management (always lands on Home section)
// ==========================================================================

// Ensure website landing page is always the Home section on initial load or reload
if ("scrollRestoration" in history) {
    history.scrollRestoration = "manual";
}

function ensureHomeLanding() {
    if (window.location.hash && window.location.hash !== "#home") {
        history.replaceState(null, "", window.location.pathname + window.location.search);
    }
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
}

window.addEventListener("beforeunload", () => {
    window.scrollTo(0, 0);
});

// Immediate execution & load listener
ensureHomeLanding();
window.addEventListener("load", ensureHomeLanding);

document.addEventListener("DOMContentLoaded", () => {
    ensureHomeLanding();
    const navbar = document.querySelector(".navbar");
    const navLinks = document.querySelectorAll(".nav-link");
    const mobileNavLinks = document.querySelectorAll(".mobile-nav-link");
    const navToggle = document.querySelector(".nav-toggle");
    const mobileMenu = document.querySelector(".mobile-menu");
    const sections = document.querySelectorAll("section[id]");

    // --------------------------------------------------------------------------
    // 1. Mobile Menu Toggle
    // --------------------------------------------------------------------------
    if (navToggle && mobileMenu) {
        navToggle.addEventListener("click", () => {
            const isOpen = navToggle.classList.toggle("is-open");
            mobileMenu.classList.toggle("is-open", isOpen);
            navToggle.setAttribute("aria-expanded", String(isOpen));
            mobileMenu.setAttribute("aria-hidden", String(!isOpen));
        });

        // Close mobile menu when any mobile link is clicked
        mobileNavLinks.forEach((link) => {
            link.addEventListener("click", () => {
                navToggle.classList.remove("is-open");
                mobileMenu.classList.remove("is-open");
                navToggle.setAttribute("aria-expanded", "false");
                mobileMenu.setAttribute("aria-hidden", "true");
            });
        });

        // Close on clicking outside navbar
        document.addEventListener("click", (e) => {
            if (!navbar.contains(e.target) && mobileMenu.classList.contains("is-open")) {
                navToggle.classList.remove("is-open");
                mobileMenu.classList.remove("is-open");
                navToggle.setAttribute("aria-expanded", "false");
                mobileMenu.setAttribute("aria-hidden", "true");
            }
        });

        // Close on Esc key
        document.addEventListener("keydown", (e) => {
            if (e.key === "Escape" && mobileMenu.classList.contains("is-open")) {
                navToggle.classList.remove("is-open");
                mobileMenu.classList.remove("is-open");
                navToggle.setAttribute("aria-expanded", "false");
                mobileMenu.setAttribute("aria-hidden", "true");
            }
        });
    }

    // --------------------------------------------------------------------------
    // 2. Active Section Highlighting
    // --------------------------------------------------------------------------
    function setActiveLink(id) {
        navLinks.forEach((link) => {
            if (link.getAttribute("href") === `#${id}`) {
                link.classList.add("active");
            } else {
                link.classList.remove("active");
            }
        });

        mobileNavLinks.forEach((link) => {
            if (link.getAttribute("href") === `#${id}`) {
                link.classList.add("active");
            } else {
                link.classList.remove("active");
            }
        });
    }

    if (sections.length > 0 && "IntersectionObserver" in window) {
        const observerOptions = {
            rootMargin: "-20% 0px -70% 0px",
            threshold: 0
        };

        const sectionObserver = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    setActiveLink(entry.target.id);
                }
            });
        }, observerOptions);

        sections.forEach((section) => {
            sectionObserver.observe(section);
        });
    }
});
