
import { Router } from "express";
import multer from "multer";
import path from "path";
import { randomUUID } from "crypto";

import { prisma } from "../prisma/db.js";
import { uploadDir } from "../utils/media.store.js";
import { authenticateToken } from "../middleware/auth.middleware.js";

const router = Router();

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        const uniqueName = `${randomUUID()}${path.extname(file.originalname)}`;
        cb(null, uniqueName);
    }
});

const allowedTypes = [
    "image/jpeg",
    "image/png",
    "image/webp",
    "application/pdf",
    "audio/mpeg",
    "audio/wav",
    "audio/mp4",
    "video/mp4",
    "video/webm"
];

const fileFilter: multer.Options["fileFilter"] = (req, file, cb) => {
    if (allowedTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error("Unsupported file type"));
    }
};

const upload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 50 * 1024 * 1024
    }
});

// POST /api/upload
router.post(
    "/upload",
    authenticateToken,
    upload.single("file"),
    async (req, res) => {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Please select a file to upload"
            });
        }

        try {
            let mediaType: string;

            if (req.file.mimetype.startsWith("image/")) {
                mediaType = "IMAGE";
            } else if (req.file.mimetype.startsWith("video/")) {
                mediaType = "VIDEO";
            } else if (req.file.mimetype.startsWith("audio/")) {
                mediaType = "AUDIO";
            } else {
                mediaType = "DOCUMENT";
            }

            const media = await prisma.media.create({
                data: {
                    id: randomUUID(),
                    userId: req.userId!,
                    originalName: req.file.originalname,
                    filename: req.file.filename,
                    mimetype: req.file.mimetype,
                    size: req.file.size,
                    url: `/uploads/${req.file.filename}`,
                    mediaType
                }
            });

            return res.status(201).json({
                success: true,
                message: "File uploaded successfully",
                data: media
            });

        } catch (error) {
            // Remove uploaded file if database insertion fails.
            const fs = await import("fs/promises");

            try {
                await fs.unlink(req.file.path);
            } catch {
                // Ignore cleanup errors.
            }

            console.error("Media metadata save error:", error);

            return res.status(500).json({
                success: false,
                message: "Failed to save media metadata"
            });
        }
    }
);

export default router;
