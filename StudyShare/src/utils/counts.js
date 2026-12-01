// "1 comment", "2 comments", "0 likes" ...
export const plural = (count, word, pluralWord = `${word}s`) =>
  `${count} ${count === 1 ? word : pluralWord}`;

// comments + replies, counted from the data itself (same number as in the comments window)
export const countComments = (post) =>
  Array.isArray(post?.comments)
    ? post.comments.reduce((sum, comment) => sum + 1 + (comment.replies?.length || 0), 0)
    : post?.commentsCount || 0;

export const countLikes = (post) =>
  Array.isArray(post?.likedBy) ? post.likedBy.length : post?.likes || 0;
