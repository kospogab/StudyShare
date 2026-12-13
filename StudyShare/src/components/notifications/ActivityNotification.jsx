import Avatar from "../Avatar";
import { formatPostTime } from "../../utils/formatPostTime";
import { useT } from "../../i18n/useLanguage";

const ACTION_KEYS = { post_comment: true, post_reply: true, comment_reply: true, group_post_comment: true };

function ActivityNotification({ notification, onOpen }) {
  const t = useT();
  const title = notification.post?.title || notification.groupPost?.title || "";

  return (
    <button
      type="button"
      className={`notification-item notification-activity ${notification.read ? "" : "unread"}`}
      onClick={() => onOpen(notification)}
    >
      <Avatar user={notification.actor} size={34} />

      <div className="notification-activity-body">
        <p className="notification-activity-title">
          <strong>{notification.actor?.fullName || t("common.deletedUser")}</strong>{" "}
          {t(`notifications.actions.${notification.type in ACTION_KEYS ? notification.type : "default"}`)}
        </p>

        {notification.text && <p className="notification-activity-text">“{notification.text}”</p>}

        <p className="notification-activity-meta">
          {formatPostTime(notification.createdAt)}
          {title && ` · ${title}`}
          {notification.group?.name && ` · ${notification.group.name}`}
        </p>
      </div>

      {!notification.read && <span className="notification-unread-dot" aria-label={t("common.new")} />}
    </button>
  );
}

export default ActivityNotification;
