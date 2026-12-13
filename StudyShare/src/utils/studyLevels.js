import { translate } from "../i18n";

export const STUDY_LEVELS = [
  { value: "bachelor", durations: ["6", "7", "8"] },
  { value: "master", durations: ["3", "4"] },
  { value: "long", durations: ["10", "11", "12"] },
  { value: "phd", durations: ["6", "8"] },
];

export const PROFESSOR_LEVEL = { value: "professor", durations: [] };
export const PROFESSOR_DEFAULT_YEARS = 150;
export const PROFESSOR_MAX_YEARS = 999;

const ALL_LEVELS = [...STUDY_LEVELS, PROFESSOR_LEVEL];

const ORDINALS = ["", "1st", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th", "9th", "10th", "11th", "12th"];

export const findStudyLevel = (value) => ALL_LEVELS.find((level) => level.value === value);

export const studyLevelLabel = (value) => (findStudyLevel(value) ? translate(`study.levels.${value}.label`) : "");

export const studyLevelHint = (value) => (findStudyLevel(value) ? translate(`study.levels.${value}.hint`) : "");

export const formatStudyYear = (year) =>
  ORDINALS[Number(year)] ? translate("study.year", { n: Number(year), ordinal: ORDINALS[Number(year)] }) : "";

export const formatStudySemester = (semester) =>
  ORDINALS[Number(semester)]
    ? translate("study.semester", { n: Number(semester), ordinal: ORDINALS[Number(semester)] })
    : "";

export const durationsForLevel = (value) => findStudyLevel(value)?.durations || [];

const maxSemesterOf = (level, duration) => {
  if (Number(duration) > 0) return Number(duration);
  const durations = durationsForLevel(level);
  return Number(durations[durations.length - 1]) || 0;
};

export const yearsForLevel = (value, duration) =>
  Array.from({ length: Math.ceil(maxSemesterOf(value, duration) / 2) }, (_, index) => String(index + 1));

export const semestersForYear = (year, level, duration) =>
  Number(year) > 0
    ? [Number(year) * 2 - 1, Number(year) * 2]
        .filter((semester) => semester <= (maxSemesterOf(level, duration) || 12))
        .map(String)
    : [];

export const formatStudy = (person) => {
  const level = studyLevelLabel(person?.studyLevel);

  if (person?.studyLevel === PROFESSOR_LEVEL.value) {
    const years = Number(person?.professorYears) || 0;
    return years > 0
      ? translate("study.professorWithYears", { level, years: translate("study.professorYears", { count: years }) })
      : level;
  }
  const yearOnly = formatStudyYear(person?.studyYear);
  const semester = yearOnly ? formatStudySemester(person?.studySemester) : "";
  const year = semester ? translate("study.yearWithSemester", { year: yearOnly, semester }) : yearOnly;

  if (year && level) return translate("study.yearWithLevel", { year, level });
  return year || level;
};

export const formatStudyMeta = (person, fallback) =>
  [person?.fieldOfStudy || (fallback === undefined ? translate("study.fieldFallback") : fallback), formatStudy(person)]
    .filter(Boolean)
    .join(" • ");
