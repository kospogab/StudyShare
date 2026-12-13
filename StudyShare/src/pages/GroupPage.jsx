import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { API_URL } from "../config";
import GroupMembersSection from "../components/group/GroupMembersSection";
import GroupPostsSection from "../components/group/GroupPostsSection";
import AddMembersModal from "../components/group/AddMembersModal";
import CreateGroupPostModal from "../components/group/CreateGroupPostModal";
import CommentsModal from "../components/comments/CommentsModal";
import ConfirmModal from "../components/modals/ConfirmModal";
import { isAuthor } from "../components/comments/commentUtils";
import GroupPageActionModal from "../components/group/GroupPageActionModal";
import { plural } from "../utils/counts";
import { FiCheckCircle } from "react-icons/fi";
import Avatar from "../components/Avatar";
import UniversityLogo from "../components/UniversityLogo";
import UserLink from "../components/UserLink";
import { useT } from "../i18n/useLanguage";
import { translate } from "../i18n";

function GroupPage({ user, setActiveModal, showToast }) {
  const t = useT();
  const { groupId } = useParams();
  const navigate = useNavigate();

  const [group, setGroup] = useState(null);
  const [groupLoading, setGroupLoading] = useState(true);

  const [addMembersModalOpen, setAddMembersModalOpen] = useState(false);
  const [groupFriends, setGroupFriends] = useState([]);
  const [selectedGroupMembers, setSelectedGroupMembers] = useState([]);

  const [groupPosts, setGroupPosts] = useState([]);
  const [groupPostModalOpen, setGroupPostModalOpen] = useState(false);

  const [newGroupPost, setNewGroupPost] = useState({
    title: "",
    content: "",
    file: null,
  });

  const [groupCommentsPost, setGroupCommentsPost] = useState(null);

  const [groupPageActionModal, setGroupPageActionModal] = useState(null);
  const [confirmDeletePostId, setConfirmDeletePostId] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [leaveModalOpen, setLeaveModalOpen] = useState(false);
  const [membershipBusy, setMembershipBusy] = useState(false);
  const [deleteGroupModalOpen, setDeleteGroupModalOpen] = useState(false);
  const [searchParams, setSearchParams] = useSearchParams();
  const linkedPostId = searchParams.get("post");
  const linkedCommentId = searchParams.get("comment");

  useEffect(() => {
    if (!user?.id) return;

    fetch(`${API_URL}/api/users/friends`, {
      headers: { Authorization: `Bearer ${localStorage.getItem("studyshare_token")}` },
    })
      .then((response) => (response.ok ? response.json() : null))
      .then((data) => {
        if (data) setGroupFriends(data.friends || []);
      })
      .catch((error) => console.error(error));
  }, [user?.id]);

  useEffect(() => {
    const fetchGroup = async () => {
      if (!user?.id) {
        setActiveModal("login");
        setGroupLoading(false);
        return;
      }

      try {
        const token = localStorage.getItem("studyshare_token");

        const response = await fetch(
          `${API_URL}/api/groups/${groupId}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        const data = await response.json();

        if (!response.ok) {
          showToast(data.message || translate("groupPage.loadFailed"), "error");
          navigate("/groups");
          return;
        }

        setGroup(data);

        const postsResponse = await fetch(
          `${API_URL}/api/groups/${groupId}/posts`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        const postsData = await postsResponse.json();

        setGroupPosts(postsResponse.ok ? postsData : []);

        if (linkedPostId) {
          const linkedPost = postsResponse.ok ? postsData.find((post) => post._id === linkedPostId) : null;

          if (linkedPost) {
            setGroupCommentsPost({ ...linkedPost, highlightId: linkedCommentId });
          } else {
            showToast(translate("app.postWasDeleted"), "error");
          }

          setSearchParams({}, { replace: true });
        }
      } catch (error) {
        console.error(error);
        showToast(translate("common.connectionError"), "error");
      } finally {
        setGroupLoading(false);
      }
    };

    fetchGroup();
  }, [
    groupId,
    user?.id,
    setActiveModal,
    navigate,
    showToast,
    reloadKey,
    linkedPostId,
    linkedCommentId,
    setSearchParams,
  ]);

  if (groupLoading) {
    return (
      <section className="group-page">
        <div className="profile-card">
          <h1>{t("groupPage.loading")}</h1>
        </div>
      </section>
    );
  }

  if (!group) {
    return null;
  }

  const isOwner = group.owner?._id === user?.id || group.owner?.id === user?.id;
  const ownerId = (group.owner?._id || group.owner?.id || "").toString();
  const isGroupMember = group.members?.some((member) => (member._id || member.id) === user?.id);
  const isAdmin = user?.role === "admin";
  const canModerate = isOwner || isAdmin;
  const canAdminDelete = isAdmin && !isOwner && !group.university;

  const deleteGroup = async () => {
    setDeleteGroupModalOpen(false);

    try {
      const response = await fetch(`${API_URL}/api/groups/${group._id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${localStorage.getItem("studyshare_token")}` },
      });
      const data = await response.json();

      if (!response.ok) {
        showToast(data.message || t("groupPage.deleteFailed"), "error");
        return;
      }

      showToast(t("groupPage.deleted"));
      navigate("/community");
    } catch {
      showToast(t("common.connectionError"), "error");
    }
  };

  const changeMembership = async (action) => {
    setMembershipBusy(true);

    try {
      const response = await fetch(`${API_URL}/api/groups/${group._id}/${action}`, {
        method: "POST",
        headers: { Authorization: `Bearer ${localStorage.getItem("studyshare_token")}` },
      });
      const data = await response.json();

      if (!response.ok) {
        showToast(data.message || t("common.somethingWentWrong"), "error");
        return;
      }

      if (action === "leave" && group.privacy !== "public") {
        showToast(t("groups.toasts.leftNamed", { name: group.name }));
        navigate("/groups");
        return;
      }

      showToast(
        action === "join"
          ? t("groups.toasts.joined", { name: group.name })
          : t("groups.toasts.leftNamed", { name: group.name }),
      );
      setReloadKey((key) => key + 1);
    } catch {
      showToast(t("common.connectionError"), "error");
    } finally {
      setMembershipBusy(false);
    }
  };

  const handleCreateGroupPost = async (event) => {
    event.preventDefault();

    if (!newGroupPost.title.trim() || !newGroupPost.content.trim()) {
      showToast(t("groupPage.enterPost"), "error");
      return;
    }

    try {
      const token = localStorage.getItem("studyshare_token");

      const formData = new FormData();
      formData.append("title", newGroupPost.title);
      formData.append("content", newGroupPost.content);

      if (newGroupPost.file) {
        formData.append("file", newGroupPost.file);
      }

      const response = await fetch(
        `${API_URL}/api/groups/${group._id}/posts`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        },
      );

      const data = await response.json();

      if (!response.ok) {
        showToast(data.message || t("groupPage.postCreateFailed"), "error");
        return;
      }

      setGroupPosts((prevPosts) => [data.post, ...prevPosts]);

      setNewGroupPost({
        title: "",
        content: "",
        file: null,
      });

      setGroupPostModalOpen(false);

      showToast(t("groupPage.postCreated"));
    } catch (error) {
      console.error(error);
      showToast(t("common.connectionError"), "error");
    }
  };

  const handleAddGroupMembers = async (event) => {
    event.preventDefault();

    if (selectedGroupMembers.length === 0) {
      showToast(t("groupPage.selectFriend"), "error");
      return;
    }

    try {
      const token = localStorage.getItem("studyshare_token");

      const response = await fetch(
        `${API_URL}/api/groups/${group._id}/members`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            memberIds: selectedGroupMembers,
          }),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        showToast(data.message || t("groupPage.inviteFailed"), "error");
        return;
      }

      setGroup(data.group);
      setAddMembersModalOpen(false);
      setSelectedGroupMembers([]);

      showToast(t("groupPage.invited"), "success");
    } catch (error) {
      console.error(error);
      showToast(t("common.connectionError"), "error");
    }
  };

  const handleRemoveGroupMember = async (memberId) => {
    try {
      const token = localStorage.getItem("studyshare_token");

      const response = await fetch(
        `${API_URL}/api/groups/${group._id}/members/${memberId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await response.json();

      if (!response.ok) {
        showToast(data.message || t("groupPage.removeFailed"), "error");
        return;
      }

      setGroup(data.group);

      showToast(t("groupPage.removed"));
    } catch (error) {
      console.error(error);
      showToast(t("common.connectionError"), "error");
    }
  };

  const loadFriendsForGroup = async () => {
    try {
      const token = localStorage.getItem("studyshare_token");

      const response = await fetch(`${API_URL}/api/users/friends`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (response.ok) {
        setGroupFriends(data.friends || []);
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleDeleteGroupPost = (postId) => setConfirmDeletePostId(postId);

  const deleteGroupPost = async (postId) => {
    setConfirmDeletePostId(null);

    try {
      const token = localStorage.getItem("studyshare_token");

      const response = await fetch(
        `${API_URL}/api/groups/${group._id}/posts/${postId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await response.json();

      if (!response.ok) {
        showToast(data.message || t("groupPage.postDeleteFailed"), "error");
        return;
      }

      setGroupPosts((prevPosts) =>
        prevPosts.filter((post) => post._id !== postId),
      );

      showToast(t("groupPage.postDeleted"));
    } catch (error) {
      console.error(error);
      showToast(t("common.connectionError"), "error");
    }
  };

  const handleLikeGroupPost = async (postId) => {
    try {
      const token = localStorage.getItem("studyshare_token");

      const response = await fetch(
        `${API_URL}/api/groups/${group._id}/posts/${postId}/like`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await response.json();

      if (!response.ok) {
        showToast(data.message || t("app.likeFailed"), "error");
        return;
      }

      setGroupPosts((prevPosts) =>
        prevPosts.map((post) =>
          post._id === data.post._id ? data.post : post,
        ),
      );
    } catch (error) {
      console.error(error);
      showToast(t("common.connectionError"), "error");
    }
  };

  const handleAddGroupPostComment = async ({ text, file }) => {
    if (!groupCommentsPost || !text.trim()) {
      return false;
    }

    try {
      const token = localStorage.getItem("studyshare_token");

      const formData = new FormData();
      formData.append("text", text.trim());

      if (file) {
        formData.append("file", file);
      }

      const response = await fetch(
        `${API_URL}/api/groups/${group._id}/posts/${groupCommentsPost._id}/comments`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        },
      );

      const data = await response.json();

      if (!response.ok) {
        showToast(data.message || t("groupPage.commentAddFailed"), "error");
        return false;
      }

      setGroupPosts((prevPosts) =>
        prevPosts.map((post) =>
          post._id === data.post._id ? data.post : post,
        ),
      );

      setGroupCommentsPost(data.post);
      showToast(t("app.commentAdded"));
      return true;
    } catch (error) {
      console.error(error);
      showToast(t("common.connectionError"), "error");
      return false;
    }
  };

  const handleDeleteGroupPostComment = async (commentId) => {
    if (!groupCommentsPost) {
      return;
    }

    try {
      const token = localStorage.getItem("studyshare_token");

      const response = await fetch(
        `${API_URL}/api/groups/${group._id}/posts/${groupCommentsPost._id}/comments/${commentId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await response.json();

      if (!response.ok) {
        showToast(data.message || t("app.commentDeleteFailed"), "error");
        return;
      }

      setGroupPosts((prevPosts) =>
        prevPosts.map((post) =>
          post._id === data.post._id ? data.post : post,
        ),
      );

      setGroupCommentsPost(data.post);

      showToast(t("app.commentDeleted"));
    } catch (error) {
      console.error(error);
      showToast(t("common.connectionError"), "error");
    }
  };

  const handleDownloadGroupCommentFile = async (
    postId,
    commentId,
    originalName,
  ) => {
    try {
      const token = localStorage.getItem("studyshare_token");

      const response = await fetch(
        `${API_URL}/api/groups/${group._id}/posts/${postId}/comments/${commentId}/download`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (!response.ok) {
        showToast(t("common.fileDownloadFailed"), "error");
        return;
      }

      const blob = await response.blob();
      const fileUrl = window.URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = fileUrl;
      link.download = originalName || "download";
      document.body.appendChild(link);
      link.click();

      link.remove();
      window.URL.revokeObjectURL(fileUrl);
    } catch (error) {
      console.error(error);
      showToast(t("common.connectionError"), "error");
    }
  };

  const handleDownloadGroupPostFile = async (postId, originalName) => {
    try {
      const token = localStorage.getItem("studyshare_token");

      const response = await fetch(
        `${API_URL}/api/groups/${group._id}/posts/${postId}/download`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (!response.ok) {
        showToast(t("common.fileDownloadFailed"), "error");
        return;
      }

      const blob = await response.blob();
      const fileUrl = window.URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = fileUrl;
      link.download = originalName || "download";
      document.body.appendChild(link);
      link.click();

      link.remove();
      window.URL.revokeObjectURL(fileUrl);
    } catch (error) {
      console.error(error);
      showToast(t("common.connectionError"), "error");
    }
  };

  return (
    <section className="group-page">
      <div className="group-page-card">
        <button
          type="button"
          className="group-back-btn"
          onClick={() => navigate("/groups")}
        >
          {t("groupPage.back")}
        </button>

        <div className="group-page-header">
          {group.university ? (
            <UniversityLogo
              university={{
                name: group.name,
                logo: group.avatar?.filePath?.startsWith("/logos/") ? group.avatar.filePath : "",
                photo: group.avatar?.filePath?.startsWith("/photos/") ? group.avatar.filePath : "",
              }}
              size="xl"
            />
          ) : (
            <div className="group-page-avatar">
              {group.avatar?.filePath ? (
                <img
                  src={`${API_URL}${group.avatar.filePath}`}
                  alt={group.name}
                />
              ) : (
                group.name?.[0] || "G"
              )}
            </div>
          )}

          <div>
            <h1>{group.name}</h1>
            <p>{group.description || t("groups.noDescription")}</p>

            {group.owner?.fullName && (
              <p className="group-page-owner">
                {t("groupPage.createdBy")}
                <UserLink user={group.owner} className="group-page-owner-link">
                  <Avatar user={group.owner} size={22} />
                  <strong>{group.owner.fullName}</strong>
                </UserLink>
                {group.owner.role === "admin" && (
                  <FiCheckCircle className="verified-icon" title={t("common.officialAccount")} />
                )}
              </p>
            )}

            <span className="group-page-badge">
              {group.university && t("groups.privacy.official")}
              {!group.university && group.privacy === "public" && t("groups.privacy.public")}
              {group.privacy === "friends" && t("groups.privacy.friends")}
              {group.privacy === "link" && t("groups.privacy.link")}
              {" • "}
              {plural(group.members?.length || 0, "member")}
            </span>

            {(group.canJoin || (isGroupMember && !isOwner) || canAdminDelete) && (
              <div className="group-page-membership">
                {group.canJoin && (
                  <button
                    type="button"
                    className="group-join-btn"
                    disabled={membershipBusy}
                    onClick={() => changeMembership("join")}
                  >
                    {membershipBusy ? t("groupPage.joining") : t("groupPage.join")}
                  </button>
                )}

                {isGroupMember && !isOwner && (
                  <button
                    type="button"
                    className="leave-group-btn"
                    disabled={membershipBusy}
                    onClick={() => setLeaveModalOpen(true)}
                  >
                    {t("groupPage.leave")}
                  </button>
                )}

                {canAdminDelete && (
                  <button
                    type="button"
                    className="delete-group-btn"
                    onClick={() => setDeleteGroupModalOpen(true)}
                  >
                    {t("groupPage.delete")}
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {group.privacy === "link" && group.inviteCode && isOwner && (
          <div className="group-page-invite">
            <input
              type="text"
              value={`${window.location.origin}/groups/invite/${group.inviteCode}`}
              readOnly
            />

            <button
              type="button"
              onClick={async (event) => {
                event.stopPropagation();

                await navigator.clipboard.writeText(
                  `${window.location.origin}/groups/invite/${group.inviteCode}`,
                );

                showToast(t("groups.linkCopied"));
              }}
            >
              {t("groups.copy")}
            </button>
          </div>
        )}

        <GroupMembersSection
          group={group}
          setAddMembersModalOpen={setAddMembersModalOpen}
          setGroupPageActionModal={setGroupPageActionModal}
          isOwner={isOwner}
          ownerId={ownerId}
          loadFriendsForGroup={loadFriendsForGroup}
          friendIds={new Set(groupFriends.map((friend) => String(friend._id || friend.id)))}
        />

        <GroupPostsSection
          user={user}
          groupPosts={groupPosts}
          setGroupPostModalOpen={setGroupPostModalOpen}
          setGroupCommentsPost={setGroupCommentsPost}
          isOwner={canModerate}
          canPost={isGroupMember || isOwner}
          handleDeleteGroupPost={handleDeleteGroupPost}
          handleLikeGroupPost={handleLikeGroupPost}
          handleDownloadGroupPostFile={handleDownloadGroupPostFile}
        />
      </div>

      {addMembersModalOpen && (
        <AddMembersModal
          group={group}
          setAddMembersModalOpen={setAddMembersModalOpen}
          groupFriends={groupFriends}
          selectedGroupMembers={selectedGroupMembers}
          setSelectedGroupMembers={setSelectedGroupMembers}
          handleAddGroupMembers={handleAddGroupMembers}
        />
      )}

      {groupPostModalOpen && (
        <CreateGroupPostModal
          setGroupPostModalOpen={setGroupPostModalOpen}
          newGroupPost={newGroupPost}
          setNewGroupPost={setNewGroupPost}
          handleCreateGroupPost={handleCreateGroupPost}
        />
      )}

      {groupCommentsPost && (
        <CommentsModal
          postTitle={groupCommentsPost.title}
          comments={groupCommentsPost.comments}
          highlightId={groupCommentsPost.highlightId}
          user={user}
          allowReplies={false}
          canDelete={(item) => canModerate || isAuthor(item, user)}
          onClose={() => setGroupCommentsPost(null)}
          onAddComment={handleAddGroupPostComment}
          onDeleteComment={handleDeleteGroupPostComment}
          onDownloadFile={(item) =>
            handleDownloadGroupCommentFile(
              groupCommentsPost._id,
              item._id,
              item.file.originalName,
            )
          }
        />
      )}

      {confirmDeletePostId && (
        <ConfirmModal
          title={t("groupPage.deletePostTitle")}
          message={t("groupPage.deletePostText")}
          confirmLabel={t("common.delete")}
          onCancel={() => setConfirmDeletePostId(null)}
          onConfirm={() => deleteGroupPost(confirmDeletePostId)}
        />
      )}

      {deleteGroupModalOpen && (
        <ConfirmModal
          title={t("groups.deleteTitle")}
          message={t("groupPage.deleteGroupText", { name: group.name })}
          confirmLabel={t("common.delete")}
          onCancel={() => setDeleteGroupModalOpen(false)}
          onConfirm={deleteGroup}
        />
      )}

      {leaveModalOpen && (
        <ConfirmModal
          title={t("groups.leaveTitle")}
          message={t("groupPage.leaveText", { name: group.name })}
          confirmLabel={t("groups.leave")}
          confirmClassName="confirm-leave-btn"
          onCancel={() => setLeaveModalOpen(false)}
          onConfirm={() => {
            setLeaveModalOpen(false);
            changeMembership("leave");
          }}
        />
      )}

      {groupPageActionModal && (
        <GroupPageActionModal
          groupPageActionModal={groupPageActionModal}
          setGroupPageActionModal={setGroupPageActionModal}
          handleRemoveGroupMember={handleRemoveGroupMember}
        />
      )}
    </section>
  );
}

export default GroupPage;
