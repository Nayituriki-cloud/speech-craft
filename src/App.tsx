import React, { useState, useEffect } from "react";
import { Download, Check } from "lucide-react";
import { DEFAULT_PROPOSAL, type ProposalDocument } from "./data/proposalData";
import { generateProposalPdf } from "./utils/pdfGenerator";
import { ProposalView } from "./components/ProposalView";
import { ProposalCustomizerModal } from "./components/ProposalCustomizerModal";
import { SpeechStudio, type StudioState } from "./components/SpeechStudio";

const STORAGE_PROPOSAL_KEY = "speechcraft_proposal_v1";
const STORAGE_STUDIO_KEY = "speechcraft_studio_v1";

const DEFAULT_STUDIO: StudioState = {
  title: "Introducing SpeechCraft Studio",
  audience: "Enterprise Product Buyers & Press",
  tone: "Confident & Clarifying",
  targetWpm: 135,
  script: `Good morning, everyone. Every major decision in an organization begins with someone standing up and making a case. Yet the tools we give speakers have barely changed in thirty years.

Today, we write speeches in software built for silent reading, and then we try to guess how they will sound out loud in a crowded room. We bury our strongest points inside long paragraphs. We rush past the numbers that actually matter.

SpeechCraft changes how teams move from draft to stage. Before you ever step to the lectern, our engine reads your remarks the way an audience hears them—flagging rushed transitions, sharpening hedged phrasing, and placing natural breath pauses where conviction needs space to land.

Let me show you what happens when preparation matches the weight of the moment.`,
};

export default function App() {
  const [activeView, setActiveView] = useState<"proposal" | "studio">("proposal");
  const [isCustomizerOpen, setIsCustomizerOpen] = useState(false);
  const [pdfJustDownloaded, setPdfJustDownloaded] = useState(false);
  const [includeStudioDraft, setIncludeStudioDraft] = useState(false);

  const [proposal, setProposal] = useState<ProposalDocument>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_PROPOSAL_KEY);
      if (saved) return JSON.parse(saved) as ProposalDocument;
    } catch {
      // ignore invalid storage
    }
    return DEFAULT_PROPOSAL;
  });

  const [studioState, setStudioState] = useState<StudioState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_STUDIO_KEY);
      if (saved) return JSON.parse(saved) as StudioState;
    } catch {
      // ignore invalid storage
    }
    return DEFAULT_STUDIO;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PROPOSAL_KEY, JSON.stringify(proposal));
    } catch {
      // ignore storage quota
    }
  }, [proposal]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_STUDIO_KEY, JSON.stringify(studioState));
    } catch {
      // ignore storage quota
    }
  }, [studioState]);

  const handleDownloadPdf = () => {
    generateProposalPdf(proposal, {
      includeStudioDraft,
      studioDraftTitle: studioState.title,
      studioDraftScript: studioState.script,
      studioAudience: studioState.audience,
      studioTone: studioState.tone,
    });
    setPdfJustDownloaded(true);
    window.setTimeout(() => setPdfJustDownloaded(false), 3000);
  };

  const navigateToSection = (sectionId: string) => {
    setActiveView("proposal");
    window.setTimeout(() => {
      const el = document.getElementById(sectionId);
      if (el) {
        el.scrollIntoView({ behavior: "smooth" });
      } else {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    }, 40);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FBF9F5] text-[#1C1917]">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 bg-[#FBF9F5]/95 backdrop-blur-sm border-b border-stone-200">
        <div className="max-w-6xl mx-auto px-6 lg:px-10 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-element brand wordmark */}
          <button
            type="button"
            onClick={() => navigateToSection("top")}
            className="font-display text-xl font-medium tracking-tight text-stone-900 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#1E3A8A]"
          >
            SpeechCraft
          </button>

          {/* Zone 2: 4 concise single-line nav links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-stone-600"
          >
            <button
              type="button"
              onClick={() => navigateToSection("section-concept")}
              className={`hover:text-stone-900 transition-colors whitespace-nowrap shrink-0 ${
                activeView === "proposal" ? "text-stone-900" : ""
              }`}
            >
              Proposal
            </button>
            <button
              type="button"
              onClick={() => navigateToSection("section-architecture")}
              className="hover:text-stone-900 transition-colors whitespace-nowrap shrink-0"
            >
              Architecture
            </button>
            <button
              type="button"
              onClick={() => navigateToSection("section-roadmap")}
              className="hover:text-stone-900 transition-colors whitespace-nowrap shrink-0"
            >
              Roadmap
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveView("studio");
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className={`hover:text-stone-900 transition-colors whitespace-nowrap shrink-0 ${
                activeView === "studio" ? "text-[#1E3A8A] underline underline-offset-4" : ""
              }`}
            >
              Live Studio
            </button>
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={handleDownloadPdf}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#1E3A8A] hover:bg-[#172E6E] rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A8A]"
            >
              {pdfJustDownloaded ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  PDF Ready
                </>
              ) : (
                <>
                  <Download className="w-3.5 h-3.5" />
                  Download PDF
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      <div id="top" className="flex-1">
        {activeView === "proposal" ? (
          <ProposalView
            proposal={proposal}
            onDownloadPdf={handleDownloadPdf}
            onOpenCustomizer={() => setIsCustomizerOpen(true)}
            onOpenStudio={() => {
              setActiveView("studio");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            pdfJustDownloaded={pdfJustDownloaded}
          />
        ) : (
          <SpeechStudio
            studioState={studioState}
            onChangeStudioState={setStudioState}
            includeInPdf={includeStudioDraft}
            onToggleIncludeInPdf={setIncludeStudioDraft}
            onDownloadPdf={handleDownloadPdf}
            onBackToProposal={() => {
              setActiveView("proposal");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          />
        )}
      </div>

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-stone-200 bg-white mt-16">
        <div className="max-w-6xl mx-auto px-6 lg:px-10 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-stone-500">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-display text-sm text-stone-900">SpeechCraft</span>
            <span aria-hidden="true">·</span>
            <span>{proposal.metadata.preparedBy}</span>
            <span aria-hidden="true">·</span>
            <span>{proposal.metadata.date}</span>
          </div>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => setIsCustomizerOpen(true)}
              className="hover:text-stone-900 transition-colors"
            >
              Customize Proposal
            </button>
            <button
              type="button"
              onClick={handleDownloadPdf}
              className="hover:text-stone-900 transition-colors font-medium text-[#1E3A8A]"
            >
              Download SPEECHCRAFT PDF
            </button>
          </div>
        </div>
      </footer>

      <ProposalCustomizerModal
        isOpen={isCustomizerOpen}
        onClose={() => setIsCustomizerOpen(false)}
        proposal={proposal}
        onChange={setProposal}
        onReset={() => setProposal(DEFAULT_PROPOSAL)}
        onDownloadPdf={handleDownloadPdf}
        includeStudioDraft={includeStudioDraft}
        onToggleIncludeStudioDraft={setIncludeStudioDraft}
        hasStudioDraft={studioState.script.trim().length > 0}
      />
    </div>
  );
}
