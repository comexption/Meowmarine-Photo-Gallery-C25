import { loadImages } from "./data_store.js";
import { createController } from "./ui_controller.js";

const boot = async () => {
  const root = {
    grid: document.getElementById("grid"),
    empty: document.getElementById("empty"),
    tagChips: document.getElementById("tag_chips"),
    searchInput: document.getElementById("search_input"),
    clearSearch: document.getElementById("clear_search"),
    sortSelect: document.getElementById("sort_select"),
    resultMeta: document.getElementById("result_meta"),
    resetFilters: document.getElementById("reset_filters"),
    themeToggle: document.getElementById("theme_toggle"),
    scrollTop: document.getElementById("scroll_top"),
    lightbox: document.getElementById("lightbox"),
    lbImg: document.getElementById("lb_img"),
    lbTitle: document.getElementById("lb_title"),
    lbSubtitle: document.getElementById("lb_subtitle"),
    lbTags: document.getElementById("lb_tags"),
    lbLikes: document.getElementById("lb_likes"),
    lbDate: document.getElementById("lb_date"),
    lbClose: document.getElementById("lb_close"),
    lbPrev: document.getElementById("lb_prev"),
    lbNext: document.getElementById("lb_next"),
    lbOpen: document.getElementById("lb_open")
  };

  const images = await loadImages("./data/images.json");
  const controller = createController(root, images);

  controller.init();
  if (window.lucide && typeof window.lucide.createIcons === "function") window.lucide.createIcons();
};

boot();
