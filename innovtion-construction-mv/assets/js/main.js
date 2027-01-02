/* ==========================================================================
   INNOVTION CONSTRUCTION MV — main.js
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

    /* ---------- Header scroll state + back to top ---------- */
    const header = $('.site-header');
    const toTop = $('[data-to-top]');

    const syncScrollUI = () => {
        if (header) header.classList.toggle('is-scrolled', window.scrollY > 10);
        if (toTop) toTop.classList.toggle('is-visible', window.scrollY > 620);
    };

    syncScrollUI();
    window.addEventListener('scroll', syncScrollUI, { passive: true });

    if (toTop) {
        toTop.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
        });
    }

    /* ---------- Mobile navigation ---------- */
    const navToggle = $('[data-nav-toggle]');
    const mobileNav = $('[data-mobile-nav]');

    if (navToggle && mobileNav) {
        const panel = $('.mobile-nav__panel', mobileNav);
        const focusableSelector = 'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])';

        const setNavOpen = (open) => {
            mobileNav.classList.toggle('is-open', open);
            document.body.classList.toggle('nav-open', open);
            navToggle.setAttribute('aria-expanded', String(open));
            navToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');

            if (open) {
                const firstLink = $('a, button', panel);
                if (firstLink) setTimeout(() => firstLink.focus(), 120);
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
            link.addEventListener('click', () => {
                if (mobileNav.classList.contains('is-open')) setNavOpen(false);
            });
        });

        document.addEventListener('keydown', (event) => {
            if (!mobileNav.classList.contains('is-open')) return;

            if (event.key === 'Escape') {
                setNavOpen(false);
                return;
            }

            if (event.key === 'Tab' && panel) {
                const items = $$(focusableSelector, panel).filter((el) => el.offsetParent !== null);
                if (!items.length) return;
                const first = items[0];
                const last = items[items.length - 1];

                if (event.shiftKey && document.activeElement === first) {
                    event.preventDefault();
                    last.focus();
                } else if (!event.shiftKey && document.activeElement === last) {
                    event.preventDefault();
                    first.focus();
                }
            }
        });

        window.addEventListener('resize', () => {
            if (window.innerWidth > 1020 && mobileNav.classList.contains('is-open')) {
                mobileNav.classList.remove('is-open');
                document.body.classList.remove('nav-open');
                navToggle.setAttribute('aria-expanded', 'false');
                navToggle.setAttribute('aria-label', 'Open menu');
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
            }, { threshold: 0.08, rootMargin: '0px 0px -36px 0px' });

            revealItems.forEach((el) => revealObserver.observe(el));
        }
    }

    /* ---------- FAQ accordion ---------- */
    $$('.accordion').forEach((accordion) => {
        const triggers = $$('.accordion__trigger', accordion);

        triggers.forEach((trigger) => {
            trigger.addEventListener('click', () => {
                const item = trigger.closest('.accordion__item');
                const isOpen = trigger.getAttribute('aria-expanded') === 'true';

                triggers.forEach((other) => {
                    const otherItem = other.closest('.accordion__item');
                    const shouldClose = other === trigger ? isOpen : true;
                    if (shouldClose) {
                        other.setAttribute('aria-expanded', 'false');
                        if (otherItem) otherItem.classList.remove('is-open');
                    }
                });

                if (!isOpen) {
                    trigger.setAttribute('aria-expanded', 'true');
                    if (item) item.classList.add('is-open');
                }
            });
        });
    });

    /* ---------- Sector filter (Projects page) ---------- */
    const filterButtons = $$('.filter-btn');
    const filterCards = $$('[data-category]');
    const filterStatus = $('[data-filter-status]');

    if (filterButtons.length && filterCards.length) {
        const applyFilter = (filter) => {
            let visible = 0;

            filterCards.forEach((card) => {
                const categories = (card.getAttribute('data-category') || '').split(/\s+/);
                const show = filter === 'all' || categories.includes(filter);
                card.hidden = !show;
                card.classList.toggle('is-hidden', !show);
                if (show) visible += 1;
            });

            filterButtons.forEach((btn) => {
                const active = btn.getAttribute('data-filter') === filter;
                btn.classList.toggle('is-active', active);
                btn.setAttribute('aria-pressed', String(active));
            });

            if (filterStatus) {
                filterStatus.textContent = filter === 'all'
                    ? `Showing all ${visible} sectors`
                    : `Showing ${visible} ${visible === 1 ? 'sector' : 'sectors'}`;
            }
        };

        filterButtons.forEach((btn) => {
            btn.addEventListener('click', () => applyFilter(btn.getAttribute('data-filter') || 'all'));
        });
    }

    /* ---------- Copy-to-clipboard helpers ---------- */
    const copyText = async (text) => {
        try {
            if (navigator.clipboard && window.isSecureContext) {
                await navigator.clipboard.writeText(text);
                return true;
            }
        } catch (error) {
            /* Fall through to legacy approach */
        }

        try {
            const area = document.createElement('textarea');
            area.value = text;
            area.setAttribute('readonly', '');
            area.style.position = 'fixed';
            area.style.opacity = '0';
            document.body.appendChild(area);
            area.select();
            const ok = document.execCommand('copy');
            area.remove();
            return ok;
        } catch (error) {
            return false;
        }
    };

    $$('[data-copy-text]').forEach((button) => {
        const original = button.innerHTML;
        button.addEventListener('click', async () => {
            const ok = await copyText(button.getAttribute('data-copy-text') || '');
            button.textContent = ok ? 'Copied!' : 'Copy failed';
            window.setTimeout(() => { button.innerHTML = original; }, 2200);
        });
    });

    /* ---------- Contact project brief form ---------- */
    const form = $('[data-contact-form]');
    const successPanel = $('[data-form-success]');

    if (form && successPanel) {
        const briefPreview = $('[data-brief-preview]', successPanel);
        const briefSms = $('[data-brief-sms]', successPanel);
        const copyBriefBtn = $('[data-copy-brief]', successPanel);
        const resetBtn = $('[data-form-reset]', successPanel);
        let lastBrief = '';

        const validators = {
            name: (value) => value.trim().length >= 2 ? '' : 'Please enter your full name.',
            phone: (value) => {
                const digits = value.replace(/\D/g, '');
                return digits.length >= 7 && digits.length <= 15 ? '' : 'Please enter a valid phone number.';
            },
            projectType: (value) => value ? '' : 'Please choose a project type.',
            location: (value) => value.trim().length >= 2 ? '' : 'Please tell us where the project is located.',
            details: (value) => value.trim().length >= 10 ? '' : 'Please add a little more detail (at least 10 characters).'
        };

        const getField = (name) => form.elements.namedItem(name);
        const fieldWrap = (field) => field.closest('.form-field');

        const validateField = (field, show) => {
            const validator = validators[field.name];
            if (!validator) return true;

            const message = validator(field.value);
            const wrap = fieldWrap(field);
            const errorEl = wrap ? $('.field-error', wrap) : null;

            if (wrap) wrap.classList.toggle('has-error', Boolean(message) && show !== false);
            field.setAttribute('aria-invalid', String(Boolean(message) && show !== false));
            if (errorEl && message && show !== false) errorEl.textContent = message;
            if (!message && errorEl) errorEl.textContent = '';
            return !message;
        };

        Object.keys(validators).forEach((name) => {
            const field = getField(name);
            if (!field) return;

            field.addEventListener('blur', () => validateField(field, true));
            field.addEventListener('input', () => validateField(field, fieldWrap(field)?.classList.contains('has-error')));
            field.addEventListener('change', () => validateField(field, fieldWrap(field)?.classList.contains('has-error')));
        });

        const buildBrief = () => {
            const value = (name) => (getField(name)?.value || '').trim();
            return [
                'PROJECT BRIEF — INNOVTION CONSTRUCTION MV',
                '',
                `Name: ${value('name')}`,
                `Phone: ${value('phone')}`,
                `Project type: ${value('projectType')}`,
                `Location: ${value('location')}`,
                `Ideal timeline: ${value('timeline') || 'Not specified'}`,
                '',
                'Project details:',
                value('details')
            ].join('\n');
        };

        form.addEventListener('submit', (event) => {
            event.preventDefault();

            let firstInvalid = null;
            Object.keys(validators).forEach((name) => {
                const field = getField(name);
                if (!field) return;
                const valid = validateField(field, true);
                if (!valid && !firstInvalid) firstInvalid = field;
            });

            if (firstInvalid) {
                firstInvalid.focus();
                return;
            }

            lastBrief = buildBrief();
            const smsHref = `sms:+9609972225?body=${encodeURIComponent(lastBrief)}`;

            if (briefPreview) briefPreview.textContent = lastBrief;
            if (briefSms) briefSms.setAttribute('href', smsHref);

            form.hidden = true;
            successPanel.hidden = false;
            successPanel.focus({ preventScroll: true });
            successPanel.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'center' });

            // Hand the prepared message to the device's messaging app.
            window.setTimeout(() => { window.location.href = smsHref; }, 120);
        });

        if (copyBriefBtn) {
            const original = copyBriefBtn.innerHTML;
            copyBriefBtn.addEventListener('click', async () => {
                const ok = await copyText(lastBrief);
                copyBriefBtn.textContent = ok ? 'Brief copied!' : 'Copy failed';
                window.setTimeout(() => { copyBriefBtn.innerHTML = original; }, 2200);
            });
        }

        if (resetBtn) {
            resetBtn.addEventListener('click', () => {
                form.reset();
                $$('.form-field', form).forEach((wrap) => wrap.classList.remove('has-error'));
                $$('[aria-invalid]', form).forEach((field) => field.setAttribute('aria-invalid', 'false'));
                $$('.field-error', form).forEach((el) => { el.textContent = ''; });
                successPanel.hidden = true;
                form.hidden = false;
                const firstField = getField('name');
                if (firstField) firstField.focus();
            });
        }
    }
})();
