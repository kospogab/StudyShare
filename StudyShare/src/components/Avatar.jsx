import { API_URL } from "../config";

// Round user picture: uploaded avatar if there is one, otherwise the first letter of the name.
function Avatar({ user, size = 36, className = "" }) {
  const name = user?.fullName || "Student";
  const style = { width: size, height: size, fontSize: Math.round(size * 0.42) };

  return (
    <span className={`avatar ${className}`} style={style}>
      {user?.avatar?.filePath ? (
        <img src={`${API_URL}${user.avatar.filePath}`} alt={name} />
      ) : (
        name[0].toUpperCase()
      )}
    </span>
  );
}

export default Avatar;
