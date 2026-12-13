import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FiSearch, FiMapPin, FiUsers, FiCheck, FiX, FiExternalLink, FiBarChart2 } from "react-icons/fi";
import { API_URL } from "../config";
import { useUniversities } from "../hooks/useUniversities";
import { abbreviate } from "../data/universityAbbreviations";
import { plural } from "../utils/counts";
import { simplify, photoCreditText } from "../utils/text";
import UniversityLogo from "../components/UniversityLogo";
import ConfirmModal from "../components/modals/ConfirmModal";
import Dropdown from "../components/Dropdown";
import { MAX_EXTRA_UNIVERSITIES, emptyStudyPlace, normalizeStudyPlaces } from "../utils/studyPlaces";
import { useT } from "../i18n/useLanguage";
import { getLocale } from "../i18n";

const PAGE_SIZE = 24;

const KIND_FILTERS = [
  { id: "all" },
  { id: "public" },
  { id: "private" },
  { id: "church" },
];

const KINDS = ["public", "private", "church"];
const TYPES = ["academic", "vocational"];

function UniversitiesPage({ user, setUser, showToast, onRequireLogin }) {
  const t = useT();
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
        (sort === "name-desc" ? b.name.localeCompare(a.name, "pl") : a.name.localeCompare(b.name, "pl")),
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
        showToast(data.message || t("universities.saveFailed"), "error");
        return;
      }

      setUser(data.user);
      localStorage.setItem("studyshare_user", JSON.stringify(data.user));
      reload();
      showToast(mode === "extra" ? t("universities.addedExtra", { name }) : t("universities.nowMain", { name }));
    } catch {
      showToast(t("common.connectionError"), "error");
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
        <h1>{t("universities.title")}</h1>
        <p>{t("universities.subtitle", { count: universities.length || "" })}</p>
      </div>

      <div className="universities-toolbar">
        <div className="universities-search">
          <FiSearch />
          <input
            type="text"
            placeholder={t("universities.searchPlaceholder")}
            value={query}
            onChange={(event) => withReset(setQuery)(event.target.value)}
          />
          {query && (
            <button type="button" aria-label={t("universities.clearSearch")} onClick={() => withReset(setQuery)("")}>
              <FiX />
            </button>
          )}
        </div>

        <Dropdown
          className="universities-dropdown"
          value={voivodeship}
          onChange={withReset(setVoivodeship)}
          ariaLabel={t("universities.voivodeship")}
          icon={<FiMapPin />}
          options={[
            { value: "", label: t("universities.allVoivodeships") },
            ...voivodeships.map((name) => ({ value: name, label: name.charAt(0).toUpperCase() + name.slice(1) })),
          ]}
        />

        <Dropdown
          className="universities-dropdown dropdown--right"
          value={sort}
          onChange={setSort}
          ariaLabel={t("universities.sort")}
          icon={<FiBarChart2 />}
          options={[
            { value: "students", label: t("universities.sortStudents") },
            { value: "name", label: t("universities.sortName") },
            { value: "name-desc", label: t("universities.sortNameDesc") },
          ]}
        />
      </div>

      <div className="universities-filters">
        {KIND_FILTERS.map((filter) => (
          <button
            key={filter.id}
            type="button"
            className={`universities-chip ${kind === filter.id ? "active" : ""}`}
            onClick={() => withReset(setKind)(filter.id)}
          >
            {t(`universities.kinds.${filter.id}`)}
          </button>
        ))}

        <span className="universities-count">{plural(filtered.length, "university")}</span>
      </div>

      {loading && <div className="universities-empty">{t("universities.loading")}</div>}

      {error && (
        <div className="universities-empty">
          <h3>{t("universities.loadErrorTitle")}</h3>
          <p>{t("universities.loadErrorText")}</p>
          <button type="button" onClick={reload}>
            {t("universities.tryAgain")}
          </button>
        </div>
      )}

      {!loading && !error && filtered.length === 0 && (
        <div className="universities-empty">
          <h3>{t("universities.noneTitle")}</h3>
          <p>{t("universities.noneText")}</p>
          <button type="button" onClick={resetFilters}>
            {t("universities.resetFilters")}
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
                      <FiCheck /> {t("universities.yourUniversity")}
                    </span>
                  )}
                  {isExtra(university.name) && (
                    <span className="university-mine-label">
                      <FiCheck /> {t("universities.youStudyHere")}
                    </span>
                  )}
                  {university.kind && (
                    <span className={`university-kind kind-${university.kind}`}>
                      {KINDS.includes(university.kind) ? t(`universities.kindLabels.${university.kind}`) : university.kind}
                    </span>
                  )}
                </div>
              </div>

              <div className="university-title-row">
                <h3>{university.name}</h3>
                {university.www && (
                  <a
                    className="university-website"
                    href={university.www}
                    target="_blank"
                    rel="noreferrer"
                    title={t("universities.website")}
                    aria-label={t("universities.website")}
                  >
                    <FiExternalLink />
                  </a>
                )}
              </div>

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
                {TYPES.includes(university.type) && <span>{t(`universities.types.${university.type}`)}</span>}
              </div>

              {!university.logo && university.photo && university.photoCredit && (
                <a
                  className="university-photo-credit"
                  href={university.photoCredit.url}
                  target="_blank"
                  rel="noreferrer"
                  title={photoCreditText(university.photoCredit)}
                >
                  {t("universities.photo", {
                    author: university.photoCredit.author,
                    license: university.photoCredit.license,
                  })}
                </a>
              )}

              <div className="university-actions">
                <button
                  type="button"
                  className="university-primary-btn"
                  onClick={() => navigate(`/community?search=${encodeURIComponent(university.name)}`)}
                >
                  {t("universities.browsePosts")}
                </button>

                {!isMine(university.name) && !isExtra(university.name) && (
                  <button
                    type="button"
                    className="university-secondary-btn"
                    disabled={savingName === university.name}
                    onClick={() => requestUniversity(university.name)}
                  >
                    {savingName === university.name ? t("universities.saving") : t("universities.iStudyHere")}
                  </button>
                )}

              </div>
            </article>
          ))}
        </div>
      )}

      {visibleCount < filtered.length && (
        <div className="universities-more">
          <button type="button" onClick={() => setVisibleCount((count) => count + PAGE_SIZE)}>
            {t("universities.showMore", { n: filtered.length - visibleCount })}
          </button>
        </div>
      )}

      <p className="universities-source">
        {t("universities.source")}{" "}
        <a href="https://radon.nauka.gov.pl" target="_blank" rel="noreferrer">
          RAD-on / POL-on
        </a>{" "}
        {t("universities.ministry")}
        {lastUpdate && t("universities.updated", { date: new Date(lastUpdate).toLocaleDateString(getLocale()) })}.
      </p>

      {pendingName && (
        <ConfirmModal
          title={canAddExtra ? t("universities.addTitle") : t("universities.changeTitle")}
          message={
            canAddExtra
              ? t("universities.addText", { current: user.university, name: pendingName })
              : t("universities.replaceText", {
                  count: MAX_EXTRA_UNIVERSITIES + 1,
                  name: pendingName,
                  current: user.university,
                })
          }
          confirmLabel={canAddExtra ? t("universities.add") : t("universities.change")}
          confirmClassName="confirm-logout-btn"
          secondaryLabel={canAddExtra ? t("universities.makeMain") : undefined}
          onSecondary={() => confirmPending("main")}
          onCancel={() => setPendingName(null)}
          onConfirm={() => confirmPending(canAddExtra ? "extra" : "main")}
        />
      )}
    </section>
  );
}

export default UniversitiesPage;
