import { useEffect, useRef, useState } from "react";
import { FiHelpCircle, FiClipboard, FiFileText, FiUploadCloud, FiFile, FiX } from "react-icons/fi";
import Avatar from "../Avatar";
import { POPULAR_TOPICS } from "../../data/popularTopics";
import { emptyPost } from "../../utils/posts";

const TITLE_LIMIT = 200;
const CONTENT_LIMIT = 240;
const MAX_TAGS = 8;
const TAG_LIMIT = 15;
const MAX_FILE_SIZE = 10 * 1024 * 1024;
const FILE_TYPES = [".pdf", ".doc", ".docx", ".ppt", ".pptx", ".xls", ".xlsx", ".jpg", ".jpeg", ".png", ".txt", ".zip"];

const CATEGORIES = [
  {
    id: "question",
    label: "Question",
    hint: "Ask for help or advice",
    icon: <FiHelpCircle />,
    title: "Does anyone have notes from Databases?",
    content: "Describe what you need help with. Mention the course and what you already tried.",
  },
  {
    id: "exam",
    label: "Exam tips",
    hint: "Help others pass a test",
    icon: <FiClipboard />,
    title: "How I passed Statistics on the first try",
    content: "What should people focus on? Which materials helped and which mistakes to avoid?",
  },
  {
    id: "notes",
    label: "Notes",
    hint: "Share lecture notes or summaries",
    icon: <FiFileText />,
    title: "Microeconomics lecture notes, weeks 1-5",
    content: "What do these notes cover? Add the course name and attach the file below.",
  },
];

const cleanTag = (text) => text.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "").slice(0, TAG_LIMIT);

