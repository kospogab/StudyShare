import { translate } from "../i18n";

export const plural = (count, word) => translate(`counts.${word}`, { count });

export const countComments = (post) =>
  Array.isArray(post?.comments)
    ? post.comments.reduce((sum, comment) => sum + 1 + (comment.replies?.length || 0), 0)
    : post?.commentsCount || 0;

export const countLikes = (post) =>
  Array.isArray(post?.likedBy) ? post.likedBy.length : post?.likes || 0;
