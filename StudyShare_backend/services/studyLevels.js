const STUDY_LEVEL_DURATIONS = {
  bachelor: ["6", "7", "8"],
  master: ["3", "4"],
  long: ["10", "11", "12"],
  phd: ["6", "8"],
};

const PROFESSOR_LEVEL = "professor";
const PROFESSOR_DEFAULT_YEARS = 150;
const PROFESSOR_MAX_YEARS = 999;

const STUDY_LEVELS = ["", ...Object.keys(STUDY_LEVEL_DURATIONS), PROFESSOR_LEVEL];
const STUDY_YEARS = ["", "1", "2", "3", "4", "5", "6"];
const STUDY_SEMESTERS = ["", ...Array.from({ length: 12 }, (_, index) => String(index + 1))];
const STUDY_DURATIONS = ["", ...new Set(Object.values(STUDY_LEVEL_DURATIONS).flat())];

const maxSemesterOf = (level, duration) => {
  if (duration) return Number(duration);
  const options = STUDY_LEVEL_DURATIONS[level];
  return options ? Number(options[options.length - 1]) : 12;
};

const semestersOfYear = (year, maxSemester) =>
  year ? [year * 2 - 1, year * 2].filter((semester) => semester <= maxSemester).map(String) : [];

const normalizeProfessorYears = (value) => {
  const years = Math.round(Number(value));
  if (!Number.isFinite(years) || years < 1) return PROFESSOR_DEFAULT_YEARS;
  return Math.min(years, PROFESSOR_MAX_YEARS);
};

const normalizeStudy = (level, year, semester, duration, options = {}) => {
  const requested = String(level ?? "");

  if (options.isAdmin) {
    if (requested !== PROFESSOR_LEVEL) {
      return { studyLevel: "", studyDuration: "", studyYear: "", studySemester: "", professorYears: 0 };
    }

    return {
      studyLevel: PROFESSOR_LEVEL,
      studyDuration: "",
      studyYear: "",
      studySemester: "",
      professorYears: normalizeProfessorYears(options.professorYears),
    };
  }

  const studyLevel = requested !== PROFESSOR_LEVEL && STUDY_LEVELS.includes(requested) ? requested : "";
  const durationText = String(duration ?? "");
  const studyDuration = studyLevel && STUDY_LEVEL_DURATIONS[studyLevel].includes(durationText) ? durationText : "";
  const maxSemester = maxSemesterOf(studyLevel, studyDuration);
  const text = String(year ?? "");
  const studyYear = STUDY_YEARS.includes(text) && Number(text) <= Math.ceil(maxSemester / 2) ? text : "";
  const semesterText = String(semester ?? "");
  const studySemester = semestersOfYear(Number(studyYear), maxSemester).includes(semesterText) ? semesterText : "";

  return { studyLevel, studyDuration, studyYear, studySemester, professorYears: 0 };
};

module.exports = { STUDY_LEVELS, STUDY_YEARS, STUDY_SEMESTERS, STUDY_DURATIONS, normalizeStudy };
