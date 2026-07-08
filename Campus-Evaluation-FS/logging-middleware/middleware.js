import { Log } from "./logger.js";

const loggingMiddleware = (req, res, next) => {
  Log("backend", "info", "middleware", `Incoming request: ${req.method} ${req.url}`);

  res.on("finish", () => {
    Log("backend", "info", "middleware", `Response status: ${res.statusCode}`);
  });

  next();
}

export default loggingMiddleware;

