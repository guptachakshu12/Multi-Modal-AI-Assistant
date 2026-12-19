
import Link from "next/link";
import {
  Sparkles,
  Image,
  Video,
  AudioLines,
  FileText,
  ArrowUpRight,
  MessageSquare,
  Plus,
} from "lucide-react";

const capabilities = [
  {
    title: "Image Intelligence",
    description: "Understand images, identify objects and extract visual insights.",
    icon: Image,
    color: "lavender",
    type: "IMAGES",
  },
  {
    title: "Video Understanding",
    description: "Explore video scenes, summarize clips and understand context.",
    icon: Video,
    color: "blue",
    type: "VIDEOS",
  },
  {
    title: "Audio Intelligence",
    description: "Transcribe recordings and understand spoken conversations.",
    icon: AudioLines,
    color: "mint",
    type: "AUDIO",
  },
  {
    title: "Document Analysis",
    description: "Read documents and extract meaningful information.",
    icon: FileText,
    color: "peach",
    type: "DOCUMENTS",
  },
];

export default function DashboardPage() {
  return (
    <div className="dashboard">
      <div className="dashboard-heading">
        <div>
          <span className="dashboard-eyebrow">YOUR WORKSPACE</span>
          <h1>Good to see you again.</h1>
          <p>Everything you need to understand your content, in one place.</p>
        </div>

        <Link href="/chat" className="dashboard-primary-button">
          <Plus size={17} />
          New conversation
        </Link>
      </div>

      <section className="dashboard-hero">
        <div className="hero-content">
          <span className="hero-label">
            <Sparkles size={14} />
            MULTIMODAL INTELLIGENCE
          </span>

          <h2>
            See more.
            <br />
            <span>Understand everything.</span>
          </h2>

          <p>
            Bring images, videos, audio and documents together.
            Ask questions, discover insights and explore your content
            through one intelligent conversation.
          </p>

          <Link href="/chat" className="hero-button">
            Explore AI Workspace
            <ArrowUpRight size={17} />
          </Link>
        </div>

        <div className="hero-visual">
          <div className="hero-orbit orbit-one" />
          <div className="hero-orbit orbit-two" />
          <div className="hero-center">
            <Sparkles size={37} />
          </div>
          <div className="hero-floating-icon floating-image">
            <Image size={21} />
          </div>
          <div className="hero-floating-icon floating-video">
            <Video size={21} />
          </div>
          <div className="hero-floating-icon floating-audio">
            <AudioLines size={21} />
          </div>
          <div className="hero-floating-icon floating-document">
            <FileText size={21} />
          </div>
        </div>
      </section>

      <section className="dashboard-capabilities">
        <div className="section-heading">
          <div>
            <span className="dashboard-eyebrow">WHAT YOU CAN DO</span>
            <h2>Explore capabilities</h2>
          </div>

          <span className="section-caption">
            Four ways to work with your content
          </span>
        </div>

        <div className="capability-grid">
          {capabilities.map((item) => {
            const Icon = item.icon;

            return (
              <Link
                href="/chat"
                key={item.title}
                className="capability-card"
              >
                <div className={`capability-icon ${item.color}`}>
                  <Icon size={22} />
                </div>

                <span className="capability-type">{item.type}</span>
                <h3>{item.title}</h3>
                <p>{item.description}</p>

                <div className="capability-footer">
                  <span>Explore tool</span>
                  <ArrowUpRight size={16} />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="dashboard-bottom">
        <div className="dashboard-info-card">
          <div className="info-card-icon">
            <MessageSquare size={20} />
          </div>
          <div>
            <h3>Your conversations start here</h3>
            <p>
              Upload your content and start asking questions.
              Your AI workspace brings everything together.
            </p>
          </div>
          <Link href="/chat" className="info-card-link">
            Open workspace <ArrowUpRight size={16} />
          </Link>
        </div>
      </section>
    </div>
  );
}
