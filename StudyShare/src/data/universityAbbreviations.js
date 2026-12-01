// Well-known short names of Polish universities (keys = official names from the RAD-on register).
// Used for the badge on the Universities page and for search ("PW", "AGH", "UJ"...).
// Universities not listed here get initials made from their name.
export const UNIVERSITY_ABBREVIATIONS = {
  "Uniwersytet Warszawski": "UW",
  "Politechnika Warszawska": "PW",
  "Szkoła Główna Handlowa w Warszawie": "SGH",
  "Szkoła Główna Gospodarstwa Wiejskiego w Warszawie": "SGGW",
  "Warszawski Uniwersytet Medyczny": "WUM",
  "Uniwersytet Kardynała Stefana Wyszyńskiego w Warszawie": "UKSW",
  "Akademia Leona Koźmińskiego w Warszawie": "ALK",
  "Polsko-Japońska Akademia Technik Komputerowych": "PJATK",
  "Wojskowa Akademia Techniczna im. Jarosława Dąbrowskiego": "WAT",
  "Uniwersytet SWPS": "SWPS",
  "Uniwersytet Jagielloński w Krakowie": "UJ",
  "Akademia Górniczo-Hutnicza im. Stanisława Staszica w Krakowie": "AGH",
  "Politechnika Krakowska im. Tadeusza Kościuszki": "PK",
  "Uniwersytet Ekonomiczny w Krakowie": "UEK",
  "Uniwersytet Wrocławski": "UWr",
  "Politechnika Wrocławska": "PWr",
  "Uniwersytet Ekonomiczny we Wrocławiu": "UEW",
  "Uniwersytet Przyrodniczy we Wrocławiu": "UPWr",
  "Uniwersytet im. Adama Mickiewicza w Poznaniu": "UAM",
  "Politechnika Poznańska": "PP",
  "Uniwersytet Ekonomiczny w Poznaniu": "UEP",
  "Uniwersytet Przyrodniczy w Poznaniu": "UPP",
  "Uniwersytet Gdański": "UG",
  "Politechnika Gdańska": "PG",
  "Gdański Uniwersytet Medyczny": "GUMed",
  "Uniwersytet Morski w Gdyni": "UMG",
  "Uniwersytet Łódzki": "UŁ",
  "Politechnika Łódzka": "PŁ",
  "Uniwersytet Medyczny w Łodzi": "UMED",
  "Uniwersytet Śląski w Katowicach": "UŚ",
  "Politechnika Śląska": "PŚ",
  "Uniwersytet Ekonomiczny w Katowicach": "UE Katowice",
  "Uniwersytet Mikołaja Kopernika w Toruniu": "UMK",
  "Uniwersytet Kazimierza Wielkiego w Bydgoszczy": "UKW",
  "Uniwersytet Marii Curie-Skłodowskiej w Lublinie": "UMCS",
  "Katolicki Uniwersytet Lubelski Jana Pawła II": "KUL",
  "Politechnika Lubelska": "PL",
  "Uniwersytet Medyczny w Lublinie": "UMLub",
  "Uniwersytet Przyrodniczy w Lublinie": "UPL",
  "Uniwersytet Pomorski w Słupsku": "UPS",
  "Uniwersytet Szczeciński": "US",
  "Zachodniopomorski Uniwersytet Technologiczny w Szczecinie": "ZUT",
  "Uniwersytet w Białymstoku": "UwB",
  "Politechnika Białostocka": "PB",
  "Uniwersytet Medyczny w Białymstoku": "UMB",
  "Uniwersytet Rzeszowski": "UR",
  "Politechnika Rzeszowska im. Ignacego Łukasiewicza": "PRz",
  "Uniwersytet Opolski": "UO",
  "Politechnika Opolska": "PO",
  "Uniwersytet Warmińsko-Mazurski w Olsztynie": "UWM",
  "Uniwersytet Zielonogórski w Zielonej Górze": "UZ",
  "Politechnika Częstochowska": "PCz",
  "Politechnika Koszalińska": "PK Koszalin",
  "Politechnika Świętokrzyska": "PŚk",
  "Uniwersytet Jana Kochanowskiego w Kielcach": "UJK",
};

const SMALL_WORDS = new Set(["w", "we", "im.", "i", "z", "na", "ze", "o", "-"]);

// "Akademia Ateneum w Gdańsku" -> "AA"
export const abbreviate = (name = "") =>
  UNIVERSITY_ABBREVIATIONS[name] ||
  name
    .replace(/["„”]/g, "")
    .split(/\s+/)
    .filter((word) => word && !SMALL_WORDS.has(word.toLowerCase()) && /^[A-ZĄĆĘŁŃÓŚŹŻ]/.test(word))
    .slice(0, 3)
    .map((word) => word[0])
    .join("") || name.slice(0, 2).toUpperCase();
