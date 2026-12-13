import { Link } from "react-router-dom";
import { FiDownload } from "react-icons/fi";
import { PiBank, PiBookOpenText, PiChatsCircle, PiExam, PiFolderOpen, PiNotebook, PiPresentationChart, PiUsersThree } from "react-icons/pi";
import { API_URL } from "../config";
import { formatPostTime } from "../utils/formatPostTime";
import UniversityPicker from "../components/UniversityPicker";
import FileTypeIcon from "../components/FileTypeIcon";
import { useT } from "../i18n/useLanguage";

const fileExtension = (name = "") => {
  const parts = name.split(".");
  return parts.length > 1 ? parts.pop().toUpperCase() : "";
};

function HomePage({
  university,
  setUniversity,
  fieldOfStudy,
  setFieldOfStudy,
  handleGetStarted,
  posts = [],
}) {
  const t = useT();
  const recentResources = posts.filter((post) => post.file?.filePath).slice(0, 3);

  return (
    <>
      <section className="hero">
        <div className="hero-left">
          <div className="badge">
            <span className="flag"></span>
            <span>{t("home.badge")}</span>
          </div>

          <h1 className="hero-title">
            {t("home.heroLine1")}
            <br />
            {t("home.heroLine2")}
            <br />
            <span>{t("home.heroLine3")}</span>
          </h1>

          <p className="hero-description">
            {t("home.heroDescription")}
          </p>

          <form
            className="search-box"
            onSubmit={(event) => {
              event.preventDefault();
              handleGetStarted();
            }}
          >
            <div className="input-item">
              <span className="select-icon">
                <PiBank />
              </span>
              <UniversityPicker
                className="uni-picker--hero"
                placeholder={t("home.universityPlaceholder")}
                value={university}
                onChange={setUniversity}
              />
            </div>

            <div className="divider"></div>

            <div className="input-item">
              <span className="select-icon">
                <PiUsersThree />
              </span>
              <input
                type="text"
                placeholder={t("home.fieldPlaceholder")}
                value={fieldOfStudy}
                onChange={(event) => setFieldOfStudy(event.target.value)}
              />
            </div>

            <button type="submit" className="get-started-btn">
              {t("home.getStarted")}
            </button>
          </form>
        </div>

        <div className="how-folder">
          <span className="how-folder-paper how-folder-paper--back" aria-hidden="true"></span>
          <span className="how-folder-paper how-folder-paper--front" aria-hidden="true"></span>

          <div className="how-card">
            <div className="how-folder-tab">
              <PiFolderOpen />
              <span>{t("home.folderTab")}</span>
            </div>

            <h2>{t("home.howTitle")}</h2>

            <p className="how-subtitle">
              {t("home.howSubtitle")}
            </p>

            <div className="steps">
              <Link to="/universities" className="step">
                <div className="step-icon">
                  <PiBank />
                </div>

                <div className="step-heading">
                  <span className="step-number">1</span>
                  <h3>{t("home.step1Title")}</h3>
                </div>

                <p>{t("home.step1Text")}</p>
              </Link>

              <Link to="/community" className="step step-bordered">
                <div className="step-icon">
                  <PiUsersThree />
                </div>

                <div className="step-heading">
                  <span className="step-number">2</span>
                  <h3>{t("home.step2Title")}</h3>
                </div>

                <p>{t("home.step2Text")}</p>
              </Link>

              <Link to="/community?filter=notes" className="step step-bordered">
                <div className="step-icon">
                  <PiBookOpenText />
                </div>

                <div className="step-heading">
                  <span className="step-number">3</span>
                  <h3>{t("home.step3Title")}</h3>
                </div>

                <p>{t("home.step3Text")}</p>
              </Link>
            </div>

            <div className="find-section">
              <h3>{t("home.findTitle")}</h3>

              <div className="find-items">
                <Link to="/community?filter=notes" className="find-item">
                  <span className="find-icon find-icon--notes">
                    <PiNotebook />
                  </span>
                  <span>{t("home.findNotes")}</span>
                </Link>

                <span className="find-separator"></span>

                <Link to="/community?filter=slides" className="find-item">
                  <span className="find-icon find-icon--slides">
                    <PiPresentationChart />
                  </span>
                  <span>{t("home.findPresentations")}</span>
                </Link>

                <span className="find-separator"></span>

                <Link to="/community?filter=exam" className="find-item">
                  <span className="find-icon find-icon--exams">
                    <PiExam />
                  </span>
                  <span>{t("home.findExams")}</span>
                </Link>

                <span className="find-separator"></span>

                <Link to="/community" className="find-item">
                  <span className="find-icon find-icon--community">
                    <PiChatsCircle />
                  </span>
                  <span>{t("home.findCommunity")}</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="features">
        <div className="feature-card">
          <div className="feature-icon">
            <PiNotebook />
          </div>
          <div>
            <h3>{t("home.feature1Title")}</h3>
            <p>{t("home.feature1Text")}</p>
          </div>
        </div>

        <div className="feature-card">
          <div className="feature-icon">
            <PiChatsCircle />
          </div>
          <div>
            <h3>{t("home.feature2Title")}</h3>
            <p>{t("home.feature2Text")}</p>
          </div>
        </div>

        <div className="feature-card">
          <div className="feature-icon">
            <PiExam />
          </div>
          <div>
            <h3>{t("home.feature3Title")}</h3>
            <p>{t("home.feature3Text")}</p>
          </div>
        </div>
      </section>

      <section className="resources-section">
        <div className="resources-title-row">
          <h2>{t("home.recentResources")}</h2>
          <Link to="/community" className="resources-all-link">
            {t("home.viewAll")}
          </Link>
        </div>

        {recentResources.length > 0 ? (
          <div className="resources">
            {recentResources.map((post) => (
              <a
                key={post._id}
                className="resource-card"
                href={`${API_URL}/api/posts/${post._id}/download`}
                title={t("home.download", { name: post.file.originalName })}
              >
                <FileTypeIcon name={post.file.originalName} variant="tile" className="resource-icon" />
                <div className="resource-info">
                  <h3>{post.title}</h3>
                  <p>
                    {fileExtension(post.file.originalName) || t("home.file")} · {post.file.originalName}
                  </p>
                </div>
                <span className="resource-time">{formatPostTime(post.createdAt)}</span>
                <span className="download-icon">
                  <FiDownload />
                </span>
              </a>
            ))}
          </div>
        ) : (
          <div className="resources-empty">
            {t("home.noFiles")}{" "}
            <Link to="/community">{t("home.beFirst")}</Link>
          </div>
        )}
      </section>
    </>
  );
}

export default HomePage;
