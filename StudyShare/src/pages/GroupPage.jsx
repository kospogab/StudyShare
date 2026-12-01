import { useParams, useNavigate } from "react-router-dom";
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

function GroupPage({ user, setActiveModal, showToast }) {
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
          showToast(data.message || "Could not load group", "error");
          navigate("/profile");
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

        if (postsResponse.ok) {
          setGroupPosts(postsData);
        }
      } catch (error) {
        console.error(error);
        showToast("Server connection error. Check if backend is running.", "error");
      } finally {
        setGroupLoading(false);
      }
    };

    fetchGroup();
  }, [groupId, user?.id, setActiveModal, navigate, showToast]);

  if (groupLoading) {
    return (
      <section className="group-page">
        <div className="profile-card">
          <h1>Loading group...</h1>
        </div>
      </section>
    );
  }

  if (!group) {
    return null;
  }

  const isOwner = group.owner?._id === user?.id || group.owner?.id === user?.id;
  const ownerId = (group.owner?._id || group.owner?.id || "").toString();

  const handleCreateGroupPost = async (event) => {
    event.preventDefault();

    if (!newGroupPost.title.trim() || !newGroupPost.content.trim()) {
      showToast("Please enter title and content.", "error");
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
        showToast(data.message || "Group post create failed", "error");
        return;
      }

      setGroupPosts((prevPosts) => [data.post, ...prevPosts]);

      setNewGroupPost({
        title: "",
        content: "",
        file: null,
      });

      setGroupPostModalOpen(false);

      showToast("Group post created successfully!");
    } catch (error) {
      console.error(error);
      showToast("Server connection error. Check if backend is running.", "error");
    }
  };

  const handleAddGroupMembers = async (event) => {
    event.preventDefault();

    if (selectedGroupMembers.length === 0) {
      showToast("Select at least one friend.", "error");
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
        showToast(data.message || "Members invite failed", "error");
        return;
      }

      setGroup(data.group);
      setAddMembersModalOpen(false);
      setSelectedGroupMembers([]);

      showToast("Members invited successfully!", "success");
    } catch (error) {
      console.error(error);
      showToast(
        "Server connection error. Check if backend is running.",
        "error",
      );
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
        showToast(data.message || "Member remove failed", "error");
        return;
      }

      setGroup(data.group);

      showToast("Member removed successfully!");
    } catch (error) {
      console.error(error);
      showToast("Server connection error. Check if backend is running.", "error");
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

  // the "Delete" button only opens the confirmation window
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
        showToast(data.message || "Group post delete failed", "error");
        return;
      }

      setGroupPosts((prevPosts) =>
        prevPosts.filter((post) => post._id !== postId),
      );

      showToast("Group post deleted successfully!");
    } catch (error) {
      console.error(error);
      showToast("Server connection error. Check if backend is running.", "error");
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
        showToast(data.message || "Like failed", "error");
        return;
      }

      setGroupPosts((prevPosts) =>
        prevPosts.map((post) =>
          post._id === data.post._id ? data.post : post,
        ),
      );
    } catch (error) {
      console.error(error);
      showToast("Server connection error. Check if backend is running.", "error");
    }
  };

  // returns true on success so the comment field can clear itself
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
        showToast(data.message || "Comment add failed", "error");
        return false;
      }

      setGroupPosts((prevPosts) =>
        prevPosts.map((post) =>
          post._id === data.post._id ? data.post : post,
        ),
      );

      setGroupCommentsPost(data.post);
      showToast("Comment added successfully!");
      return true;
    } catch (error) {
      console.error(error);
      showToast("Server connection error. Check if backend is running.", "error");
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
        showToast(data.message || "Comment delete failed", "error");
        return;
      }

      setGroupPosts((prevPosts) =>
        prevPosts.map((post) =>
          post._id === data.post._id ? data.post : post,
        ),
      );

      setGroupCommentsPost(data.post);

      showToast("Comment deleted successfully!");
    } catch (error) {
      console.error(error);
      showToast("Server connection error. Check if backend is running.", "error");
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
        showToast("File download failed", "error");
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
      showToast("Server connection error. Check if backend is running.", "error");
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
        showToast("File download failed", "error");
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
      showToast("Server connection error. Check if backend is running.", "error");
    }
  };

  return (
    <section className="group-page">
      <div className="group-page-card">
        <button
          type="button"
          className="group-back-btn"
          onClick={() => navigate("/profile?tab=groups")}
        >
          ← Back to groups
        </button>

        <div className="group-page-header">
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

          <div>
            <h1>{group.name}</h1>
            <p>{group.description || "No description"}</p>

            <span className="group-page-badge">
              {group.privacy === "public" && "Public"}
              {group.privacy === "friends" && "Friends only"}
              {group.privacy === "link" && "Link only"}
              {" • "}
              {plural(group.members?.length || 0, "member")}
            </span>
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

                showToast("Invite link copied!");
              }}
            >
              Copy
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
        />

        <GroupPostsSection
          user={user}
          groupPosts={groupPosts}
          setGroupPostModalOpen={setGroupPostModalOpen}
          setGroupCommentsPost={setGroupCommentsPost}
          isOwner={isOwner}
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
          user={user}
          allowReplies={false}
          canDelete={(item) => isOwner || isAuthor(item, user)}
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
          title="Delete group post?"
          message="This post and its comments will be removed for all members."
          confirmLabel="Delete"
          onCancel={() => setConfirmDeletePostId(null)}
          onConfirm={() => deleteGroupPost(confirmDeletePostId)}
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
