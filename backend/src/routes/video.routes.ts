
import { Router } from "express";
import type { Request, Response } from "express";
import multer from "multer";
import { GoogleGenAI } from "@google/genai";
import fs from "fs/promises";
import os from "os";
import path from "path";

const router = Router();

// Configure video upload
const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 100 * 1024 * 1024, // 100 MB
    },
    fileFilter: (_req, file, callback) => {
        const allowedTypes = [
            "video/mp4",
            "video/quicktime",
            "video/webm",
            "video/x-msvideo",
            "video/mpeg",
        ];

        if (allowedTypes.includes(file.mimetype)) {
            callback(null, true);
        } else {
            callback(
                new Error("Unsupported video format. Use MP4, MOV, WebM, AVI or MPEG.")
            );
        }
    },
});

// POST /api/analyze/video
router.post(
    "/analyze/video",
    upload.single("video"),
    async (req: Request, res: Response) => {
        let tempFilePath: string | undefined;
        let geminiFileName: string | undefined;

        try {
            const video = req.file;

            const question =
                typeof req.body.question === "string" &&
                req.body.question.trim()
                    ? req.body.question.trim()
                    : "Summarize this video and describe its important events.";

            // Validate uploaded video
            if (!video) {
                return res.status(400).json({
                    success: false,
                    message: "Please upload a video",
                });
            }

            // Validate Gemini API key
            const apiKey = process.env.GEMINI_API_KEY;

            if (!apiKey) {
                return res.status(500).json({
                    success: false,
                    message: "Gemini API key is not configured",
                });
            }

            const ai = new GoogleGenAI({ apiKey });

            // Save uploaded video temporarily
            tempFilePath = path.join(
                os.tmpdir(),
                `video-${Date.now()}-${path.basename(video.originalname)}`
            );

            await fs.writeFile(tempFilePath, video.buffer);

            // Upload video to Gemini Files API
            const uploadedFile = await ai.files.upload({
                file: tempFilePath,
                config: {
                    mimeType: video.mimetype,
                },
            });

            if (!uploadedFile.name || !uploadedFile.uri) {
                throw new Error("Gemini video upload failed");
            }

            geminiFileName = uploadedFile.name;

            // Wait until Gemini finishes processing the video
            let file = uploadedFile;
            let attempts = 0;

            while (file.state === "PROCESSING" && attempts < 60) {
                await new Promise(resolve => setTimeout(resolve, 2000));

                file = await ai.files.get({
                    name: uploadedFile.name,
                });

                attempts++;
            }

            if (file.state !== "ACTIVE") {
                throw new Error(
                    `Video processing did not complete. Current state: ${file.state}`
                );
            }

            // Analyze video using Gemini
            const response = await ai.models.generateContent({
                model: process.env.GEMINI_MODEL || "gemini-2.5-flash",
                contents: [
                    {
                        fileData: {
                            fileUri: file.uri!,
                            mimeType: file.mimeType || video.mimetype,
                        },
                    },
                    {
                        text: question,
                    },
                ],
            });

            return res.status(200).json({
                success: true,
                message: "Video analyzed successfully",
                data: {
                    userQuestion: question,
                    fileName: video.originalname,
                    mimeType: video.mimetype,
                    analysis: response.text,
                },
            });

        } catch (error) {
            console.error("Video Analysis Error:", error);

            return res.status(500).json({
                success: false,
                message: "Failed to analyze video",
            });

        } finally {
            // Remove temporary local file
            if (tempFilePath) {
                await fs.unlink(tempFilePath).catch(() => {});
            }

            // Remove uploaded Gemini file
            if (geminiFileName && process.env.GEMINI_API_KEY) {
                try {
                    const ai = new GoogleGenAI({
                        apiKey: process.env.GEMINI_API_KEY,
                    });

                    await ai.files.delete({
                        name: geminiFileName,
                    });
                } catch (cleanupError) {
                    console.error(
                        "Gemini file cleanup failed:",
                        cleanupError
                    );
                }
            }
        }
    }
);

export default router;
