export const simplify = (text = "") =>
  text
    .toLowerCase()
    .replace(/ł/g, "l")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .trim();

export const photoCreditText = (credit) =>
  credit ? `Photo: ${credit.author} · ${credit.license} · Wikimedia Commons` : "";
