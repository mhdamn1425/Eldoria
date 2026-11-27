import en from "./locales/en.js";
import ms from "./locales/ms.js";
const dictionaries = { ms, en };
const preference = "eldoria.language.v1";
let selected = "ms";
try {
  if (localStorage.getItem(preference) === "en") selected = "en";
} catch {}
export const language = () => selected;
export function setLanguage(code) {
  if (!Object.hasOwn(dictionaries, code)) return;
  selected = code;
  try {
    localStorage.setItem(preference, code);
  } catch {}
}
export function t(key, values = {}) {
  const raw = dictionaries[selected]?.[key] ?? dictionaries.en?.[key] ?? key;
  return String(raw).replace(/\{(\w+)\}/g, (_, field) =>
    String(values[field]),
  );
}
export function renderStatic() {
  document.documentElement.lang = selected;
  for (const node of document.querySelectorAll("[data-i18n]"))
    node.textContent = t(node.dataset.i18n);
  for (const attr of ["title", "aria-label"])
    for (const el of document.querySelectorAll("[data-i18n-" + attr + "]"))
      el.setAttribute(attr, t(el.getAttribute("data-i18n-" + attr)));
}
