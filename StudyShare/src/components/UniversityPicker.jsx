import { useId, useMemo, useRef, useState } from "react";
import { FiX, FiChevronDown } from "react-icons/fi";
import { useUniversities } from "../hooks/useUniversities";
import { abbreviate } from "../data/universityAbbreviations";
import { simplify } from "../utils/text";
import UniversityLogo from "./UniversityLogo";
import { useT } from "../i18n/useLanguage";

const MAX_RESULTS = 8;

function UniversityPicker({ value, onChange, placeholder, className = "", extraOptions }) {
  const t = useT();
  const { universities: officialUniversities, loading } = useUniversities();
  const universities = useMemo(
    () => [...(extraOptions || []), ...officialUniversities],
    [extraOptions, officialUniversities],
  );
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef(null);
  const listId = useId();

  const matches = useMemo(() => {
    const search = simplify(query);

    const rank = (university) => {
      if (!search) return 0;
      if (simplify(abbreviate(university.name)) === search) return 0;
      if (simplify(university.name).startsWith(search)) return 1;
      return 2;
    };

    return universities
      .filter((university) =>
        simplify(`${university.name} ${abbreviate(university.name)} ${university.city}`).includes(search),
      )
      .sort((a, b) => rank(a) - rank(b) || b.students - a.students || a.name.localeCompare(b.name, "pl"))
      .slice(0, MAX_RESULTS);
  }, [universities, query]);

  const openList = () => {
    setQuery("");
    setActiveIndex(0);
    setOpen(true);
  };

  const select = (university) => {
    onChange(university.name);
    setOpen(false);
    inputRef.current?.blur();
  };

  const handleKeyDown = (event) => {
    if (!open && (event.key === "ArrowDown" || event.key === "Enter")) {
      event.preventDefault();
      openList();
      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((index) => Math.min(index + 1, matches.length - 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((index) => Math.max(index - 1, 0));
    } else if (event.key === "Enter") {
      event.preventDefault();
      if (matches[activeIndex]) select(matches[activeIndex]);
    } else if (event.key === "Escape") {
      setOpen(false);
    }
  };

  return (
    <div className={`uni-picker ${open ? "is-open" : ""} ${className}`}>
      <input
        ref={inputRef}
        type="text"
        role="combobox"
        aria-expanded={open}
        aria-controls={listId}
        aria-autocomplete="list"
        autoComplete="off"
        placeholder={value && open ? value : placeholder || t("universities.pickerPlaceholder")}
        value={open ? query : value}
        onFocus={openList}
        onChange={(event) => {
          setQuery(event.target.value);
          setActiveIndex(0);
          setOpen(true);
        }}
        onBlur={() => setOpen(false)}
        onKeyDown={handleKeyDown}
      />

      {value && !open ? (
        <button
          type="button"
          className="uni-picker-clear"
          aria-label={t("universities.clearUniversity")}
          onClick={() => onChange("")}
        >
          <FiX />
        </button>
      ) : (
        <FiChevronDown className="uni-picker-arrow" />
      )}

      {open && (
        <ul className="uni-picker-list" id={listId} role="listbox">
          {loading && <li className="uni-picker-empty">{t("universities.loading")}</li>}

          {!loading && matches.length === 0 && (
            <li className="uni-picker-empty">{t("universities.pickerEmpty")}</li>
          )}

          {matches.map((university, index) => (
            <li
              key={university.id}
              role="option"
              aria-selected={index === activeIndex}
              className={index === activeIndex ? "active" : ""}
              onMouseDown={(event) => {
                event.preventDefault();
                select(university);
              }}
              onMouseEnter={() => setActiveIndex(index)}
            >
              <UniversityLogo university={university} size="small" />
              <span className="uni-picker-text">
                <span className="uni-picker-name">{university.name}</span>
                <span className="uni-picker-city">
                  {abbreviate(university.name)} · {university.city}
                </span>
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default UniversityPicker;
