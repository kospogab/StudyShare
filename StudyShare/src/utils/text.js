import { translate } from "../i18n";
export const simplify = (text = "") =>
  text
    .toLowerCase()
    .replace(/ł/g, "l")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .trim();

export const photoCreditText = (credit) =>
  credit ? translate("universities.photoCredit", { author: credit.author, license: credit.license }) : "";
