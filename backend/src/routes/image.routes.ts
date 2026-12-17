
import { Router } from "express";
import type { Request, Response } from "express";
import multer from "multer";
import { GoogleGenAI } from "@google/genai";

const router = Router();

// Configure image upload
const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 10 * 1024 * 1024, // 10 MB
    },
    fileFilter: (_req, file, callback) => {
        if (file.mimetype.startsWith("image/")) {
            callback(null, true);
        } else {
            callback(new Error("Only image files are allowed"));
        }
    },
});

// POST /api/analyze/image
router.post(
    "/analyze/image",
    upload.single("image"),
    async (req: Request, res: Response) => {
        try {
            const image = req.file;
            const question =
                typeof req.body.question === "string" &&
                req.body.question.trim()
                    ? req.body.question.trim()
                    : "Describe this image in detail.";

            // Validate uploaded image
            if (!image) {
                return res.status(400).json({
                    success: false,
                    message: "Please upload an image",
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

            // Convert image to Base64
            const base64Image = image.buffer.toString("base64");

            // Generate image analysis
            const response = await ai.models.generateContent({
                model: process.env.GEMINI_MODEL || "gemini-2.5-flash",
                contents: [
                    {
                        inlineData: {
                            mimeType: image.mimetype,
                            data: base64Image,
                        },
                    },
                    {
                        text: question,
                    },
                ],
            });

            return res.status(200).json({
                success: true,
                message: "Image analyzed successfully",
                data: {
                    userQuestion: question,
                    fileName: image.originalname,
                    mimeType: image.mimetype,
                    analysis: response.text,
                },
            });

        } catch (error) {
            console.error("Image Analysis Error:", error);

            return res.status(500).json({
                success: false,
                message: "Failed to analyze image",
            });
        }
    }
);

export default router;
