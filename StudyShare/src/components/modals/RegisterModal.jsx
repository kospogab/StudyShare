function RegisterModal({
  setActiveModal,
  setAuthErrorMessage,
  registerData,
  setRegisterData,
  handleRegister,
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

        <h2>Create account</h2>
        <p>Join your university community.</p>

        <form onSubmit={handleRegister}>
          <label>Full name</label>
          <input
            type="text"
            placeholder="Anna Kowalska"
            value={registerData.fullName}
            onChange={(event) =>
              setRegisterData({
                ...registerData,
                fullName: event.target.value,
              })
            }
          />

          <label>Email</label>
          <input
            type="email"
            placeholder="student@example.com"
            value={registerData.email}
            onChange={(event) => {
              setAuthErrorMessage("");

              setRegisterData({
                ...registerData,
                email: event.target.value,
              });
            }}
          />

          <label>Password</label>
          <input
            type="password"
            placeholder="Create a password"
            value={registerData.password}
            onChange={(event) => {
              setAuthErrorMessage("");

              setRegisterData({
                ...registerData,
                password: event.target.value,
              });
            }}
          />

          <button type="submit" className="auth-submit-btn">
            Create account
          </button>
        </form>

        <p className="auth-switch">
          Already have an account?{" "}
          <button
            onClick={() => {
              setAuthErrorMessage("");
              setActiveModal("login");
            }}
          >
            Log in
          </button>
        </p>
      </div>
    </div>
  );
}

export default RegisterModal;
