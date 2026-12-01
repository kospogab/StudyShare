// Small notification at the bottom of the screen ("Post created successfully!" etc.)
function Toast({ message, type = "success" }) {
  if (!message) return null;

  return <div className={`toast-message ${type}`}>{message}</div>;
}

export default Toast;
