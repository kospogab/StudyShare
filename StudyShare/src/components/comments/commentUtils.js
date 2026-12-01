const authorId = (item) => item?.author?._id || item?.author?.id || null;

// Two messages in a row from the same person, written within 10 minutes,
// are shown as one block (avatar and name only once).
export const isSameAuthor = (previous, current) => {
  if (!previous || !current) return false;
  if (!authorId(previous) || authorId(previous) !== authorId(current)) return false;

  const gap = new Date(current.createdAt) - new Date(previous.createdAt);
  return Number.isFinite(gap) && gap >= 0 && gap < 10 * 60 * 1000;
};

export const isAuthor = (item, user) => {
  const userId = user?.id || user?._id;
  return Boolean(userId) && authorId(item) === userId;
};
