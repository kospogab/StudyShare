import { useParams, useNavigate } from "react-router-dom";
import { API_URL } from "../config";
import { useT } from "../i18n/useLanguage";

function GroupInvitePage({ user, setActiveModal, showToast }) {
  const t = useT();
  const { inviteCode } = useParams();
  const navigate = useNavigate();

  const handleJoinGroup = async () => {
    if (!user) {
      setActiveModal("login");
      return;
    }

    try {
      const token = localStorage.getItem("studyshare_token");

      const response = await fetch(
        `${API_URL}/api/groups/join/${inviteCode}`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await response.json();

      if (!response.ok) {
        showToast(data.message || t("groups.toasts.joinFailed"), "error");
        return;
      }

      showToast(t("groups.toasts.joinedPlain"));

      navigate("/groups");
    } catch (error) {
      console.error(error);
      showToast(t("common.connectionError"), "error");
    }
  };

  return (
    <section className="profile-page">
      <div className="profile-card invite-page-card">
        <h1>{t("groupPage.invitationTitle")}</h1>
        <p>{t("groupPage.invitationText")}</p>

        <button className="profile-save-btn" onClick={handleJoinGroup}>
          {t("groupPage.join")}
        </button>
      </div>
    </section>
  );
}

export default GroupInvitePage;
