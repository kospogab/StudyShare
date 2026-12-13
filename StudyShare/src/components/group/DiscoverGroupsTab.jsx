import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FiSearch } from "react-icons/fi";
import { API_URL } from "../../config";
import { plural } from "../../utils/counts";
import { useT } from "../../i18n/useLanguage";
import FriendsInGroup from "./FriendsInGroup";
import { friendsInGroup } from "../../utils/friendsInGroup";

const idOf = (value) => (value?._id || value?.id || value || "").toString();

function DiscoverGroupsTab({ user, myGroupIds, onJoin, friends }) {
  const t = useT();
  const navigate = useNavigate();
  const [universityGroups, setUniversityGroups] = useState([]);
  const [publicGroups, setPublicGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [joiningId, setJoiningId] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const headers = { Authorization: `Bearer ${localStorage.getItem("studyshare_token")}` };
        const [universityResponse, publicResponse] = await Promise.all([
          fetch(`${API_URL}/api/groups/my-universities`, { headers }),
          fetch(`${API_URL}/api/groups/public`),
        ]);

        if (universityResponse.ok) {
          const data = await universityResponse.json();
          setUniversityGroups(data.groups || []);
        }

        if (publicResponse.ok) {
          setPublicGroups(await publicResponse.json());
        }
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [user?.id]);

  const search = query.trim().toLowerCase();

  const sections = useMemo(() => {
    const notJoined = (group) => !myGroupIds.has(idOf(group));
    const matches = (group) =>
      !search || `${group.name} ${group.description || ""}`.toLowerCase().includes(search);

    const hasFriends = (group) => friendsInGroup(group, friends).length > 0;
    const withoutFriends = (group) => !hasFriends(group);
    const all = [...universityGroups, ...publicGroups].filter(
      (group, index, list) => list.findIndex((other) => idOf(other) === idOf(group)) === index,
    );

    return [
      {
        key: "friends",
        title: t("groups.discover.friendsTitle"),
        hint: t("groups.discover.friendsHint"),
        groups: all
          .filter(notJoined)
          .filter(matches)
          .filter(hasFriends)
          .sort((a, b) => friendsInGroup(b, friends).length - friendsInGroup(a, friends).length),
      },
      {
        key: "university",
        title: t("groups.discover.universitiesTitle"),
        hint: t("groups.discover.universitiesHint"),
        groups: universityGroups.filter(notJoined).filter(matches).filter(withoutFriends),
      },
      {
        key: "public",
        title: t("groups.discover.publicTitle"),
        hint: t("groups.discover.publicHint"),
        groups: publicGroups.filter(notJoined).filter(matches).filter(withoutFriends),
      },
    ];
  }, [universityGroups, publicGroups, myGroupIds, search, t, friends]);

  const join = async (group) => {
    setJoiningId(group._id);
    await onJoin(group);
    setJoiningId(null);
  };

  const total = sections.reduce((sum, section) => sum + section.groups.length, 0);

  return (
    <div className="profile-tab-content discover-groups">
      <label className="discover-search">
        <FiSearch />
        <input
          type="text"
          placeholder={t("groups.discover.search")}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </label>

      {loading ? (
        <div className="profile-empty-state">{t("groups.loading")}</div>
      ) : total === 0 ? (
        <div className="profile-empty-state">
          {search ? t("groups.discover.noMatch") : t("groups.discover.allJoined")}
        </div>
      ) : (
        sections
          .filter((section) => section.groups.length > 0)
          .map((section) => (
            <section className="discover-section" key={section.key}>
              <div className="discover-section-title">
                <h3>{section.title}</h3>
                <p>{section.hint}</p>
              </div>

              <div className="groups-list">
                {section.groups.map((group) => (
                  <div className="group-card" key={group._id} onClick={() => navigate(`/groups/${group._id}`)}>
                    <div className="group-avatar">
                      {group.avatar?.filePath ? (
                        <img src={`${API_URL}${group.avatar.filePath}`} alt={group.name} />
                      ) : (
                        group.name?.[0] || "G"
                      )}
                    </div>

                    <div className="group-info">
                      <h3>{group.name}</h3>
                      <p>{group.description || t("groups.noDescription")}</p>
                      <span>
                        {group.university
                          ? t("groups.privacy.official")
                          : t("groups.discover.by", { name: group.owner?.fullName || t("common.deletedUser") })}
                        {" • "}
                        {plural(group.members?.length || 0, "member")}
                      </span>
                      <FriendsInGroup group={group} friends={friends} />
                    </div>

                    <button
                      type="button"
                      className="group-join-btn"
                      disabled={joiningId === group._id}
                      onClick={(event) => {
                        event.stopPropagation();
                        join(group);
                      }}
                    >
                      {joiningId === group._id ? t("groups.discover.joining") : t("groups.discover.join")}
                    </button>
                  </div>
                ))}
              </div>
            </section>
          ))
      )}
    </div>
  );
}

export default DiscoverGroupsTab;
