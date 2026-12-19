
import fs from "fs";
import path from "path";

export interface MediaMetadata {
    id: string;
    originalName: string;
    filename: string;
    mimetype: string;
    size: number;
    url: string;
    createdAt: string;
}

export const uploadDir = path.join(process.cwd(), "uploads");
export const metadataPath = path.join(uploadDir, "media.json");

// Ensure upload directory exists
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

// Read saved media metadata
export function getAllMedia(): MediaMetadata[] {
    if (!fs.existsSync(metadataPath)) {
        return [];
    }

    try {
        return JSON.parse(
            fs.readFileSync(metadataPath, "utf-8")
        ) as MediaMetadata[];
    } catch {
        throw new Error("Unable to read media metadata.");
    }
}

// Save media metadata
export function saveAllMedia(media: MediaMetadata[]): void {
    fs.writeFileSync(
        metadataPath,
        JSON.stringify(media, null, 4),
        "utf-8"
    );
}
