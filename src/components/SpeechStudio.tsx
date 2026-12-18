import React, { useState, useEffect, useRef } from "react";
import { Play, Pause, RotateCcw, Download, Check, ArrowLeft, Loader2, AlertCircle } from "lucide-react";

interface WeakPhrase {
  original: string;
  suggestion: string;
  reason: string;
}

interface SpeechAnalysisResult {
  executiveSummary: string;
  clarityAssessment: string;
  pacingNotes: string;
  rhetoricalDevicesFound: string[];
  weakPhrases: WeakPhrase[];
  coachingChecklist: string[];
}

interface SpeechRefineResult {
  revisedScript: string;
  keyChanges: string[];
}

export interface StudioState {
  title: string;
  audience: string;
  tone: string;
  targetWpm: number;
  script: string;
}

interface SpeechStudioProps {
  studioState: StudioState;
  onChangeStudioState: (next: StudioState) => void;
  includeInPdf: boolean;
  onToggleIncludeInPdf: (val: boolean) => void;
  onDownloadPdf: () => void;
  onBackToProposal: () => void;
}

const SAMPLE_SPEECHES: Array<{ label: string; title: string; audience: string; tone: string; script: string }> = [
  {
    label: "Product Keynote",
    title: "Introducing SpeechCraft Studio",
    audience: "Enterprise Product Buyers & Press",
    tone: "Confident & Clarifying",
    script: `Good morning, everyone. Every major decision in an organization begins with someone standing up and making a case. Yet the tools we give speakers have barely changed in thirty years.

Today, we write speeches in software built for silent reading, and then we try to guess how they will sound out loud in a crowded room. We bury our strongest points inside long paragraphs. We rush past the numbers that actually matter.

SpeechCraft changes how teams move from draft to stage. Before you ever step to the lectern, our engine reads your remarks the way an audience hears them—flagging rushed transitions, sharpening hedged phrasing, and placing natural breath pauses where conviction needs space to land.

Let me show you what happens when preparation matches the weight of the moment.`,
  },
  {
    label: "Board Briefing",
    title: "Q4 Operating Margin & Capital Plan",
    audience: "Board of Directors",
    tone: "Executive & Disciplined",
    script: `Thank you, Chair and members of the Board. Over the past two quarters, we made a deliberate trade-off: we slowed non-core hiring to fund our core enterprise platform ahead of schedule.

That decision is now visible in our unit economics. Net revenue retention rose to 118 percent in the enterprise segment, while support costs per seat declined by 14 percent. We are no longer scaling headcount linearly with customer growth.

In the coming fiscal year, we recommend directing 70 percent of incremental capital toward self-serve onboarding and automated security compliance—the two levers that shorten our sales cycle below forty-five days. I welcome your questions on the allocation model.`,
  },
  {
    label: "Commencement",
    title: "The Craft of Unhurried Attention",
    audience: "Graduating Class & Families",
    tone: "Warm & Reflective",
    script: `Graduates, faculty, and families—congratulations on reaching this morning.

When you leave this courtyard, almost every tool in your pocket will reward you for answering quickly rather than thinking clearly. Speed has become the easiest metric to measure, and the least reliable measure of judgment.

My single charge to you is simple: protect your capacity for unhurried attention. Read difficult arguments in full before replying. Listen to the quietest voice in the project room. And when you speak, say only what you are prepared to stand behind five years from now.

The world has enough noise. It is waiting for your clarity.`,
  },
];

