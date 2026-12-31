# Chinmoy Ranjan Kalita — Mechanical Engineer Portfolio

Professional portfolio website showcasing expertise in Thermal Simulation (CFD/FEA), Mechanical CAD (SolidWorks), and 3D Lookdev (Blender).

## 🚀 Overview
A minimalist, performance-focused portfolio built with semantic HTML5, CSS3, and vanilla JavaScript. Features a signature particle field hero and smooth scroll-triggered reveals.

## 🛠 Tech Stack
- **Languages:** HTML5, CSS3 (Custom Properties), JavaScript (ES6+)
- **Tools:** Blender, ANSYS, COMSOL, SolidWorks, Python

## 📁 Structure
- `index.html` — Main entry point
- `css/style.css` — Stylesheet (with dark theme tokens and hover animations)
- `js/script.js` — Particle field, mobile menu, scroll observer, hover interactions
- `assets/` — Project media and PDF CV

## 🚀 Running Locally
Open `index.html` in any modern browser. For assets to load correctly (especially local video), use a local server:
```bash
python -m http.server 8000
```
Then visit `http://localhost:8000`.

## ⚙️ Customization
- **Personal Info:** Edit the Hero, About, and Contact sections in `index.html`.
- **Projects:** Add new `<article class="work-row reveal">` blocks to the #work section.
- **Assets:** Place new images/media in `assets/images` or `assets/blender` and update `src` attributes.
