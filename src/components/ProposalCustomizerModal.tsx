import React from "react";
import { X, RotateCcw, Download } from "lucide-react";
import type { ProposalDocument } from "../data/proposalData";

interface ProposalCustomizerModalProps {
  isOpen: boolean;
  onClose: () => void;
  proposal: ProposalDocument;
  onChange: (updated: ProposalDocument) => void;
  onReset: () => void;
  onDownloadPdf: () => void;
  includeStudioDraft: boolean;
  onToggleIncludeStudioDraft: (val: boolean) => void;
  hasStudioDraft: boolean;
}

export const ProposalCustomizerModal: React.FC<ProposalCustomizerModalProps> = ({
  isOpen,
  onClose,
  proposal,
  onChange,
  onReset,
  onDownloadPdf,
  includeStudioDraft,
  onToggleIncludeStudioDraft,
  hasStudioDraft,
}) => {
  if (!isOpen) return null;

  const updateMeta = (field: keyof ProposalDocument["metadata"], value: string) => {
    onChange({
      ...proposal,
      metadata: {
        ...proposal.metadata,
        [field]: value,
      },
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-end bg-stone-950/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="customizer-title"
    >
      <div className="relative h-full w-full max-w-xl bg-[#FBF9F5] border-l border-stone-200 flex flex-col shadow-2xl">
        <div className="flex items-center justify-between px-6 py-5 border-b border-stone-200 bg-white">
          <div>
            <h2 id="customizer-title" className="font-display text-xl font-medium text-stone-900">
              Tailor Proposal Document
            </h2>
            <p className="text-xs text-stone-500 mt-0.5">
              Changes update the reading manuscript and exported PDF immediately.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-stone-500 hover:text-stone-900 rounded-md hover:bg-stone-100 transition-colors focus-visible:outline-2 focus-visible:outline-[#1E3A8A]"
            aria-label="Close proposal editor"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-stone-700 mb-1.5" htmlFor="meta-title">
                Project Title
              </label>
              <input
                id="meta-title"
                type="text"
                value={proposal.metadata.title}
                onChange={(e) => updateMeta("title", e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-md text-stone-900 focus:outline-none focus:border-[#1E3A8A]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-stone-700 mb-1.5" htmlFor="meta-ref">
                Document Reference
              </label>
              <input
                id="meta-ref"
                type="text"
                value={proposal.metadata.documentRef}
                onChange={(e) => updateMeta("documentRef", e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono bg-white border border-stone-300 rounded-md text-stone-900 focus:outline-none focus:border-[#1E3A8A]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-stone-700 mb-1.5" htmlFor="meta-subtitle">
              Proposal Subtitle
            </label>
            <input
              id="meta-subtitle"
              type="text"
              value={proposal.metadata.subtitle}
              onChange={(e) => updateMeta("subtitle", e.target.value)}
              className="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-md text-stone-900 focus:outline-none focus:border-[#1E3A8A]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-stone-700 mb-1.5" htmlFor="meta-for">
                Prepared For
              </label>
              <input
                id="meta-for"
                type="text"
                value={proposal.metadata.preparedFor}
                onChange={(e) => updateMeta("preparedFor", e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-md text-stone-900 focus:outline-none focus:border-[#1E3A8A]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-stone-700 mb-1.5" htmlFor="meta-by">
                Prepared By
              </label>
              <input
                id="meta-by"
                type="text"
                value={proposal.metadata.preparedBy}
                onChange={(e) => updateMeta("preparedBy", e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-md text-stone-900 focus:outline-none focus:border-[#1E3A8A]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-stone-700 mb-1.5" htmlFor="meta-date">
              Publication Date
            </label>
            <input
              id="meta-date"
              type="text"
              value={proposal.metadata.date}
              onChange={(e) => updateMeta("date", e.target.value)}
              className="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-md text-stone-900 focus:outline-none focus:border-[#1E3A8A]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-stone-700 mb-1.5" htmlFor="meta-brief">
              Executive Abstract
            </label>
            <textarea
              id="meta-brief"
              rows={4}
              value={proposal.metadata.executiveBrief}
              onChange={(e) => updateMeta("executiveBrief", e.target.value)}
              className="w-full px-3 py-2 text-sm leading-relaxed bg-white border border-stone-300 rounded-md text-stone-900 focus:outline-none focus:border-[#1E3A8A]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-stone-700 mb-1.5" htmlFor="concept-quote">
              Thesis Pull Quote
            </label>
            <textarea
              id="concept-quote"
              rows={2}
              value={proposal.concept.pullQuote}
              onChange={(e) =>
                onChange({
                  ...proposal,
                  concept: { ...proposal.concept, pullQuote: e.target.value },
                })
              }
              className="w-full px-3 py-2 text-sm leading-relaxed bg-white border border-stone-300 rounded-md text-stone-900 focus:outline-none focus:border-[#1E3A8A]"
            />
          </div>

          <div className="pt-4 border-t border-stone-200">
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={includeStudioDraft}
                disabled={!hasStudioDraft}
                onChange={(e) => onToggleIncludeStudioDraft(e.target.checked)}
                className="mt-1 h-4 w-4 rounded border-stone-300 text-[#1E3A8A] focus:ring-[#1E3A8A]"
              />
              <div>
                <span className="block text-sm font-medium text-stone-900">
                  Append Live Studio Speech Draft as Appendix
                </span>
                <span className="block text-xs text-stone-500 mt-0.5">
                  {hasStudioDraft
                    ? "Includes your current Speech Studio manuscript at the end of the exported PDF."
                    : "Write or load a speech in the Live Studio tab to enable appendix export."}
                </span>
              </div>
            </label>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 px-6 py-4 border-t border-stone-200 bg-white">
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-stone-600 hover:text-stone-900 border border-stone-300 rounded-md hover:bg-stone-50 transition-colors whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Defaults
          </button>

          <button
            type="button"
            onClick={() => {
              onDownloadPdf();
              onClose();
            }}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-[#1E3A8A] hover:bg-[#172E6E] rounded-md transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            Download Custom PDF
          </button>
        </div>
      </div>
    </div>
  );
};
