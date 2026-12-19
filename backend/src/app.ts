import "dotenv/config";
import express from "express";
import cors from "cors";
import path from "path";
import { prisma } from "./prisma/db.js";


import healthRoutes from "./routes/health.routes.js";
import uploadRoutes from "./routes/upload.routes.js";
import chatRoutes from "./routes/chat.routes.js";
import imageRoutes from "./routes/image.routes.js";
import videoRoutes from "./routes/video.routes.js";
import audioRoutes from "./routes/audio.routes.js";
import documentRoutes from "./routes/document.routes.js";
import compareRoutes from "./routes/compare.routes.js";
import mediaRoutes from "./routes/media.routes.js";
import authRoutes from "./routes/auth.routes.js";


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
app.use("/api", mediaRoutes);
app.use("/api", authRoutes);

const PORT = process.env.PORT || 5000;

async function startServer() {
    try {
        await prisma.$connect();

        console.log("PostgreSQL connected successfully");

        app.listen(PORT, () => {
            console.log(`Backend running on http://localhost:${PORT}`);
        });
    } catch (error) {
        console.error("Failed to connect to PostgreSQL:", error);
        await prisma.$disconnect();
        process.exit(1);
    }
}

startServer();
