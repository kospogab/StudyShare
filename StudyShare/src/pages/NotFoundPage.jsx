import { useNavigate } from "react-router-dom";

function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <section className="not-found-page clean">
      <div className="not-found-card">
        <div className="not-found-icon">404</div>

        <h1>Page not found</h1>

        <p>
          The page you are looking for does not exist or may have been moved.
        </p>

        <button
          type="button"
          className="not-found-primary-btn"
          onClick={() => navigate("/")}
        >
          Go to home
        </button>
      </div>
    </section>
  );
}

export default NotFoundPage;
