
import "dotenv/config";

import express from "express";
import cors from "cors";
import path from "path";

import healthRoutes from "./routes/health.routes.js";
import uploadRoutes from "./routes/upload.routes.js";
import chatRoutes from "./routes/chat.routes.js";
import imageRoutes from "./routes/image.routes.js";
import videoRoutes from "./routes/video.routes.js";
import audioRoutes from "./routes/audio.routes.js";
import documentRoutes from "./routes/document.routes.js";
import compareRoutes from "./routes/compare.routes.js";


const app = express();

app.use(cors({
    origin: "http://localhost:3000",
    credentials: true,
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));

app.use("/api", healthRoutes);
app.use("/api", uploadRoutes);
app.use("/api", chatRoutes);
app.use("/api", imageRoutes);
app.use("/api", videoRoutes);
app.use("/api", audioRoutes);
app.use("/api", documentRoutes);
app.use("/api", compareRoutes);
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Backend running on http://localhost:${PORT}`);
});
