const COMBINING_DIACRITICS = new RegExp("[̀-ͯ]", "g");

export function slugify(label: string) {
  return label
    .normalize("NFD")
    .replace(COMBINING_DIACRITICS, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
}
