function HomePage({
  university,
  setUniversity,
  fieldOfStudy,
  setFieldOfStudy,
  handleGetStarted,
}) {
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

          <div className="search-box">
            <div className="input-item">
              <span className="select-icon">🏛️</span>
              <input
                type="text"
                placeholder="University name"
                value={university}
                onChange={(event) =>
                  setUniversity(event.target.value)
                }
              />
            </div>

            <div className="divider"></div>

            <div className="input-item">
              <span className="select-icon">👥</span>
              <input
                type="text"
                placeholder="Field of study"
                value={fieldOfStudy}
                onChange={(event) =>
                  setFieldOfStudy(event.target.value)
                }
              />
            </div>

            <button
              className="get-started-btn"
              onClick={handleGetStarted}
            >
              Get started
            </button>
          </div>
        </div>

        <div className="how-card">
          <div className="card-top-line"></div>

          <h2>How StudyShare works</h2>

          <p className="how-subtitle">
            Find your university, join your program, and access useful
            <br />
            materials in minutes.
          </p>

          <div className="steps">
            <div className="step">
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
            </div>

            <div className="step step-bordered">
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
            </div>

            <div className="step step-bordered">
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
            </div>
          </div>

          <div className="find-section">
            <h3>What you can find</h3>

            <div className="find-items">
              <div className="find-item">
                <span className="find-icon">▤</span>
                <span>Notes</span>
              </div>

              <span className="find-separator"></span>

              <div className="find-item">
                <span className="find-icon">▱</span>
                <span>Presentations</span>
              </div>

              <span className="find-separator"></span>

              <div className="find-item">
                <span className="find-icon">◇</span>
                <span>Exam materials</span>
              </div>

              <span className="find-separator"></span>

              <div className="find-item">
                <span className="find-icon">♙</span>
                <span>Student community</span>
              </div>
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
        <h2>Recent resources</h2>

        <div className="resources">
          <div className="resource-card">
            <div className="resource-icon">▤</div>
            <div className="resource-info">
              <h3>Algorithms notes</h3>
              <p>DOCX</p>
            </div>
            <span className="resource-time">2h ago</span>
            <span className="download-icon">⇩</span>
          </div>

          <div className="resource-card">
            <div className="resource-icon">▤</div>
            <div className="resource-info">
              <h3>Database presentation</h3>
              <p>PPTX</p>
            </div>
            <span className="resource-time">2h ago</span>
            <span className="download-icon">⇩</span>
          </div>

          <div className="resource-card">
            <div className="resource-icon">▤</div>
            <div className="resource-info">
              <h3>Math summary</h3>
              <p>PDF</p>
            </div>
            <span className="resource-time">2h ago</span>
            <span className="download-icon">⇩</span>
          </div>
        </div>
      </section>
    </>
  );
}

export default HomePage;
