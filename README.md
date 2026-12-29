# Client-Project

Client website projects built as clean, dependency-free static sites.

## Projects

### [Lumina Dental Studio](dental-clinic/)

A complete, professional multi-page website for a dental clinic — pure HTML, CSS and vanilla JavaScript (no build step, no frameworks, fonts and images bundled locally).

**Pages:** Home · About · Services · Team · Contact (with appointment request form + Google Map) · Privacy Policy · Terms of Service · 404.

**Highlights**

- Responsive layout (desktop, tablet, mobile) with sticky header and slide-in mobile navigation
- Modern editorial design: Fraunces + Manrope fonts, custom SVG icon sprite, soft teal/mint palette
- Animated stats counters, scroll-reveal effects, testimonial slider and FAQ accordion
- Appointment request form with client-side validation and success state (ready to connect to a backend)
- SEO-friendly titles, meta descriptions, Open Graph tags and LocalBusiness (Dentist) JSON-LD schema
- Accessible markup: skip link, semantic landmarks, focus styles, ARIA states and reduced-motion support

**View locally**

Open [`dental-clinic/index.html`](dental-clinic/index.html) in any modern browser, or serve the folder with a static server:

```bash
cd dental-clinic
php -S 127.0.0.1:8099
# or: npx serve .
```

Then visit `http://127.0.0.1:8099`.

**Structure**

```
dental-clinic/
├── index.html          Home
├── about.html          About the clinic
├── services.html       Treatments in detail
├── team.html           Dentist profiles
├── contact.html        Appointment form, map & FAQ
├── privacy.html        Privacy Policy
├── terms.html          Terms of Service
├── 404.html            Not found page
├── favicon.svg
└── assets/
    ├── css/style.css   Design system & responsive styles
    ├── js/main.js      Nav, slider, accordion, counters, form validation
    ├── fonts/          Bundled Fraunces & Manrope (woff2)
    └── images/         Clinic, team & patient photos
```

> The appointment form and newsletter are front-end only (validated in the browser). Connect them to your email service or booking API before going live.
