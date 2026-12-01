function LoginModal({
  setActiveModal,
  authErrorMessage,
  loginData,
  setLoginData,
  handleLogin,
}) {
  return (
    <div className="modal-overlay">
      <div className="auth-modal">
        <button
          className="modal-close"
          onClick={() => setActiveModal(null)}
        >
          ×
        </button>

        <h2>Log in</h2>
        <p>Access your StudyShare account.</p>

        {authErrorMessage && (
          <div className="auth-error-message">
            <span className="auth-error-icon">!</span>
            <span>{authErrorMessage}</span>
          </div>
        )}

        <form onSubmit={handleLogin}>
          <label>Email</label>
          <input
            type="email"
            placeholder="student@example.com"
            value={loginData.email}
            onChange={(event) =>
              setLoginData({ ...loginData, email: event.target.value })
            }
          />

          <label>Password</label>
          <input
            type="password"
            placeholder="Enter your password"
            value={loginData.password}
            onChange={(event) =>
              setLoginData({ ...loginData, password: event.target.value })
            }
          />

          <button type="submit" className="auth-submit-btn">
            Log in
          </button>
        </form>

        <p className="auth-switch">
          Don't have an account?{" "}
          <button onClick={() => setActiveModal("register")}>
            Sign up
          </button>
        </p>
      </div>
    </div>
  );
}

export default LoginModal;
