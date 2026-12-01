import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FiSearch, FiMapPin, FiUsers, FiCheck, FiX, FiExternalLink } from "react-icons/fi";
import { API_URL } from "../config";
import { useUniversities } from "../hooks/useUniversities";
import { abbreviate } from "../data/universityAbbreviations";
import { plural } from "../utils/counts";
import { simplify, photoCreditText } from "../utils/text";
import UniversityLogo from "../components/UniversityLogo";
import ConfirmModal from "../components/modals/ConfirmModal";
import { MAX_EXTRA_UNIVERSITIES, emptyStudyPlace, normalizeStudyPlaces } from "../utils/studyPlaces";

const PAGE_SIZE = 24;

const KIND_FILTERS = [
  { id: "all", label: "All" },
  { id: "public", label: "Public" },
  { id: "private", label: "Private" },
  { id: "church", label: "Church" },
];

const KIND_LABELS = { public: "Public", private: "Private", church: "Church" };
const TYPE_LABELS = { academic: "Academic", vocational: "Vocational" };

function UniversitiesPage({ user, setUser, showToast, onRequireLogin }) {
  const navigate = useNavigate();
  const { universities, lastUpdate, loading, error, reload } = useUniversities();

  const [query, setQuery] = useState("");
  const [voivodeship, setVoivodeship] = useState("");
  const [kind, setKind] = useState("all");
  const [sort, setSort] = useState("students");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [savingName, setSavingName] = useState(null);
  const [pendingName, setPendingName] = useState(null);

  const voivodeships = useMemo(
    () =>
      [...new Set(universities.map((university) => university.voivodeship).filter(Boolean))].sort(
        (a, b) => a.localeCompare(b, "pl"),
      ),
    [universities],
  );

  const filtered = useMemo(() => {
    const search = simplify(query);

    const result = universities.filter((university) => {
      if (kind !== "all" && university.kind !== kind) return false;
      if (voivodeship && university.voivodeship !== voivodeship) return false;
      if (!search) return true;

      const text = simplify(
        `${university.name} ${abbreviate(university.name)} ${university.city} ${university.voivodeship}`,
      );
      return text.includes(search);
    });

    const rank = (university) => {
      if (!search) return 0;
      if (simplify(abbreviate(university.name)) === search) return 0;
      if (simplify(university.name).startsWith(search)) return 1;
      return 2;
    };

    return result.sort(
      (a, b) =>
        rank(a) - rank(b) ||
        (sort === "students" ? b.students - a.students : 0) ||
        a.name.localeCompare(b.name, "pl"),
    );
  }, [universities, query, kind, voivodeship, sort]);

  const visible = filtered.slice(0, visibleCount);

  const extraUniversities = normalizeStudyPlaces(user?.extraUniversities);
  const canAddExtra = extraUniversities.length < MAX_EXTRA_UNIVERSITIES;
  const isMine = (name) => Boolean(user?.university) && simplify(user.university) === simplify(name);
  const isExtra = (name) => extraUniversities.some((place) => simplify(place.name) === simplify(name));

  const withReset = (setter) => (value) => {
    setter(value);
    setVisibleCount(PAGE_SIZE);
  };

  const requestUniversity = (name) => {
    if (!user) {
      onRequireLogin();
      return;
    }

    if (user.university) {
      setPendingName(name);
      return;
    }

    saveUniversity(name, "main");
  };

  const confirmPending = (mode) => {
    const name = pendingName;
    setPendingName(null);
    saveUniversity(name, mode);
  };

  const saveUniversity = async (name, mode) => {
    setSavingName(name);

    try {
      const response = await fetch(`${API_URL}/api/users/profile`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("studyshare_token")}`,
        },
        body: JSON.stringify(
          mode === "extra" ? { extraUniversities: [...extraUniversities, emptyStudyPlace(name)] } : { university: name },
        ),
      });
      const data = await response.json();

      if (!response.ok) {
        showToast(data.message || "Could not save university", "error");
        return;
      }

      setUser(data.user);
      localStorage.setItem("studyshare_user", JSON.stringify(data.user));
      reload();
      showToast(mode === "extra" ? `${name} added to your universities!` : `${name} is now your university!`);
    } catch {
      showToast("Server connection error. Check if backend is running.", "error");
    } finally {
      setSavingName(null);
    }
  };

  const resetFilters = () => {
    setQuery("");
    setVoivodeship("");
    setKind("all");
    setVisibleCount(PAGE_SIZE);
  };

  return (
    <section className="universities-page">
      <div className="universities-header">
        <h1>Universities</h1>
        <p>
          All {universities.length || ""} operating
          universities in Poland. Find yours, see how many students already use StudyShare and
          browse their posts.
        </p>
      </div>

      <div className="universities-toolbar">
        <div className="universities-search">
          <FiSearch />
          <input
            type="text"
            placeholder="Search by name, city or short name (e.g. PW, AGH, Kraków)..."
            value={query}
            onChange={(event) => withReset(setQuery)(event.target.value)}
          />
          {query && (
            <button type="button" aria-label="Clear search" onClick={() => withReset(setQuery)("")}>
              <FiX />
            </button>
          )}
        </div>

        <select
          className="universities-select"
          value={voivodeship}
          onChange={(event) => withReset(setVoivodeship)(event.target.value)}
          aria-label="Voivodeship"
        >
          <option value="">All voivodeships</option>
          {voivodeships.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>

        <select
          className="universities-select"
          value={sort}
          onChange={(event) => setSort(event.target.value)}
          aria-label="Sort"
        >
          <option value="students">Most students first</option>
          <option value="name">A – Z</option>
        </select>
      </div>

      <div className="universities-filters">
        {KIND_FILTERS.map((filter) => (
          <button
            key={filter.id}
            type="button"
            className={`universities-chip ${kind === filter.id ? "active" : ""}`}
            onClick={() => withReset(setKind)(filter.id)}
          >
            {filter.label}
          </button>
        ))}

        <span className="universities-count">{plural(filtered.length, "university", "universities")}</span>
      </div>

      {loading && <div className="universities-empty">Loading universities...</div>}

      {error && (
        <div className="universities-empty">
          <h3>Could not load universities</h3>
          <p>Check that the backend is running.</p>
          <button type="button" onClick={reload}>
            Try again
          </button>
        </div>
      )}

      {!loading && !error && filtered.length === 0 && (
        <div className="universities-empty">
          <h3>No university found</h3>
          <p>Try another name or reset the filters.</p>
          <button type="button" onClick={resetFilters}>
            Reset filters
          </button>
        </div>
      )}

      {visible.length > 0 && (
        <div className="universities-grid">
          {visible.map((university) => (
            <article
              key={university.id}
              className={`university-card ${isMine(university.name) || isExtra(university.name) ? "is-mine" : ""}`}
            >
              <div className="university-card-top">
                <UniversityLogo university={university} />

                <div className="university-tags">
                  {isMine(university.name) && (
                    <span className="university-mine-label">
                      <FiCheck /> Your university
                    </span>
                  )}
                  {isExtra(university.name) && (
                    <span className="university-mine-label">
                      <FiCheck /> You study here
                    </span>
                  )}
                  {university.kind && (
                    <span className={`university-kind kind-${university.kind}`}>
                      {KIND_LABELS[university.kind]}
                    </span>
                  )}
                </div>
              </div>

              <h3>{university.name}</h3>

              <div className="university-meta">
                {university.city && (
                  <span>
                    <FiMapPin /> {university.city}
                    {university.voivodeship && ` · ${university.voivodeship}`}
                  </span>
                )}
                <span>
                  <FiUsers /> {plural(university.students, "student")}
                </span>
                {university.type && <span>{TYPE_LABELS[university.type]}</span>}
              </div>

              {!university.logo && university.photo && university.photoCredit && (
                <a
                  className="university-photo-credit"
                  href={university.photoCredit.url}
                  target="_blank"
                  rel="noreferrer"
                  title={photoCreditText(university.photoCredit)}
                >
                  Photo: {university.photoCredit.author} · {university.photoCredit.license}
                </a>
              )}

              <div className="university-actions">
                <button
                  type="button"
                  className="university-primary-btn"
                  onClick={() => navigate(`/community?search=${encodeURIComponent(university.name)}`)}
                >
                  Browse posts
                </button>

                {!isMine(university.name) && !isExtra(university.name) && (
                  <button
                    type="button"
                    className="university-secondary-btn"
                    disabled={savingName === university.name}
                    onClick={() => requestUniversity(university.name)}
                  >
                    {savingName === university.name ? "Saving..." : "I study here"}
                  </button>
                )}

                {university.www && (
                  <a
                    className="university-website"
                    href={university.www}
                    target="_blank"
                    rel="noreferrer"
                    title="Official website"
                  >
                    <FiExternalLink />
                  </a>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      {visibleCount < filtered.length && (
        <div className="universities-more">
          <button type="button" onClick={() => setVisibleCount((count) => count + PAGE_SIZE)}>
            Show more ({filtered.length - visibleCount} left)
          </button>
        </div>
      )}

      <p className="universities-source">
        Source: official register of universities{" "}
        <a href="https://radon.nauka.gov.pl" target="_blank" rel="noreferrer">
          RAD-on / POL-on
        </a>{" "}
        (Ministry of Science and Higher Education)
        {lastUpdate && `, updated ${new Date(lastUpdate).toLocaleDateString("en-GB")}`}.
      </p>

      {pendingName && (
        <ConfirmModal
          title={canAddExtra ? "Add another university?" : "Change main university?"}
          message={
            canAddExtra
              ? `You already study at ${user.university}. Add ${pendingName} as another university, or make it your main one instead?`
              : `You already have ${MAX_EXTRA_UNIVERSITIES + 1} universities. Are you sure you want ${pendingName} to replace ${user.university} as your main university?`
          }
          confirmLabel={canAddExtra ? "Add" : "Change"}
          confirmClassName="confirm-logout-btn"
          secondaryLabel={canAddExtra ? "Make it main" : undefined}
          onSecondary={() => confirmPending("main")}
          onCancel={() => setPendingName(null)}
          onConfirm={() => confirmPending(canAddExtra ? "extra" : "main")}
        />
      )}
    </section>
  );
}

export default UniversitiesPage;
