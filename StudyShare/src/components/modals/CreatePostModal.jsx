function CreatePostModal({
  setPostModalOpen,
  newPost,
  setNewPost,
  handleCreatePost,
}) {
  return (
    <div className="modal-overlay">
      <div className="auth-modal create-post-modal">
        <button
          className="modal-close"
          onClick={() => setPostModalOpen(false)}
        >
          ×
        </button>

        <h2>Create post</h2>
        <p>Share a question, note, or study tip with your community.</p>

        <form onSubmit={handleCreatePost}>
          <label>Post title</label>
          <input
            type="text"
            placeholder="Example: Does anyone have database notes?"
            value={newPost.title}
            maxLength={200}
            onChange={(event) =>
              setNewPost({ ...newPost, title: event.target.value })
            }
          />
          <p className="form-hint">{newPost.title.length}/200 characters</p>

          <label>Content</label>
          <textarea
            placeholder="Write your post..."
            value={newPost.content}
            maxLength={240}
            onChange={(event) =>
              setNewPost({ ...newPost, content: event.target.value })
            }
          />
          <p className="form-hint">
            {newPost.content.length}/240 characters
          </p>

          <label>Category</label>

          <div className="custom-select">
            <button
              type="button"
              className="custom-select-btn"
              onClick={() =>
                setNewPost({
                  ...newPost,
                  categoryOpen: !newPost.categoryOpen,
                })
              }
            >
              {newPost.category === "question" && "Question"}
              {newPost.category === "exam" && "Exam tips"}
              {newPost.category === "notes" && "Notes"}

              <span>⌄</span>
            </button>

            {newPost.categoryOpen && (
              <div className="custom-select-menu">
                <button
                  type="button"
                  onClick={() =>
                    setNewPost({
                      ...newPost,
                      category: "question",
                      categoryOpen: false,
                    })
                  }
                >
                  Question
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setNewPost({
                      ...newPost,
                      category: "exam",
                      categoryOpen: false,
                    })
                  }
                >
                  Exam tips
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setNewPost({
                      ...newPost,
                      category: "notes",
                      categoryOpen: false,
                    })
                  }
                >
                  Notes
                </button>
              </div>
            )}
          </div>

          <label>Tags</label>
          <input
            type="text"
            placeholder="informatyka, математика, zarządzanie"
            value={newPost.tags}
            onChange={(event) => {
              let value = event.target.value;

              value = value.toLowerCase();

              value = value.replace(/[^\p{L}\p{N},\s#]/gu, "");

              const tags = value.split(",").map((tag) => tag.trim());
              const realTags = tags.filter((tag) => tag.length > 0);

              const hasTooManyTags = realTags.length > 8;
              const hasTooLongTag = realTags.some((tag) => {
                const cleanTag = tag.startsWith("#") ? tag.slice(1) : tag;
                return cleanTag.length > 15;
              });

              if (hasTooManyTags || hasTooLongTag) {
                return;
              }

              setNewPost({ ...newPost, tags: value });
            }}
          />
          <p className="form-hint">Maximum 8 tags, 15 characters each.</p>

          <label>Attachment</label>

          <div className="file-upload-box">
            <label className="file-upload-btn" htmlFor="post-file">
              Choose file
            </label>

            <span className="file-upload-name">
              {newPost.file ? newPost.file.name : "No file selected"}
            </span>

            <input
              id="post-file"
              type="file"
              accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.jpg,.jpeg,.png,.txt,.zip"
              onChange={(event) =>
                setNewPost({ ...newPost, file: event.target.files[0] })
              }
            />
          </div>

          <button type="submit" className="auth-submit-btn">
            Publish post
          </button>
        </form>
      </div>
    </div>
  );
}

export default CreatePostModal;
