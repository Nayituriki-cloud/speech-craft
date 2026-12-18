import React, { useState, useEffect } from "react";
import { Download, SlidersHorizontal, ArrowRight, Check } from "lucide-react";
import type { ProposalDocument } from "../data/proposalData";

interface ProposalViewProps {
  proposal: ProposalDocument;
  onDownloadPdf: () => void;
  onOpenCustomizer: () => void;
  onOpenStudio: () => void;
  pdfJustDownloaded: boolean;
}

const CHAPTERS = [
  { id: "section-concept", num: "01", label: "Project Concept" },
  { id: "section-modules", num: "02", label: "App Modules" },
  { id: "section-ai", num: "03", label: "AI Features" },
  { id: "section-architecture", num: "04", label: "Technology Architecture" },
  { id: "section-business", num: "05", label: "Business Model" },
  { id: "section-roadmap", num: "06", label: "Development Roadmap" },
  { id: "section-security", num: "07", label: "Privacy & Security" },
];

export const ProposalView: React.FC<ProposalViewProps> = ({
  proposal,
  onDownloadPdf,
  onOpenCustomizer,
  onOpenStudio,
  pdfJustDownloaded,
}) => {
  const [activeChapter, setActiveChapter] = useState<string>("section-concept");
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [studioImgFailed, setStudioImgFailed] = useState(false);
  const [readProgress, setReadProgress] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight > 0) {
        setReadProgress(Math.min(100, Math.max(0, (window.scrollY / docHeight) * 100)));
      }

      for (let i = CHAPTERS.length - 1; i >= 0; i--) {
        const el = document.getElementById(CHAPTERS[i].id);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= 180) {
            setActiveChapter(CHAPTERS[i].id);
            break;
          }
        }
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <div>
      {/* Thin editorial reading progress bar */}
      <div className="fixed top-[65px] left-0 right-0 h-[2px] bg-stone-200/70 z-30 pointer-events-none">
        <div
          className="h-full bg-[#1E3A8A] transition-[width] duration-150"
          style={{ width: `${readProgress}%` }}
        />
      </div>

      {/* Institutional Hero */}
      <section className="max-w-6xl mx-auto px-6 lg:px-10 pt-10 pb-12 border-b border-stone-200">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-between py-2">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500 font-medium tracking-wide">
                <span>Professional Project Proposal</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">{proposal.metadata.documentRef}</span>
                <span aria-hidden="true">·</span>
                <span>{proposal.metadata.date}</span>
              </div>

              <h1 className="font-display text-4xl sm:text-5xl font-medium tracking-tight text-stone-900 mt-4 leading-[1.1] text-balance">
                {proposal.metadata.title}
              </h1>

              <p className="font-display italic text-xl text-stone-600 mt-3 leading-snug max-w-2xl">
                {proposal.metadata.subtitle}
              </p>

              <p className="text-[15.5px] leading-[1.7] text-stone-700 mt-6 max-w-2xl">
                {proposal.metadata.executiveBrief}
              </p>
            </div>

            <div className="mt-8 pt-6 border-t border-stone-200 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onDownloadPdf}
                className="inline-flex items-center gap-2.5 px-5 py-2.5 text-sm font-semibold text-white bg-[#1E3A8A] hover:bg-[#172E6E] rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A8A]"
              >
                {pdfJustDownloaded ? (
                  <>
                    <Check className="w-4 h-4" />
                    PDF Downloaded
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4" />
                    Download Proposal PDF
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={onOpenCustomizer}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-stone-800 bg-white border border-stone-300 hover:bg-stone-50 rounded-md transition-colors whitespace-nowrap shrink-0"
              >
                <SlidersHorizontal className="w-4 h-4 text-stone-500" />
                Customize Cover &amp; Export
              </button>

              <button
                type="button"
                onClick={onOpenStudio}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium text-[#1E3A8A] hover:text-[#172E6E] transition-colors whitespace-nowrap shrink-0"
              >
                Try Live Speech Studio
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col">
            <div className="relative flex-1 min-h-[260px] lg:min-h-full bg-stone-200 rounded-md overflow-hidden border border-stone-200">
              {!heroImgFailed ? (
                <img
                  src="/src/assets/images/hero_speechcraft_stage_1797548317921.jpg"
                  alt="Architectural auditorium lectern bathed in natural daylight"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-8 bg-stone-100 text-stone-600 text-center">
                  <span className="font-display text-2xl text-stone-800">SPEECHCRAFT</span>
                  <span className="text-xs mt-2 text-stone-500">Executive Communication Architecture</span>
                </div>
              )}
            </div>
            <p className="text-xs font-serif italic text-stone-500 mt-2">
              Fig. 1 — Architectural acoustic staging for live executive and institutional address.
            </p>
          </div>
        </div>

        {/* Full-width 4-column operational specification strip */}
        <dl className="grid grid-cols-2 lg:grid-cols-4 gap-6 mt-10 pt-8 border-t border-stone-200">
          <div>
            <dt className="text-xs font-medium text-stone-500">Prepared For</dt>
            <dd className="text-sm font-medium text-stone-900 mt-1">{proposal.metadata.preparedFor}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-stone-500">Delivery Horizon</dt>
            <dd className="text-sm font-mono tabular-nums font-medium text-stone-900 mt-1">
              24 Weeks · 4 Phases
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-stone-500">AI Core Engine</dt>
            <dd className="text-sm font-medium text-stone-900 mt-1">Gemini Interactions API</dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-stone-500">Privacy Posture</dt>
            <dd className="text-sm font-medium text-stone-900 mt-1">Stateless Zero-Retention</dd>
          </div>
        </dl>
      </section>

      {/* Main Proposal Body: Sticky Chapter Index + Editorial Manuscript */}
      <div className="max-w-6xl mx-auto px-6 lg:px-10 py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left Sticky Chapter Navigation */}
          <aside className="hidden lg:block lg:col-span-3 sticky top-24">
            <p className="text-xs font-semibold tracking-wider text-stone-500 mb-4">
              Proposal Chapters
            </p>
            <nav aria-label="Proposal sections" className="space-y-1 border-t border-stone-200 pt-3">
              {CHAPTERS.map((chap) => {
                const isActive = activeChapter === chap.id;
                return (
                  <a
                    key={chap.id}
                    href={`#${chap.id}`}
                    className={`flex items-baseline gap-3 py-2 text-sm transition-colors border-b border-stone-200/70 ${
                      isActive
                        ? "text-[#1E3A8A] font-semibold"
                        : "text-stone-600 hover:text-stone-900"
                    }`}
                  >
                    <span className="font-mono text-xs tabular-nums text-stone-400">{chap.num}</span>
                    <span className="truncate">{chap.label}</span>
                  </a>
                );
              })}
            </nav>

            <div className="mt-8 p-4 bg-white border border-stone-200 rounded-md">
              <p className="text-xs font-medium text-stone-900">Ready for Distribution</p>
              <p className="text-xs text-stone-500 mt-1 leading-relaxed">
                Generates a formatted multi-page A4 proposal PDF containing all seven chapters.
              </p>
              <button
                type="button"
                onClick={onDownloadPdf}
                className="mt-3 w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold text-white bg-[#1E3A8A] hover:bg-[#172E6E] rounded-md transition-colors whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" />
                Download PDF Packet
              </button>
            </div>
          </aside>

          {/* Right Manuscript Column */}
          <main className="lg:col-span-9 space-y-20">
            {/* 01. Project Concept */}
            <section id="section-concept" className="scroll-mt-24">
              <div className="flex items-baseline gap-3 text-xs font-mono text-[#1E3A8A] tabular-nums">
                <span>01</span>
                <span aria-hidden="true">/</span>
                <span className="font-sans font-medium text-stone-500">Vision &amp; Opportunity</span>
              </div>
              <h2 className="font-display text-3xl font-medium text-stone-900 mt-2 pb-4 border-b border-stone-200">
                Project Concept
              </h2>

              <div className="mt-6 space-y-6 max-w-2xl text-[15.5px] leading-[1.75] text-stone-700">
                <p className="first-letter:text-5xl first-letter:font-display first-letter:font-medium first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:text-stone-900">
                  {proposal.concept.overview}
                </p>

                <div>
                  <h3 className="font-display text-xl font-medium text-stone-900 mb-2">
                    Core Communication Friction
                  </h3>
                  <p>{proposal.concept.problemStatement}</p>
                </div>

                <div>
                  <h3 className="font-display text-xl font-medium text-stone-900 mb-2">
                    The SpeechCraft Thesis
                  </h3>
                  <p>{proposal.concept.solutionThesis}</p>
                </div>
              </div>

              <blockquote className="my-10 py-6 border-y border-stone-300 max-w-2xl">
                <p className="font-display italic text-2xl text-stone-900 leading-snug">
                  “{proposal.concept.pullQuote}”
                </p>
              </blockquote>

              <div className="max-w-2xl">
                <h3 className="font-display text-xl font-medium text-stone-900 mb-4">
                  Primary Audience Segments
                </h3>
                <ul className="divide-y divide-stone-200 border-y border-stone-200">
                  {proposal.concept.targetSegments.map((seg, i) => (
                    <li key={i} className="py-3.5 flex items-baseline gap-4 text-sm text-stone-700">
                      <span className="font-mono text-xs tabular-nums text-stone-400">
                        0{i + 1}
                      </span>
                      <span>{seg}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </section>

            {/* 02. App Modules */}
            <section id="section-modules" className="scroll-mt-24">
              <div className="flex items-baseline gap-3 text-xs font-mono text-[#1E3A8A] tabular-nums">
                <span>02</span>
                <span aria-hidden="true">/</span>
                <span className="font-sans font-medium text-stone-500">Product Surface</span>
              </div>
              <h2 className="font-display text-3xl font-medium text-stone-900 mt-2 pb-4 border-b border-stone-200">
                Core Application Modules
              </h2>

              <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
                {proposal.modules.map((mod) => (
                  <article
                    key={mod.name}
                    className="bg-white border border-stone-200 rounded-md p-6 flex flex-col justify-between"
                  >
                    <div>
                      <h3 className="font-display text-lg font-medium text-stone-900">
                        {mod.name}
                      </h3>
                      <p className="text-sm font-medium text-[#1E3A8A] mt-1.5">{mod.purpose}</p>
                      <p className="text-sm text-stone-600 leading-relaxed mt-3">
                        {mod.keyCapabilities}
                      </p>
                    </div>
                    <div className="mt-5 pt-3 border-t border-stone-100 text-xs text-stone-500">
                      Primary users: <span className="text-stone-800 font-medium">{mod.primaryUsers}</span>
                    </div>
                  </article>
                ))}
              </div>
            </section>

            {/* 03. AI Features */}
            <section id="section-ai" className="scroll-mt-24">
              <div className="flex items-baseline gap-3 text-xs font-mono text-[#1E3A8A] tabular-nums">
                <span>03</span>
                <span aria-hidden="true">/</span>
                <span className="font-sans font-medium text-stone-500">Intelligent Coaching</span>
              </div>
              <h2 className="font-display text-3xl font-medium text-stone-900 mt-2 pb-4 border-b border-stone-200">
                AI Rhetorical &amp; Delivery Features
              </h2>

              <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                <div className="lg:col-span-7 divide-y divide-stone-200 border-y border-stone-200">
                  {proposal.aiFeatures.map((feat, idx) => (
                    <div key={feat.title} className="py-5">
                      <div className="flex items-baseline gap-3">
                        <span className="font-mono text-xs tabular-nums text-[#1E3A8A]">
                          0{idx + 1}
                        </span>
                        <h3 className="font-display text-lg font-medium text-stone-900">
                          {feat.title}
                        </h3>
                      </div>
                      <p className="text-sm text-stone-600 leading-relaxed mt-2 pl-7">
                        <strong className="font-medium text-stone-800">Mechanism:</strong>{" "}
                        {feat.mechanism}
                      </p>
                      <p className="text-sm text-stone-700 leading-relaxed mt-1.5 pl-7">
                        <strong className="font-medium text-stone-900">Speaker Outcome:</strong>{" "}
                        {feat.speakerOutcome}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="lg:col-span-5">
                  <div className="bg-stone-200 rounded-md overflow-hidden border border-stone-200 aspect-[4/3]">
                    {!studioImgFailed ? (
                      <img
                        src="/src/assets/images/editorial_studio_mic_1797548317400.jpg"
                        alt="Studio condenser microphone beside open speech manuscript on stone desk"
                        referrerPolicy="no-referrer"
                        onError={() => setStudioImgFailed(true)}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center p-6 bg-stone-100 text-stone-500 text-sm">
                        SpeechCraft Coaching Workspace
                      </div>
                    )}
                  </div>
                  <p className="text-xs font-serif italic text-stone-500 mt-2">
                    Fig. 2 — Synchronizing written manuscript phrasing with acoustic rehearsal pacing.
                  </p>
                  <button
                    type="button"
                    onClick={onOpenStudio}
                    className="mt-4 w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-stone-900 bg-white border border-stone-300 hover:bg-stone-50 rounded-md transition-colors"
                  >
                    Launch Interactive AI Studio
                    <ArrowRight className="w-4 h-4 text-[#1E3A8A]" />
                  </button>
                </div>
              </div>
            </section>

            {/* 04. Technology Architecture */}
            <section id="section-architecture" className="scroll-mt-24">
              <div className="flex items-baseline gap-3 text-xs font-mono text-[#1E3A8A] tabular-nums">
                <span>04</span>
                <span aria-hidden="true">/</span>
                <span className="font-sans font-medium text-stone-500">Systems Stack</span>
              </div>
              <h2 className="font-display text-3xl font-medium text-stone-900 mt-2 pb-4 border-b border-stone-200">
                Technology Architecture
              </h2>

              <p className="text-[15.5px] leading-[1.7] text-stone-700 mt-6 max-w-2xl">
                {proposal.architecture.summary}
              </p>

              <div className="mt-6 overflow-x-auto bg-white border border-stone-200 rounded-md">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-stone-200 bg-stone-50/80 text-xs font-semibold text-stone-600">
                      <th className="py-3 px-4">System Layer</th>
                      <th className="py-3 px-4">Technology</th>
                      <th className="py-3 px-4">Core Responsibility</th>
                      <th className="py-3 px-4 text-right whitespace-nowrap">Target SLA</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-200 text-sm">
                    {proposal.architecture.layers.map((row) => (
                      <tr key={row.layer} className="hover:bg-stone-50/60 transition-colors">
                        <td className="py-3.5 px-4 font-medium text-stone-900 align-top">
                          {row.layer}
                        </td>
                        <td className="py-3.5 px-4 font-mono text-xs text-[#1E3A8A] align-top">
                          {row.technology}
                        </td>
                        <td className="py-3.5 px-4 text-stone-600 leading-relaxed align-top">
                          {row.responsibility}
                        </td>
                        <td className="py-3.5 px-4 font-mono text-xs tabular-nums text-stone-800 text-right whitespace-nowrap align-top">
                          {row.slaTarget}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* 05. Business Model */}
            <section id="section-business" className="scroll-mt-24">
              <div className="flex items-baseline gap-3 text-xs font-mono text-[#1E3A8A] tabular-nums">
                <span>05</span>
                <span aria-hidden="true">/</span>
                <span className="font-sans font-medium text-stone-500">Commercial Model</span>
              </div>
              <h2 className="font-display text-3xl font-medium text-stone-900 mt-2 pb-4 border-b border-stone-200">
                Business Model &amp; Pricing Tiers
              </h2>

              <p className="text-[15.5px] leading-[1.7] text-stone-700 mt-6 max-w-2xl">
                {proposal.businessModel.summary}
              </p>

              <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-5">
                {proposal.businessModel.tiers.map((tier) => (
                  <div
                    key={tier.tierName}
                    className="bg-white border border-stone-200 rounded-md p-6 flex flex-col justify-between"
                  >
                    <div>
                      <p className="text-xs font-medium text-stone-500">{tier.audienceLabel}</p>
                      <h3 className="font-display text-xl font-medium text-stone-900 mt-1">
                        {tier.tierName}
                      </h3>
                      <p className="font-mono tabular-nums text-lg font-medium text-[#1E3A8A] mt-3 pb-3 border-b border-stone-200">
                        {tier.priceMonthly}
                      </p>
                      <p className="text-xs font-mono text-stone-600 mt-3 leading-relaxed">
                        {tier.limits}
                      </p>
                      <p className="text-sm text-stone-700 mt-3 leading-relaxed">
                        {tier.includedCapabilities}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-8 max-w-2xl">
                <h3 className="font-display text-lg font-medium text-stone-900 mb-3">
                  Growth &amp; Retention Levers
                </h3>
                <ul className="space-y-2.5 text-sm text-stone-700">
                  {proposal.businessModel.revenueDrivers.map((drv, i) => (
                    <li key={i} className="flex items-baseline gap-3">
                      <span className="font-mono text-xs tabular-nums text-stone-400">
                        0{i + 1}
                      </span>
                      <span>{drv}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </section>

            {/* 06. Development Roadmap */}
            <section id="section-roadmap" className="scroll-mt-24">
              <div className="flex items-baseline gap-3 text-xs font-mono text-[#1E3A8A] tabular-nums">
                <span>06</span>
                <span aria-hidden="true">/</span>
                <span className="font-sans font-medium text-stone-500">Execution Plan</span>
              </div>
              <h2 className="font-display text-3xl font-medium text-stone-900 mt-2 pb-4 border-b border-stone-200">
                24-Week Development Roadmap
              </h2>

              <p className="text-[15.5px] leading-[1.7] text-stone-700 mt-6 max-w-2xl">
                {proposal.roadmap.summary}
              </p>

              <div className="mt-6 divide-y divide-stone-200 border-y border-stone-200 bg-white px-6 rounded-md border">
                {proposal.roadmap.phases.map((phase) => (
                  <div key={phase.phase} className="py-5 grid grid-cols-1 md:grid-cols-12 gap-4">
                    <div className="md:col-span-4">
                      <span className="font-mono text-xs tabular-nums font-medium text-[#1E3A8A]">
                        {phase.window}
                      </span>
                      <h3 className="font-display text-base font-medium text-stone-900 mt-1">
                        {phase.phase}
                      </h3>
                    </div>
                    <div className="md:col-span-8 space-y-2 text-sm">
                      <p className="text-stone-700 leading-relaxed">
                        <strong className="font-medium text-stone-900">Deliverables:</strong>{" "}
                        {phase.deliverables}
                      </p>
                      <p className="text-stone-500 leading-relaxed">
                        <strong className="font-medium text-stone-700">Exit Criteria:</strong>{" "}
                        {phase.exitCriteria}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* 07. Privacy & Security Strategy */}
            <section id="section-security" className="scroll-mt-24">
              <div className="flex items-baseline gap-3 text-xs font-mono text-[#1E3A8A] tabular-nums">
                <span>07</span>
                <span aria-hidden="true">/</span>
                <span className="font-sans font-medium text-stone-500">Data Governance</span>
              </div>
              <h2 className="font-display text-3xl font-medium text-stone-900 mt-2 pb-4 border-b border-stone-200">
                Privacy &amp; Security Strategy
              </h2>

              <p className="text-[15.5px] leading-[1.7] text-stone-700 mt-6 max-w-2xl">
                {proposal.security.summary}
              </p>

              <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-5">
                {proposal.security.controls.map((ctrl) => (
                  <div
                    key={ctrl.domain}
                    className="bg-white border border-stone-200 rounded-md p-5"
                  >
                    <h3 className="font-display text-base font-medium text-stone-900">
                      {ctrl.domain}
                    </h3>
                    <p className="text-sm text-stone-700 mt-2 leading-relaxed">{ctrl.policy}</p>
                    <p className="text-xs font-mono text-stone-500 mt-3 pt-3 border-t border-stone-100 leading-relaxed">
                      {ctrl.implementation}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          </main>
        </div>
      </div>
    </div>
  );
};
