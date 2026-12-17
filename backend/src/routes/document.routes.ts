
import { Router } from "express";
import type { Request, Response } from "express";
import multer from "multer";
import { GoogleGenAI } from "@google/genai";
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";
import path from "path";

const router = Router();

const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 15 * 1024 * 1024,
    },
    fileFilter: (_req, file, callback) => {
        const extension = path.extname(file.originalname).toLowerCase();

        const allowedExtensions = [".pdf", ".txt"];

        if (allowedExtensions.includes(extension)) {
            callback(null, true);
        } else {
            callback(
                new Error("Unsupported document format. Upload a PDF or TXT file.")
            );
        }
    },
});

router.post(
    "/analyze/document",
    upload.single("document"),
    async (req: Request, res: Response) => {
        try {
            const document = req.file;

            if (!document) {
                return res.status(400).json({
                    success: false,
                    message: "Please upload a document.",
                });
            }

            const apiKey = process.env.GEMINI_API_KEY;

            if (!apiKey) {
                return res.status(500).json({
                    success: false,
                    message: "Gemini API key is not configured.",
                });
            }

            const extension = path.extname(document.originalname).toLowerCase();

            let extractedText = "";

            // Extract text from PDF
            if (extension === ".pdf") {
                const pdf = await getDocument({
    data: new Uint8Array(document.buffer),
}).promise;

const pages: string[] = [];

for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber++) {
    const page = await pdf.getPage(pageNumber);
    const content = await page.getTextContent();

    const pageText = content.items
        .map((item: any) => ("str" in item ? item.str : ""))
        .join(" ");

    pages.push(pageText);
}

extractedText = pages.join("\n\n");
            }

            // Read TXT document
            else if (extension === ".txt") {
                extractedText = document.buffer.toString("utf-8");
            }

            if (!extractedText.trim()) {
                return res.status(422).json({
                    success: false,
                    message:
                        "No readable text was found in this document. Scanned PDFs may require OCR.",
                });
            }

            const question =
                typeof req.body.question === "string" &&
                req.body.question.trim()
                    ? req.body.question.trim()
                    : "Summarize this document and highlight its important points.";

            const ai = new GoogleGenAI({ apiKey });

            const response = await ai.models.generateContent({
                model: process.env.GEMINI_MODEL || "gemini-2.5-flash",
                contents: [
                    {
                        role: "user",
                        parts: [
                            {
                                text: `
You are a document analysis assistant.

Analyze the document provided below and answer the user's question using only the document content.

If the answer is not available in the document, clearly say so.

User question:
${question}

Document content:
${extractedText}
                                `,
                            },
                        ],
                    },
                ],
            });

            return res.status(200).json({
                success: true,
                message: "Document analyzed successfully.",
                data: {
                    fileName: document.originalname,
                    fileType: extension,
                    fileSize: document.size,
                    extractedCharacters: extractedText.length,
                    userQuestion: question,
                    analysis: response.text,
                },
            });
        } catch (error) {
            console.error("Document analysis error:", error);

            return res.status(500).json({
                success: false,
                message: "Failed to analyze document.",
                error:
                    error instanceof Error
                        ? error.message
                        : "Unknown server error.",
            });
        }
    }
);

export default router;
