
"use client";

import { useRef, useState } from "react";
import {
  Image,
  Video,
  AudioLines,
  FileText,
  Upload,
  Search,
  Grid2X2,
  List,
  FolderOpen,
  Sparkles,
  X,
} from "lucide-react";

type MediaType = "All files" | "Images" | "Videos" | "Audio" | "Documents";

type MediaFile = {
  id: string;
  file: File;
  type: Exclude<MediaType, "All files">;
  preview?: string;
};

const filters: MediaType[] = [
  "All files",
  "Images",
  "Videos",
  "Audio",
  "Documents",
];

function getMediaType(file: File): MediaFile["type"] | null {
  if (file.type.startsWith("image/")) return "Images";
  if (file.type.startsWith("video/")) return "Videos";
  if (file.type.startsWith("audio/")) return "Audio";

  if (
    file.type === "application/pdf" ||
    file.type.includes("document") ||
    file.type.includes("word") ||
    file.type.startsWith("text/") ||
    /\.(pdf|doc|docx|txt)$/i.test(file.name)
  ) {
    return "Documents";
  }

  return null;
}

function formatSize(bytes: number) {
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function MediaGallery() {
  const [files, setFiles] = useState<MediaFile[]>([]);
  const [activeFilter, setActiveFilter] = useState<MediaType>("All files");
  const [search, setSearch] = useState("");
  const [listView, setListView] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleUpload = (selectedFiles: FileList | null) => {
    if (!selectedFiles) return;

    
    const newFiles = Array.from(selectedFiles).flatMap((file): MediaFile[] => {
        const type = getMediaType(file);

        if (!type) return [];

        return [
            {
            id: crypto.randomUUID(),
            file,
            type,
            preview: file.type.startsWith("image/")
                ? URL.createObjectURL(file)
                : undefined,
            },
        ];
        });


    setFiles((current) => [...current, ...newFiles]);
  };

  const removeFile = (id: string) => {
    setFiles((current) => {
      const item = current.find((file) => file.id === id);

      if (item?.preview) {
        URL.revokeObjectURL(item.preview);
      }

      return current.filter((file) => file.id !== id);
    });
  };

  const visibleFiles = files.filter((item) => {
    const matchesFilter =
      activeFilter === "All files" || item.type === activeFilter;

    const matchesSearch = item.file.name
      .toLowerCase()
      .includes(search.toLowerCase());

    return matchesFilter && matchesSearch;
  });

  const getIcon = (type: MediaFile["type"]) => {
    switch (type) {
      case "Images":
        return Image;
      case "Videos":
        return Video;
      case "Audio":
        return AudioLines;
      default:
        return FileText;
    }
  };

  const counts = {
    "All files": files.length,
    Images: files.filter((file) => file.type === "Images").length,
    Videos: files.filter((file) => file.type === "Videos").length,
    Audio: files.filter((file) => file.type === "Audio").length,
    Documents: files.filter((file) => file.type === "Documents").length,
  };

  return (
    <div className="gallery-page">
      <header className="gallery-heading">
        <div>
          <span className="dashboard-eyebrow">YOUR CONTENT LIBRARY</span>
          <h1>Media Gallery</h1>
          <p>All your uploaded content, organized in one place.</p>
        </div>

        <button
          className="gallery-upload-button"
          onClick={() => fileInputRef.current?.click()}
        >
          <Upload size={17} />
          Upload files
        </button>

        <input
          ref={fileInputRef}
          type="file"
          hidden
          multiple
          accept="image/*,video/*,audio/*,.pdf,.doc,.docx,.txt"
          onChange={(event) => {
            handleUpload(event.target.files);
            event.target.value = "";
          }}
        />
      </header>

      <section className="gallery-overview">
        <div className="gallery-overview-icon">
          <FolderOpen size={22} />
        </div>

        <div>
          <span>YOUR LIBRARY</span>
          <h2>{files.length} files</h2>
          <p>Your uploaded media will appear here.</p>
        </div>

        <div className="gallery-overview-sparkle">
          <Sparkles size={25} />
        </div>
      </section>

      <section className="gallery-library">
        <div className="gallery-toolbar">
          <div className="gallery-filters">
            {filters.map((filter) => (
              <button
                key={filter}
                className={`gallery-filter ${
                  activeFilter === filter ? "active" : ""
                }`}
                onClick={() => setActiveFilter(filter)}
              >
                {filter}
                <span>{counts[filter]}</span>
              </button>
            ))}
          </div>

          <div className="gallery-actions">
            <div className="gallery-search">
              <Search size={16} />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search files..."
              />
            </div>

            <button
              className={`gallery-view-button ${!listView ? "selected" : ""}`}
              onClick={() => setListView(false)}
              aria-label="Grid view"
            >
              <Grid2X2 size={17} />
            </button>

            <button
              className={`gallery-view-button ${listView ? "selected" : ""}`}
              onClick={() => setListView(true)}
              aria-label="List view"
            >
              <List size={18} />
            </button>
          </div>
        </div>

        {visibleFiles.length === 0 ? (
          <div className="gallery-empty">
            <div className="gallery-empty-icon">
              <FolderOpen size={29} />
            </div>

            <h3>
              {files.length === 0
                ? "Your gallery is waiting"
                : "No matching files found"}
            </h3>

            <p>
              {files.length === 0
                ? "Upload images, videos, audio or documents to get started."
                : "Try another search or select a different category."}
            </p>

            {files.length === 0 && (
              <button
                onClick={() => fileInputRef.current?.click()}
                className="gallery-empty-button"
              >
                <Upload size={16} />
                Upload your first file
              </button>
            )}
          </div>
        ) : (
          <div className={listView ? "gallery-file-list" : "gallery-file-grid"}>
            {visibleFiles.map((item) => {
              const Icon = getIcon(item.type);

              return (
                <article className="gallery-file-card" key={item.id}>
                  <div className="gallery-file-preview">
                    {item.preview ? (
                      <img src={item.preview} alt={item.file.name} />
                    ) : (
                      <div className={`gallery-file-icon ${item.type.toLowerCase()}`}>
                        <Icon size={30} />
                      </div>
                    )}

                    <button
                      className="gallery-remove-button"
                      onClick={() => removeFile(item.id)}
                      aria-label={`Remove ${item.file.name}`}
                    >
                      <X size={15} />
                    </button>
                  </div>

                  <div className="gallery-file-details">
                    <h3 title={item.file.name}>{item.file.name}</h3>
                    <p>
                      {item.type} · {formatSize(item.file.size)}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
