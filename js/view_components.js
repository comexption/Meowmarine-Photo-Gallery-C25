import { formatDateCN } from "./utils.js";

export const buildChip = ({ label, active }) => {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = `chip${active ? " active" : ""}`;
  const dot = document.createElement("span");
  dot.className = "chip-dot";
  const text = document.createElement("span");
  text.textContent = label;
  btn.appendChild(dot);
  btn.appendChild(text);
  return btn;
};

export const buildCard = (img) => {
  const card = document.createElement("article");
  card.className = "card";
  card.setAttribute("tabindex", "0");
  card.dataset.id = img.id;

  const image = document.createElement("img");
  image.className = "thumb";
  image.src = img.src;
  image.alt = img.title;
  image.loading = "lazy";

  const body = document.createElement("div");
  body.className = "card-body";

  const left = document.createElement("div");
  const title = document.createElement("div");
  title.className = "card-title";
  title.textContent = img.title;

  const subtitle = document.createElement("div");
  subtitle.className = "card-subtitle";
  subtitle.textContent = img.description || formatDateCN(img.date);

  left.appendChild(title);
  left.appendChild(subtitle);

  const meta = document.createElement("div");
  meta.className = "card-meta";

  const likes = document.createElement("span");
  likes.className = "pill";
  likes.textContent = `♥ ${img.likes}`;

  meta.appendChild(likes);

  body.appendChild(left);
  body.appendChild(meta);

  card.appendChild(image);
  card.appendChild(body);

  return card;
};

export const buildTagPill = (tag) => {
  const el = document.createElement("span");
  el.className = "lb-tag";
  el.textContent = tag;
  return el;
};
