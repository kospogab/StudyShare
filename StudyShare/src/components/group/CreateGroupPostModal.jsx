import { useT } from "../../i18n/useLanguage";
function CreateGroupPostModal({
  setGroupPostModalOpen,
  newGroupPost,
  setNewGroupPost,
  handleCreateGroupPost,
}) {
  const t = useT();
  return (
    <div className="modal-overlay">
      <div className="auth-modal group-modal">
        <button
          className="modal-close"
          onClick={() => setGroupPostModalOpen(false)}
        >
          ×
        </button>

        <h2>{t("groupPage.newPostTitle")}</h2>
        <p>{t("groupPage.newPostSubtitle")}</p>

        <form onSubmit={handleCreateGroupPost}>
          <label>{t("groupPage.postTitle")}</label>
          <input
            type="text"
            value={newGroupPost.title}
            maxLength={340}
            onChange={(event) =>
              setNewGroupPost({
                ...newGroupPost,
                title: event.target.value,
              })
            }
          />

          <p className="form-hint">
            {t("groupPage.charCounter", { count: newGroupPost.title.length, max: 340 })}
          </p>

          <label>{t("groupPage.content")}</label>
          <textarea
            value={newGroupPost.content}
            maxLength={340}
            onChange={(event) =>
              setNewGroupPost({
                ...newGroupPost,
                content: event.target.value,
              })
            }
          />

          <p className="form-hint">
            {t("groupPage.charCounter", { count: newGroupPost.content.length, max: 340 })}
          </p>

          <label>{t("groupPage.attachment")}</label>

          <div className="file-upload-box">
            <label className="file-upload-btn" htmlFor="group-post-file">
              {t("groupPage.chooseFile")}
            </label>

            <span className="file-upload-name">
              {newGroupPost.file
                ? newGroupPost.file.name
                : t("groupForm.noFile")}
            </span>

            <input
              id="group-post-file"
              type="file"
              accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.jpg,.jpeg,.png,.txt,.zip"
              onChange={(event) =>
                setNewGroupPost({
                  ...newGroupPost,
                  file: event.target.files[0],
                })
              }
            />
          </div>

          <button type="submit" className="auth-submit-btn">
            {t("groupPage.publishPost")}
          </button>
        </form>
      </div>
    </div>
  );
}

export default CreateGroupPostModal;
