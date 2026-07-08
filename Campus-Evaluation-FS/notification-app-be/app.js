import express from "express";
import loggingMiddleware from "../logging-middleware/middleware.js";

const app = express();

app.use(express.json());
app.use(loggingMiddleware);

app.post("/",(req, res) => {
    console.log ("Logger middleware Route")
})

const port = process.env.PORT || 3000;

app.listen(port, () => {
	console.log(`Logging middleware listening on port ${port}`);
});