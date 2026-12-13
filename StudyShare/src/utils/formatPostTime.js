import { getLocale, translate } from "../i18n";

export const formatPostTime = (date, currentTime = Date.now()) => {
  if (!date) return translate("time.justNow");

  const postDate = new Date(date);
  const now = new Date(currentTime);

  const diffMs = now - postDate;
  const diffSeconds = Math.floor(diffMs / 1000);
  const diffMinutes = Math.floor(diffSeconds / 60);
  const diffHours = Math.floor(diffMinutes / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffSeconds < 120) {
    return translate("time.justNow");
  }

  if (diffMinutes < 60) {
    return translate("time.minutesAgo", { n: diffMinutes });
  }

  if (diffHours < 24) {
    return translate("time.hoursAgo", { n: diffHours });
  }

  if (diffDays < 7) {
    return translate("time.daysAgo", { n: diffDays });
  }

  return postDate.toLocaleDateString(getLocale());
};
