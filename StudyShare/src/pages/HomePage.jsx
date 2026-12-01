import { Link } from "react-router-dom";
import { FiDownload } from "react-icons/fi";
import { API_URL } from "../config";
import { formatPostTime } from "../utils/formatPostTime";
import UniversityPicker from "../components/UniversityPicker";

const fileExtension = (name = "") => {
  const parts = name.split(".");
  return parts.length > 1 ? parts.pop().toUpperCase() : "FILE";
};

function HomePage({
  university,
  setUniversity,
  fieldOfStudy,
  setFieldOfStudy,
  handleGetStarted,
  posts = [],
}) {
  // the 3 newest posts that have an attached file
  const recentResources = posts.filter((post) => post.file?.filePath).slice(0, 3);

  return (
    <>
      <section className="hero">
        <div className="hero-left">
          <div className="badge">
            <span className="flag"></span>
            <span>For students in Poland</span>
          </div>

          <h1 className="hero-title">
            Find your university.
            <br />
            Share notes.
            <br />
            <span>Study together.</span>
          </h1>

          <p className="hero-description">
            Quickly find study materials and connect with students
            from your faculty and across Poland.
          </p>

          <form
            className="search-box"
            onSubmit={(event) => {
              event.preventDefault();
              handleGetStarted();
            }}
          >
            <div className="input-item">
              <span className="select-icon">🏛️</span>
              <UniversityPicker
                className="uni-picker--hero"
                placeholder="University name"
                value={university}
                onChange={setUniversity}
              />
            </div>

            <div className="divider"></div>

            <div className="input-item">
              <span className="select-icon">👥</span>
              <input
                type="text"
                placeholder="Field of study"
                value={fieldOfStudy}
                onChange={(event) => setFieldOfStudy(event.target.value)}
              />
            </div>

            <button type="submit" className="get-started-btn">
              Get started
            </button>
          </form>
        </div>

        <div className="how-card">
          <div className="card-top-line"></div>

          <h2>How StudyShare works</h2>

          <p className="how-subtitle">
            Find your university, join your program, and access useful{" "}
            <br />
            materials in minutes.
          </p>

          <div className="steps">
            <Link to="/universities" className="step">
              <div className="step-icon">🏛️</div>

              <div className="step-heading">
                <span className="step-number">1</span>
                <h3>Choose university</h3>
              </div>

              <p>
                Browse universities
                <br />
                in Poland.
              </p>
            </Link>

            <Link to="/community" className="step step-bordered">
              <div className="step-icon">👥</div>

              <div className="step-heading">
                <span className="step-number">2</span>
                <h3>Join your program</h3>
              </div>

              <p>
                Find students from
                <br />
                your faculty and year.
              </p>
            </Link>

            <Link to="/community?filter=notes" className="step step-bordered">
              <div className="step-icon">✅</div>

              <div className="step-heading">
                <span className="step-number">3</span>
                <h3>Explore resources</h3>
              </div>

              <p>
                Access notes,
                <br />
                presentations, and
                <br />
                exam materials.
              </p>
            </Link>
          </div>

          <div className="find-section">
            <h3>What you can find</h3>

            <div className="find-items">
              <Link to="/community?filter=notes" className="find-item">
                <span className="find-icon">▤</span>
                <span>Notes</span>
              </Link>

              <span className="find-separator"></span>

              <Link to="/community?search=pptx" className="find-item">
                <span className="find-icon">▱</span>
                <span>Presentations</span>
              </Link>

              <span className="find-separator"></span>

              <Link to="/community?filter=exam" className="find-item">
                <span className="find-icon">◇</span>
                <span>Exam materials</span>
              </Link>

              <span className="find-separator"></span>

              <Link to="/community" className="find-item">
                <span className="find-icon">♙</span>
                <span>Student community</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="features">
        <div className="feature-card">
          <div className="feature-icon">▤</div>
          <div>
            <h3>Notes & Presentations</h3>
            <p>
              Access high-quality notes and presentations shared by
              students.
            </p>
          </div>
        </div>

        <div className="feature-card">
          <div className="feature-icon">♙</div>
          <div>
            <h3>Student Community</h3>
            <p>
              Ask questions, share knowledge, and connect with peers.
            </p>
          </div>
        </div>

        <div className="feature-card">
          <div className="feature-icon">◇</div>
          <div>
            <h3>Exam Materials</h3>
            <p>
              Browse past exams and study guides to prepare with
              confidence.
            </p>
          </div>
        </div>
      </section>

      <section className="resources-section">
        <div className="resources-title-row">
          <h2>Recent resources</h2>
          <Link to="/community" className="resources-all-link">
            View all
          </Link>
        </div>

        {recentResources.length > 0 ? (
          <div className="resources">
            {recentResources.map((post) => (
              <a
                key={post._id}
                className="resource-card"
                href={`${API_URL}/api/posts/${post._id}/download`}
                title={`Download ${post.file.originalName}`}
              >
                <div className="resource-icon">▤</div>
                <div className="resource-info">
                  <h3>{post.title}</h3>
                  <p>
                    {fileExtension(post.file.originalName)} · {post.file.originalName}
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
            No files shared yet.{" "}
            <Link to="/community">Be the first to upload your notes →</Link>
          </div>
        )}
      </section>
    </>
  );
}

export default HomePage;
