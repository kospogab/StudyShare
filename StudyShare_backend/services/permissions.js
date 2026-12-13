const isAdmin = (user) => user?.role === "admin";

const isSameUser = (id, user) => Boolean(id && user?._id) && id.toString() === user._id.toString();

const canModerate = (user, ...ownerIds) => isAdmin(user) || ownerIds.some((id) => isSameUser(id, user));

module.exports = { isAdmin, isSameUser, canModerate };
