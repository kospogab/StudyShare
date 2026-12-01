import { API_URL } from "../../config";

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
  return (
    <div className="profile-tab-content">
      <h2>Friends</h2>
      <p>Search students by name and add them to your friends list.</p>

      <div className="profile-search-box">
        <input
          type="text"
          placeholder="Search users by name..."
          value={friendSearchQuery}
          onChange={(event) => setFriendSearchQuery(event.target.value)}
        />
        <button type="button" onClick={handleSearchUsers}>
          Search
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
                <div className="friend-avatar">
                  {foundUser.avatar?.filePath ? (
                    <img
                      src={`${API_URL}${foundUser.avatar.filePath}`}
                      alt={foundUser.fullName}
                    />
                  ) : (
                    foundUser.fullName?.[0] || "S"
                  )}
                </div>

                <div className="friend-info">
                  <h3>{foundUser.fullName}</h3>
                  <p>
                    {foundUser.university || "University"} •{" "}
                    {foundUser.fieldOfStudy || "Field of study"}
                  </p>
                </div>

                <button
                  type="button"
                  disabled={alreadyFriend || requestSent}
                  onClick={() => handleSendFriendRequest(foundUser._id)}
                >
                  {alreadyFriend
                    ? "Friend"
                    : requestSent
                      ? "Request sent"
                      : "Add friend"}
                </button>
              </div>
            );
          })}
        </div>
      )}

      {friendRequestsReceived.length > 0 && (
        <>
          <h3 className="friends-section-title">Friend requests</h3>

          <div className="friends-list">
            {friendRequestsReceived.map((requestUser) => (
              <div
                className="friend-card"
                key={requestUser._id || requestUser.id}
              >
                <div className="friend-avatar">
                  {requestUser.avatar?.filePath ? (
                    <img
                      src={`${API_URL}${requestUser.avatar.filePath}`}
                      alt={requestUser.fullName}
                    />
                  ) : (
                    requestUser.fullName?.[0] || "S"
                  )}
                </div>

                <div className="friend-info">
                  <h3>{requestUser.fullName}</h3>
                  <p>
                    {requestUser.university || "University"} •{" "}
                    {requestUser.fieldOfStudy || "Field of study"}
                  </p>
                </div>

                <div className="friend-request-actions">
                  <button
                    type="button"
                    onClick={() =>
                      handleAcceptFriendRequest(requestUser._id)
                    }
                  >
                    Accept
                  </button>

                  <button
                    type="button"
                    className="decline-request-btn"
                    onClick={() =>
                      handleDeclineFriendRequest(requestUser._id)
                    }
                  >
                    Decline
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      <h3 className="friends-section-title">My friends</h3>

      {friends.length > 0 ? (
        <div className="friends-list">
          {friends.map((friend) => (
            <div className="friend-card" key={friend._id || friend.id}>
              <div className="friend-avatar">
                {friend.avatar?.filePath ? (
                  <img
                    src={`${API_URL}${friend.avatar.filePath}`}
                    alt={friend.fullName}
                  />
                ) : (
                  friend.fullName?.[0] || "S"
                )}
              </div>

              <div className="friend-info">
                <h3>{friend.fullName}</h3>
                <p>
                  {friend.university || "University"} •{" "}
                  {friend.fieldOfStudy || "Field of study"}
                </p>
              </div>
              <button
                type="button"
                className="remove-friend-btn"
                onClick={() =>
                  handleRemoveFriend(friend._id || friend.id)
                }
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="profile-empty-state">No friends added yet.</div>
      )}
    </div>
  );
}

export default FriendsTab;
