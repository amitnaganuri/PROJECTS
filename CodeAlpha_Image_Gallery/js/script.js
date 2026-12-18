/**
 * LUMINA Photography Discovery Archive — Application Logic
 * Pure Vanilla JavaScript (ES6+)
 * Features: 500-Image Dataset, Masonry Grid, Load More Pagination, Live Search & Suggestions,
 *           Sorting, Favourites Section, Recently Viewed, Honest Downloads, Share & Lightbox
 */

(() => {
  "use strict";

  /**
   * @typedef {Object} LuminaImage
   * @property {number} id
   * @property {string} title
   * @property {string} category
   * @property {string} thumbnail
   * @property {string} srcset
   * @property {string} fullImage
   * @property {string} photographer
   * @property {string} source
   * @property {string} sourceUrl
   * @property {string} downloadUrl
   * @property {boolean} downloadDirect
   * @property {string[]} tags
   */

  /** @type {unknown} */
  const rawCatalog = /** @type {Record<string, unknown>} */ (/** @type {unknown} */ (window))["LUMINA_IMAGES"];
  /** @type {LuminaImage[]} */
  const ALL_IMAGES = Array.isArray(rawCatalog) ? rawCatalog : [];
  const PAGE_SIZE = 36;
  const MAX_RECENT = 12;
  const FAV_STORAGE_KEY = "lumina_favourites_v2";
  const RECENT_STORAGE_KEY = "lumina_recent_v2";

  const CATEGORY_ORDER = [
    "Nature",
    "Mountains",
    "Wildlife",
    "Animals",
    "Architecture",
    "Travel",
    "Cities",
    "Beaches",
    "Food",
    "Technology",
    "Space"
  ];

  // Build round-robin interleaved order so initial page showcases all 11 categories
  const CURATED_IMAGES = (() => {
    const buckets = new Map(CATEGORY_ORDER.map((c) => [c, []]));
    for (const img of ALL_IMAGES) {
      if (!buckets.has(img.category)) buckets.set(img.category, []);
      buckets.get(img.category).push(img);
    }
    const result = [];
    let added = true;
    while (added) {
      added = false;
      for (const list of buckets.values()) {
        if (list.length > 0) {
          result.push(list.shift());
          added = true;
        }
      }
    }
    return result;
  })();

  const POPULAR_SUGGESTIONS = [
    { label: "Waterfall", type: "Keyword" },
    { label: "Nebula", type: "Space" },
    { label: "Skyline", type: "Cities" },
    { label: "Sunset", type: "Keyword" },
    { label: "Mountain", type: "Mountains" },
    { label: "Wildlife", type: "Category" },
    { label: "Coffee", type: "Food" },
    { label: "Bridge", type: "Architecture" }
  ];

  const state = {
    activeCategory: "all",
    searchQuery: "",
    sortBy: "curated",
    filteredImages: [...CURATED_IMAGES],
    renderedCount: 0,
    columnCount: getColumnCount(),
    /** @type {HTMLElement[]} */
    columns: [],
    /** @type {number[]} */
    favorites: loadIdList(FAV_STORAGE_KEY),
    /** @type {number[]} */
    recentlyViewed: loadIdList(RECENT_STORAGE_KEY),
    /** @type {LuminaImage[]} */
    lightboxList: [...CURATED_IMAGES],
    lightboxIndex: 0,
    isLightboxOpen: false,
    /** @type {HTMLElement | null} */
    lastFocusedElement: null,
    activeSuggestionIndex: -1,
    touchStartX: 0,
    /** @type {number | undefined} */
    toastTimer: undefined
  };

  const el = {
    heroTotalCount: document.getElementById("heroTotalCount"),
    featuredGrid: document.getElementById("featuredGrid"),
    categoryBar: document.getElementById("categoryBar"),
    footerCategoryLinks: document.getElementById("footerCategoryLinks"),
    imageCountDisplay: document.getElementById("imageCountDisplay"),
    searchInput: /** @type {HTMLInputElement | null} */ (document.getElementById("searchInput")),
    searchClearBtn: document.getElementById("searchClearBtn"),
    searchSuggestions: document.getElementById("searchSuggestions"),
    sortSelect: /** @type {HTMLSelectElement | null} */ (document.getElementById("sortSelect")),
    galleryGrid: document.getElementById("galleryGrid"),
    paginationBar: document.getElementById("paginationBar"),
    paginationStatus: document.getElementById("paginationStatus"),
    loadMoreBtn: /** @type {HTMLButtonElement | null} */ (document.getElementById("loadMoreBtn")),
    emptyState: document.getElementById("emptyState"),
    emptyStateTitle: document.getElementById("emptyStateTitle"),
    emptyStateText: document.getElementById("emptyStateText"),
    resetFiltersBtn: document.getElementById("resetFiltersBtn"),

    // Favourites & Recent sections
    favouritesGrid: document.getElementById("favouritesGrid"),
    favouritesEmpty: document.getElementById("favouritesEmpty"),
    favouritesSectionCount: document.getElementById("favouritesSectionCount"),
    clearFavouritesBtn: document.getElementById("clearFavouritesBtn"),
    recentGrid: document.getElementById("recentGrid"),
    recentEmpty: document.getElementById("recentEmpty"),
    clearRecentBtn: document.getElementById("clearRecentBtn"),

    // Navigation & Random triggers
    navToggle: document.getElementById("navToggle"),
    navMenu: document.getElementById("navMenu"),
    navLinks: document.querySelectorAll(".nav-link"),
    favoritesCountBadge: document.getElementById("favoritesCountBadge"),
    navRandomBtn: document.getElementById("navRandomBtn"),
    heroRandomBtn: document.getElementById("heroRandomBtn"),
    toolbarRandomBtn: document.getElementById("toolbarRandomBtn"),
    heroSlideshowBtn: document.getElementById("heroSlideshowBtn"),
    floatingTopBtn: document.getElementById("floatingTopBtn"),
    toast: document.getElementById("toast"),

    // Lightbox
    lightbox: document.getElementById("lightbox"),
    lightboxImgWrap: document.querySelector(".lightbox-img-wrap"),
    lightboxImg: /** @type {HTMLImageElement | null} */ (document.getElementById("lightboxImg")),
    lightboxCounter: document.getElementById("lightboxCounter"),
    lightboxCategory: document.getElementById("lightboxCategory"),
    lightboxTitle: document.getElementById("lightboxTitle"),
    lightboxAttribution: document.getElementById("lightboxAttribution"),
    lightboxPrevBtn: /** @type {HTMLButtonElement | null} */ (document.getElementById("lightboxPrevBtn")),
    lightboxNextBtn: /** @type {HTMLButtonElement | null} */ (document.getElementById("lightboxNextBtn")),
    lightboxCloseBtn: document.getElementById("lightboxCloseBtn"),
    lightboxFavBtn: document.getElementById("lightboxFavBtn"),
    lightboxDownloadBtn: document.getElementById("lightboxDownloadBtn"),
    lightboxShareBtn: document.getElementById("lightboxShareBtn")
  };

  /* ========================================================================
     Utilities & Persistence
     ======================================================================== */

  function getColumnCount() {
    const w = window.innerWidth;
    if (w >= 1400) return 5;
    if (w >= 1100) return 4;
    if (w >= 768) return 3;
    if (w >= 520) return 2;
    return 1;
  }

  function loadIdList(storageKey) {
    try {
      const raw = localStorage.getItem(storageKey);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.filter((id) => Number.isInteger(id)) : [];
    } catch {
      return [];
    }
  }

  function saveIdList(storageKey, list) {
    try {
      localStorage.setItem(storageKey, JSON.stringify(list));
    } catch {
      // Ignore storage quota or privacy restrictions
    }
  }

  function getImageById(id) {
    return ALL_IMAGES.find((img) => img.id === id) || null;
  }

  function isFavourite(id) {
    return state.favorites.includes(id);
  }

  function formatCounter(index, total) {
    const pad = total >= 100 ? 3 : 2;
    const curr = String(index + 1).padStart(pad, "0");
    const max = String(total).padStart(pad, "0");
    return `${curr} / ${max}`;
  }

  function showToast(message) {
    if (!el.toast) return;
    el.toast.textContent = message;
    el.toast.classList.add("is-visible");
    clearTimeout(state.toastTimer);
    state.toastTimer = window.setTimeout(() => {
      el.toast?.classList.remove("is-visible");
    }, 3000);
  }

  function escapeHtml(text) {
    return String(text)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /* ========================================================================
     SVG Icons
     ======================================================================== */

  function iconHeart() {
    return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>`;
  }

  function iconDownload() {
    return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`;
  }

  function iconExpand() {
    return `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>`;
  }

  /* ========================================================================
     Category Bar & Footer Categories
     ======================================================================== */

  function buildCategoryCounts() {
    /** @type {Record<string, number>} */
    const counts = { all: ALL_IMAGES.length };
    for (const cat of CATEGORY_ORDER) counts[cat] = 0;
    for (const img of ALL_IMAGES) {
      counts[img.category] = (counts[img.category] || 0) + 1;
    }
    return counts;
  }

  function renderCategoryBar() {
    const counts = buildCategoryCounts();
    const items = [
      { key: "all", label: "All Images", count: counts.all },
      ...CATEGORY_ORDER.map((cat) => ({ key: cat, label: cat, count: counts[cat] || 0 }))
    ];

    el.categoryBar.innerHTML = items
      .map(
        (item) => `
        <button
          type="button"
          class="cat-pill ${state.activeCategory === item.key ? "active" : ""}"
          data-category="${escapeHtml(item.key)}"
          role="tab"
          aria-selected="${state.activeCategory === item.key}"
        >
          <span>${escapeHtml(item.label)}</span>
          <span class="cat-count">${item.count}</span>
        </button>
      `
      )
      .join("");

    // Populate footer categories
    el.footerCategoryLinks.innerHTML = CATEGORY_ORDER.map(
      (cat) => `
        <li>
          <button type="button" class="footer-filter-link" data-jump-category="${escapeHtml(cat)}">
            ${escapeHtml(cat)} (${counts[cat] || 0})
          </button>
        </li>
      `
    ).join("");
  }

  /* ========================================================================
     Editor's Featured Picks
     ======================================================================== */

  function renderFeaturedPicks() {
    // Select 4 verified highlights across distinct categories
    const picks = [
      ALL_IMAGES.find((i) => i.category === "Nature" && i.source === "Unsplash"),
      ALL_IMAGES.find((i) => i.category === "Space"),
      ALL_IMAGES.find((i) => i.category === "Architecture" && i.source === "Unsplash"),
      ALL_IMAGES.find((i) => i.category === "Travel" && i.source === "Unsplash")
    ].filter(Boolean);

    el.featuredGrid.innerHTML = picks
      .map(
        (item) => `
        <article class="featured-card" data-featured-id="${item.id}" tabindex="0" role="button" aria-label="View featured photograph: ${escapeHtml(item.title)}">
          <img src="${escapeHtml(item.thumbnail)}" alt="${escapeHtml(item.title)}" loading="lazy" decoding="async" />
          <div class="featured-card-overlay">
            <button
              type="button"
              class="card-action-btn featured-download-btn"
              data-featured-download="${item.id}"
              aria-label="Download ${escapeHtml(item.title)}"
              title="Download image"
            >${iconDownload()}</button>
            <span class="featured-card-tag">${escapeHtml(item.category)} &middot; ${escapeHtml(item.source)}</span>
            <h3 class="featured-card-title">${escapeHtml(item.title)}</h3>
            <p class="featured-card-meta">By ${escapeHtml(item.photographer)}</p>
          </div>
        </article>
      `
      )
      .join("");
  }

  /* ========================================================================
     Filtering, Sorting & Search
     ======================================================================== */

  function computeFilteredImages() {
    const q = state.searchQuery.trim().toLowerCase();

    let list = CURATED_IMAGES.filter((item) => {
      const matchesCat = state.activeCategory === "all" || item.category === state.activeCategory;
      if (!matchesCat) return false;
      if (!q) return true;

      const haystack = [
        item.title,
        item.category,
        item.photographer,
        item.source,
        ...(Array.isArray(item.tags) ? item.tags : [])
      ]
        .join(" ")
        .toLowerCase();

      return haystack.includes(q);
    });

    if (state.sortBy === "newest") {
      list = [...list].sort((a, b) => b.id - a.id);
    } else if (state.sortBy === "alpha-asc") {
      list = [...list].sort((a, b) => a.title.localeCompare(b.title));
    } else if (state.sortBy === "alpha-desc") {
      list = [...list].sort((a, b) => b.title.localeCompare(a.title));
    }

    state.filteredImages = list;
  }

  function updateCountAndPaginationUI() {
    const totalMatches = state.filteredImages.length;
    const shown = Math.min(state.renderedCount, totalMatches);
    const catLabel = state.activeCategory === "all" ? "all categories" : state.activeCategory;

    el.imageCountDisplay.textContent = `Showing ${shown} of ${totalMatches} images (${catLabel})`;

    if (totalMatches === 0) {
      el.paginationBar.hidden = true;
      return;
    }

    el.paginationBar.hidden = false;
    const remaining = totalMatches - shown;
    if (remaining > 0) {
      const nextBatch = Math.min(PAGE_SIZE, remaining);
      el.paginationStatus.textContent = `Loaded ${shown} of ${totalMatches} photographs`;
      el.loadMoreBtn.hidden = false;
      el.loadMoreBtn.querySelector("span").textContent = `Load ${nextBatch} More Photographs`;
    } else {
      el.paginationStatus.textContent = `All ${totalMatches} photographs displayed`;
      el.loadMoreBtn.hidden = true;
    }
  }

  /* ========================================================================
     Masonry Card Creation & Incremental Rendering
     ======================================================================== */

  function createGalleryCard(item, filteredIndex) {
    const liked = isFavourite(item.id);
    const card = document.createElement("article");
    card.className = "gallery-card";
    card.dataset.id = String(item.id);
    card.dataset.index = String(filteredIndex);
    card.tabIndex = 0;
    card.setAttribute("role", "button");
    card.setAttribute("aria-label", `View ${item.title} by ${item.photographer}`);

    const skeleton = document.createElement("div");
    skeleton.className = "card-skeleton";
    skeleton.setAttribute("aria-hidden", "true");

    const img = document.createElement("img");
    img.className = "card-image";
    img.src = item.thumbnail;
    if (item.srcset) {
      img.srcset = item.srcset;
      img.sizes = "(max-width: 519px) 94vw, (max-width: 767px) 46vw, (max-width: 1099px) 31vw, (max-width: 1399px) 23vw, 19vw";
    }
    img.alt = `${item.title} — ${item.category} photo by ${item.photographer}`;
    img.loading = "lazy";
    img.decoding = "async";

    const fallback = document.createElement("div");
    fallback.className = "card-error-fallback";
    fallback.innerHTML = `<span>Preview unavailable &bull; Click to view attribution</span>`;

    const markLoaded = () => card.classList.add("is-loaded");
    const markError = () => {
      // Fallback gracefully to fullImage once if thumbnail failed, else show fallback UI
      if (!img.dataset.retried && item.fullImage && img.src !== item.fullImage) {
      if (!img.dataset.retried) {
        img.dataset.retried = "1";
        img.removeAttribute("srcset");
        img.src = item.fullImage;
        const retryUrl = item.fullImage || item.thumbnail;
        setTimeout(() => {
          img.addEventListener("load", markLoaded, { once: true });
          img.addEventListener("error", () => card.classList.add("is-error"), { once: true });
          img.src = retryUrl;
        }, 450);
      } else {
        card.classList.add("is-error");
      }
    };

    if (img.complete) {
      if (img.naturalWidth > 0) markLoaded();
      else markError();
    } else {
      img.addEventListener("load", markLoaded, { once: true });
      img.addEventListener("error", markError, { once: true });
    }

    const overlay = document.createElement("div");
    overlay.className = "card-overlay";
    overlay.innerHTML = `
      <div class="card-overlay-top">
        <span class="card-category-badge">${escapeHtml(item.category)}</span>
        <div class="card-actions">
          <button
            type="button"
            class="card-action-btn like-btn ${liked ? "is-liked" : ""}"
            data-action="like"
            aria-label="${liked ? "Remove from favourites" : "Add to favourites"}"
            aria-pressed="${liked}"
            title="Favourite"
          >${iconHeart()}</button>
          <button
            type="button"
            class="card-action-btn download-btn"
            data-action="download"
            aria-label="Download ${escapeHtml(item.title)}"
            title="Download / Source"
          >${iconDownload()}</button>
          <button
            type="button"
            class="card-action-btn expand-btn"
            data-action="open"
            aria-label="Open in full screen"
            title="Full screen"
          >${iconExpand()}</button>
        </div>
      </div>
      <div class="card-overlay-bottom">
        <h3 class="card-title">${escapeHtml(item.title)}</h3>
        <p class="card-subtitle">${escapeHtml(item.photographer)} &middot; ${escapeHtml(item.source)}</p>
      </div>
    `;

    card.append(skeleton, img, fallback, overlay);

    requestAnimationFrame(() => {
      card.classList.add("is-visible");
    });

    return card;
  }

  function setupMasonryColumns() {
    state.columnCount = getColumnCount();
    el.galleryGrid.innerHTML = "";
    state.columns = [];

    for (let c = 0; c < state.columnCount; c++) {
      const col = document.createElement("div");
      col.className = "masonry-column";
      state.columns.push(col);
      el.galleryGrid.appendChild(col);
    }
  }

  function appendNextBatch(batchSize = PAGE_SIZE) {
    const start = state.renderedCount;
    const end = Math.min(start + batchSize, state.filteredImages.length);
    if (start >= end) return;

    const colCount = state.columns.length || 1;
    const fragments = Array.from({ length: colCount }, () => document.createDocumentFragment());

    for (let i = start; i < end; i++) {
      const colIdx = i % colCount;
      fragments[colIdx].appendChild(createGalleryCard(state.filteredImages[i], i));
    }

    fragments.forEach((frag, colIdx) => {
      state.columns[colIdx].appendChild(frag);
    });

    state.renderedCount = end;
    updateCountAndPaginationUI();
  }

  function renderGalleryReset(preserveCount = false) {
    computeFilteredImages();
    const targetCount = preserveCount
      ? Math.max(PAGE_SIZE, state.renderedCount)
      : PAGE_SIZE;

    state.renderedCount = 0;
    setupMasonryColumns();

    if (state.filteredImages.length === 0) {
      el.emptyState.hidden = false;
      updateCountAndPaginationUI();
      return;
    }

    el.emptyState.hidden = true;
    appendNextBatch(Math.min(targetCount, state.filteredImages.length));
  }

  /* ========================================================================
     Search Suggestions
     ======================================================================== */

  function getSuggestionsForQuery(query) {
    const q = query.trim().toLowerCase();
    if (!q) return POPULAR_SUGGESTIONS;

    const results = [];
    const seen = new Set();

    // Category matches
    for (const cat of CATEGORY_ORDER) {
      if (cat.toLowerCase().includes(q) && !seen.has(cat.toLowerCase())) {
        seen.add(cat.toLowerCase());
        results.push({ label: cat, type: "Category" });
      }
    }

    // Photographer & title matches
    for (const item of ALL_IMAGES) {
      if (results.length >= 8) break;
      if (item.photographer.toLowerCase().includes(q) && !seen.has(item.photographer.toLowerCase())) {
        seen.add(item.photographer.toLowerCase());
        results.push({ label: item.photographer, type: "Photographer" });
      }
      if (results.length < 8 && item.title.toLowerCase().includes(q) && !seen.has(item.title.toLowerCase())) {
        seen.add(item.title.toLowerCase());
        results.push({ label: item.title, type: item.category });
      }
    }

    return results.slice(0, 8);
  }

  function renderSuggestions() {
    const suggestions = getSuggestionsForQuery(state.searchQuery);
    state.activeSuggestionIndex = -1;

    if (suggestions.length === 0) {
      el.searchSuggestions.hidden = true;
      el.searchSuggestions.innerHTML = "";
      return;
    }

    el.searchSuggestions.innerHTML = suggestions
      .map(
        (s, idx) => `
        <button type="button" class="suggestion-item" role="option" data-suggestion="${escapeHtml(s.label)}" data-s-index="${idx}">
          <span class="suggestion-label">${escapeHtml(s.label)}</span>
          <span class="suggestion-type">${escapeHtml(s.type)}</span>
        </button>
      `
      )
      .join("");
    el.searchSuggestions.hidden = false;
  }

  function hideSuggestions() {
    el.searchSuggestions.hidden = true;
    state.activeSuggestionIndex = -1;
  }

  /* ========================================================================
     Favourites & Recently Viewed Sections
     ======================================================================== */

  function updateFavoritesUI() {
    el.favoritesCountBadge.textContent = String(state.favorites.length);
    el.favouritesSectionCount.textContent = `${state.favorites.length} saved`;
    el.clearFavouritesBtn.hidden = state.favorites.length === 0;

    if (state.favorites.length === 0) {
      el.favouritesGrid.innerHTML = "";
      el.favouritesEmpty.hidden = false;
      return;
    }

    el.favouritesEmpty.hidden = true;
    const favItems = state.favorites.map(getImageById).filter(Boolean);

    el.favouritesGrid.innerHTML = favItems
      .map(
        (item) => `
        <article class="shelf-card" data-fav-id="${item.id}">
          <button type="button" class="shelf-thumb-btn" data-open-id="${item.id}" aria-label="View ${escapeHtml(item.title)} in lightbox">
            <img src="${escapeHtml(item.thumbnail)}" alt="${escapeHtml(item.title)}" loading="lazy" decoding="async" />
          </button>
          <div class="shelf-card-body">
            <div class="shelf-card-info">
              <h3 class="shelf-card-title">${escapeHtml(item.title)}</h3>
              <p class="shelf-card-meta">${escapeHtml(item.category)} &middot; ${escapeHtml(item.photographer)}</p>
            </div>
            <div class="shelf-card-actions">
              <button
                type="button"
                class="card-action-btn shelf-download-btn"
                data-shelf-download="${item.id}"
                aria-label="Download ${escapeHtml(item.title)}"
                title="Download image"
              >${iconDownload()}</button>
              <button type="button" class="shelf-remove-btn" data-remove-fav="${item.id}" aria-label="Remove ${escapeHtml(item.title)} from favourites">
                Remove
              </button>
            </div>
          </div>
        </article>
      `
      )
      .join("");
  }

  function toggleFavorite(imageId) {
    const exists = isFavourite(imageId);
    if (exists) {
      state.favorites = state.favorites.filter((id) => id !== imageId);
      showToast("Removed from Favourites");
    } else {
      state.favorites = [imageId, ...state.favorites];
      showToast("Saved to Favourites");
    }

    saveIdList(FAV_STORAGE_KEY, state.favorites);
    updateFavoritesUI();

    const cardLikeBtn = el.galleryGrid.querySelector(
      `.gallery-card[data-id="${imageId}"] .like-btn`
    );
    if (cardLikeBtn) {
      const nowLiked = !exists;
      cardLikeBtn.classList.toggle("is-liked", nowLiked);
      cardLikeBtn.setAttribute("aria-pressed", String(nowLiked));
      cardLikeBtn.setAttribute(
        "aria-label",
        nowLiked ? "Remove from favourites" : "Add to favourites"
      );
      if (nowLiked && cardLikeBtn instanceof HTMLElement) {
        cardLikeBtn.classList.remove("pop");
        void cardLikeBtn.offsetWidth;
        cardLikeBtn.classList.add("pop");
      }
    }

    if (state.isLightboxOpen) {
      syncLightboxFavoriteButton();
    }
  }

  function recordRecentlyViewed(imageId) {
    state.recentlyViewed = [
      imageId,
      ...state.recentlyViewed.filter((id) => id !== imageId)
    ].slice(0, MAX_RECENT);

    saveIdList(RECENT_STORAGE_KEY, state.recentlyViewed);
    renderRecentlyViewed();
  }

  function renderRecentlyViewed() {
    el.clearRecentBtn.hidden = state.recentlyViewed.length === 0;
    if (state.recentlyViewed.length === 0) {
      el.recentGrid.innerHTML = "";
      el.recentEmpty.hidden = false;
      return;
    }

    el.recentEmpty.hidden = true;
    const recentItems = state.recentlyViewed.map(getImageById).filter(Boolean);

    el.recentGrid.innerHTML = recentItems
      .map(
        (item) => `
        <div class="recent-card" data-recent-id="${item.id}" tabindex="0" role="button" aria-label="Re-open ${escapeHtml(item.title)}">
          <img src="${escapeHtml(item.thumbnail)}" alt="${escapeHtml(item.title)}" loading="lazy" decoding="async" />
          <button
            type="button"
            class="card-action-btn recent-download-btn"
            data-recent-download="${item.id}"
            aria-label="Download ${escapeHtml(item.title)}"
            title="Download image"
          >${iconDownload()}</button>
          <span class="recent-card-caption">${escapeHtml(item.title)}</span>
        </div>
      `
      )
      .join("");
  }

  /* ========================================================================
     Direct Client-Side Image Downloading & Share
     ======================================================================== */

  /**
   * Build a clean, readable download filename from an image record.
   * @param {LuminaImage} item
   * @returns {string}
   */
  function buildDownloadFilename(item) {
    const slug = item.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    return `${slug || `lumina-image-${item.id}`}.jpg`;
  }

  /**
   * Download an image directly to the user's device using fetch() + Blob + ObjectURL.
   * Never redirects to an external page or opens a new tab.
   * @param {string} imageUrl
   * @param {string} filename
   * @param {HTMLElement | null} [triggerButton]
   */
  async function downloadImage(imageUrl, filename, triggerButton = null) {
    if (!imageUrl) {
      showToast("Unable to download this image. Please try again.");
      return;
    }

    const safeName = filename || "lumina-image.jpg";
    if (triggerButton) {
      triggerButton.classList.add("is-downloading");
      if (triggerButton instanceof HTMLButtonElement) {
        triggerButton.disabled = true;
      }
    }
    showToast(`Downloading ${safeName}...`);

    try {
      const response = await fetch(imageUrl, { mode: "cors" });
      if (!response.ok) {
        throw new Error(`Image download failed (HTTP ${response.status})`);
      }

      const blob = await response.blob();
      const objectURL = URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = objectURL;
      link.download = safeName;

      document.body.appendChild(link);
      link.click();
      link.remove();

      setTimeout(() => URL.revokeObjectURL(objectURL), 1000);
      showToast(`Downloaded ${safeName}`);
    } catch (error) {
      console.error("Download error:", error);
      showToast("Unable to download this image. Please try again.");
    } finally {
      if (triggerButton) {
        triggerButton.classList.remove("is-downloading");
        if (triggerButton instanceof HTMLButtonElement) {
          triggerButton.disabled = false;
        }
      }
    }
  }

  /**
   * @param {LuminaImage | null} item
   * @param {HTMLElement | null} [triggerButton]
   */
  function handleDownload(item, triggerButton = null) {
    if (!item) return;
    const url = item.downloadUrl || item.fullImage || item.thumbnail;
    downloadImage(url, buildDownloadFilename(item), triggerButton);
  }

  async function handleShare(item) {
    if (!item) return;
    const shareUrl = `${window.location.origin}${window.location.pathname}#photo=${item.id}`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: `${item.title} — LUMINA`,
          text: `${item.title} by ${item.photographer} (${item.category})`,
          url: shareUrl
        });
        return;
      } catch (err) {
        if (err && err.name === "AbortError") return;
      }
    }

    try {
      await navigator.clipboard.writeText(shareUrl);
      showToast("Shareable image link copied to clipboard");
    } catch {
      window.location.hash = `photo=${item.id}`;
      showToast("Updated URL hash to share this photograph");
    }
  }

  /* ========================================================================
     Full-Screen Lightbox
     ======================================================================== */

  function syncLightboxFavoriteButton() {
    const item = state.lightboxList[state.lightboxIndex];
    if (!item) return;
    const liked = isFavourite(item.id);
    el.lightboxFavBtn.classList.toggle("is-liked", liked);
    el.lightboxFavBtn.setAttribute("aria-pressed", String(liked));
    el.lightboxFavBtn.setAttribute(
      "aria-label",
      liked ? "Remove from favourites" : "Add to favourites"
    );
  }

  function preloadAdjacent(index) {
    const total = state.lightboxList.length;
    if (total <= 1) return;
    [(index + 1) % total, (index - 1 + total) % total].forEach((idx) => {
      const preload = new Image();
      preload.src = state.lightboxList[idx].fullImage;
    });
  }

  function renderLightboxSlide() {
    const total = state.lightboxList.length;
    if (total === 0) return;

    const item = state.lightboxList[state.lightboxIndex];
    el.lightboxCounter.textContent = formatCounter(state.lightboxIndex, total);
    el.lightboxCategory.textContent = item.category;
    el.lightboxTitle.textContent = item.title;

    el.lightboxAttribution.innerHTML = `
      <span>Photo by <strong>${escapeHtml(item.photographer)}</strong></span>
      <span>&bull;</span>
      <a
        href="${escapeHtml(item.sourceUrl)}"
        target="_blank"
        rel="noopener noreferrer"
        class="lightbox-source-link"
      >
        Source: ${escapeHtml(item.source)} &#8599;
      </a>
    `;

    syncLightboxFavoriteButton();
    recordRecentlyViewed(item.id);

    // Display cached thumbnail immediately, then upgrade seamlessly to fullImage
    el.lightboxImg.src = item.thumbnail;
    el.lightboxImg.alt = `${item.title} — ${item.category} photo by ${item.photographer}`;
    el.lightboxImg.classList.add("is-ready");

    if (item.fullImage && item.fullImage !== item.thumbnail) {
      el.lightboxImgWrap.classList.add("is-loading");
      const loader = new Image();
      loader.onload = () => {
        if (!state.isLightboxOpen || state.lightboxList[state.lightboxIndex]?.id !== item.id) return;
        el.lightboxImg.src = item.fullImage;
        el.lightboxImgWrap.classList.remove("is-loading");
      };
      loader.onerror = () => {
        if (!state.isLightboxOpen || state.lightboxList[state.lightboxIndex]?.id !== item.id) return;
        el.lightboxImgWrap.classList.remove("is-loading");
      };
      loader.src = item.fullImage;
    } else {
      el.lightboxImgWrap.classList.remove("is-loading");
    }

    const single = total <= 1;
    el.lightboxPrevBtn.disabled = single;
    el.lightboxNextBtn.disabled = single;

    preloadAdjacent(state.lightboxIndex);
  }

  function openLightbox(index, customList = state.filteredImages) {
    if (!Array.isArray(customList) || customList.length === 0) return;

    state.lastFocusedElement =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    state.lightboxList = customList;
    state.lightboxIndex = Math.max(0, Math.min(index, customList.length - 1));
    state.isLightboxOpen = true;

    el.lightbox.classList.add("is-open");
    el.lightbox.setAttribute("aria-hidden", "false");
    document.body.classList.add("lightbox-open");

    renderLightboxSlide();
    el.lightboxCloseBtn.focus();
  }

  function openLightboxById(id, preferredList = CURATED_IMAGES) {
    const idx = preferredList.findIndex((i) => i.id === id);
    if (idx !== -1) {
      openLightbox(idx, preferredList);
      return;
    }
    const fallbackIdx = CURATED_IMAGES.findIndex((i) => i.id === id);
    if (fallbackIdx !== -1) {
      openLightbox(fallbackIdx, CURATED_IMAGES);
    }
  }

  function closeLightbox() {
    if (!state.isLightboxOpen) return;
    state.isLightboxOpen = false;
    el.lightbox.classList.remove("is-open");
    el.lightbox.setAttribute("aria-hidden", "true");
    document.body.classList.remove("lightbox-open");

    if (state.lastFocusedElement && typeof state.lastFocusedElement.focus === "function") {
      state.lastFocusedElement.focus();
    }
  }

  function showNextImage() {
    if (state.lightboxList.length <= 1) return;
    state.lightboxIndex = (state.lightboxIndex + 1) % state.lightboxList.length;
    renderLightboxSlide();
  }

  function showPrevImage() {
    if (state.lightboxList.length <= 1) return;
    state.lightboxIndex =
      (state.lightboxIndex - 1 + state.lightboxList.length) % state.lightboxList.length;
    renderLightboxSlide();
  }

  function openRandomDiscovery() {
    const pool = state.filteredImages.length > 0 ? state.filteredImages : CURATED_IMAGES;
    if (pool.length === 0) return;
    const randIndex = Math.floor(Math.random() * pool.length);
    openLightbox(randIndex, pool);
  }

  /* ========================================================================
     Filter & Navigation Actions
     ======================================================================== */

  function setCategory(category) {
    state.activeCategory = category;
    el.categoryBar?.querySelectorAll(".cat-pill").forEach((pill) => {
      if (!(pill instanceof HTMLElement)) return;
      const isMatch = pill.dataset.category === category;
      pill.classList.toggle("active", isMatch);
      pill.setAttribute("aria-selected", String(isMatch));
    });
    renderGalleryReset(false);
  }

  function resetAllFilters() {
    state.searchQuery = "";
    state.sortBy = "curated";
    el.searchInput.value = "";
    el.searchClearBtn.hidden = true;
    el.sortSelect.value = "curated";
    hideSuggestions();
    setCategory("all");
  }

  function setMobileNavOpen(isOpen) {
    el.navMenu.classList.toggle("is-open", isOpen);
    el.navToggle.setAttribute("aria-expanded", String(isOpen));
    document.body.classList.toggle("nav-open", isOpen);
  }

  /* ========================================================================
     Event Binding
     ======================================================================== */

  function bindEvents() {
    // Category bar delegation
    el.categoryBar?.addEventListener("click", (event) => {
      if (!(event.target instanceof Element)) return;
      const pill = event.target.closest(".cat-pill");
      if (!(pill instanceof HTMLElement)) return;
      setCategory(pill.dataset.category || "all");
    });

    // Footer category jump links
    el.footerCategoryLinks?.addEventListener("click", (event) => {
      if (!(event.target instanceof Element)) return;
      const btn = event.target.closest("[data-jump-category]");
      if (!(btn instanceof HTMLElement)) return;
      setCategory(btn.dataset.jumpCategory || "all");
      document.getElementById("gallery")?.scrollIntoView({ behavior: "smooth" });
    });

    // Search input & suggestions
    el.searchInput?.addEventListener("input", (event) => {
      if (!(event.target instanceof HTMLInputElement)) return;
      state.searchQuery = event.target.value;
      if (el.searchClearBtn) {
        el.searchClearBtn.hidden = state.searchQuery.length === 0;
      }
      renderGalleryReset(false);
      renderSuggestions();
    });

    el.searchInput?.addEventListener("focus", () => {
      renderSuggestions();
    });

    el.searchInput?.addEventListener("keydown", (event) => {
      if (!el.searchSuggestions) return;
      const items = [...el.searchSuggestions.querySelectorAll(".suggestion-item")];
      if (el.searchSuggestions.hidden || items.length === 0) return;

      if (event.key === "ArrowDown") {
        event.preventDefault();
        state.activeSuggestionIndex = (state.activeSuggestionIndex + 1) % items.length;
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        state.activeSuggestionIndex =
          (state.activeSuggestionIndex - 1 + items.length) % items.length;
      } else if (event.key === "Enter" && state.activeSuggestionIndex >= 0) {
        event.preventDefault();
        const activeItem = items[state.activeSuggestionIndex];
        if (activeItem instanceof HTMLElement) activeItem.click();
        return;
      } else if (event.key === "Escape") {
        hideSuggestions();
        return;
      }

      items.forEach((item, idx) =>
        item.classList.toggle("is-active", idx === state.activeSuggestionIndex)
      );
    });

    el.searchSuggestions?.addEventListener("click", (event) => {
      if (!(event.target instanceof Element)) return;
      const itemBtn = event.target.closest(".suggestion-item");
      if (!(itemBtn instanceof HTMLElement)) return;
      const value = itemBtn.dataset.suggestion || "";
      state.searchQuery = value;
      if (el.searchInput) el.searchInput.value = value;
      if (el.searchClearBtn) el.searchClearBtn.hidden = value.length === 0;
      hideSuggestions();
      renderGalleryReset(false);
    });

    document.addEventListener("click", (event) => {
      if (event.target instanceof Element && !event.target.closest(".search-wrapper")) {
        hideSuggestions();
      }
    });

    el.searchClearBtn?.addEventListener("click", () => {
      state.searchQuery = "";
      if (el.searchInput) el.searchInput.value = "";
      if (el.searchClearBtn) el.searchClearBtn.hidden = true;
      hideSuggestions();
      renderGalleryReset(false);
      el.searchInput?.focus();
    });

    el.resetFiltersBtn?.addEventListener("click", resetAllFilters);

    // Sort select
    el.sortSelect?.addEventListener("change", (event) => {
      if (!(event.target instanceof HTMLSelectElement)) return;
      state.sortBy = event.target.value;
      renderGalleryReset(false);
    });

    // Load More pagination
    el.loadMoreBtn?.addEventListener("click", () => {
      appendNextBatch(PAGE_SIZE);
    });

    // Gallery grid card click & actions
    el.galleryGrid?.addEventListener("click", (event) => {
      if (!(event.target instanceof Element)) return;
      const card = event.target.closest(".gallery-card");
      if (!(card instanceof HTMLElement)) return;
      const id = Number(card.dataset.id);
      const index = Number(card.dataset.index);
      const actionBtn = event.target.closest("[data-action]");

      if (actionBtn instanceof HTMLElement) {
        const action = actionBtn.dataset.action;
        if (action === "like") {
          event.stopPropagation();
          toggleFavorite(id);
          return;
        }
        if (action === "download") {
          event.stopPropagation();
          handleDownload(getImageById(id), actionBtn);
          return;
        }
      }

      openLightbox(index, state.filteredImages);
    });

    el.galleryGrid?.addEventListener("keydown", (event) => {
      if (!(event.target instanceof Element)) return;
      const card = event.target.closest(".gallery-card");
      if (!(card instanceof HTMLElement) || event.target.closest("button")) return;
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openLightbox(Number(card.dataset.index), state.filteredImages);
      }
    });

    // Featured Picks
    el.featuredGrid?.addEventListener("click", (event) => {
      if (!(event.target instanceof Element)) return;
      const dlBtn = event.target.closest("[data-featured-download]");
      if (dlBtn instanceof HTMLElement) {
        event.stopPropagation();
        handleDownload(getImageById(Number(dlBtn.dataset.featuredDownload)), dlBtn);
        return;
      }
      const card = event.target.closest(".featured-card");
      if (!(card instanceof HTMLElement)) return;
      openLightboxById(Number(card.dataset.featuredId), CURATED_IMAGES);
    });

    el.featuredGrid?.addEventListener("keydown", (event) => {
      if (!(event.target instanceof Element)) return;
      const card = event.target.closest(".featured-card");
      if (!(card instanceof HTMLElement) || event.target.closest("button")) return;
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openLightboxById(Number(card.dataset.featuredId), CURATED_IMAGES);
      }
    });

    // Favourites Section
    el.favouritesGrid?.addEventListener("click", (event) => {
      if (!(event.target instanceof Element)) return;
      const dlBtn = event.target.closest("[data-shelf-download]");
      if (dlBtn instanceof HTMLElement) {
        event.stopPropagation();
        handleDownload(getImageById(Number(dlBtn.dataset.shelfDownload)), dlBtn);
        return;
      }
      const removeBtn = event.target.closest("[data-remove-fav]");
      if (removeBtn instanceof HTMLElement) {
        toggleFavorite(Number(removeBtn.dataset.removeFav));
        return;
      }
      const thumbBtn = event.target.closest("[data-open-id]");
      if (thumbBtn instanceof HTMLElement) {
        const favList = state.favorites.map(getImageById).filter(Boolean);
        openLightboxById(Number(thumbBtn.dataset.openId), favList);
      }
    });

    el.clearFavouritesBtn?.addEventListener("click", () => {
      state.favorites = [];
      saveIdList(FAV_STORAGE_KEY, []);
      updateFavoritesUI();
      el.galleryGrid?.querySelectorAll(".like-btn.is-liked").forEach((btn) => {
        btn.classList.remove("is-liked");
        btn.setAttribute("aria-pressed", "false");
      });
      showToast("Cleared all saved favourites");
    });

    // Recently Viewed Section
    el.recentGrid?.addEventListener("click", (event) => {
      if (!(event.target instanceof Element)) return;
      const dlBtn = event.target.closest("[data-recent-download]");
      if (dlBtn instanceof HTMLElement) {
        event.stopPropagation();
        handleDownload(getImageById(Number(dlBtn.dataset.recentDownload)), dlBtn);
        return;
      }
      const card = event.target.closest("[data-recent-id]");
      if (!(card instanceof HTMLElement)) return;
      const recentList = state.recentlyViewed.map(getImageById).filter(Boolean);
      openLightboxById(Number(card.dataset.recentId), recentList);
    });

    el.recentGrid?.addEventListener("keydown", (event) => {
      if (!(event.target instanceof Element)) return;
      const card = event.target.closest("[data-recent-id]");
      if (!(card instanceof HTMLElement) || event.target.closest("button")) return;
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        const recentList = state.recentlyViewed.map(getImageById).filter(Boolean);
        openLightboxById(Number(card.dataset.recentId), recentList);
      }
    });

    el.clearRecentBtn?.addEventListener("click", () => {
      state.recentlyViewed = [];
      saveIdList(RECENT_STORAGE_KEY, []);
      renderRecentlyViewed();
      showToast("Viewing history cleared");
    });

    // Random Discovery & Hero Viewer
    el.navRandomBtn?.addEventListener("click", () => {
      setMobileNavOpen(false);
      openRandomDiscovery();
    });
    el.heroRandomBtn?.addEventListener("click", openRandomDiscovery);
    el.toolbarRandomBtn?.addEventListener("click", openRandomDiscovery);

    el.heroSlideshowBtn?.addEventListener("click", () => {
      const pool = state.filteredImages.length > 0 ? state.filteredImages : CURATED_IMAGES;
      openLightbox(0, pool);
    });

    // Mobile nav
    el.navToggle?.addEventListener("click", () => {
      const expanded = el.navToggle?.getAttribute("aria-expanded") === "true";
      setMobileNavOpen(!expanded);
    });

    el.navLinks.forEach((link) => {
      link.addEventListener("click", () => setMobileNavOpen(false));
    });

    // Lightbox controls
    el.lightboxCloseBtn?.addEventListener("click", closeLightbox);
    el.lightboxPrevBtn?.addEventListener("click", showPrevImage);
    el.lightboxNextBtn?.addEventListener("click", showNextImage);

    el.lightboxFavBtn?.addEventListener("click", () => {
      const item = state.lightboxList[state.lightboxIndex];
      if (item) toggleFavorite(item.id);
    });

    el.lightboxDownloadBtn?.addEventListener("click", () => {
      const item = state.lightboxList[state.lightboxIndex];
      if (item) handleDownload(item, el.lightboxDownloadBtn);
    });

    el.lightboxShareBtn?.addEventListener("click", () => {
      const item = state.lightboxList[state.lightboxIndex];
      if (item) handleShare(item);
    });

    el.lightbox?.addEventListener("click", (event) => {
      if (!(event.target instanceof Element)) return;
      const clickedInteractive = event.target.closest(
        ".lightbox-img, .lightbox-nav, .lightbox-icon-btn, .lightbox-caption"
      );
      if (!clickedInteractive) closeLightbox();
    });

    // Keyboard shortcuts
    document.addEventListener("keydown", (event) => {
      if (state.isLightboxOpen) {
        if (event.key === "Escape") {
          event.preventDefault();
          closeLightbox();
        } else if (event.key === "ArrowRight") {
          event.preventDefault();
          showNextImage();
        } else if (event.key === "ArrowLeft") {
          event.preventDefault();
          showPrevImage();
        }
        return;
      }

      if (event.key === "Escape" && el.navMenu?.classList.contains("is-open")) {
        setMobileNavOpen(false);
      }
    });

    // Touch swipe inside lightbox
    el.lightbox?.addEventListener(
      "touchstart",
      (event) => {
        state.touchStartX = event.changedTouches[0].screenX;
      },
      { passive: true }
    );

    el.lightbox?.addEventListener(
      "touchend",
      (event) => {
        const delta = event.changedTouches[0].screenX - state.touchStartX;
        if (Math.abs(delta) > 45) {
          if (delta < 0) showNextImage();
          else showPrevImage();
        }
      },
      { passive: true }
    );

    // Responsive masonry column recalculation on breakpoint change
    /** @type {number | undefined} */
    let resizeTimer;
    window.addEventListener("resize", () => {
      clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        const newCols = getColumnCount();
        if (newCols !== state.columnCount) {
          renderGalleryReset(true);
        }
      }, 180);
    });

    // Floating back-to-top button visibility
    window.addEventListener(
      "scroll",
      () => {
        el.floatingTopBtn?.classList.toggle("is-visible", window.scrollY > 520);
      },
      { passive: true }
    );

    el.floatingTopBtn?.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* ========================================================================
     Initialization
     ======================================================================== */

  function checkDeepLinkHash() {
    const match = window.location.hash.match(/^#photo=(\d+)$/);
    if (match) {
      const id = Number(match[1]);
      if (getImageById(id)) {
        openLightboxById(id, CURATED_IMAGES);
      }
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    if (el.heroTotalCount) {
      el.heroTotalCount.textContent = String(ALL_IMAGES.length);
    }
    renderCategoryBar();
    renderFeaturedPicks();
    bindEvents();
    renderGalleryReset(false);
    updateFavoritesUI();
    renderRecentlyViewed();
    checkDeepLinkHash();
  });
})();
