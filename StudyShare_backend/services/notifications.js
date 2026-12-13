const Notification = require("../models/Notification");

const PREVIEW_LENGTH = 120;

const sameId = (a, b) => Boolean(a && b) && a.toString() === b.toString();

const preview = (text) => {
  const clean = (text || "").replace(/\s+/g, " ").trim();
  return clean.length > PREVIEW_LENGTH ? `${clean.slice(0, PREVIEW_LENGTH - 1)}…` : clean;
};

const notify = async (recipients, details) => {
  const seen = new Set();
  const documents = [];

  for (const { recipient, type } of recipients) {
    if (!recipient || sameId(recipient, details.actor) || seen.has(recipient.toString())) continue;
    seen.add(recipient.toString());
    documents.push({ ...details, recipient, type, text: preview(details.text) });
  }

  if (documents.length === 0) return;

  try {
    await Notification.insertMany(documents);
  } catch (error) {
    console.error(`Notifications not saved: ${error.message}`);
  }
};

const removeNotifications = (filter) =>
  Notification.deleteMany(filter).catch((error) => console.error(`Notifications not removed: ${error.message}`));

module.exports = { notify, removeNotifications };
