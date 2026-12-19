
import { Router } from "express";
import fs from "fs";
import path from "path";
import sharp from "sharp";
import ffmpegPath from "ffmpeg-static";
import { execFile } from "child_process";
import { promisify } from "util";

import { prisma } from "../prisma/db.js";
import { uploadDir } from "../utils/media.store.js";
import { authenticateToken } from "../middleware/auth.middleware.js";

const router = Router();
const execFileAsync = promisify(execFile);

const ffmpegExecutable = ffmpegPath as unknown as string;

if (!ffmpegExecutable) {
    throw new Error("FFmpeg executable not found");
}

const thumbnailDir = path.join(uploadDir, "thumbnails");

if (!fs.existsSync(thumbnailDir)) {
    fs.mkdirSync(thumbnailDir, { recursive: true });
}

// GET /api/media
// Retrieve all media belonging to the authenticated user.
router.get("/media", authenticateToken, async (req, res) => {
    try {
        const media = await prisma.media.findMany({
            where: {
                userId: req.userId!
            },
            orderBy: {
                createdAt: "desc"
            }
        });

        return res.status(200).json({
            success: true,
            message: "Media retrieved successfully",
            data: media
        });

    } catch (error) {
        console.error("Get all media error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve media"
        });
    }
});

// GET /api/media/:id
// Retrieve a particular media record owned by the authenticated user.
router.get("/media/:id", authenticateToken, async (req, res) => {
    try {
        const id = String(req.params.id);

        const media = await prisma.media.findFirst({
            where: {
                id,
                userId: req.userId!
            }
        });

        if (!media) {
            return res.status(404).json({
                success: false,
                message: "Media not found"
            });
        }

        const filePath = path.join(uploadDir, media.filename);

        if (!fs.existsSync(filePath)) {
            return res.status(404).json({
                success: false,
                message: "Media file not found on server"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Media retrieved successfully",
            data: media
        });

    } catch (error) {
        console.error("Get media error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve media"
        });
    }
});

// DELETE /api/media/:id
// Delete only media owned by the authenticated user.
router.delete("/media/:id", authenticateToken, async (req, res) => {
    try {
        const id = String(req.params.id);

        const media = await prisma.media.findFirst({
            where: {
                id,
                userId: req.userId!
            }
        });

        if (!media) {
            return res.status(404).json({
                success: false,
                message: "Media not found"
            });
        }

        const filePath = path.join(uploadDir, media.filename);

        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
        }

        const safeId = path.basename(id);

        // Delete generated thumbnail.
        const thumbnailPath = path.join(
            thumbnailDir,
            `${safeId}.jpg`
        );

        if (fs.existsSync(thumbnailPath)) {
            fs.unlinkSync(thumbnailPath);
        }

        // Delete generated video frames.
        const framesDir = path.join(
            uploadDir,
            `.frames-${safeId}`
        );

        fs.rmSync(framesDir, {
            recursive: true,
            force: true
        });

        // Delete database record.
        await prisma.media.delete({
            where: {
                id: media.id
            }
        });

        return res.status(200).json({
            success: true,
            message: "Media deleted successfully",
            data: {
                id: media.id
            }
        });

    } catch (error) {
        console.error("Delete media error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to delete media"
        });
    }
});

// GET /api/media/:id/thumb
// Generate and return an image/video thumbnail.
router.get("/media/:id/thumb", authenticateToken, async (req, res) => {
    try {
        const id = String(req.params.id);

        const media = await prisma.media.findFirst({
            where: {
                id,
                userId: req.userId!
            }
        });

        if (!media) {
            return res.status(404).json({
                success: false,
                message: "Media not found"
            });
        }

        const filePath = path.join(uploadDir, media.filename);

        if (!fs.existsSync(filePath)) {
            return res.status(404).json({
                success: false,
                message: "Media file not found on server"
            });
        }

        const isImage = media.mimetype.startsWith("image/");
        const isVideo = media.mimetype.startsWith("video/");

        if (!isImage && !isVideo) {
            return res.status(415).json({
                success: false,
                message: "Thumbnails are supported only for images and videos"
            });
        }

        const safeId = path.basename(id);

        const thumbnailPath = path.join(
            thumbnailDir,
            `${safeId}.jpg`
        );

        if (!fs.existsSync(thumbnailPath)) {
            if (isImage) {
                await sharp(filePath)
                    .rotate()
                    .resize({
                        width: 640,
                        height: 640,
                        fit: "inside",
                        withoutEnlargement: true
                    })
                    .jpeg({ quality: 80 })
                    .toFile(thumbnailPath);

            } else {
                await execFileAsync(ffmpegExecutable, [
                    "-y",
                    "-i", filePath,
                    "-frames:v", "1",
                    "-vf", "scale=640:-1",
                    "-q:v", "3",
                    thumbnailPath
                ]);
            }
        }

        res.setHeader("Content-Type", "image/jpeg");
        res.setHeader("Cache-Control", "private, max-age=3600");

        return res.sendFile(thumbnailPath);

    } catch (error) {
        console.error("Thumbnail error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to generate media thumbnail"
        });
    }
});

// GET /api/media/:id/frames
// Extract frames from an uploaded video.
router.get("/media/:id/frames", authenticateToken, async (req, res) => {
    try {
        const id = String(req.params.id);

        const media = await prisma.media.findFirst({
            where: {
                id,
                userId: req.userId!
            }
        });

        if (!media) {
            return res.status(404).json({
                success: false,
                message: "Media not found"
            });
        }

        const filePath = path.join(uploadDir, media.filename);

        if (!fs.existsSync(filePath)) {
            return res.status(404).json({
                success: false,
                message: "Media file not found on server"
            });
        }

        if (!media.mimetype.startsWith("video/")) {
            return res.status(415).json({
                success: false,
                message: "Frame extraction is supported only for videos"
            });
        }

        const safeId = path.basename(id);

        const framesDir = path.join(
            uploadDir,
            `.frames-${safeId}`
        );

        fs.rmSync(framesDir, {
            recursive: true,
            force: true
        });

        fs.mkdirSync(framesDir, {
            recursive: true
        });

        const outputPattern = path.join(
            framesDir,
            "frame-%02d.jpg"
        );

        await execFileAsync(ffmpegExecutable, [
            "-y",
            "-i", filePath,
            "-vf", "fps=1/2,scale=640:-1",
            "-frames:v", "10",
            "-q:v", "4",
            outputPattern
        ]);

        const frameFiles = fs.readdirSync(framesDir)
            .filter(file => file.endsWith(".jpg"))
            .sort();

        if (frameFiles.length === 0) {
            return res.status(422).json({
                success: false,
                message: "No video frames could be extracted"
            });
        }

        const frames = frameFiles.map((filename, index) => {
            const framePath = path.join(framesDir, filename);
            const imageBuffer = fs.readFileSync(framePath);

            return {
                frame: index + 1,
                timestamp: index * 2,
                filename,
                mimetype: "image/jpeg",
                data: `data:image/jpeg;base64,${imageBuffer.toString("base64")}`
            };
        });

        return res.status(200).json({
            success: true,
            message: "Video frames extracted successfully",
            data: {
                mediaId: id,
                totalFrames: frames.length,
                frames
            }
        });

    } catch (error) {
        console.error("Frame extraction error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to extract video frames"
        });
    }
});

export default router;
