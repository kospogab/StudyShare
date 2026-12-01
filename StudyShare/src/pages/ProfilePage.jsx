import { useSearchParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { API_URL } from "../config";
import ProfileInfoTab from "../components/profile/ProfileInfoTab";
import FriendsTab from "../components/profile/FriendsTab";
import GroupsTab from "../components/profile/GroupsTab";
import CreateGroupModal from "../components/profile/CreateGroupModal";
import EditGroupModal from "../components/profile/EditGroupModal";
import GroupActionModal from "../components/profile/GroupActionModal";
import DeleteAccountModal from "../components/profile/DeleteAccountModal";
import ConfirmModal from "../components/modals/ConfirmModal";
import { normalizeStudyPlaces } from "../utils/studyPlaces";

function ProfilePage({
  user,
  refreshNotifications,
  setUser,
  showToast,
  setActiveModal,
}) {
  const [searchParams] = useSearchParams();

  const [profileData, setProfileData] = useState({
    fullName: user?.fullName || "",
    university: user?.university || "",
    extraUniversities: normalizeStudyPlaces(user?.extraUniversities),
    fieldOfStudy: user?.fieldOfStudy || "",
    specialization: user?.specialization || "",
    studyYear: user?.studyYear || "",
    avatar: null,
  });

  const [activeProfileTab, setActiveProfileTab] = useState(() => {
    const tabFromUrl = searchParams.get("tab");

    if (["profile", "friends", "groups"].includes(tabFromUrl)) {
      return tabFromUrl;
    }

    return "profile";
  });

  const [friendSearchQuery, setFriendSearchQuery] = useState("");
  const [friendSearchResults, setFriendSearchResults] = useState([]);
  const [friends, setFriends] = useState([]);

  const [friendRequestsReceived, setFriendRequestsReceived] = useState([]);
  const [friendRequestsSent, setFriendRequestsSent] = useState([]);

  const [groupActionModal, setGroupActionModal] = useState(null);
  const [groupInvites, setGroupInvites] = useState([]);

  const [deleteAccountModalOpen, setDeleteAccountModalOpen] = useState(false);
  const [confirmRemoveFriendId, setConfirmRemoveFriendId] = useState(null);

  useEffect(() => {
    if (!user?.id) {
      return;
    }

    const fetchGroupInvites = async () => {
      try {
        const token = localStorage.getItem("studyshare_token");

        const response = await fetch(
          `${API_URL}/api/groups/invites/my`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        const data = await response.json();

        if (response.ok) {
          setGroupInvites(data);
        }
      } catch (error) {
        console.error(error);
      }
    };

    fetchGroupInvites();
  }, [user?.id]);

  useEffect(() => {
    if (activeProfileTab !== "friends" || !user) {
      return;
    }

    const fetchFriends = async () => {
      try {
        const token = localStorage.getItem("studyshare_token");

        const response = await fetch(
          `${API_URL}/api/users/friends`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        const data = await response.json();

        if (response.ok) {
          setFriends(data.friends || []);
          setFriendRequestsReceived(data.friendRequestsReceived || []);
          setFriendRequestsSent(data.friendRequestsSent || []);
        }
      } catch (error) {
        console.error(error);
      }
    };

    fetchFriends();
  }, [activeProfileTab, user]);

  const openEditGroupModal = (group) => {
    setEditingGroup(group);

    setEditGroupData({
      name: group.name || "",
      description: group.description || "",
      privacy: group.privacy || "public",
      avatar: null,
    });

    setEditGroupModalOpen(true);
  };

  const [groups, setGroups] = useState([]);
  const [groupModalOpen, setGroupModalOpen] = useState(false);

  const [newGroup, setNewGroup] = useState({
    name: "",
    description: "",
    privacy: "public",
    avatar: null,
    selectedFriends: [],
  });

  const [editGroupModalOpen, setEditGroupModalOpen] = useState(false);

  const [editingGroup, setEditingGroup] = useState(null);

  const [editGroupData, setEditGroupData] = useState({
    name: "",
    description: "",
    privacy: "public",
    avatar: null,
  });

  useEffect(() => {
    if (activeProfileTab !== "groups" || !user?.id) {
      return;
    }

    const fetchGroups = async () => {
      try {
        const token = localStorage.getItem("studyshare_token");

        const response = await fetch(`${API_URL}/api/groups/my`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const invitesResponse = await fetch(
          `${API_URL}/api/groups/invites/my`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        const invitesData = await invitesResponse.json();

        if (invitesResponse.ok) {
          setGroupInvites(invitesData);
        }

        const data = await response.json();

        if (response.ok) {
          setGroups(data);
        }
      } catch (error) {
        console.error(error);
      }
    };

    fetchGroups();
  }, [activeProfileTab, user?.id]);

  const handleLeaveGroup = async (groupId) => {
    try {
      const token = localStorage.getItem("studyshare_token");

      const response = await fetch(
        `${API_URL}/api/groups/${groupId}/leave`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await response.json();

      if (!response.ok) {
        showToast(data.message || "Group leave failed", "error");
        return;
      }

      setGroups((prevGroups) =>
        prevGroups.filter((group) => group._id !== groupId),
      );

      showToast("You left the group successfully!");
    } catch (error) {
      console.error(error);
      showToast(
        "Server connection error. Check if backend is running.",
        "error",
      );
    }
  };

  const handleDeleteGroup = async (groupId) => {
    try {
      const token = localStorage.getItem("studyshare_token");

      const response = await fetch(
        `${API_URL}/api/groups/${groupId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await response.json();

      if (!response.ok) {
        showToast(data.message || "Group delete failed", "error");
        return;
      }

      setGroups((prevGroups) =>
        prevGroups.filter((group) => group._id !== groupId),
      );

      showToast("Group deleted successfully!");
    } catch (error) {
      console.error(error);
      showToast("Server connection error. Check if backend is running.", "error");
    }
  };

  const handleUpdateGroup = async (event) => {
    event.preventDefault();

    if (!editingGroup) {
      return;
    }

    if (!editGroupData.name.trim()) {
      showToast("Group name is required.", "error");
      return;
    }

    try {
      const token = localStorage.getItem("studyshare_token");

      const formData = new FormData();
      formData.append("name", editGroupData.name);
      formData.append("description", editGroupData.description);
      formData.append("privacy", editGroupData.privacy);

      if (editGroupData.avatar) {
        formData.append("avatar", editGroupData.avatar);
      }

      const response = await fetch(
        `${API_URL}/api/groups/${editingGroup._id}`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        },
      );

      const data = await response.json();

      if (!response.ok) {
        showToast(data.message || "Group update failed", "error");
        return;
      }

      setGroups((prevGroups) =>
        prevGroups.map((group) =>
          group._id === data.group._id ? data.group : group,
        ),
      );

      setEditGroupModalOpen(false);
      setEditingGroup(null);

      showToast("Group updated successfully!");
    } catch (error) {
      console.error(error);
      showToast("Server connection error. Check if backend is running.", "error");
    }
  };

  const handleCreateGroup = async (event) => {
    event.preventDefault();

    if (!newGroup.name.trim()) {
      showToast("Group name is required.", "error");
      return;
    }

    try {
      const token = localStorage.getItem("studyshare_token");

      const formData = new FormData();
      formData.append("name", newGroup.name);
      formData.append("description", newGroup.description);
      formData.append("privacy", newGroup.privacy);
      formData.append("invitedUsers", JSON.stringify(newGroup.selectedFriends));

      if (newGroup.avatar) {
        formData.append("avatar", newGroup.avatar);
      }

      const response = await fetch(`${API_URL}/api/groups`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        showToast(data.message || "Group create failed", "error");
        return;
      }

      setGroups((prevGroups) => [data.group, ...prevGroups]);

      setNewGroup({
        name: "",
        description: "",
        privacy: "public",
        avatar: null,
        selectedFriends: [],
      });

      setGroupModalOpen(false);

      showToast("Group created successfully!", "success");
    } catch (error) {
      console.error(error);
      showToast("Server connection error. Check if backend is running.", "error");
    }
  };

  const handleAcceptFriendRequest = async (senderId) => {
    try {
      const token = localStorage.getItem("studyshare_token");

      const response = await fetch(
        `${API_URL}/api/users/friends/accept/${senderId}`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await response.json();

      if (!response.ok) {
        showToast(data.message || "Accept request failed", "error");
        return;
      }

      setFriends(data.friends || []);
      setFriendRequestsReceived(data.friendRequestsReceived || []);
      setFriendRequestsSent(data.friendRequestsSent || []);

      showToast("Friend request accepted!", "success");
      refreshNotifications?.();
    } catch (error) {
      console.error(error);
      showToast("Server connection error. Check if backend is running.", "error");
    }
  };

  const handleRemoveFriend = (friendId) => setConfirmRemoveFriendId(friendId);

  const removeFriend = async (friendId) => {
    setConfirmRemoveFriendId(null);

    try {
      const token = localStorage.getItem("studyshare_token");

      const response = await fetch(
        `${API_URL}/api/users/friends/${friendId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await response.json();

      if (!response.ok) {
        showToast(data.message || "Friend remove failed", "error");
        return;
      }

      setFriends(data.friends || []);
      setFriendRequestsReceived(data.friendRequestsReceived || []);
      setFriendRequestsSent(data.friendRequestsSent || []);

      showToast("Friend removed successfully!");
    } catch (error) {
      console.error(error);
      showToast("Server connection error. Check if backend is running.", "error");
    }
  };

  const handleDeclineFriendRequest = async (senderId) => {
    try {
      const token = localStorage.getItem("studyshare_token");

      const response = await fetch(
        `${API_URL}/api/users/friends/decline/${senderId}`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await response.json();

      if (!response.ok) {
        showToast(data.message || "Decline request failed", "error");
        return;
      }

      setFriends(data.friends || []);
      setFriendRequestsReceived(data.friendRequestsReceived || []);
      setFriendRequestsSent(data.friendRequestsSent || []);

      showToast("Friend request declined.", "success");
      refreshNotifications?.();
    } catch (error) {
      console.error(error);
      showToast("Server connection error. Check if backend is running.", "error");
    }
  };

  if (!user) {
    return (
      <section className="profile-page">
        <div className="profile-card">
          <h1>Profile</h1>
          <p>You need to log in to view and edit your profile.</p>

          <button
            type="button"
            className="login-btn"
            onClick={() => {
              setActiveModal("login");
            }}
          >
            Log in
          </button>
        </div>
      </section>
    );
  }

  const handleUpdateProfile = async (event) => {
    event.preventDefault();

    if (!profileData.fullName.trim()) {
      showToast("Full name is required.", "error");
      return;
    }

    try {
      const token = localStorage.getItem("studyshare_token");

      const formData = new FormData();

      formData.append("fullName", profileData.fullName);
      formData.append("university", profileData.university);
      formData.append(
        "extraUniversities",
        JSON.stringify(
          profileData.university ? profileData.extraUniversities.filter((place) => place.name) : [],
        ),
      );
      formData.append("fieldOfStudy", profileData.fieldOfStudy);
      formData.append("specialization", profileData.specialization);
      formData.append("studyYear", profileData.studyYear);

      if (profileData.avatar) {
        formData.append("avatar", profileData.avatar);
      }

      const response = await fetch(`${API_URL}/api/users/profile`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        showToast(data.message || "Profile update failed", "error");
        return;
      }

      setUser(data.user);
      localStorage.setItem("studyshare_user", JSON.stringify(data.user));

      setProfileData((prevData) => ({
        ...prevData,
        fullName: data.user.fullName || "",
        university: data.user.university || "",
        extraUniversities: normalizeStudyPlaces(data.user.extraUniversities),
        fieldOfStudy: data.user.fieldOfStudy || "",
        specialization: data.user.specialization || "",
        studyYear: data.user.studyYear || "",
        avatar: null,
      }));

      showToast("Profile updated successfully!");
    } catch (error) {
      console.error(error);
      showToast("Server connection error. Check if backend is running.", "error");
    }
  };

  const handleSearchUsers = async () => {
    if (!friendSearchQuery.trim()) {
      setFriendSearchResults([]);
      return;
    }

    try {
      const token = localStorage.getItem("studyshare_token");

      const response = await fetch(
        `${API_URL}/api/users/search?query=${encodeURIComponent(
          friendSearchQuery,
        )}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await response.json();

      if (response.ok) {
        setFriendSearchResults(data);
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleSendFriendRequest = async (friendId) => {
    try {
      const token = localStorage.getItem("studyshare_token");

      const response = await fetch(
        `${API_URL}/api/users/friends/request/${friendId}`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await response.json();

      if (!response.ok) {
        showToast(data.message || "Friend request failed", "error");
        return;
      }

      setFriends(data.friends || []);
      setFriendRequestsSent(data.friendRequestsSent || []);
      setFriendRequestsReceived(data.friendRequestsReceived || []);

      showToast("Friend request sent!");
    } catch (error) {
      console.error(error);
      showToast("Server connection error. Check if backend is running.", "error");
    }
  };

  const handleDeleteAccount = async () => {
    try {
      const token = localStorage.getItem("studyshare_token");

      const response = await fetch(`${API_URL}/api/users/account`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        showToast(data.message || "Account delete failed", "error");
        return;
      }

      localStorage.removeItem("studyshare_user");
      localStorage.removeItem("studyshare_token");

      setUser(null);
      setDeleteAccountModalOpen(false);

      showToast("Account deleted successfully!");

      window.location.href = "/";
    } catch (error) {
      console.error(error);
      showToast("Server connection error. Check if backend is running.", "error");
    }
  };

  const handleAcceptGroupInvite = async (groupId) => {
    try {
      const token = localStorage.getItem("studyshare_token");

      const response = await fetch(
        `${API_URL}/api/groups/${groupId}/invites/accept`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await response.json();

      if (!response.ok) {
        showToast(data.message || "Accept group invite failed", "error");
        return;
      }

      setGroupInvites((prevInvites) =>
        prevInvites.filter((group) => group._id !== groupId),
      );

      if (data.group) {
        setGroups((prevGroups) => {
          const alreadyExists = prevGroups.some(
            (group) => group._id === data.group._id,
          );

          if (alreadyExists) {
            return prevGroups;
          }

          return [data.group, ...prevGroups];
        });
      }

      showToast("Group invite accepted!");
      refreshNotifications?.();
    } catch (error) {
      console.error(error);
      showToast("Server connection error. Check if backend is running.", "error");
    }
  };

  const handleDeclineGroupInvite = async (groupId) => {
    try {
      const token = localStorage.getItem("studyshare_token");

      const response = await fetch(
        `${API_URL}/api/groups/${groupId}/invites/decline`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await response.json();

      if (!response.ok) {
        showToast(data.message || "Decline group invite failed", "error");
        return;
      }

      setGroupInvites((prevInvites) =>
        prevInvites.filter((group) => group._id !== groupId),
      );

      showToast("Group invite declined.");
      refreshNotifications?.();
    } catch (error) {
      console.error(error);
      showToast("Server connection error. Check if backend is running.", "error");
    }
  };

  const loadFriendsForGroupCreate = async () => {
    try {
      const token = localStorage.getItem("studyshare_token");

      const response = await fetch(`${API_URL}/api/users/friends`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (response.ok) {
        setFriends(data.friends || []);
      }
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <section className="profile-page">
      <div className="profile-card">
        <div className="profile-header">
          <div className="profile-avatar">
            {profileData.avatar ? (
              <img
                src={URL.createObjectURL(profileData.avatar)}
                alt="Avatar preview"
              />
            ) : user?.avatar?.filePath ? (
              <img
                src={`${API_URL}${user.avatar.filePath}`}
                alt="User avatar"
              />
            ) : (
              <span>{user.fullName?.[0] || "S"}</span>
            )}
          </div>

          <div>
            <h1>My profile</h1>
            <p>Manage your StudyShare account information.</p>
          </div>
        </div>

        <div className="profile-tabs">
          <button
            className={activeProfileTab === "profile" ? "active" : ""}
            onClick={() => setActiveProfileTab("profile")}
            type="button"
          >
            Profile
          </button>

          <button
            className={activeProfileTab === "friends" ? "active" : ""}
            onClick={() => setActiveProfileTab("friends")}
            type="button"
          >
            Friends
            {friendRequestsReceived.length > 0 && (
              <span className="profile-tab-badge">
                {friendRequestsReceived.length}
              </span>
            )}
          </button>

          <button
            className={activeProfileTab === "groups" ? "active" : ""}
            onClick={() => setActiveProfileTab("groups")}
            type="button"
          >
            Groups
            {groupInvites.length > 0 && (
              <span className="profile-tab-badge">{groupInvites.length}</span>
            )}
          </button>
        </div>

        {activeProfileTab === "profile" && (
          <ProfileInfoTab
            user={user}
            profileData={profileData}
            setProfileData={setProfileData}
            setDeleteAccountModalOpen={setDeleteAccountModalOpen}
            handleUpdateProfile={handleUpdateProfile}
          />
        )}
        {activeProfileTab === "friends" && (
          <FriendsTab
            friendSearchQuery={friendSearchQuery}
            setFriendSearchQuery={setFriendSearchQuery}
            friendSearchResults={friendSearchResults}
            friends={friends}
            friendRequestsReceived={friendRequestsReceived}
            friendRequestsSent={friendRequestsSent}
            handleAcceptFriendRequest={handleAcceptFriendRequest}
            handleRemoveFriend={handleRemoveFriend}
            handleDeclineFriendRequest={handleDeclineFriendRequest}
            handleSearchUsers={handleSearchUsers}
            handleSendFriendRequest={handleSendFriendRequest}
          />
        )}

        {activeProfileTab === "groups" && (
          <GroupsTab
            user={user}
            showToast={showToast}
            setGroupActionModal={setGroupActionModal}
            groupInvites={groupInvites}
            openEditGroupModal={openEditGroupModal}
            groups={groups}
            setGroupModalOpen={setGroupModalOpen}
            handleAcceptGroupInvite={handleAcceptGroupInvite}
            handleDeclineGroupInvite={handleDeclineGroupInvite}
            loadFriendsForGroupCreate={loadFriendsForGroupCreate}
          />
        )}
      </div>
      {groupModalOpen && (
        <CreateGroupModal
          friends={friends}
          setGroupModalOpen={setGroupModalOpen}
          newGroup={newGroup}
          setNewGroup={setNewGroup}
          handleCreateGroup={handleCreateGroup}
        />
      )}

      {editGroupModalOpen && (
        <EditGroupModal
          setEditGroupModalOpen={setEditGroupModalOpen}
          setEditingGroup={setEditingGroup}
          editGroupData={editGroupData}
          setEditGroupData={setEditGroupData}
          handleUpdateGroup={handleUpdateGroup}
        />
      )}

      {groupActionModal && (
        <GroupActionModal
          groupActionModal={groupActionModal}
          setGroupActionModal={setGroupActionModal}
          handleLeaveGroup={handleLeaveGroup}
          handleDeleteGroup={handleDeleteGroup}
        />
      )}

      {confirmRemoveFriendId && (
        <ConfirmModal
          title="Remove friend?"
          message="You can send a new friend request later."
          confirmLabel="Remove"
          onCancel={() => setConfirmRemoveFriendId(null)}
          onConfirm={() => removeFriend(confirmRemoveFriendId)}
        />
      )}

      {deleteAccountModalOpen && (
        <DeleteAccountModal
          setDeleteAccountModalOpen={setDeleteAccountModalOpen}
          handleDeleteAccount={handleDeleteAccount}
        />
      )}
    </section>
  );
}

export default ProfilePage;
