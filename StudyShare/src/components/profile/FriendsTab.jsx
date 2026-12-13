import { API_URL } from "../../config";
import { formatStudyMeta } from "../../utils/studyLevels";
import UserLink from "../UserLink";
import { useT } from "../../i18n/useLanguage";

function FriendsTab({
  friendSearchQuery,
  setFriendSearchQuery,
  friendSearchResults,
  friends,
  friendRequestsReceived,
  friendRequestsSent,
  handleAcceptFriendRequest,
  handleRemoveFriend,
  handleDeclineFriendRequest,
  handleSearchUsers,
  handleSendFriendRequest,
}) {
  const t = useT();
  return (
    <div className="profile-tab-content">
      <h2>{t("friends.title")}</h2>
      <p>{t("friends.subtitle")}</p>

      <div className="profile-search-box">
        <input
          type="text"
          placeholder={t("friends.searchPlaceholder")}
          value={friendSearchQuery}
          onChange={(event) => setFriendSearchQuery(event.target.value)}
        />
        <button type="button" onClick={handleSearchUsers}>
          {t("friends.search")}
        </button>
      </div>

      {friendSearchResults.length > 0 && (
        <div className="friends-list">
          {friendSearchResults.map((foundUser) => {
            const alreadyFriend = friends.some(
              (friend) =>
                friend._id === foundUser._id ||
                friend.id === foundUser._id,
            );

            const requestSent = friendRequestsSent.some(
              (request) =>
                request._id === foundUser._id ||
                request.id === foundUser._id,
            );

            return (
              <div className="friend-card" key={foundUser._id}>
                <UserLink user={foundUser} className="friend-avatar">
                  {foundUser.avatar?.filePath ? (
                    <img
                      src={`${API_URL}${foundUser.avatar.filePath}`}
                      alt={foundUser.fullName}
                    />
                  ) : (
                    foundUser.fullName?.[0] || "S"
                  )}
                </UserLink>

                <div className="friend-info">
                  <h3><UserLink user={foundUser}>{foundUser.fullName}</UserLink></h3>
                  <p>
                    {foundUser.university || t("common.university")} •{" "}
                    {formatStudyMeta(foundUser)}
                  </p>
                </div>

                <button
                  type="button"
                  disabled={alreadyFriend || requestSent}
                  onClick={() => handleSendFriendRequest(foundUser._id)}
                >
                  {alreadyFriend
                    ? t("friends.friend")
                    : requestSent
                      ? t("friends.requestSent")
                      : t("friends.addFriend")}
                </button>
              </div>
            );
          })}
        </div>
      )}

      {friendRequestsReceived.length > 0 && (
        <>
          <h3 className="friends-section-title">{t("friends.requests")}</h3>

          <div className="friends-list">
            {friendRequestsReceived.map((requestUser) => (
              <div
                className="friend-card"
                key={requestUser._id || requestUser.id}
              >
                <UserLink user={requestUser} className="friend-avatar">
                  {requestUser.avatar?.filePath ? (
                    <img
                      src={`${API_URL}${requestUser.avatar.filePath}`}
                      alt={requestUser.fullName}
                    />
                  ) : (
                    requestUser.fullName?.[0] || "S"
                  )}
                </UserLink>

                <div className="friend-info">
                  <h3><UserLink user={requestUser}>{requestUser.fullName}</UserLink></h3>
                  <p>
                    {requestUser.university || t("common.university")} •{" "}
                    {formatStudyMeta(requestUser)}
                  </p>
                </div>

                <div className="friend-request-actions">
                  <button
                    type="button"
                    onClick={() =>
                      handleAcceptFriendRequest(requestUser._id)
                    }
                  >
                    {t("friends.accept")}
                  </button>

                  <button
                    type="button"
                    className="decline-request-btn"
                    onClick={() =>
                      handleDeclineFriendRequest(requestUser._id)
                    }
                  >
                    {t("friends.decline")}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      <h3 className="friends-section-title">{t("friends.myFriends")}</h3>

      {friends.length > 0 ? (
        <div className="friends-list">
          {friends.map((friend) => (
            <div className="friend-card" key={friend._id || friend.id}>
              <UserLink user={friend} className="friend-avatar">
                {friend.avatar?.filePath ? (
                  <img
                    src={`${API_URL}${friend.avatar.filePath}`}
                    alt={friend.fullName}
                  />
                ) : (
                  friend.fullName?.[0] || "S"
                )}
              </UserLink>

              <div className="friend-info">
                <h3><UserLink user={friend}>{friend.fullName}</UserLink></h3>
                <p>
                  {friend.university || t("common.university")} •{" "}
                  {formatStudyMeta(friend)}
                </p>
              </div>
              <button
                type="button"
                className="remove-friend-btn"
                onClick={() =>
                  handleRemoveFriend(friend._id || friend.id)
                }
              >
                {t("friends.remove")}
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="profile-empty-state">{t("friends.empty")}</div>
      )}
    </div>
  );
}

export default FriendsTab;