const formatSize = (bytes) =>
  bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`;

function CreatePostModal({ user, setPostModalOpen, newPost, setNewPost, handleCreatePost }) {
  const [tagInput, setTagInput] = useState("");
  const [fileError, setFileError] = useState("");
  const [dragging, setDragging] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const titleRef = useRef(null);

  const category = CATEGORIES.find((item) => item.id === newPost.category) || CATEGORIES[0];
  const tags = newPost.tags;
  const canPublish = newPost.title.trim() && newPost.content.trim() && !publishing;

  const close = () => {
    setNewPost(emptyPost());
    setPostModalOpen(false);
  };

  useEffect(() => {
    titleRef.current?.focus();
    const onKey = (event) => {
      if (event.key !== "Escape") return;
      setNewPost(emptyPost());
      setPostModalOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [setNewPost, setPostModalOpen]);

  const update = (changes) => setNewPost({ ...newPost, ...changes });

  const addTag = (text) => {
    const tag = cleanTag(text);
    setTagInput("");
    if (!tag || tags.length >= MAX_TAGS || tags.includes(`#${tag}`)) return;
    update({ tags: [...tags, `#${tag}`] });
  };

  const removeTag = (tag) => update({ tags: tags.filter((item) => item !== tag) });

  const handleTagKey = (event) => {
    if (["Enter", ",", " "].includes(event.key)) {
      event.preventDefault();
      addTag(tagInput);
    } else if (event.key === "Backspace" && !tagInput && tags.length > 0) {
      removeTag(tags[tags.length - 1]);
    }
  };

  const pickFile = (file) => {
    if (!file) return;
    const extension = `.${file.name.split(".").pop().toLowerCase()}`;

    if (!FILE_TYPES.includes(extension)) {
      setFileError("This file type is not supported.");
      return;
    }
    if (file.size > MAX_FILE_SIZE) {
      setFileError("The file is larger than 10 MB.");
      return;
    }

    setFileError("");
    update({ file });
  };

  const submit = async (event) => {
    event.preventDefault();
    if (!canPublish) return;
    setPublishing(true);
    await handleCreatePost(event);
    setPublishing(false);
  };

  const suggestions = POPULAR_TOPICS.filter((topic) => !tags.includes(topic)).slice(0, 6);

  return (
    <div className="modal-overlay">
      <form className="post-modal" onSubmit={submit}>
        <header className="post-modal-header">
          <div>
            <h2>Create post</h2>
            {user && (
              <p className="post-modal-author">
                <Avatar user={user} size={22} />
                <span>
                  Posting as <strong>{user.fullName}</strong>
                  {user.university && ` · ${user.university}`}
                </span>
              </p>
            )}
          </div>

          <button type="button" className="post-modal-close" aria-label="Close" onClick={close}>
            <FiX />
          </button>
        </header>

        <div className="post-modal-body">
          <fieldset className="post-field">
            <legend>What are you sharing?</legend>
            <div className="post-categories">
              {CATEGORIES.map((item) => (
                <button
                  type="button"
                  key={item.id}
                  className={`post-category ${item.id === category.id ? "active" : ""}`}
                  aria-pressed={item.id === category.id}
                  onClick={() => update({ category: item.id })}
                >
                  <span className="post-category-icon">{item.icon}</span>
                  <span className="post-category-label">{item.label}</span>
                  <span className="post-category-hint">{item.hint}</span>
                </button>
              ))}
            </div>
          </fieldset>

          <div className="post-field">
            <div className="post-label-row">
              <label htmlFor="post-title">Title</label>
              <span className={newPost.title.length > TITLE_LIMIT - 20 ? "post-counter warn" : "post-counter"}>
                {newPost.title.length}/{TITLE_LIMIT}
              </span>
            </div>
            <input
              id="post-title"
              ref={titleRef}
              type="text"
              placeholder={category.title}
              value={newPost.title}
              maxLength={TITLE_LIMIT}
              onChange={(event) => update({ title: event.target.value })}
            />
          </div>

          <div className="post-field">
            <div className="post-label-row">
              <label htmlFor="post-content">Details</label>
              <span className={newPost.content.length > CONTENT_LIMIT - 20 ? "post-counter warn" : "post-counter"}>
                {newPost.content.length}/{CONTENT_LIMIT}
              </span>
            </div>
            <textarea
              id="post-content"
              placeholder={category.content}
              value={newPost.content}
              maxLength={CONTENT_LIMIT}
              onChange={(event) => update({ content: event.target.value })}
            />
          </div>

          <div className="post-field">
            <div className="post-label-row">
              <label htmlFor="post-tags">Tags</label>
              <span className="post-counter">
                {tags.length}/{MAX_TAGS}
              </span>
            </div>

            <div className="post-tags-input" onClick={() => document.getElementById("post-tags")?.focus()}>
              {tags.map((tag) => (
                <span className="post-tag-chip" key={tag}>
                  {tag}
                  <button type="button" aria-label={`Remove ${tag}`} onClick={() => removeTag(tag)}>
                    <FiX />
                  </button>
                </span>
              ))}
              {tags.length < MAX_TAGS && (
                <input
                  id="post-tags"
                  type="text"
                  placeholder={tags.length ? "Add another" : "Type a tag and press Enter"}
                  value={tagInput}
                  onChange={(event) => setTagInput(event.target.value.replace(/,/g, ""))}
                  onKeyDown={handleTagKey}
                  onBlur={() => tagInput && addTag(tagInput)}
                />
              )}
            </div>

            {tags.length < MAX_TAGS && suggestions.length > 0 && (
              <div className="post-tag-suggestions">
                <span>Popular:</span>
                {suggestions.map((topic) => (
                  <button type="button" key={topic} onClick={() => addTag(topic)}>
                    {topic}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="post-field">
            <span className="post-field-title">
              Attachment <span className="post-optional">optional</span>
            </span>

            {newPost.file ? (
              <div className="post-file">
                <span className="post-file-icon">
                  <FiFile />
                </span>
                <span className="post-file-info">
                  <strong>{newPost.file.name}</strong>
                  <span>{formatSize(newPost.file.size)}</span>
                </span>
                <button type="button" aria-label="Remove file" onClick={() => update({ file: null })}>
                  <FiX />
                </button>
              </div>
            ) : (
              <label
                htmlFor="post-file"
                className={`post-dropzone ${dragging ? "dragging" : ""}`}
                onDragOver={(event) => {
                  event.preventDefault();
                  setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={(event) => {
                  event.preventDefault();
                  setDragging(false);
                  pickFile(event.dataTransfer.files[0]);
                }}
              >
                <FiUploadCloud />
                <span>
                  <strong>Drop a file here</strong> or <u>browse</u>
                </span>
                <small>PDF, Word, PowerPoint, Excel, images, TXT or ZIP · up to 10 MB</small>
              </label>
            )}

            <input
              id="post-file"
              className="post-file-input"
              type="file"
              accept={FILE_TYPES.join(",")}
              onChange={(event) => {
                pickFile(event.target.files[0]);
                event.target.value = "";
              }}
            />

            {fileError && <p className="post-error">{fileError}</p>}
          </div>
        </div>

        <footer className="post-modal-footer">
          <button type="button" className="post-cancel-btn" onClick={close}>
            Cancel
          </button>
          <button type="submit" className="post-publish-btn" disabled={!canPublish}>
            {publishing ? "Publishing..." : "Publish"}
          </button>
        </footer>
      </form>
    </div>
  );
}

export default CreatePostModal;
