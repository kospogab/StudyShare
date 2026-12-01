import { useParams, useNavigate } from "react-router-dom";
import { API_URL } from "../config";

function GroupInvitePage({ user, setActiveModal, setToastMessage }) {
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
        alert(data.message || "Could not join group");
        return;
      }

      setToastMessage("You joined the group successfully!");

      setTimeout(() => {
        setToastMessage("");
      }, 2500);

      navigate("/profile");
    } catch (error) {
      console.error(error);
      alert("Server connection error. Check if backend is running.");
    }
  };

  return (
    <section className="profile-page">
      <div className="profile-card invite-page-card">
        <h1>Group invitation</h1>
        <p>You were invited to join a study group on StudyShare.</p>

        <button className="profile-save-btn" onClick={handleJoinGroup}>
          Join group
        </button>
      </div>
    </section>
  );
}

export default GroupInvitePage;
