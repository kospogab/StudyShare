import { useNavigate } from "react-router-dom";
import { useT } from "../i18n/useLanguage";

function NotFoundPage() {
  const t = useT();
  const navigate = useNavigate();

  return (
    <section className="not-found-page clean">
      <div className="not-found-card">
        <div className="not-found-icon">404</div>

        <h1>{t("notFound.title")}</h1>

        <p>
          {t("notFound.text")}
        </p>

        <button
          type="button"
          className="not-found-primary-btn"
          onClick={() => navigate("/")}
        >
          {t("notFound.home")}
        </button>
      </div>
    </section>
  );
}

export default NotFoundPage;
