
"use client";

import { useRef, useState } from "react";
import {
  ArrowUp,
  Paperclip,
  Image as ImageIcon,
  Video,
  AudioLines,
  FileText,
  Sparkles,
  Plus,
  Bot,
  User,
  X,
} from "lucide-react";

type Message = {
  role: "user" | "assistant";
  content: string;
};

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSend = () => {
    const message = input.trim();

    if (!message && files.length === 0) return;

    const userMessage = message || `Uploaded ${files.length} file(s)`;
    setMessages((previous) => [
      ...previous,
      { role: "user", content: userMessage },
    ]);

    setInput("");
    setFiles([]);

    // Temporary response until we connect the backend chat API.
    setMessages((previous) => [
      ...previous,
      {
        role: "assistant",
        content:
          "Your message has been received. The multimodal AI backend will be connected to this workspace next.",
      },
    ]);
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) {
      setFiles((previous) => [...previous, ...Array.from(event.target.files!)]);
    }
    event.target.value = "";
  };

  const removeFile = (index: number) => {
    setFiles((previous) => previous.filter((_, i) => i !== index));
  };

  return (
    <div className="chat-workspace">
      <div className="chat-header">
        <div>
          <div className="chat-eyebrow">
            <span className="status-indicator" />
            MULTIMODAL INTELLIGENCE
          </div>
          <h1>AI Workspace</h1>
          <p>One workspace for your images, videos, audio and documents.</p>
        </div>

        <button
          className="new-chat-button"
          onClick={() => {
            setMessages([]);
            setFiles([]);
            setInput("");
          }}
        >
          <Plus size={16} />
          New conversation
        </button>
      </div>

      <div className="chat-main-panel">
        {messages.length === 0 ? (
          <div className="chat-welcome">
            <div className="chat-welcome-icon">
              <Sparkles size={27} />
            </div>

            <span className="welcome-label">YOUR AI ASSISTANT</span>
            <h2>What would you like to <span>explore?</span></h2>
            <p>
              Upload your media or ask a question. Your AI assistant brings
              everything together in one conversation.
            </p>

            <div className="chat-capabilities">
              <div className="capability-card">
                <div className="capability-icon image-icon">
                  <ImageIcon size={20} />
                </div>
                <strong>Image analysis</strong>
                <span>Understand images and visual details</span>
              </div>

              <div className="capability-card">
                <div className="capability-icon video-icon">
                  <Video size={20} />
                </div>
                <strong>Video intelligence</strong>
                <span>Explore video content and scenes</span>
              </div>

              <div className="capability-card">
                <div className="capability-icon audio-icon">
                  <AudioLines size={20} />
                </div>
                <strong>Audio analysis</strong>
                <span>Transcribe and understand audio</span>
              </div>

              <div className="capability-card">
                <div className="capability-icon document-icon">
                  <FileText size={20} />
                </div>
                <strong>Document reader</strong>
                <span>Extract insights from documents</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="chat-messages">
            {messages.map((message, index) => (
              <div
                key={index}
                className={`chat-message ${
                  message.role === "user" ? "user-message" : "assistant-message"
                }`}
              >
                <div className="message-avatar">
                  {message.role === "user" ? (
                    <User size={17} />
                  ) : (
                    <Bot size={17} />
                  )}
                </div>
                <div className="message-content">
                  <span className="message-role">
                    {message.role === "user" ? "You" : "AI Assistant"}
                  </span>
                  <p>{message.content}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="chat-composer-area">
          {files.length > 0 && (
            <div className="attached-files">
              {files.map((file, index) => (
                <div className="attached-file" key={`${file.name}-${index}`}>
                  <FileText size={15} />
                  <span>{file.name}</span>
                  <button
                    onClick={() => removeFile(index)}
                    aria-label={`Remove ${file.name}`}
                  >
                    <X size={14} />
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="chat-composer">
            <button
              className="composer-attach-button"
              onClick={() => fileInputRef.current?.click()}
              title="Attach files"
              aria-label="Attach files"
            >
              <Paperclip size={19} />
            </button>

            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept="image/*,video/*,audio/*,.pdf,.doc,.docx,.txt"
              hidden
              onChange={handleFileChange}
            />

            <textarea
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  handleSend();
                }
              }}
              placeholder="Ask anything about your media..."
              rows={1}
            />

            <button
              className="composer-send-button"
              onClick={handleSend}
              disabled={!input.trim() && files.length === 0}
              aria-label="Send message"
            >
              <ArrowUp size={19} />
            </button>
          </div>

          <div className="composer-footer">
            <span>Supports images, videos, audio and documents</span>
            <span>Enter to send · Shift + Enter for new line</span>
          </div>
        </div>
      </div>
    </div>
  );
}
