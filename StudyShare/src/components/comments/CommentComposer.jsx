import { useEffect, useRef, useState } from "react";
import { FiPaperclip, FiSend, FiX } from "react-icons/fi";
import Avatar from "../Avatar";

const MAX_LENGTH = 300;
const ACCEPTED_FILES =
  ".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.jpg,.jpeg,.png,.txt,.zip";

// One-line input for a comment or a reply: grows while typing,
// Enter sends, Shift+Enter makes a new line, paperclip attaches a file.
function CommentComposer({
  user,
  onSubmit,
  placeholder = "Write a comment...",
  initialText = "",
  compact = false,
  autoFocus = false,
  onCancel,
}) {
  const [text, setText] = useState(initialText);
  const [file, setFile] = useState(null);
  const [sending, setSending] = useState(false);
  const textareaRef = useRef(null);
  const fileInputRef = useRef(null);

  // grow the field up to ~5 lines
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 120)}px`;
  }, [text]);

  useEffect(() => {
    if (!autoFocus || !textareaRef.current) return;
    const el = textareaRef.current;
    el.focus();
    el.setSelectionRange(el.value.length, el.value.length);
  }, [autoFocus]);

  const canSend = text.trim().length > 0 && !sending;

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!canSend) return;

    setSending(true);
    const ok = await onSubmit({ text, file });
    setSending(false);

    if (ok) {
      setText("");
      setFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      onCancel?.();
    }
  };

  const handleKeyDown = (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      handleSubmit(event);
    }

    if (event.key === "Escape" && onCancel) {
      event.stopPropagation();
      onCancel();
    }
  };

  return (
    <form
      className={`cm-composer ${compact ? "cm-composer--compact" : ""}`}
      onSubmit={handleSubmit}
    >
      {file && (
        <div className="cm-attachment-chip">
          <FiPaperclip />
          <span>{file.name}</span>
          <button
            type="button"
            aria-label="Remove file"
            onClick={() => {
              setFile(null);
              if (fileInputRef.current) fileInputRef.current.value = "";
            }}
          >
            <FiX />
          </button>
        </div>
      )}

      <div className="cm-composer-row">
        {!compact && <Avatar user={user} size={34} />}

        <div className="cm-input-wrap">
          <textarea
            ref={textareaRef}
            rows={1}
            value={text}
            maxLength={MAX_LENGTH}
            placeholder={placeholder}
            onChange={(event) => setText(event.target.value)}
            onKeyDown={handleKeyDown}
          />

          <label className="cm-icon-btn" title="Attach file">
            <FiPaperclip />
            <input
              ref={fileInputRef}
              type="file"
              accept={ACCEPTED_FILES}
              onChange={(event) => setFile(event.target.files[0] || null)}
            />
          </label>
        </div>

        <button
          type="submit"
          className="cm-send-btn"
          disabled={!canSend}
          aria-label="Send"
          title="Send (Enter)"
        >
          <FiSend />
        </button>
      </div>

      <div className="cm-composer-footer">
        {compact && onCancel && (
          <button type="button" className="cm-link-btn" onClick={onCancel}>
            Cancel
          </button>
        )}

        {text.length > MAX_LENGTH - 60 && (
          <span className="cm-counter">
            {text.length}/{MAX_LENGTH}
          </span>
        )}
      </div>
    </form>
  );
}

export default CommentComposer;
