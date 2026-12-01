import { FiTrash2 } from "react-icons/fi";
import UniversityPicker from "../UniversityPicker";

const STUDY_YEARS = [
  { value: "1", label: "1st year" },
  { value: "2", label: "2nd year" },
  { value: "3", label: "3rd year" },
  { value: "4", label: "4th year" },
  { value: "5", label: "5th year" },
  { value: "6", label: "6th year" },
];

function StudyPlaceCard({ id, badge, place, onChange, onRemove, placeholder }) {
  return (
    <section className={`study-card ${onRemove ? "" : "study-card--main"}`}>
      <div className="study-card-header">
        <span className="study-card-badge">{badge}</span>
        {onRemove && (
          <button type="button" className="study-card-remove" onClick={onRemove}>
            <FiTrash2 /> Remove
          </button>
        )}
      </div>

      <label>University</label>
      <UniversityPicker
        className="uni-picker--form"
        placeholder={placeholder}
        value={place.name}
        onChange={(name) => onChange({ name })}
      />

      <label htmlFor={`${id}-field`}>Field of study</label>
      <input
        id={`${id}-field`}
        type="text"
        placeholder="Example: Computer Science"
        value={place.fieldOfStudy}
        maxLength={100}
        onChange={(event) => onChange({ fieldOfStudy: event.target.value })}
      />

      <label htmlFor={`${id}-specialization`}>Specialization</label>
      <input
        id={`${id}-specialization`}
        type="text"
        placeholder="Example: Artificial Intelligence"
        value={place.specialization}
        maxLength={100}
        onChange={(event) => onChange({ specialization: event.target.value })}
      />

      <label>Study year</label>
      <div className="study-year-options">
        {STUDY_YEARS.map((year) => (
          <button
            key={year.value}
            type="button"
            className={place.studyYear === year.value ? "study-year-option active" : "study-year-option"}
            aria-pressed={place.studyYear === year.value}
            onClick={() => onChange({ studyYear: place.studyYear === year.value ? "" : year.value })}
          >
            {year.label}
          </button>
        ))}
      </div>
    </section>
  );
}

export default StudyPlaceCard;
