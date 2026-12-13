import { Link } from "react-router-dom";
import { useT } from "../i18n/useLanguage";

function UserLink({ user, className = "", children }) {
  const t = useT();
  const userId = user?._id || user?.id;

  if (!userId) {
    return <span className={className}>{children}</span>;
  }

  return (
    <Link
      to={`/users/${userId}`}
      className={`user-link ${className}`}
      title={t("common.openProfile", { name: user.fullName || t("common.student") })}
      onClick={(event) => event.stopPropagation()}
    >
      {children}
    </Link>
  );
}

export default UserLink;
