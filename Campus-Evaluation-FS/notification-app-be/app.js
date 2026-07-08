import express from "express";
import cors from "cors";
import { Log } from "../logging-middleware/logger.js";
import notificationRoutes from "./routes/v1.routes.js";

const app = express();

app.use(express.json());
app.use(cors());

app.use((req, res, next) => {
	void Log("backend", "info", "notification-app", `Incoming request: ${req.method} ${req.originalUrl}`);

	res.on("finish", () => {
		void Log("backend", "info", "notification-app", `Response status: ${res.statusCode} for ${req.method} ${req.originalUrl}`);
	});

	next();
});

app.get("/health", (_, res) => {
	res.json({ status: "ok" });
});

app.use("/api", notificationRoutes);

const port = process.env.PORT || 3000;

app.listen(port, () => {
	console.log(`Notification backend listening on port ${port}`);
});