function formatDuration(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = Math.floor(totalSeconds % 60);
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export const SpeechStudio: React.FC<SpeechStudioProps> = ({
  studioState,
  onChangeStudioState,
  includeInPdf,
  onToggleIncludeInPdf,
  onDownloadPdf,
  onBackToProposal,
}) => {
  const [studioMode, setStudioMode] = useState<"editor" | "teleprompter">("editor");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isRefining, setIsRefining] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<SpeechAnalysisResult | null>(null);
  const [refineSummary, setRefineSummary] = useState<string[] | null>(null);
  const [previousScript, setPreviousScript] = useState<string | null>(null);
  const [appliedEdits, setAppliedEdits] = useState<Record<string, boolean>>({});

  // Teleprompter state
  const [isPlaying, setIsPlaying] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [promptFontSize, setPromptFontSize] = useState(32);
  const prompterRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const lastFrameRef = useRef<number | null>(null);

  const words = studioState.script.trim() ? studioState.script.trim().split(/\s+/).length : 0;
  const pauseCount = (studioState.script.match(/\[PAUSE\]/gi) ?? []).length;
  const estimatedSeconds = Math.round((words / studioState.targetWpm) * 60 + pauseCount * 1.5);

  useEffect(() => {
    if (studioMode !== "teleprompter" || !isPlaying) {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      lastFrameRef.current = null;
      return;
    }

    const pxPerSecond = (studioState.targetWpm / 135) * 34 * (promptFontSize / 32);

    const tick = (now: number) => {
      if (lastFrameRef.current !== null) {
        const dt = (now - lastFrameRef.current) / 1000;
        setElapsedSec((prev) => prev + dt);
        if (prompterRef.current) {
          prompterRef.current.scrollTop += pxPerSecond * dt;
        }
      }
      lastFrameRef.current = now;
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [studioMode, isPlaying, studioState.targetWpm, promptFontSize]);

  const handleAnalyze = async () => {
    setErrorMsg(null);
    setIsAnalyzing(true);
    setAppliedEdits({});
    try {
      const res = await fetch("/api/speech/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          script: studioState.script,
          audience: studioState.audience,
          tone: studioState.tone,
          targetWpm: studioState.targetWpm,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Unable to analyze speech draft.");
      }
      setAnalysis(data as SpeechAnalysisResult);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to connect to coaching service.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleRefine = async () => {
    setErrorMsg(null);
    setIsRefining(true);
    try {
      const res = await fetch("/api/speech/refine", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          script: studioState.script,
          audience: studioState.audience,
          tone: studioState.tone,
          goal: "Elevate opening hook, sharpen transitions, and add strategic [PAUSE] cues for live delivery.",
        }),
      });
      const data = (await res.json()) as SpeechRefineResult & { error?: string };
      if (!res.ok) {
        throw new Error(data.error || "Unable to refine speech draft.");
      }
      setPreviousScript(studioState.script);
      onChangeStudioState({ ...studioState, script: data.revisedScript });
      setRefineSummary(data.keyChanges);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to connect to speechwriting service.");
    } finally {
      setIsRefining(false);
    }
  };

  const applyWeakPhraseEdit = (item: WeakPhrase) => {
    if (!studioState.script.includes(item.original)) return;
    onChangeStudioState({
      ...studioState,
      script: studioState.script.replace(item.original, item.suggestion),
    });
    setAppliedEdits((prev) => ({ ...prev, [item.original]: true }));
  };

  const resetTeleprompter = () => {
    setIsPlaying(false);
    setElapsedSec(0);
    if (prompterRef.current) {
      prompterRef.current.scrollTop = 0;
    }
  };

  return (
    <section className="max-w-6xl mx-auto px-6 lg:px-10 py-10">
      {/* Workspace Header & Controls */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-stone-200">
        <div>
          <button
            type="button"
            onClick={onBackToProposal}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-500 hover:text-stone-900 mb-3 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Project Proposal
          </button>
          <h1 className="font-display text-3xl sm:text-4xl font-medium text-stone-900">
            SpeechCraft Live Coaching Studio
          </h1>
          <p className="text-sm text-stone-600 mt-1.5 max-w-2xl">
            Interactive demonstration of SpeechCraft’s Drafting Desk, AI Rhetorical Diagnostics, and
            Breath-Calibrated Teleprompter.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Segmented Mode Switch */}
          <div className="inline-flex items-center p-1 bg-stone-200/70 rounded-md border border-stone-200">
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setStudioMode("editor");
              }}
              className={`px-3.5 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
                studioMode === "editor"
                  ? "bg-white text-stone-900 shadow-xs"
                  : "text-stone-600 hover:text-stone-900"
              }`}
            >
              Draft &amp; Diagnose
            </button>
            <button
              type="button"
              onClick={() => setStudioMode("teleprompter")}
              className={`px-3.5 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
                studioMode === "teleprompter"
                  ? "bg-white text-stone-900 shadow-xs"
                  : "text-stone-600 hover:text-stone-900"
              }`}
            >
              Teleprompter Stage
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              if (!includeInPdf) onToggleIncludeInPdf(true);
              onDownloadPdf();
            }}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#1E3A8A] hover:bg-[#172E6E] rounded-md transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            Export Proposal + Speech PDF
          </button>
        </div>
      </div>

      {/* Sample Presets & Live Metrics Strip */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 py-4 border-b border-stone-200">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-stone-500 mr-1">Load sample:</span>
          {SAMPLE_SPEECHES.map((sample) => (
            <button
              key={sample.label}
              type="button"
              onClick={() => {
                setAnalysis(null);
                setRefineSummary(null);
                setPreviousScript(null);
                setErrorMsg(null);
                onChangeStudioState({
                  ...studioState,
                  title: sample.title,
                  audience: sample.audience,
                  tone: sample.tone,
                  script: sample.script,
                });
              }}
              className="px-3 py-1.5 text-xs font-medium text-stone-700 bg-white border border-stone-300 hover:bg-stone-50 rounded transition-colors whitespace-nowrap shrink-0"
            >
              {sample.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-5 text-xs text-stone-600 font-mono tabular-nums">
          <span>{words} words</span>
          <span aria-hidden="true" className="text-stone-300">
            ·
          </span>
          <span>{pauseCount} pauses</span>
          <span aria-hidden="true" className="text-stone-300">
            ·
          </span>
          <span className="text-stone-900 font-medium">
            Est. {formatDuration(estimatedSeconds)} @ {studioState.targetWpm} WPM
          </span>
        </div>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="mt-6 flex items-start gap-3 p-4 bg-red-50 border border-red-200 rounded-md text-sm text-red-900"
        >
          <AlertCircle className="w-4 h-4 text-red-700 mt-0.5 shrink-0" />
          <div>
            <p className="font-medium">Coaching request could not complete</p>
            <p className="text-xs text-red-700 mt-0.5">{errorMsg}</p>
          </div>
        </div>
      )}

      {studioMode === "editor" ? (
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Drafting Manuscript */}
          <div className="lg:col-span-7 bg-white border border-stone-200 rounded-md p-6 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-stone-600 mb-1" htmlFor="speech-title">
                  Speech Title
                </label>
                <input
                  id="speech-title"
                  type="text"
                  value={studioState.title}
                  onChange={(e) => onChangeStudioState({ ...studioState, title: e.target.value })}
                  className="w-full px-3 py-1.5 text-sm bg-[#FBF9F5] border border-stone-300 rounded text-stone-900 focus:outline-none focus:border-[#1E3A8A]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-600 mb-1" htmlFor="speech-audience">
                  Target Audience
                </label>
                <input
                  id="speech-audience"
                  type="text"
                  value={studioState.audience}
                  onChange={(e) => onChangeStudioState({ ...studioState, audience: e.target.value })}
                  className="w-full px-3 py-1.5 text-sm bg-[#FBF9F5] border border-stone-300 rounded text-stone-900 focus:outline-none focus:border-[#1E3A8A]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-600 mb-1" htmlFor="speech-tone">
                  Desired Tone
                </label>
                <input
                  id="speech-tone"
                  type="text"
                  value={studioState.tone}
                  onChange={(e) => onChangeStudioState({ ...studioState, tone: e.target.value })}
                  className="w-full px-3 py-1.5 text-sm bg-[#FBF9F5] border border-stone-300 rounded text-stone-900 focus:outline-none focus:border-[#1E3A8A]"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-medium text-stone-600" htmlFor="speech-script">
                  Manuscript Draft
                </label>
                <div className="flex items-center gap-2 text-xs text-stone-500">
                  <label htmlFor="wpm-slider">Target Pace:</label>
                  <input
                    id="wpm-slider"
                    type="range"
                    min={105}
                    max={175}
                    step={5}
                    value={studioState.targetWpm}
                    onChange={(e) =>
                      onChangeStudioState({ ...studioState, targetWpm: Number(e.target.value) })
                    }
                    className="w-24 accent-[#1E3A8A]"
                  />
                  <span className="font-mono tabular-nums text-stone-800">
                    {studioState.targetWpm} WPM
                  </span>
                </div>
              </div>

              <textarea
                id="speech-script"
                rows={15}
                value={studioState.script}
                onChange={(e) => onChangeStudioState({ ...studioState, script: e.target.value })}
                placeholder="Write or paste your speech draft here..."
                className="w-full p-4 font-display text-[16px] leading-[1.75] bg-[#FBF9F5] border border-stone-300 rounded-md text-stone-900 focus:outline-none focus:border-[#1E3A8A]"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-stone-200">
              <label className="inline-flex items-center gap-2 text-xs text-stone-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeInPdf}
                  onChange={(e) => onToggleIncludeInPdf(e.target.checked)}
                  className="h-3.5 w-3.5 rounded border-stone-300 text-[#1E3A8A]"
                />
                Include draft as Appendix in Proposal PDF
              </label>

              <div className="flex flex-wrap items-center gap-2.5">
                {previousScript && (
                  <button
                    type="button"
                    onClick={() => {
                      onChangeStudioState({ ...studioState, script: previousScript });
                      setPreviousScript(null);
                      setRefineSummary(null);
                    }}
                    className="px-3 py-2 text-xs font-medium text-stone-600 hover:text-stone-900 border border-stone-300 rounded-md transition-colors"
                  >
                    Revert Polish
                  </button>
                )}

                <button
                  type="button"
                  disabled={isRefining || isAnalyzing || studioState.script.trim().length < 10}
                  onClick={handleRefine}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-stone-900 bg-white border border-stone-300 hover:bg-stone-50 disabled:opacity-50 rounded-md transition-colors whitespace-nowrap"
                >
                  {isRefining && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  {isRefining ? "Polishing..." : "Polish & Add Pause Beats"}
                </button>

                <button
                  type="button"
                  disabled={isAnalyzing || isRefining || studioState.script.trim().length < 10}
                  onClick={handleAnalyze}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#1E3A8A] hover:bg-[#172E6E] disabled:opacity-50 rounded-md transition-colors whitespace-nowrap"
                >
                  {isAnalyzing && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  {isAnalyzing ? "Diagnosing..." : "Analyze Rhetorical Impact"}
                </button>
              </div>
            </div>
          </div>

          {/* Right: Diagnostic Feedback Panel */}
          <div className="lg:col-span-5 space-y-6">
            {refineSummary && (
              <div className="bg-white border border-stone-200 rounded-md p-5">
                <h2 className="font-display text-base font-medium text-stone-900">
                  Editorial Upgrades Applied
                </h2>
                <ul className="mt-3 space-y-2 text-xs text-stone-700 leading-relaxed">
                  {refineSummary.map((note, idx) => (
                    <li key={idx} className="flex items-baseline gap-2.5">
                      <span className="font-mono text-[#1E3A8A] tabular-nums">0{idx + 1}</span>
                      <span>{note}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {isAnalyzing ? (
              <div className="bg-white border border-stone-200 rounded-md p-6 space-y-4">
                <div className="h-5 w-44 bg-stone-200 rounded animate-pulse" />
                <div className="h-16 w-full bg-stone-100 rounded animate-pulse" />
                <div className="h-24 w-full bg-stone-100 rounded animate-pulse" />
                <div className="h-20 w-full bg-stone-100 rounded animate-pulse" />
              </div>
            ) : analysis ? (
              <div className="bg-white border border-stone-200 rounded-md p-6 space-y-6">
                <div>
                  <h2 className="font-display text-xl font-medium text-stone-900">
                    Rhetorical Diagnostic
                  </h2>
                  <p className="text-sm text-stone-700 mt-2 leading-relaxed">
                    {analysis.executiveSummary}
                  </p>
                </div>

                <div className="pt-4 border-t border-stone-200 space-y-3">
                  <div>
                    <h3 className="text-xs font-semibold text-stone-500">Clarity &amp; Structure</h3>
                    <p className="text-sm text-stone-700 mt-1 leading-relaxed">
                      {analysis.clarityAssessment}
                    </p>
                  </div>
                  <div>
                    <h3 className="text-xs font-semibold text-stone-500">Pacing &amp; Breath Rhythm</h3>
                    <p className="text-sm text-stone-700 mt-1 leading-relaxed">
                      {analysis.pacingNotes}
                    </p>
                  </div>
                </div>

                {analysis.rhetoricalDevicesFound.length > 0 && (
                  <div className="pt-4 border-t border-stone-200">
                    <h3 className="text-xs font-semibold text-stone-500 mb-2">
                      Rhetorical Strengths Observed
                    </h3>
                    <ul className="space-y-1.5 text-xs text-stone-700">
                      {analysis.rhetoricalDevicesFound.map((dev, i) => (
                        <li key={i} className="flex items-baseline gap-2">
                          <span className="font-mono text-stone-400">·</span>
                          <span>{dev}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {analysis.weakPhrases.length > 0 && (
                  <div className="pt-4 border-t border-stone-200">
                    <h3 className="text-xs font-semibold text-stone-500 mb-3">
                      Line-Level Strengthening
                    </h3>
                    <div className="space-y-3">
                      {analysis.weakPhrases.map((wp, idx) => {
                        const isApplied = Boolean(appliedEdits[wp.original]);
                        const canApply = studioState.script.includes(wp.original);
                        return (
                          <div
                            key={idx}
                            className="p-3.5 bg-[#FBF9F5] border border-stone-200 rounded text-xs space-y-1.5"
                          >
                            <p className="text-stone-500 line-through">{wp.original}</p>
                            <p className="text-stone-900 font-medium">{wp.suggestion}</p>
                            <p className="text-stone-600">{wp.reason}</p>
                            <div className="pt-1">
                              {isApplied ? (
                                <span className="inline-flex items-center gap-1 text-emerald-800 font-medium">
                                  <Check className="w-3.5 h-3.5" />
                                  Applied to draft
                                </span>
                              ) : canApply ? (
                                <button
                                  type="button"
                                  onClick={() => applyWeakPhraseEdit(wp)}
                                  className="text-[#1E3A8A] hover:underline font-semibold"
                                >
                                  Apply replacement
                                </button>
                              ) : null}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="pt-4 border-t border-stone-200">
                  <h3 className="text-xs font-semibold text-stone-500 mb-2">
                    Rehearsal Delivery Cues
                  </h3>
                  <ol className="space-y-2 text-xs text-stone-700">
                    {analysis.coachingChecklist.map((cue, i) => (
                      <li key={i} className="flex items-baseline gap-2.5">
                        <span className="font-mono text-[#1E3A8A] tabular-nums">0{i + 1}</span>
                        <span>{cue}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>
            ) : (
              <div className="bg-white border border-stone-200 rounded-md p-6">
                <h2 className="font-display text-lg font-medium text-stone-900">
                  Rhetorical Diagnostic Console
                </h2>
                <p className="text-sm text-stone-600 mt-2 leading-relaxed">
                  Select a sample speech or write your own remarks, then choose{" "}
                  <strong className="font-medium text-stone-900">Analyze Rhetorical Impact</strong>{" "}
                  to inspect spoken clarity, cadence notes, and one-click phrase upgrades.
                </p>
                <p className="text-xs text-stone-500 mt-4 pt-4 border-t border-stone-100 leading-relaxed">
                  Stateless processing: scripts submitted here are evaluated in real time without
                  server-side retention.
                </p>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Teleprompter Stage */
        <div className="mt-8 bg-[#161513] text-[#F5F2EC] rounded-md border border-stone-800 overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-4 border-b border-stone-800 bg-[#1D1B18]">
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => setIsPlaying((p) => !p)}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-stone-950 bg-[#F5F2EC] hover:bg-white rounded transition-colors whitespace-nowrap"
              >
                {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                {isPlaying ? "Pause Scroll" : "Start Rehearsal"}
              </button>

              <button
                type="button"
                onClick={resetTeleprompter}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-stone-300 hover:text-white border border-stone-700 rounded transition-colors whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-6 text-xs">
              <div className="flex items-center gap-2 text-stone-300">
                <label htmlFor="prompter-size">Text Size</label>
                <input
                  id="prompter-size"
                  type="range"
                  min={22}
                  max={44}
                  step={2}
                  value={promptFontSize}
                  onChange={(e) => setPromptFontSize(Number(e.target.value))}
                  className="w-20 accent-stone-200"
                />
              </div>

              <div className="font-mono tabular-nums text-stone-200">
                Elapsed {formatDuration(elapsedSec)} / {formatDuration(estimatedSeconds)}
              </div>
            </div>
          </div>

          <div
            ref={prompterRef}
            className="h-[480px] overflow-y-auto px-8 sm:px-16 lg:px-28 py-20 space-y-8"
          >
            {studioState.script
              .split(/\n\s*\n/)
              .filter(Boolean)
              .map((paragraph, pIdx) => {
                const parts = paragraph.split(/(\[PAUSE\])/gi);
                return (
                  <p
                    key={pIdx}
                    className="font-display leading-[1.55] text-[#F5F2EC]"
                    style={{ fontSize: `${promptFontSize}px` }}
                  >
                    {parts.map((part, idx) =>
                      part.toUpperCase() === "[PAUSE]" ? (
                        <span
                          key={idx}
                          className="inline-block mx-2 px-2 py-0.5 text-sm font-mono uppercase tracking-wider bg-amber-300/20 text-amber-200 border border-amber-300/40 rounded align-middle"
                        >
                          Breath · 1.5s
                        </span>
                      ) : (
                        <span key={idx}>{part}</span>
                      )
                    )}
                  </p>
                );
              })}
            <div className="h-48" />
          </div>
        </div>
      )}
    </section>
  );
};
