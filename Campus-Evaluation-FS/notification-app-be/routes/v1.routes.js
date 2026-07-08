import { Router } from "express";

import { getSessionHandler, listNotificationsHandler, markAsReadHandler } from "../controller/notification.controller.js";

const router = Router();

router.get("/session", getSessionHandler);
router.get("/notifications", listNotificationsHandler);
router.patch("/notifications/:id/read", markAsReadHandler);

export default router;