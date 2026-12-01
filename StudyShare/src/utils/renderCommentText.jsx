export const renderCommentText = (text) => {
  if (!text) return "";

  const mentionMatch = text.match(
    /^@([\p{L}\p{N}]+)(?:\s+([\p{L}\p{N}]+))?\s/u,
  );

  if (!mentionMatch) {
    return text;
  }

  const mention = mentionMatch[0].trim();
  const restText = text.slice(mentionMatch[0].length);

  return (
    <>
      <span className="mention-badge">{mention}</span>
      {restText && <span> {restText}</span>}
    </>
  );
};
