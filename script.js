/* ========================================
   Villa Care Collective - JavaScript
   GSAP Animations & Scroll Triggers
   ======================================== */

document.addEventListener('DOMContentLoaded', function () {

    // MANDATORY feature detection for Popover API polyfill (MWG navbar)
    if (!Object.hasOwn(HTMLElement.prototype, 'popover')) {
        import('https://unpkg.com/@oddbird/popover-polyfill@0.6.1/dist/popover.min.js').catch(() => {});
    }

    // ========================================
    // Language & Geolocation Logic (Page-Aware)
    // ========================================
    (function initLanguage() {
        document.body.style.visibility = 'visible';
        document.body.style.opacity = '1';

        const savedLang = sessionStorage.getItem('vcc_lang');
        const path = window.location.pathname;
        const isCroatianPage = document.documentElement.lang === 'hr';
        const isRootHomepage =
            path === '/' ||
            path.endsWith('/index.html') ||
            path.endsWith('/index-hr.html') ||
            (!path.includes('/services/') && !path.includes('/usluge/'));

        // Only auto-redirect on root landing pages so direct SEO links to subpages stay crawlable & direct
        if (isRootHomepage) {
            if (savedLang) {
                if (savedLang === 'hr' && !isCroatianPage) {
                    window.location.replace('index-hr.html');
                    return;
                } else if (savedLang === 'en' && isCroatianPage) {
                    window.location.replace('index.html');
                    return;
                }
            } else if (!isCroatianPage) {
                fetch('https://ipapi.co/json/')
                    .then(response => response.json())
                    .then(data => {
                        const targetCountries = ['HR', 'BA', 'RS', 'ME'];
                        if (targetCountries.includes(data.country_code)) {
                            window.location.replace('index-hr.html');
                        }
                    })
                    .catch(() => {});
            }
        }
    })();

    // Language Switcher Click Handlers
    const langLinks = document.querySelectorAll('.lang-switch a');
    langLinks.forEach(link => {
        link.addEventListener('click', function (e) {
            if (this.getAttribute('href') === '#') {
                e.preventDefault();
                return;
            }
            const lang = this.textContent.trim().toLowerCase();
            sessionStorage.setItem('vcc_lang', lang);
        });
    });

    // Register GSAP ScrollTrigger
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
        gsap.registerPlugin(ScrollTrigger);
    }

    // ========================================
    // Hero Banner Fade-In & Scroll Animations
    // ========================================
    const bannerBlock = document.querySelector('.banner-block');
    const reveals = document.querySelectorAll('.reveal');
    const sloganText = document.querySelector('.slogan-text');
    const lineDashes = document.querySelectorAll('.line-dash');

    if (prefersReducedMotion || typeof gsap === 'undefined') {
        if (bannerBlock) bannerBlock.classList.add('vis');
        reveals.forEach(reveal => reveal.classList.add('animate'));
        if (sloganText) sloganText.classList.add('active');
        lineDashes.forEach(line => line.classList.add('animate'));
    } else {
        // Trigger hero fade-in after a short delay
        setTimeout(() => {
            if (bannerBlock) {
                bannerBlock.classList.add('vis');
            }
        }, 300);

        // Banner Floating Image Parallax
        const bannerFloats = document.querySelectorAll('.banner-float img');
        bannerFloats.forEach(img => {
            gsap.to(img, {
                yPercent: -10,
                ease: "none",
                scrollTrigger: {
                    trigger: ".banner",
                    start: "top top",
                    end: "bottom top",
                    scrub: true
                }
            });
        });

        // Text Reveal Animations
        reveals.forEach(reveal => {
            ScrollTrigger.create({
                trigger: reveal,
                start: "top 80%",
                onEnter: () => reveal.classList.add('animate'),
                once: true
            });
        });

        // Image Float Parallax
        const imgFloats = document.querySelectorAll('.img-float:not(.banner-float) img');
        imgFloats.forEach(img => {
            gsap.fromTo(img,
                { yPercent: -10 },
                {
                    yPercent: 10,
                    ease: "none",
                    scrollTrigger: {
                        trigger: img.parentElement,
                        start: "top bottom",
                        end: "bottom top",
                        scrub: true
                    }
                }
            );
        });

        // Slogan Text Reveal
        if (sloganText) {
            ScrollTrigger.create({
                trigger: sloganText,
                start: "top 70%",
                onEnter: () => sloganText.classList.add('active'),
                once: true
            });
        }

        // Line Dash Animation
        lineDashes.forEach(line => {
            ScrollTrigger.create({
                trigger: line.parentElement,
                start: "top 80%",
                onEnter: () => line.classList.add('animate'),
                once: true
            });
        });

        // Service Cards Stagger Animation (supports both .services-grid and .related-grid)
        const cardsContainer = document.querySelector('.services-grid, .related-grid');
        const serviceCards = cardsContainer ? cardsContainer.querySelectorAll('.service-card') : [];
        if (cardsContainer && serviceCards.length > 0) {
            gsap.fromTo(serviceCards,
                {
                    opacity: 0,
                    y: 28
                },
                {
                    opacity: 1,
                    y: 0,
                    duration: 0.55,
                    stagger: 0.08,
                    ease: "power2.out",
                    scrollTrigger: {
                        trigger: cardsContainer,
                        start: "top 92%",
                        once: true
                    }
                }
            );
        }

        // Invest Info Block Animation
        const investBlocks = document.querySelectorAll('.invest-info-block');
        investBlocks.forEach(block => {
            gsap.fromTo(block,
                {
                    opacity: 0,
                    y: 40
                },
                {
                    opacity: 1,
                    y: 0,
                    duration: 0.7,
                    ease: "power2.out",
                    scrollTrigger: {
                        trigger: block,
                        start: "top 90%",
                        once: true
                    }
                }
            );
        });

        // IntersectionObserver safeguard so content-visibility: auto & anchor jumps always reveal elements
        if ('IntersectionObserver' in window) {
            const io = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (!entry.isIntersecting) return;
                    const el = entry.target;
                    if (el.classList.contains('reveal')) el.classList.add('animate');
                    if (el.classList.contains('slogan-text')) el.classList.add('active');
                    if (el.classList.contains('line-wrap')) {
                        const dash = el.querySelector('.line-dash');
                        if (dash) dash.classList.add('animate');
                    }
                    io.unobserve(el);
                });
            }, { threshold: 0.05 });

            reveals.forEach(el => io.observe(el));
            if (sloganText) io.observe(sloganText);
            document.querySelectorAll('.line-wrap').forEach(el => io.observe(el));
        }

        window.addEventListener('load', () => {
            ScrollTrigger.refresh();
        });
    }

    // ========================================
    // Header Scroll Effect
    // ========================================
    const header = document.querySelector('.header');
    const isSubpageHeader = header && header.classList.contains('subpage-header');

    if (header && !isSubpageHeader) {
        window.addEventListener('scroll', () => {
            const currentScroll = window.pageYOffset;
            if (currentScroll > 100) {
                header.style.background = 'rgba(19, 38, 32, 0.95)';
                header.style.backdropFilter = 'blur(10px)';
                header.style.webkitBackdropFilter = 'blur(10px)';
            } else {
                header.style.background = 'transparent';
                header.style.backdropFilter = 'none';
                header.style.webkitBackdropFilter = 'none';
            }
        }, { passive: true });
    }

    // ========================================
    // Services Dropdown Submenu (Popover on wide, inline disclosure on narrow)
    // ========================================
    const navDropdown = document.querySelector('.nav-dropdown');
    const dropdownTrigger = document.querySelector('.nav-dropdown-trigger');
    const navSubmenu = document.getElementById('services-submenu');
    const wideNavQuery = window.matchMedia('(min-width: 769px)');
    let hoverPreviewing = false;

    const syncSubmenuLayout = () => {
        if (!dropdownTrigger || !navSubmenu) return;
        const wide = wideNavQuery.matches;
        if (wide) {
            navSubmenu.setAttribute('popover', 'auto');
            navSubmenu.hidden = false;
        } else {
            navSubmenu.removeAttribute('popover');
            navSubmenu.hidden = true;
        }
        dropdownTrigger.setAttribute('aria-expanded', 'false');
        hoverPreviewing = false;
    };

    if (navDropdown && dropdownTrigger && navSubmenu) {
        syncSubmenuLayout();
        wideNavQuery.addEventListener('change', syncSubmenuLayout);

        // Sync aria-expanded & fallback placement when wide popover toggles
        navSubmenu.addEventListener('toggle', (e) => {
            if (!wideNavQuery.matches) return;
            const isOpen = e.newState === 'open';
            dropdownTrigger.setAttribute('aria-expanded', String(isOpen));
            if (!isOpen) hoverPreviewing = false;

            if (isOpen && !CSS.supports('position-area', 'block-end')) {
                const triggerRect = dropdownTrigger.getBoundingClientRect();
                const menuRect = navSubmenu.getBoundingClientRect();
                let top = triggerRect.bottom + 12;
                if (top + menuRect.height > window.innerHeight) {
                    top = Math.max(8, triggerRect.top - menuRect.height - 12);
                }
                const left = Math.min(
                    Math.max(8, triggerRect.left),
                    Math.max(8, window.innerWidth - menuRect.width - 12)
                );
                navSubmenu.style.top = `${top}px`;
                navSubmenu.style.left = `${left}px`;
            }
        });

        // Click handling: narrow inline toggle, or pin open if hover-previewing on wide
        dropdownTrigger.addEventListener('click', (e) => {
            if (!wideNavQuery.matches) {
                e.preventDefault();
                navSubmenu.hidden = !navSubmenu.hidden;
                dropdownTrigger.setAttribute('aria-expanded', String(!navSubmenu.hidden));
                return;
            }
            if (hoverPreviewing) {
                hoverPreviewing = false;
                e.preventDefault();
            }
        });

        // Hover preview on pointer devices in wide layout
        navDropdown.addEventListener('pointerenter', (e) => {
            if (!wideNavQuery.matches || e.pointerType === 'touch' || !window.matchMedia('(hover: hover)').matches) return;
            if (typeof navSubmenu.showPopover === 'function' && !navSubmenu.matches(':popover-open')) {
                try {
                    navSubmenu.showPopover({ source: dropdownTrigger });
                    hoverPreviewing = true;
                } catch {
                    try {
                        navSubmenu.showPopover();
                        hoverPreviewing = true;
                    } catch {}
                }
            }
        });

        navDropdown.addEventListener('pointerleave', (e) => {
            if (!wideNavQuery.matches || e.pointerType === 'touch') return;
            if (hoverPreviewing && typeof navSubmenu.hidePopover === 'function' && navSubmenu.matches(':popover-open')) {
                hoverPreviewing = false;
                try { navSubmenu.hidePopover(); } catch {}
            }
        });

        // Close wide popover when keyboard focus tabs outside the dropdown item
        navDropdown.addEventListener('focusout', (e) => {
            if (!wideNavQuery.matches || !e.relatedTarget || navDropdown.contains(e.relatedTarget)) return;
            if (typeof navSubmenu.hidePopover === 'function' && navSubmenu.matches(':popover-open')) {
                try { navSubmenu.hidePopover(); } catch {}
            }
        });

        // Close submenu when a submenu link is clicked
        navSubmenu.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                if (wideNavQuery.matches && typeof navSubmenu.hidePopover === 'function' && navSubmenu.matches(':popover-open')) {
                    try { navSubmenu.hidePopover(); } catch {}
                }
            });
        });
    }

    // ========================================
    // Smooth Scroll for Anchor Links & Mobile Nav
    // ========================================
    const mobNavIcon = document.querySelector('.mob-nav-icon');
    const headerNav = document.querySelector('.header-nav');
    const mainContent = document.getElementById('main-content');
    const footerEl = document.querySelector('.footer');

    const setMobileNavOpen = (isOpen) => {
        if (!mobNavIcon || !headerNav) return;
        mobNavIcon.classList.toggle('active', isOpen);
        headerNav.classList.toggle('active', isOpen);
        mobNavIcon.setAttribute('aria-expanded', String(isOpen));
        if (mainContent) mainContent.inert = isOpen;
        if (footerEl) footerEl.inert = isOpen;
    };

    if (mobNavIcon && headerNav) {
        mobNavIcon.addEventListener('click', function (e) {
            e.preventDefault();
            const isOpen = !headerNav.classList.contains('active');
            setMobileNavOpen(isOpen);
        });

        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && headerNav.classList.contains('active')) {
                setMobileNavOpen(false);
                mobNavIcon.focus();
            }
        });
    }

    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            // Skip mobile menu toggle & language switcher (handled separately)
            if (this.classList.contains('mob-nav-icon') || this.closest('.lang-switch')) {
                return;
            }

            const href = this.getAttribute('href');

            // Allow native skip-link behavior while moving focus to <main>
            if (this.classList.contains('skip-link')) {
                return;
            }

            e.preventDefault();

            // Close mobile menu if open when clicking a navigation link
            if (headerNav && headerNav.classList.contains('active')) {
                setMobileNavOpen(false);
            }

            // Placeholder legal links in footer
            if (this.closest('.privacy') && href === '#') {
                return;
            }

            const scrollBehavior = prefersReducedMotion ? 'auto' : 'smooth';

            // Scroll to top for "#" (Logo / Home link)
            if (href === '#') {
                window.scrollTo({
                    top: 0,
                    behavior: scrollBehavior
                });
                return;
            }

            const target = document.querySelector(href);
            if (target) {
                const headerOffset = 100;
                const elementPosition = target.getBoundingClientRect().top;
                const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

                window.scrollTo({
                    top: offsetPosition,
                    behavior: scrollBehavior
                });
            }
        });
    });

    // ========================================
    // Select Dropdown Color State
    // ========================================
    const selectFields = document.querySelectorAll('.input-item select');
    selectFields.forEach(select => {
        const updateSelectState = () => {
            if (select.value) {
                select.classList.add('has-value');
            } else {
                select.classList.remove('has-value');
            }
        };
        select.addEventListener('change', updateSelectState);
        updateSelectState();
    });

    // ========================================
    // Google Maps Pin Helper & Live Preview
    // ========================================
    const gmapsInput = document.getElementById('field-gmaps');
    const gmapsPreview = document.getElementById('gmaps-preview');
    const useGpsBtn = document.getElementById('use-gps-btn');
    const isHR = document.documentElement.lang === 'hr';

    const resolveMapsUrl = (raw) => {
        const val = (raw || '').trim();
        if (!val) return '';
        if (/^https?:\/\//i.test(val)) return val;
        const coordMatch = val.match(/^(-?\d{1,2}\.\d+)\s*,\s*(-?\d{1,3}\.\d+)$/);
        if (coordMatch) {
            return `https://www.google.com/maps?q=${coordMatch[1]},${coordMatch[2]}`;
        }
        return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(val)}`;
    };

    const updateGmapsPreview = () => {
        if (!gmapsInput || !gmapsPreview) return;
        const val = gmapsInput.value.trim();
        if (!val) {
            gmapsPreview.hidden = true;
            gmapsPreview.textContent = '';
            return;
        }
        const href = resolveMapsUrl(val);
        gmapsPreview.hidden = false;
        gmapsPreview.textContent = '';
        const checkText = document.createElement('span');
        checkText.textContent = isHR ? '✓ Google lokacija dodana · ' : '✓ Google location attached · ';
        const link = document.createElement('a');
        link.href = href;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.textContent = isHR ? 'Provjeri pin ↗' : 'Preview pin ↗';
        gmapsPreview.append(checkText, link);
    };

    if (gmapsInput) {
        gmapsInput.addEventListener('input', updateGmapsPreview);
        gmapsInput.addEventListener('change', updateGmapsPreview);
        updateGmapsPreview();
    }

    if (useGpsBtn && gmapsInput) {
        useGpsBtn.addEventListener('click', () => {
            if (!('geolocation' in navigator)) {
                if (gmapsPreview) {
                    gmapsPreview.hidden = false;
                    gmapsPreview.textContent = isHR
                        ? 'Lokacija nije dostupna u pregledniku—otvorite Google Maps i zalijepite poveznicu.'
                        : 'Browser location unavailable—open Google Maps to copy and paste a pin link.';
                }
                return;
            }
            const originalLabel = useGpsBtn.querySelector('span');
            const prevText = originalLabel ? originalLabel.textContent : '';
            if (originalLabel) originalLabel.textContent = isHR ? 'Tražim lokaciju...' : 'Locating...';
            useGpsBtn.disabled = true;

            navigator.geolocation.getCurrentPosition(
                (pos) => {
                    const lat = pos.coords.latitude.toFixed(6);
                    const lng = pos.coords.longitude.toFixed(6);
                    gmapsInput.value = `https://www.google.com/maps?q=${lat},${lng}`;
                    updateGmapsPreview();
                    if (originalLabel) originalLabel.textContent = prevText;
                    useGpsBtn.disabled = false;
                },
                () => {
                    if (gmapsPreview) {
                        gmapsPreview.hidden = false;
                        gmapsPreview.textContent = isHR
                            ? 'Pristup lokaciji odbijen—kliknite "Otvori Google Maps" i zalijepite poveznicu.'
                            : 'Location permission declined—click "Open Google Maps" to drop a pin and paste the link.';
                    }
                    if (originalLabel) originalLabel.textContent = prevText;
                    useGpsBtn.disabled = false;
                },
                { enableHighAccuracy: true, timeout: 10000 }
            );
        });
    }

    // ========================================
    // Form Validation & Submission Handler
    // ========================================
    const form = document.getElementById('inquiryForm');
    const formStatus = document.getElementById('form-status');

    if (form) {
        // Progressive enhancement: handle validation UI & focus routing via JS while keeping native attributes if JS fails
        form.noValidate = true;

        // Sync ARIA validation state after user interaction (:user-invalid pattern)
        const syncFieldAria = (field) => {
            if (!('willValidate' in field) || !field.dataset.error) return;
            const invalid = !field.validity.valid;
            field.classList.toggle('user-invalid-fallback', invalid);
            field.setAttribute('aria-invalid', String(invalid));
            if (invalid) {
                field.setAttribute('aria-describedby', field.dataset.error);
            } else {
                field.removeAttribute('aria-describedby');
            }
        };

        form.addEventListener('blur', (e) => {
            if (e.target.dataset && e.target.dataset.error && e.target.value !== '') {
                syncFieldAria(e.target);
            }
        }, true);

        form.addEventListener('input', (e) => {
            if (e.target.getAttribute && e.target.getAttribute('aria-invalid') === 'true') {
                syncFieldAria(e.target);
            }
        });

        form.addEventListener('submit', function (e) {
            e.preventDefault();

            // Validate required fields and route focus to the first invalid control (MWG forms)
            const requiredFields = Array.from(form.querySelectorAll('[data-error]'));
            let firstInvalid = null;
            requiredFields.forEach((field) => {
                syncFieldAria(field);
                if (!field.validity.valid && !firstInvalid) {
                    firstInvalid = field;
                }
            });

            if (firstInvalid) {
                firstInvalid.focus();
                return;
            }

            const button = form.querySelector('button[type="submit"]');
            const originalText = button.textContent;

            const showBanner = (msg, isErr = false) => {
                if (!formStatus) return;
                formStatus.hidden = false;
                formStatus.classList.toggle('is-error', isErr);
                formStatus.textContent = msg;
            };

            // Visual & screen-reader feedback - processing
            button.textContent = isHR ? 'Slanje upita...' : 'Sending Inquiry...';
            button.disabled = true;
            if (formStatus) formStatus.hidden = true;

            const formData = new FormData(form);
            const emailField = form.querySelector('input[type="email"]');
            if (emailField && emailField.value.trim()) {
                formData.set('_replyto', emailField.value.trim());
            }
            if (gmapsInput && gmapsInput.value.trim()) {
                formData.set('google_maps_link', resolveMapsUrl(gmapsInput.value.trim()));
            }

            fetch(form.action, {
                method: form.method,
                body: formData,
                headers: {
                    'Accept': 'application/json'
                }
            }).then(response => {
                if (response.ok) {
                    showBanner(
                        isHR
                            ? 'Hvala vam! Vaš upit je uspješno poslan našem timu. Javit ćemo vam se u najkraćem roku.'
                            : 'Thank you—your inquiry has been sent to our team. We will get back to you shortly.',
                        false
                    );
                    form.reset();
                    selectFields.forEach(s => s.classList.remove('has-value'));
                    if (gmapsPreview) {
                        gmapsPreview.hidden = true;
                        gmapsPreview.textContent = '';
                    }
                    form.querySelectorAll('[aria-invalid]').forEach(el => {
                        el.classList.remove('user-invalid-fallback');
                        el.removeAttribute('aria-invalid');
                        el.removeAttribute('aria-describedby');
                    });
                } else {
                    response.json().then(data => {
                        if (data && Object.hasOwn(data, 'errors')) {
                            showBanner(data.errors.map(err => err.message).join(', '), true);
                        } else {
                            showBanner(
                                isHR
                                    ? 'Došlo je do greške pri slanju. Molimo pokušajte ponovno ili nam pišite na info@villacarecollective.com.'
                                    : 'Something went wrong while sending. Please try again or email info@villacarecollective.com.',
                                true
                            );
                        }
                    }).catch(() => {
                        showBanner(
                            isHR
                                ? 'Došlo je do greške pri slanju. Molimo pišite nam na info@villacarecollective.com.'
                                : 'Unable to send right now. Please email us directly at info@villacarecollective.com.',
                            true
                        );
                    });
                }
            }).catch(() => {
                showBanner(
                    isHR
                        ? 'Mrežna pogreška. Provjerite vezu ili nam pišite izravno na info@villacarecollective.com.'
                        : 'Network error. Please check your connection or email us directly at info@villacarecollective.com.',
                    true
                );
            }).finally(() => {
                button.textContent = originalText;
                button.disabled = false;
            });
        });
    }
});
