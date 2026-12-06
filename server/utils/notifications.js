import Notification from "../models/Notification.js";

// Create a persistent notification for another user (ignore self-notifications)
export async function createNotification({
  recipientId,
  actorId,
  actorName = "CircleUp",
  type = "system",
  text,
}) {
  if (!recipientId || !text) return;
  if (actorId && recipientId.toString() === actorId.toString()) return;

  try {
    await Notification.create({
      recipient: recipientId,
      actor: actorId || undefined,
      actorName,
      type,
      text,
    });
  } catch {
    // Non-blocking notification write
  }
}
