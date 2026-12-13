import { API_URL } from "../../config";
import { useT } from "../../i18n/useLanguage";
import { friendsInGroup } from "../../utils/friendsInGroup";

const idOf = (value) => (value?._id || value?.id || value || "").toString();

const firstName = (person) => (person?.fullName || "").trim().split(/\s+/)[0];

function FriendsInGroup({ group, friends }) {
  const t = useT();
  const here = friendsInGroup(group, friends);

  if (here.length === 0) return null;

  const [first, second] = here.map(firstName);
  const text =
    here.length === 1
      ? t("groups.friendsHere.one", { name: first })
      : here.length === 2
        ? t("groups.friendsHere.two", { a: first, b: second })
        : t("groups.friendsHere.more", { a: first, b: second, n: here.length - 2 });

  return (
    <div className="group-friends" title={here.map((friend) => friend.fullName).join(", ")}>
      <div className="group-friends-avatars" aria-hidden="true">
        {here.slice(0, 3).map((friend) =>
          friend.avatar?.filePath ? (
            <img key={idOf(friend)} src={`${API_URL}${friend.avatar.filePath}`} alt="" />
          ) : (
            <b key={idOf(friend)}>{friend.fullName?.[0] || "S"}</b>
          ),
        )}
      </div>
      <em>{text}</em>
    </div>
  );
}

export default FriendsInGroup;
