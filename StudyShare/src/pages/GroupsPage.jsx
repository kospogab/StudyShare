import { useSearchParams } from "react-router-dom";
import { useEffect, useMemo, useState } from "react";
import { FiCompass, FiPlus, FiUsers } from "react-icons/fi";
import { API_URL } from "../config";
import MyGroupsTab from "../components/group/MyGroupsTab";
import DiscoverGroupsTab from "../components/group/DiscoverGroupsTab";
import CreateGroupModal from "../components/group/CreateGroupModal";
import EditGroupModal from "../components/group/EditGroupModal";
import GroupActionModal from "../components/group/GroupActionModal";
import { useT } from "../i18n/useLanguage";

const MAX_OWNED_GROUPS = 5;

function GroupsPage({ user, refreshNotifications, showToast, setActiveModal }) {
  const t = useT();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get("tab") === "discover" ? "discover" : "my";

  const [groupActionModal, setGroupActionModal] = useState(null);
  const [groupInvites, setGroupInvites] = useState([]);
  const [friends, setFriends] = useState([]);
  const [groupsLoading, setGroupsLoading] = useState(true);

  const [groups, setGroups] = useState([]);
  const [groupModalOpen, setGroupModalOpen] = useState(() => searchParams.get("create") === "1");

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

  const myGroupIds = useMemo(() => new Set(groups.map((group) => group._id)), [groups]);
  const ownedGroupsCount = groups.filter(
    (group) => !group.university && (group.owner?._id || group.owner?.id || group.owner) === user?.id,
  ).length;
  const isAdmin = user?.role === "admin";
  const limitReached = !isAdmin && ownedGroupsCount >= MAX_OWNED_GROUPS;

  const setActiveTab = (tab) => setSearchParams(tab === "discover" ? { tab } : {}, { replace: true });

  useEffect(() => {
    if (!user?.id) {
      return;
    }

    const fetchGroups = async () => {
      try {
        const headers = { Authorization: `Bearer ${localStorage.getItem("studyshare_token")}` };
        const [groupsResponse, invitesResponse, friendsResponse] = await Promise.all([
          fetch(`${API_URL}/api/groups/my`, { headers }),
          fetch(`${API_URL}/api/groups/invites/my`, { headers }),
          fetch(`${API_URL}/api/users/friends`, { headers }),
        ]);

        if (friendsResponse.ok) {
          const friendsData = await friendsResponse.json();
          setFriends(friendsData.friends || []);
        }

        if (groupsResponse.ok) {
          setGroups(await groupsResponse.json());
        }

        if (invitesResponse.ok) {
          setGroupInvites(await invitesResponse.json());
        }
      } catch (error) {
        console.error(error);
      } finally {
        setGroupsLoading(false);
      }
    };

    fetchGroups();
  }, [user?.id]);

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
        showToast(data.message || t("groups.toasts.leaveFailed"), "error");
        return;
      }

      setGroups((prevGroups) =>
        prevGroups.filter((group) => group._id !== groupId),
      );

      showToast(t("groups.toasts.left"));
    } catch (error) {
      console.error(error);
      showToast(t("common.connectionError"), "error");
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
        showToast(data.message || t("groups.toasts.deleteFailed"), "error");
        return;
      }

      setGroups((prevGroups) =>
        prevGroups.filter((group) => group._id !== groupId),
      );

      showToast(t("groups.toasts.deleted"));
    } catch (error) {
      console.error(error);
      showToast(t("common.connectionError"), "error");
    }
  };

  const handleUpdateGroup = async (event) => {
    event.preventDefault();

    if (!editingGroup) {
      return;
    }

    if (!editGroupData.name.trim()) {
      showToast(t("groups.toasts.nameRequired"), "error");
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
        showToast(data.message || t("groups.toasts.updateFailed"), "error");
        return;
      }

      setGroups((prevGroups) =>
        prevGroups.map((group) =>
          group._id === data.group._id ? data.group : group,
        ),
      );

      setEditGroupModalOpen(false);
      setEditingGroup(null);

      showToast(t("groups.toasts.updated"));
    } catch (error) {
      console.error(error);
      showToast(t("common.connectionError"), "error");
    }
  };

  const handleCreateGroup = async (event) => {
    event.preventDefault();

    if (!newGroup.name.trim()) {
      showToast(t("groups.toasts.nameRequired"), "error");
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
        showToast(data.message || t("groups.toasts.createFailed"), "error");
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

      closeCreateGroup(false);

      showToast(t("groups.toasts.created"), "success");
    } catch (error) {
      console.error(error);
      showToast(t("common.connectionError"), "error");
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
        showToast(data.message || t("groups.toasts.acceptFailed"), "error");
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

      showToast(t("groups.toasts.accepted"));
      refreshNotifications?.();
    } catch (error) {
      console.error(error);
      showToast(t("common.connectionError"), "error");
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
        showToast(data.message || t("groups.toasts.declineFailed"), "error");
        return;
      }

      setGroupInvites((prevInvites) =>
        prevInvites.filter((group) => group._id !== groupId),
      );

      showToast(t("groups.toasts.declined"));
      refreshNotifications?.();
    } catch (error) {
      console.error(error);
      showToast(t("common.connectionError"), "error");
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

  const openCreateGroup = () => {
    if (limitReached) {
      showToast(t("groups.limitToast", { max: MAX_OWNED_GROUPS }), "error");
      return;
    }

    loadFriendsForGroupCreate();
    setGroupModalOpen(true);
  };

  const handleJoinGroup = async (group) => {
    try {
      const response = await fetch(`${API_URL}/api/groups/${group._id}/join`, {
        method: "POST",
        headers: { Authorization: `Bearer ${localStorage.getItem("studyshare_token")}` },
      });
      const data = await response.json();

      if (!response.ok) {
        showToast(data.message || t("groups.toasts.joinFailed"), "error");
        return;
      }

      setGroups((prevGroups) => [data.group || group, ...prevGroups]);
      showToast(t("groups.toasts.joined", { name: group.name }));
    } catch (error) {
      console.error(error);
      showToast(t("common.connectionError"), "error");
    }
  };

  const closeCreateGroup = (open) => {
    setGroupModalOpen(open);

    if (!open && searchParams.has("create")) {
      const params = new URLSearchParams(searchParams);
      params.delete("create");
      setSearchParams(params, { replace: true });
    }
  };

  if (!user) {
    return (
      <section className="profile-page">
        <div className="profile-card">
          <h1>{t("groups.title")}</h1>
          <p>{t("groups.loginText")}</p>

          <button type="button" className="login-btn" onClick={() => setActiveModal("login")}>
            {t("common.logIn")}
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="profile-page groups-page">
      <div className="profile-card">
        <div className="groups-page-header">
          <div>
            <h1>{t("groups.title")}</h1>
            <p>{t("groups.subtitle")}</p>
          </div>

          <div className="groups-create">
            <button
              type="button"
              className="profile-save-btn small groups-create-btn"
              onClick={openCreateGroup}
              disabled={limitReached}
              title={limitReached ? t("groups.limitTooltip") : undefined}
            >
              <FiPlus /> {t("groups.createGroup")}
            </button>

            {!isAdmin && !groupsLoading && (
              <span className={`groups-limit ${limitReached ? "groups-limit--full" : ""}`}>
                {limitReached
                  ? t("groups.limitReached", { max: MAX_OWNED_GROUPS })
                  : t("groups.limitCount", { count: ownedGroupsCount, max: MAX_OWNED_GROUPS })}
              </span>
            )}
          </div>
        </div>

        <div className="profile-tabs groups-tabs">
          <button
            type="button"
            className={activeTab === "my" ? "active" : ""}
            onClick={() => setActiveTab("my")}
          >
            <FiUsers /> {t("groups.tabMy")}
            {groupInvites.length > 0 && <span className="profile-tab-badge">{groupInvites.length}</span>}
          </button>

          <button
            type="button"
            className={activeTab === "discover" ? "active" : ""}
            onClick={() => setActiveTab("discover")}
          >
            <FiCompass /> {t("groups.tabDiscover")}
          </button>
        </div>

        {activeTab === "my" &&
          (groupsLoading ? (
            <div className="profile-empty-state">{t("groups.loading")}</div>
          ) : (
            <MyGroupsTab
              user={user}
              showToast={showToast}
              setGroupActionModal={setGroupActionModal}
              groupInvites={groupInvites}
              openEditGroupModal={openEditGroupModal}
              groups={groups}
              handleAcceptGroupInvite={handleAcceptGroupInvite}
              handleDeclineGroupInvite={handleDeclineGroupInvite}
              onDiscover={() => setActiveTab("discover")}
              friends={friends}
            />
          ))}

        {activeTab === "discover" && (
          <DiscoverGroupsTab user={user} myGroupIds={myGroupIds} onJoin={handleJoinGroup} friends={friends} />
        )}
      </div>

      {groupModalOpen && !limitReached && (
        <CreateGroupModal
          friends={friends}
          setGroupModalOpen={closeCreateGroup}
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
    </section>
  );
}

export default GroupsPage;
