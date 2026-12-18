# LUMINA — 500-Image Photography Discovery Gallery

A modern, dark-themed photography discovery website built strictly with **HTML5**, **CSS3**, and **Vanilla JavaScript** (no frameworks or external JS libraries), featuring **500 verified, unique photographs** across 11 categories.

---

## Key Features

- **500 Verified Photographs:** Organized across 11 categories (`Nature`: 60, `Mountains`: 40, `Wildlife`: 50, `Animals`: 40, `Architecture`: 50, `Travel`: 60, `Cities`: 40, `Beaches`: 40, `Food`: 40, `Technology`: 40, `Space`: 40) from Unsplash, WordPress Photos (CC0), and Flickr Creative Commons.
- **Responsive Masonry Grid:** Adapts cleanly across large screens (4–5 columns), tablets (2–3 columns), and mobile (1–2 columns) with natural aspect ratios, subtle zoom hover effects, and shimmer loading skeletons.
- **Performance Optimization:** Initial batch of **36** thumbnail images with `loading="lazy"` and `srcset`, incremental **Load More** pagination without re-rendering existing cards, high-resolution images loaded only inside the lightbox, and graceful broken-image fallbacks.
- **Instant Category Filtering:** Horizontal category bar displaying live per-category image counts.
- **Advanced Search & Sorting:** Live search across title, category, keywords/tags, photographer, and source with an interactive search suggestions dropdown, clear button, empty state, and sorting (`Curated Order`, `Newest Added`, `Title A–Z`, `Title Z–A`).
- **Full-Screen Lightbox Viewer:** Large high-res preview, Previous/Next buttons, `ArrowLeft`/`ArrowRight`/`Escape` keyboard navigation, touch swipe support, dynamic counter, photographer details, clickable source attribution link, Share link (`#photo=<id>`), Download action, and Favourite toggle.
- **Direct Image Downloads:** Reusable `downloadImage()` implementation using `fetch()` + `Blob` + `URL.createObjectURL()` across gallery cards, featured picks, favourites, recently viewed, and the lightbox without leaving the gallery page.
- **Favourites & Recently Viewed:** Dedicated Favourites section and Recently Viewed history strip persisted in `localStorage`.
- **Random Discovery & Featured Picks:** Surprise Me / Random Discovery triggers and an Editor's Featured Picks spotlight.

---

## Project Structure

```text
CodeAlpha_Image_Gallery/
├── index.html
├── css/
│   └── style.css
├── js/
│   ├── images-data.js
│   └── script.js
└── README.md
```

---

## How to Run with VS Code Live Server

1. Open Visual Studio Code and select **File → Open Folder...** → `CodeAlpha_Image_Gallery`.
2. Install the **Live Server** extension (*Ritwick Dey*) from Extensions (`Ctrl+Shift+X`) if not already installed.
3. Open `index.html` and click **Go Live** in the bottom-right status bar (or right-click `index.html` → **Open with Live Server**).
4. Visit `http://127.0.0.1:5500/index.html` in your browser.
