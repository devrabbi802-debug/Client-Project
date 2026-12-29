/* ==========================================================================
   Lumina Dental Studio — main.js
   Vanilla JavaScript, no dependencies.
   ========================================================================== */
(function () {
    'use strict';

    const $ = (selector, scope = document) => scope.querySelector(selector);
    const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ---------- Footer year ---------- */
    $$('[data-year]').forEach((el) => {
        el.textContent = String(new Date().getFullYear());
    });

    /* ---------- Header scroll state ---------- */
    const header = $('.site-header');
    if (header) {
        const syncHeader = () => header.classList.toggle('is-scrolled', window.scrollY > 12);
        syncHeader();
        window.addEventListener('scroll', syncHeader, { passive: true });
    }

    /* ---------- Mobile navigation ---------- */
    const navToggle = $('[data-nav-toggle]');
    const mobileNav = $('[data-mobile-nav]');

    if (navToggle && mobileNav) {
        const setNavOpen = (open) => {
            mobileNav.classList.toggle('is-open', open);
            document.body.classList.toggle('nav-open', open);
            navToggle.setAttribute('aria-expanded', String(open));
            if (open) {
                const firstLink = $('a', mobileNav);
                if (firstLink) {
                    setTimeout(() => firstLink.focus(), 80);
                }
            } else {
                navToggle.focus({ preventScroll: true });
            }
        };

        navToggle.addEventListener('click', () => {
            setNavOpen(!mobileNav.classList.contains('is-open'));
        });

        $$('[data-nav-close]', mobileNav).forEach((el) => {
            el.addEventListener('click', () => setNavOpen(false));
        });

        $$('a', mobileNav).forEach((link) => {
            link.addEventListener('click', () => setNavOpen(false));
        });

        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape' && mobileNav.classList.contains('is-open')) {
                setNavOpen(false);
            }
        });

        window.addEventListener('resize', () => {
            if (window.innerWidth > 960 && mobileNav.classList.contains('is-open')) {
                mobileNav.classList.remove('is-open');
                document.body.classList.remove('nav-open');
                navToggle.setAttribute('aria-expanded', 'false');
            }
        });
    }

    /* ---------- Scroll reveal ---------- */
    const revealItems = $$('[data-reveal]');
    if (revealItems.length) {
        if (prefersReducedMotion || !('IntersectionObserver' in window)) {
            revealItems.forEach((el) => el.classList.add('is-revealed'));
        } else {
            const revealObserver = new IntersectionObserver((entries, observer) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('is-revealed');
                        observer.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

            revealItems.forEach((el) => revealObserver.observe(el));
        }
    }

    /* ---------- Animated counters ---------- */
    const counters = $$('[data-count]');
    if (counters.length) {
        const formatNumber = (value, decimals) => {
            return Number(value).toLocaleString('en-US', {
                minimumFractionDigits: decimals,
                maximumFractionDigits: decimals,
            });
        };

        const runCounter = (el) => {
            const target = parseFloat(el.getAttribute('data-count') || '0');
            const decimals = parseInt(el.getAttribute('data-decimals') || '0', 10);
            const prefix = el.getAttribute('data-prefix') || '';
            const suffix = el.getAttribute('data-suffix') || '';
            const duration = 1500;
            const start = performance.now();

            const tick = (now) => {
                const progress = Math.min(1, (now - start) / duration);
                const eased = 1 - Math.pow(1 - progress, 3);
                el.textContent = prefix + formatNumber(target * eased, decimals) + suffix;
                if (progress < 1) {
                    requestAnimationFrame(tick);
                } else {
                    el.textContent = prefix + formatNumber(target, decimals) + suffix;
                }
            };
            requestAnimationFrame(tick);
        };

        if (prefersReducedMotion || !('IntersectionObserver' in window)) {
            counters.forEach((el) => {
                const target = parseFloat(el.getAttribute('data-count') || '0');
                const decimals = parseInt(el.getAttribute('data-decimals') || '0', 10);
                el.textContent = (el.getAttribute('data-prefix') || '') + formatNumber(target, decimals) + (el.getAttribute('data-suffix') || '');
            });
        } else {
            const counterObserver = new IntersectionObserver((entries, observer) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        runCounter(entry.target);
                        observer.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.45 });

            counters.forEach((el) => {
                el.textContent = (el.getAttribute('data-prefix') || '') + '0' + (el.getAttribute('data-suffix') || '');
                counterObserver.observe(el);
            });
        }
    }

    /* ---------- Testimonials slider ---------- */
    $$('[data-slider]').forEach((slider) => {
        const track = $('[data-slider-track]', slider);
        const slides = $$('[data-slide]', slider);
        const dotsWrap = $('[data-slider-dots]', slider);
        const prevBtn = $('[data-slider-prev]', slider);
        const nextBtn = $('[data-slider-next]', slider);
        if (!track || slides.length === 0) return;

        let index = 0;
        let timer = null;
        const interval = parseInt(slider.getAttribute('data-interval') || '6500', 10);

        const dots = slides.map((_, i) => {
            if (!dotsWrap) return null;
            const dot = document.createElement('button');
            dot.type = 'button';
            dot.className = 'dot';
            dot.setAttribute('aria-label', `Show testimonial ${i + 1} of ${slides.length}`);
            dot.addEventListener('click', () => {
                goTo(i, true);
            });
            dotsWrap.appendChild(dot);
            return dot;
        }).filter(Boolean);

        const render = () => {
            track.style.transform = `translateX(-${index * 100}%)`;
            slides.forEach((slide, i) => {
                const active = i === index;
                slide.setAttribute('aria-hidden', String(!active));
                if (active) {
                    slide.removeAttribute('inert');
                } else {
                    slide.setAttribute('inert', '');
                }
            });
            dots.forEach((dot, i) => {
                dot.classList.toggle('is-active', i === index);
                dot.setAttribute('aria-current', i === index ? 'true' : 'false');
            });
        };

        const goTo = (nextIndex, userAction = false) => {
            index = (nextIndex + slides.length) % slides.length;
            render();
            if (userAction) restartAutoPlay();
        };

        const startAutoPlay = () => {
            if (prefersReducedMotion || slides.length < 2) return;
            timer = window.setInterval(() => goTo(index + 1), interval);
        };

        const stopAutoPlay = () => {
            if (timer) {
                window.clearInterval(timer);
                timer = null;
            }
        };

        const restartAutoPlay = () => {
            stopAutoPlay();
            startAutoPlay();
        };

        if (prevBtn) prevBtn.addEventListener('click', () => goTo(index - 1, true));
        if (nextBtn) nextBtn.addEventListener('click', () => goTo(index + 1, true));

        slider.addEventListener('mouseenter', stopAutoPlay);
        slider.addEventListener('mouseleave', startAutoPlay);
        slider.addEventListener('focusin', stopAutoPlay);
        slider.addEventListener('focusout', (event) => {
            if (!slider.contains(event.relatedTarget)) startAutoPlay();
        });

        slider.addEventListener('keydown', (event) => {
            if (event.key === 'ArrowLeft') {
                event.preventDefault();
                goTo(index - 1, true);
            } else if (event.key === 'ArrowRight') {
                event.preventDefault();
                goTo(index + 1, true);
            }
        });

        let touchStartX = 0;
        let touchStartY = 0;
        track.addEventListener('touchstart', (event) => {
            const touch = event.changedTouches[0];
            touchStartX = touch.clientX;
            touchStartY = touch.clientY;
            stopAutoPlay();
        }, { passive: true });

        track.addEventListener('touchend', (event) => {
            const touch = event.changedTouches[0];
            const dx = touch.clientX - touchStartX;
            const dy = touch.clientY - touchStartY;
            if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
                goTo(dx < 0 ? index + 1 : index - 1, true);
            } else {
                startAutoPlay();
            }
        }, { passive: true });

        render();
        startAutoPlay();
    });

    /* ---------- FAQ accordion ---------- */
    $$('[data-accordion]').forEach((accordion) => {
        const items = $$('[data-accordion-item]', accordion);
        if (!items.length) return;

        const setItem = (item, open) => {
            const button = $('[data-accordion-button]', item);
            const answer = $('[data-accordion-answer]', item);
            item.classList.toggle('is-open', open);
            if (button) button.setAttribute('aria-expanded', String(open));
            if (answer) answer.setAttribute('aria-hidden', String(!open));
        };

        items.forEach((item) => {
            const button = $('[data-accordion-button]', item);
            if (!button) return;
            const initiallyOpen = item.classList.contains('is-open');
            setItem(item, initiallyOpen);

            button.addEventListener('click', () => {
                const willOpen = !item.classList.contains('is-open');
                items.forEach((other) => setItem(other, other === item ? willOpen : false));
            });
        });
    });

    /* ---------- Appointment form ---------- */
    const form = $('#appointmentForm');
    if (form) {
        const successPanel = $('#appointmentSuccess');
        const dateInput = form.elements.namedItem('date');

        const toISODate = (date) => {
            const offset = date.getTimezoneOffset();
            return new Date(date.getTime() - offset * 60000).toISOString().slice(0, 10);
        };

        if (dateInput && dateInput.type === 'date') {
            dateInput.min = toISODate(new Date());
        }

        // Preselect service / dentist from ?service=...&dentist=... if provided
        try {
            const params = new URLSearchParams(window.location.search);
            ['service', 'dentist'].forEach((fieldName) => {
                const wanted = params.get(fieldName);
                if (!wanted) return;
                const select = form.elements.namedItem(fieldName);
                if (!select || select.tagName !== 'SELECT') return;
                const match = Array.from(select.options).find((option) => option.value.toLowerCase() === wanted.toLowerCase() || option.textContent.trim().toLowerCase() === wanted.toLowerCase());
                if (match) select.value = match.value;
            });
        } catch (error) {
            /* ignore malformed query strings */
        }

        const validators = {
            firstName: (value) => (value.trim().length >= 2 ? '' : 'Please enter your first name.'),
            lastName: (value) => (value.trim().length >= 2 ? '' : 'Please enter your last name.'),
            email: (value) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim()) ? '' : 'Please enter a valid email address.'),
            phone: (value) => (value.replace(/\D/g, '').length >= 7 ? '' : 'Please enter a phone number we can reach you on.'),
            service: (value) => (value ? '' : 'Please choose a service.'),
            date: (value, field) => {
                if (!value) return 'Please pick a preferred date.';
                if (field && field.min && value < field.min) return 'Please choose today or a future date.';
                return '';
            },
            time: (value) => (value ? '' : 'Please choose a preferred time.'),
            consent: (value, field) => (field && field.checked ? '' : 'Please agree to be contacted about your request.'),
        };

        const setFieldError = (name, message) => {
            const field = form.elements.namedItem(name);
            const errorEl = $('[data-error-for="' + name + '"]', form);
            const input = field && field instanceof RadioNodeList ? field[0] : field;

            if (input && input.classList && input.type !== 'radio' && input.type !== 'checkbox') {
                input.classList.toggle('is-invalid', Boolean(message));
                input.setAttribute('aria-invalid', message ? 'true' : 'false');
            }
            if (errorEl) errorEl.textContent = message || '';
        };

        const validateField = (name) => {
            const field = form.elements.namedItem(name);
            if (!field) return '';
            let value = '';
            if (field instanceof RadioNodeList) {
                value = field.value || '';
            } else if (field.type === 'checkbox') {
                value = field.checked ? '1' : '';
            } else {
                value = field.value || '';
            }
            const validator = validators[name];
            const message = validator ? validator(value, field) : '';
            setFieldError(name, message);
            return message;
        };

        const fieldsToValidate = Object.keys(validators);

        fieldsToValidate.forEach((name) => {
            const field = form.elements.namedItem(name);
            if (!field) return;
            const elements = field instanceof RadioNodeList ? Array.from(field) : [field];
            elements.forEach((el) => {
                const eventName = el.tagName === 'SELECT' || el.type === 'checkbox' || el.type === 'radio' || el.type === 'date' ? 'change' : 'blur';
                el.addEventListener(eventName, () => validateField(name));
                el.addEventListener('input', () => {
                    if (el.classList && el.classList.contains('is-invalid')) validateField(name);
                });
            });
        });

        form.addEventListener('submit', (event) => {
            event.preventDefault();
            let firstInvalid = null;

            fieldsToValidate.forEach((name) => {
                const message = validateField(name);
                if (message && !firstInvalid) {
                    const field = form.elements.namedItem(name);
                    firstInvalid = field instanceof RadioNodeList ? field[0] : field;
                }
            });

            if (firstInvalid) {
                firstInvalid.focus({ preventScroll: false });
                return;
            }

            const data = new FormData(form);
            const firstName = String(data.get('firstName') || '').trim();
            const dateValue = String(data.get('date') || '');
            const timeSelect = form.elements.namedItem('time');
            const timeLabel = timeSelect && timeSelect.options[timeSelect.selectedIndex] ? timeSelect.options[timeSelect.selectedIndex].textContent.trim() : '';
            let prettyDate = dateValue;
            try {
                prettyDate = new Date(dateValue + 'T12:00:00').toLocaleDateString('en-CA', { weekday: 'short', month: 'long', day: 'numeric', year: 'numeric' });
            } catch (error) {
                /* keep ISO date */
            }

            const ref = 'LDS-' + Date.now().toString(36).slice(-5).toUpperCase();

            if (successPanel) {
                const nameEl = $('[data-success-name]', successPanel);
                const dateEl = $('[data-success-date]', successPanel);
                const refEl = $('[data-success-ref]', successPanel);
                if (nameEl) nameEl.textContent = firstName;
                if (dateEl) dateEl.textContent = prettyDate + (timeLabel ? ' · ' + timeLabel : '');
                if (refEl) refEl.textContent = 'Reference ' + ref;
                form.hidden = true;
                successPanel.hidden = false;
                successPanel.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'center' });
                const heading = $('[data-success-heading]', successPanel);
                if (heading) heading.focus({ preventScroll: true });
            }
        });

        const resetBtn = $('[data-appointment-reset]');
        if (resetBtn && successPanel) {
            resetBtn.addEventListener('click', () => {
                form.reset();
                fieldsToValidate.forEach((name) => setFieldError(name, ''));
                successPanel.hidden = true;
                form.hidden = false;
                const firstInput = form.querySelector('input, select, textarea');
                if (firstInput) firstInput.focus();
            });
        }
    }

    /* ---------- Newsletter form ---------- */
    $$('[data-newsletter]').forEach((newsletter) => {
        const input = $('input[type="email"]', newsletter);
        const message = $('[data-newsletter-msg]', newsletter);
        if (!input) return;

        newsletter.addEventListener('submit', (event) => {
            event.preventDefault();
            const value = input.value.trim();
            const valid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
            if (!message) return;
            if (!valid) {
                message.textContent = 'Please enter a valid email address.';
                message.classList.add('is-error');
                input.focus();
                return;
            }
            message.classList.remove('is-error');
            message.textContent = 'You’re on the list! Watch your inbox for smile tips.';
            newsletter.reset();
        });
    });

    /* ---------- Back to top ---------- */
    const toTop = $('[data-to-top]');
    if (toTop) {
        const syncToTop = () => toTop.classList.toggle('is-visible', window.scrollY > 560);
        syncToTop();
        window.addEventListener('scroll', syncToTop, { passive: true });
        toTop.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
        });
    }
})();
