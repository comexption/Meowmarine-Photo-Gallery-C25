import { buildCard, buildChip, buildTagPill } from "./view_components.js";
import { clamp, debounce, formatDateCN, makeSearchRegExp, on, setHidden } from "./utils.js";

const prefersLight = () => window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches;

const loadTheme = () => {
  const t = localStorage.getItem("theme");
  if (t === "light" || t === "dark") return t;
  return prefersLight() ? "light" : "dark";
};

const applyTheme = (t) => {
  if (t === "light") document.documentElement.setAttribute("data-theme", "light");
  else document.documentElement.removeAttribute("data-theme");
  localStorage.setItem("theme", t);
};

const sorters = {
  recent: (a, b) => String(b.date).localeCompare(String(a.date)),
  title: (a, b) => String(a.title).localeCompare(String(b.title)),
  likes: (a, b) => Number(b.likes) - Number(a.likes)
};

const animateGridIn = (els) => {
  if (!window.gsap) return;
  window.gsap.fromTo(
    els,
    { opacity: 0, y: 10, scale: 0.99 },
    { opacity: 1, y: 0, scale: 1, duration: 0.45, ease: "power2.out", stagger: 0.025 }
  );
};

export const createController = (root, store) => {
  const state = {
    all: store.images,
    allTags: store.allTags,
    activeTag: "全部",
    query: "",
    sort: "recent",
    filtered: [],
    lightboxOpen: false,
    activeIndex: -1
  };

  const getActiveList = () => state.filtered;

  const computeFiltered = () => {
    const re = makeSearchRegExp(state.query);
    const hasTag = state.activeTag && state.activeTag !== "全部";

    const list = state.all.filter((img) => {
      if (hasTag && !img.tags.includes(state.activeTag)) return false;
      if (!re) return true;
      const hay = [img.title, img.description, img.tags.join(" ")].join(" ");
      return re.test(hay);
    });

    const sorter = sorters[state.sort] || sorters.recent;
    list.sort(sorter);

    state.filtered = list;
    if (state.activeIndex >= list.length) state.activeIndex = list.length - 1;
  };

  const renderMeta = () => {
    const total = state.all.length;
    const shown = state.filtered.length;
    const tagPart = state.activeTag && state.activeTag !== "全部" ? ` · 标签：${state.activeTag}` : "";
    const qPart = state.query ? ` · 搜索：“${state.query}”` : "";
    root.resultMeta.textContent = `显示 ${shown}/${total}${tagPart}${qPart}`;
  };

  const renderTags = () => {
    root.tagChips.innerHTML = "";
    const tags = ["全部", ...state.allTags];
    for (const t of tags) {
      const chip = buildChip({ label: t, active: state.activeTag === t });
      chip.dataset.tag = t;
      root.tagChips.appendChild(chip);
    }
  };

  const renderGrid = () => {
    root.grid.innerHTML = "";
    const list = getActiveList();
    for (const img of list) root.grid.appendChild(buildCard(img));

    setHidden(root.empty, list.length !== 0);
    renderMeta();

    const cards = Array.from(root.grid.querySelectorAll(".card"));
    animateGridIn(cards);
  };

  const closeLightbox = () => {
    if (!state.lightboxOpen) return;
    state.lightboxOpen = false;
    root.lightbox.setAttribute("aria-hidden", "true");
    root.lightbox.classList.add("hidden");
    document.body.style.overflow = "";
  };

  const openLightboxAt = (idx) => {
    const list = getActiveList();
    if (!list.length) return;
    const i = clamp(idx, 0, list.length - 1);
    state.activeIndex = i;
    const img = list[i];

    root.lbImg.src = img.src;
    root.lbImg.alt = img.title;
    root.lbTitle.textContent = img.title;
    root.lbSubtitle.textContent = img.description || "";
    root.lbLikes.textContent = String(img.likes);
    root.lbDate.textContent = formatDateCN(img.date);
    root.lbOpen.href = img.src;

    root.lbTags.innerHTML = "";
    for (const t of img.tags) root.lbTags.appendChild(buildTagPill(t));

    state.lightboxOpen = true;
    root.lightbox.classList.remove("hidden");
    root.lightbox.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";

    if (window.gsap) {
      window.gsap.fromTo(
        root.lightbox.querySelector(".lightbox-panel"),
        { opacity: 0, y: 14, scale: 0.985 },
        { opacity: 1, y: 0, scale: 1, duration: 0.28, ease: "power2.out" }
      );
    }
  };

  const stepLightbox = (dir) => {
    const list = getActiveList();
    if (!list.length) return;
    const next = clamp(state.activeIndex + dir, 0, list.length - 1);
    if (next === state.activeIndex) return;
    openLightboxAt(next);
  };

  const setTag = (tag) => {
    state.activeTag = tag || "全部";
    computeFiltered();
    renderTags();
    renderGrid();
  };

  const setQuery = (q) => {
    state.query = String(q || "");
    computeFiltered();
    renderGrid();
  };

  const setSort = (s) => {
    state.sort = s || "recent";
    computeFiltered();
    renderGrid();
  };

  const resetAll = () => {
    state.activeTag = "全部";
    state.query = "";
    state.sort = "recent";
    root.searchInput.value = "";
    root.sortSelect.value = "recent";
    computeFiltered();
    renderTags();
    renderGrid();
  };

  const bind = () => {
    on(root.tagChips, "click", (e) => {
      const t = e.target && e.target.closest ? e.target.closest("[data-tag]") : null;
      if (!t) return;
      setTag(t.dataset.tag);
    });

    const debouncedSearch = debounce(() => setQuery(root.searchInput.value), 140);
    on(root.searchInput, "input", debouncedSearch);

    on(root.clearSearch, "click", () => {
      root.searchInput.value = "";
      setQuery("");
      root.searchInput.focus();
    });

    on(root.sortSelect, "change", () => setSort(root.sortSelect.value));

    on(root.resetFilters, "click", () => resetAll());

    on(root.grid, "click", (e) => {
      const card = e.target && e.target.closest ? e.target.closest(".card") : null;
      if (!card) return;
      const list = getActiveList();
      const idx = list.findIndex((x) => x.id === card.dataset.id);
      if (idx >= 0) openLightboxAt(idx);
    });

    on(root.grid, "keydown", (e) => {
      const isEnter = e.key === "Enter";
      const isSpace = e.key === " ";
      if (!isEnter && !isSpace) return;
      const card = e.target && e.target.closest ? e.target.closest(".card") : null;
      if (!card) return;
      e.preventDefault();
      const list = getActiveList();
      const idx = list.findIndex((x) => x.id === card.dataset.id);
      if (idx >= 0) openLightboxAt(idx);
    });

    on(root.lightbox, "click", (e) => {
      const close = e.target && e.target.closest ? e.target.closest("[data-close]") : null;
      if (close) closeLightbox();
    });

    on(root.lbClose, "click", () => closeLightbox());
    on(root.lbPrev, "click", () => stepLightbox(-1));
    on(root.lbNext, "click", () => stepLightbox(1));

    on(window, "keydown", (e) => {
      if (!state.lightboxOpen) {
        if (e.key === "/" && document.activeElement !== root.searchInput) {
          e.preventDefault();
          root.searchInput.focus();
        }
        return;
      }

      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") stepLightbox(-1);
      if (e.key === "ArrowRight") stepLightbox(1);
    });

    on(root.themeToggle, "click", () => {
      const cur = document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
      applyTheme(cur === "light" ? "dark" : "light");
      if (window.lucide && typeof window.lucide.createIcons === "function") window.lucide.createIcons();
    });

    on(root.scrollTop, "click", (e) => {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  };

  const init = () => {
    applyTheme(loadTheme());
    root.sortSelect.value = state.sort;
    computeFiltered();
    renderTags();
    renderGrid();
    bind();
  };

  return { init };
};
