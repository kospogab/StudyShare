import { FiMinus, FiPlus, FiTrash2 } from "react-icons/fi";
import UniversityPicker from "../UniversityPicker";
import {
  PROFESSOR_DEFAULT_YEARS,
  PROFESSOR_LEVEL,
  PROFESSOR_MAX_YEARS,
  STUDY_LEVELS,
  durationsForLevel,
  formatStudyMeta,
  semestersForYear,
  studyLevelHint,
  studyLevelLabel,
  yearsForLevel,
} from "../../utils/studyLevels";
import { useT } from "../../i18n/useLanguage";
import { getLocale } from "../../i18n";

function StudyPlaceCard({ id, badge, place, onChange, onRemove, placeholder, extraOptions, isAdmin }) {
  const t = useT();
  const durations = durationsForLevel(place.studyLevel);
  const years = yearsForLevel(place.studyLevel, place.studyDuration);
  const semesters = semestersForYear(place.studyYear, place.studyLevel, place.studyDuration);

  const fitStudy = (level, duration, year, semester) => {
    const nextYear = yearsForLevel(level, duration).includes(year) ? year : "";
    return {
      studyYear: nextYear,
      studySemester: semestersForYear(nextYear, level, duration).includes(semester) ? semester : "",
    };
  };
  const study = formatStudyMeta(place, "");
  const preview = study ? [place.name, study].filter(Boolean).join(" • ") : "";

  const levels = isAdmin ? [PROFESSOR_LEVEL] : STUDY_LEVELS;
  const isProfessor = place.studyLevel === PROFESSOR_LEVEL.value;
  const professorYears = Number(place.professorYears) || PROFESSOR_DEFAULT_YEARS;

  const changeProfessorYears = (step) =>
    onChange({ professorYears: Math.min(Math.max(professorYears + step, 1), PROFESSOR_MAX_YEARS) });

  const chooseLevel = (value) => {
    if (place.studyLevel === value) {
      onChange({ studyLevel: "", studyDuration: "", studyYear: "", studySemester: "", professorYears: 0 });
      return;
    }
    if (value === PROFESSOR_LEVEL.value) {
      onChange({
        studyLevel: value,
        studyDuration: "",
        studyYear: "",
        studySemester: "",
        professorYears: PROFESSOR_DEFAULT_YEARS,
      });
      return;
    }
    const duration = durationsForLevel(value).includes(place.studyDuration) ? place.studyDuration : "";
    onChange({
      studyLevel: value,
      studyDuration: duration,
      professorYears: 0,
      ...fitStudy(value, duration, place.studyYear, place.studySemester),
    });
  };

  const chooseDuration = (duration) => {
    const next = place.studyDuration === duration ? "" : duration;
    onChange({
      studyDuration: next,
      ...fitStudy(place.studyLevel, next, place.studyYear, place.studySemester),
    });
  };

  const chooseYear = (year) => {
    if (place.studyYear === year) {
      onChange({ studyYear: "", studySemester: "" });
      return;
    }
    onChange(fitStudy(place.studyLevel, place.studyDuration, year, place.studySemester));
  };

  return (
    <section className={`study-card ${onRemove ? "" : "study-card--main"}`}>
      <div className="study-card-header">
        <span className="study-card-badge">{badge}</span>
        {onRemove && (
          <button type="button" className="study-card-remove" onClick={onRemove}>
            <FiTrash2 /> {t("studyCard.remove")}
          </button>
        )}
      </div>

      <label>{t("studyCard.university")}</label>
      <UniversityPicker
        className="uni-picker--form"
        placeholder={placeholder}
        extraOptions={extraOptions}
        value={place.name}
        onChange={(name) => onChange({ name })}
      />

      <label htmlFor={`${id}-field`}>{t("studyCard.field")}</label>
      <input
        id={`${id}-field`}
        type="text"
        placeholder={t("studyCard.fieldPlaceholder")}
        value={place.fieldOfStudy}
        maxLength={100}
        onChange={(event) => onChange({ fieldOfStudy: event.target.value })}
      />

      <label htmlFor={`${id}-specialization`}>{t("studyCard.specialization")}</label>
      <input
        id={`${id}-specialization`}
        type="text"
        placeholder={t("studyCard.specializationPlaceholder")}
        value={place.specialization}
        maxLength={100}
        onChange={(event) => onChange({ specialization: event.target.value })}
      />

      <label id={`${id}-level-label`}>{isAdmin ? t("studyCard.position") : t("studyCard.degree")}</label>
      <div className="study-level-options" role="group" aria-labelledby={`${id}-level-label`}>
        {levels.map((level) => (
          <button
            key={level.value}
            type="button"
            className={place.studyLevel === level.value ? "study-level-option active" : "study-level-option"}
            aria-pressed={place.studyLevel === level.value}
            onClick={() => chooseLevel(level.value)}
          >
            <strong>{studyLevelLabel(level.value)}</strong>
            <span>{studyLevelHint(level.value)}</span>
          </button>
        ))}
      </div>

      {isProfessor ? (
        <>
          <label id={`${id}-teaching-label`}>{t("studyCard.teaching")}</label>
          <div className="study-stepper" role="group" aria-labelledby={`${id}-teaching-label`}>
            <button
              type="button"
              aria-label={t("studyCard.teachingLess")}
              disabled={professorYears <= 1}
              onClick={() => changeProfessorYears(-1)}
            >
              <FiMinus />
            </button>
            <strong>{t("study.professorYears", { count: professorYears })}</strong>
            <button
              type="button"
              aria-label={t("studyCard.teachingMore")}
              disabled={professorYears >= PROFESSOR_MAX_YEARS}
              onClick={() => changeProfessorYears(1)}
            >
              <FiPlus />
            </button>
          </div>
        </>
      ) : (
        <>
          <label id={`${id}-duration-label`}>{t("studyCard.duration")}</label>
          {durations.length > 0 ? (
            <div className="study-level-options study-duration-options" role="group" aria-labelledby={`${id}-duration-label`}>
              {durations.map((duration) => (
                <button
                  key={duration}
                  type="button"
                  className={place.studyDuration === duration ? "study-level-option active" : "study-level-option"}
                  aria-pressed={place.studyDuration === duration}
                  onClick={() => chooseDuration(duration)}
                >
                  <strong>{t("studyCard.durationSemesters", { count: Number(duration) })}</strong>
                  <span>{t("studyCard.durationYears", { n: (Number(duration) / 2).toLocaleString(getLocale()) })}</span>
                </button>
              ))}
            </div>
          ) : (
            <p className="study-year-empty">{t("studyCard.chooseDegree")}</p>
          )}

          <label id={`${id}-year-label`}>{t("studyCard.year")}</label>
          {years.length > 0 ? (
            <div
              className="study-year-options"
              role="group"
              aria-labelledby={`${id}-year-label`}
              style={{ "--study-years": years.length }}
            >
              {years.map((year) => (
                <button
                  key={year}
                  type="button"
                  className={place.studyYear === year ? "study-year-option active" : "study-year-option"}
                  aria-pressed={place.studyYear === year}
                  aria-label={t("studyCard.yearAria", { n: year })}
                  onClick={() => chooseYear(year)}
                >
                  {year}
                </button>
              ))}
            </div>
          ) : (
            <p className="study-year-empty">{t("studyCard.chooseDegree")}</p>
          )}

          <label id={`${id}-semester-label`}>{t("studyCard.semester")}</label>
          {semesters.length > 0 ? (
            <div
              className="study-year-options"
              role="group"
              aria-labelledby={`${id}-semester-label`}
              style={{ "--study-years": semesters.length }}
            >
              {semesters.map((semester) => (
                <button
                  key={semester}
                  type="button"
                  className={place.studySemester === semester ? "study-year-option active" : "study-year-option"}
                  aria-pressed={place.studySemester === semester}
                  aria-label={t("studyCard.semesterAria", { n: semester })}
                  onClick={() => onChange({ studySemester: place.studySemester === semester ? "" : semester })}
                >
                  {semester}
                </button>
              ))}
            </div>
          ) : (
            <p className="study-year-empty">{t("studyCard.chooseYear")}</p>
          )}
        </>
      )}

      {preview && (
        <p className="study-card-preview">
          <strong>{preview}</strong>
        </p>
      )}
    </section>
  );
}

export default StudyPlaceCard;
