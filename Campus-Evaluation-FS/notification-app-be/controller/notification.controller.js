import { getNotifications, getSession, markNotificationAsRead } from "../services/notification.service.js";

export function getSessionHandler(req, res) {
  res.json(getSession());
}

export function listNotificationsHandler(req, res) {
  const { filter, page, pageSize } = req.query;
  res.json(getNotifications({ filter, page, pageSize }));
}

export function markAsReadHandler(req, res) {
  const updated = markNotificationAsRead(req.params.id);

  if (!updated) {
    res.status(404).json({ message: "Notification not found" });
    return;
  }

  res.json({ message: "Notification marked as read", notification: updated });
}