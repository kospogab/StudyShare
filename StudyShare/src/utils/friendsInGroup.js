const idOf = (value) => (value?._id || value?.id || value || "").toString();

export const friendsInGroup = (group, friends) => {
  const memberIds = new Set((group?.members || []).map(idOf));
  return (friends || []).filter((friend) => memberIds.has(idOf(friend)));
};
