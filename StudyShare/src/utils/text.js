// "Łódź" -> "lodz": lets users search without Polish letters
export const simplify = (text = "") =>
  text
    .toLowerCase()
    .replace(/ł/g, "l")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .trim();
