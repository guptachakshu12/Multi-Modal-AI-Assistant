
import { Router } from "express";
import type { Request, Response } from "express";
import multer from "multer";
import { GoogleGenAI } from "@google/genai";

const router = Router();

// Configure audio upload
const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 25 * 1024 * 1024, // 25 MB
    },
    fileFilter: (_req, file, callback) => {
        const allowedTypes = [
            "audio/mpeg",
            "audio/mp3",
            "audio/wav",
            "audio/x-wav",
            "audio/mp4",
            "audio/aac",
            "audio/ogg",
            "audio/flac",
            "audio/webm",
            "audio/x-m4a",
        ];

        if (allowedTypes.includes(file.mimetype)) {
            callback(null, true);
        } else {
            callback(
                new Error(
                    "Unsupported audio format. Use MP3, WAV, M4A, AAC, OGG or FLAC."
                )
            );
        }
    },
});

// POST /api/analyze/audio
router.post(
    "/analyze/audio",
    upload.single("audio"),
    async (req: Request, res: Response) => {
        try {
            const audio = req.file;

            const question =
                typeof req.body.question === "string" &&
                req.body.question.trim()
                    ? req.body.question.trim()
                    : "Transcribe this audio and provide a detailed summary.";

            // Validate audio file
            if (!audio) {
                return res.status(400).json({
                    success: false,
                    message: "Please upload an audio file",
                });
            }

            // Validate API key
            const apiKey = process.env.GEMINI_API_KEY;

            if (!apiKey) {
                return res.status(500).json({
                    success: false,
                    message: "Gemini API key is not configured",
                });
            }

            // Initialize Gemini
            const ai = new GoogleGenAI({ apiKey });

            // Convert audio to Base64
            const base64Audio = audio.buffer.toString("base64");

            // Generate audio analysis
            const response = await ai.models.generateContent({
                model: process.env.GEMINI_MODEL || "gemini-2.5-flash",
                contents: [
                    {
                        inlineData: {
                            mimeType: audio.mimetype,
                            data: base64Audio,
                        },
                    },
                    {
                        text: question,
                    },
                ],
            });

            return res.status(200).json({
                success: true,
                message: "Audio analyzed successfully",
                data: {
                    userQuestion: question,
                    fileName: audio.originalname,
                    mimeType: audio.mimetype,
                    analysis: response.text,
                },
            });

        } catch (error) {
            console.error("Audio Analysis Error:", error);

            return res.status(500).json({
                success: false,
                message: "Failed to analyze audio",
            });
        }
    }
);

export default router;
