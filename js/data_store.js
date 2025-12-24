import { toISODate, unique } from "./utils.js";

const normalizeImage = (img) => {
  const tags = Array.isArray(img.tags) ? img.tags.map((t) => String(t).trim()).filter(Boolean) : [];
  return {
    id: String(img.id || crypto.randomUUID()),
    title: String(img.title || "Untitled"),
    description: String(img.description || ""),
    src: String(img.src || ""),
    date: toISODate(img.date),
    likes: Number.isFinite(Number(img.likes)) ? Number(img.likes) : 0,
    tags
  };
};

export const loadImages = async (url) => {
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to load data");
  const json = await res.json();
  const images = Array.isArray(json.images) ? json.images.map(normalizeImage).filter((x) => x.src) : [];
  const allTags = unique(images.flatMap((x) => x.tags)).sort((a, b) => a.localeCompare(b));
  return { images, allTags };
};
