export interface ProposalMetadata {
  title: string;
  subtitle: string;
  preparedFor: string;
  preparedBy: string;
  date: string;
  documentRef: string;
  executiveBrief: string;
}

export interface ModuleItem {
  name: string;
  purpose: string;
  keyCapabilities: string;
  primaryUsers: string;
}

export interface AiFeatureItem {
  title: string;
  mechanism: string;
  speakerOutcome: string;
}

export interface ArchitectureLayer {
  layer: string;
  technology: string;
  responsibility: string;
  slaTarget: string;
}

export interface PricingTier {
  tierName: string;
  audienceLabel: string;
  priceMonthly: string;
  limits: string;
  includedCapabilities: string;
}

export interface RoadmapPhase {
  phase: string;
  window: string;
  deliverables: string;
  exitCriteria: string;
}

export interface SecurityControl {
  domain: string;
  policy: string;
  implementation: string;
}

export interface ProposalDocument {
  metadata: ProposalMetadata;
  concept: {
    overview: string;
    problemStatement: string;
    solutionThesis: string;
    pullQuote: string;
    targetSegments: string[];
  };
  modules: ModuleItem[];
  aiFeatures: AiFeatureItem[];
  architecture: {
    summary: string;
    layers: ArchitectureLayer[];
  };
  businessModel: {
    summary: string;
    tiers: PricingTier[];
    revenueDrivers: string[];
  };
  roadmap: {
    summary: string;
    phases: RoadmapPhase[];
  };
  security: {
    summary: string;
    controls: SecurityControl[];
  };
}

export const DEFAULT_PROPOSAL: ProposalDocument = {
  metadata: {
    title: "SPEECHCRAFT",
    subtitle: "AI-Assisted Rhetorical Architecture, Rehearsal & Executive Delivery Platform",
    preparedFor: "Executive Sponsors & Product Steering Committee",
    preparedBy: "SpeechCraft Product & Systems Engineering Group",
    date: "December 2026",
    documentRef: "SC-PROP-2026-01",
    executiveBrief:
      "SpeechCraft bridges the gap between written remarks and confident live delivery. Combining structured rhetorical diagnostics, breath-calibrated teleprompting, and stateless AI coaching, the platform turns raw talking points into stage-ready speeches for leaders, educators, and communication teams.",
  },
  concept: {
    overview:
      "Public speaking tools today are fragmented between generic text editors and passive teleprompters. Speakers write in one application, time themselves with a stopwatch in another, and rarely receive structured rhetorical feedback before stepping onto a stage or joining a board call.",
    problemStatement:
      "High-stakes presentations fail less from weak ideas than from uncalibrated pacing, buried thesis statements, and dense prose written for the eye rather than the ear. Existing writing assistants optimize for email brevity instead of spoken cadence, pause architecture, and audience resonance.",
    solutionThesis:
      "SpeechCraft unifies composition, rhetorical critique, and timed rehearsal inside one focused workspace. Every sentence is analyzed for spoken rhythm, logical transitions, and audience fit—then immediately staged in a calibrated teleprompter with natural pause cues.",
    pullQuote:
      "Great speeches are not read from a page; they are engineered for breath, emphasis, and human attention.",
    targetSegments: [
      "C-Suite executives preparing quarterly earnings calls, town halls, and keynote addresses",
      "Founders and product leaders refining investor narratives and launch demonstrations",
      "University faculty, policy advocates, and debate programs teaching structured persuasion",
      "Corporate communications and speechwriting teams collaborating across executive drafts",
    ],
  },
  modules: [
    {
      name: "01. Rhetorical Drafting Desk",
      purpose: "Structured composition environment tuned specifically for spoken prose.",
      keyCapabilities:
        "Beat-by-beat outline scaffolding, hook-to-call-to-action mapping, spoken word-per-minute duration calculator, and side-by-side revision history.",
      primaryUsers: "Speechwriters, Founders, Policy Leads",
    },
    {
      name: "02. Diagnostic & Polish Studio",
      purpose: "Automated linguistic review tailored to vocal delivery and persuasion.",
      keyCapabilities:
        "Passive voice and filler-phrase flagging, sentence-length variance profiling, rhetorical device recognition, and tone calibration across audience profiles.",
      primaryUsers: "Executives, Communications Teams",
    },
    {
      name: "03. Breath-Calibrated Teleprompter",
      purpose: "Zero-distraction rehearsal stage synchronized to target speaking speed.",
      keyCapabilities:
        "Adjustable 100–180 WPM scroll engine, inline [PAUSE] beat indicators, live elapsed timer, and instant jump-to-section markers.",
      primaryUsers: "Keynote Speakers, Presenters",
    },
    {
      name: "04. Audience Adaptation Engine",
      purpose: "Re-frame a single core narrative for distinct stakeholder rooms.",
      keyCapabilities:
        "One-click structural adaptation between board briefings, customer keynotes, technical reviews, and press statements while preserving factual anchors.",
      primaryUsers: "IR & PR Directors, Product Marketing",
    },
    {
      name: "05. Collaborative Review Vault",
      purpose: "Controlled editorial sign-off for sensitive executive communications.",
      keyCapabilities:
        "Role-based draft locking, line-level coaching annotations, clean PDF briefing packet export, and immutable audit trails.",
      primaryUsers: "Chiefs of Staff, Legal & Comms",
    },
  ],
  aiFeatures: [
    {
      title: "Spoken-Ear Readability & Cadence Critique",
      mechanism:
        "Evaluates drafts for tongue-twisting consonant clusters, overlong nested clauses, and monotonous sentence pacing.",
      speakerOutcome:
        "Eliminates stumbling blocks prior to rehearsal and improves natural vocal inflection.",
    },
    {
      title: "Targeted Line-Level Strengthening",
      mechanism:
        "Identifies hedged, vague, or passive phrasing and proposes crisp, high-conviction alternatives with explicit editorial rationale.",
      speakerOutcome:
        "Cuts filler language by 25–40% while preserving the speaker's authentic voice.",
    },
    {
      title: "Strategic Breath & Emphasis Injection",
      mechanism:
        "Places deliberate pause markers after thesis statements, pivots, and key numerical claims based on target WPM.",
      speakerOutcome:
        "Prevents rushing through pivotal points and gives audiences time to absorb critical takeaways.",
    },
    {
      title: "Audience & Objection Anticipation",
      mechanism:
        "Simulates tough follow-up questions from skeptical boards, analysts, or press based on the manuscript's claims.",
      speakerOutcome:
        "Prepares speakers with concise bridging responses before Q&A begins.",
    },
  ],
  architecture: {
    summary:
      "SpeechCraft uses a clean full-stack TypeScript architecture separating the low-latency browser rehearsal stage from a stateless server-side AI gateway. No API credentials or raw model prompts ever touch client bundles.",
    layers: [
      {
        layer: "Client Studio & Teleprompter",
        technology: "React 19, TypeScript, Tailwind CSS, jsPDF",
        responsibility:
          "Responsive manuscript editor, real-time WPM timer/teleprompter, and client-side vector PDF packet generation.",
        slaTarget: "< 16ms UI frame budget",
      },
      {
        layer: "Application API Gateway",
        technology: "Node.js 22, Express 4, Strict Schema Validation",
        responsibility:
          "Request sanitization, rate limiting, session verification, and structured JSON orchestration.",
        slaTarget: "< 40ms gateway overhead",
      },
      {
        layer: "AI Rhetorical Engine",
        technology: "@google/genai Interactions API (gemini-4-hydrogen)",
        responsibility:
          "Stateless (store: false) rhetorical diagnostics, structured line edits, and audience-calibrated manuscript refinement.",
        slaTarget: "1.2s–2.8s median turn",
      },
      {
        layer: "Persistence & Document Store",
        technology: "Encrypted Document Vault + Role-Based Access Control",
        responsibility:
          "Versioned speech manuscripts, team workspace folders, and exportable briefing archives.",
        slaTarget: "99.95% regional durability",
      },
    ],
  },
  businessModel: {
    summary:
      "SpeechCraft operates on a tiered SaaS subscription model designed to capture individual speakers via self-serve onboarding and expand into high-retention organizational seats for communications and leadership teams.",
    tiers: [
      {
        tierName: "Solo Studio",
        audienceLabel: "For individual speakers & founders",
        priceMonthly: "$24 / month",
        limits: "Unlimited drafts · 60 AI diagnostics / mo · PDF & teleprompter export",
        includedCapabilities:
          "Full Drafting Desk, Diagnostic Studio, Breath Teleprompter, and custom pacing presets.",
      },
      {
        tierName: "Communications Team",
        audienceLabel: "For executive comms & agencies",
        priceMonthly: "$79 / seat / month",
        limits: "Unlimited diagnostics · 5 shared speaker voice profiles · Version locking",
        includedCapabilities:
          "Everything in Solo plus multi-speaker brand tone guides, review workflows, and branded PDF packets.",
      },
      {
        tierName: "Enterprise & Academic",
        audienceLabel: "For corporations & universities",
        priceMonthly: "Custom annual contract",
        limits: "Dedicated tenant isolation · SSO/SAML · Zero-retention AI SLA",
        includedCapabilities:
          "Custom security policies, audit logging, bulk seat provisioning, and dedicated onboarding.",
      },
    ],
    revenueDrivers: [
      "Bottom-up adoption by founders, product managers, and academics upgrading from free rehearsal tools",
      "Seat expansion across Investor Relations, Corporate Communications, and Executive Leadership teams",
      "Annual enterprise contracts driven by zero-retention privacy guarantees for pre-earnings & M&A remarks",
    ],
  },
  roadmap: {
    summary:
      "A disciplined 24-week engineering and go-to-market roadmap structured into four 6-week delivery phases, prioritizing immediate solo utility before layering team governance.",
    phases: [
      {
        phase: "Phase 1 — Core Drafting & AI Diagnostics",
        window: "Weeks 1 – 6",
        deliverables:
          "Rhetorical Drafting Desk, Gemini-powered Diagnostic & Polish API, WPM duration estimator, and Proposal/Briefing PDF exporter.",
        exitCriteria:
          "Sub-3s structured critique latency and zero-defect PDF document generation across browsers.",
      },
      {
        phase: "Phase 2 — Rehearsal Stage & Voice Cadence",
        window: "Weeks 7 – 12",
        deliverables:
          "Full-screen Breath-Calibrated Teleprompter, [PAUSE] beat parser, remote clicker shortcuts, and live session timing logs.",
        exitCriteria:
          "Validated 60fps scroll smoothness on desktop and tablet stages with offline rehearsal cache.",
      },
      {
        phase: "Phase 3 — Audience Adaptation & Team Vault",
        window: "Weeks 13 – 18",
        deliverables:
          "Audience Adaptation Engine, shared executive voice profiles, inline review comments, and draft approval locking.",
        exitCriteria:
          "Multi-user workspace RBAC verified under penetration testing and team beta pilot.",
      },
      {
        phase: "Phase 4 — Enterprise Governance & Launch",
        window: "Weeks 19 – 24",
        deliverables:
          "SAML SSO integration, SOC 2 Type II audit readiness, enterprise billing portal, and public self-serve launch.",
        exitCriteria:
          "99.95% uptime over 30-day pre-launch soak test and first 10 enterprise pilot cohorts live.",
      },
    ],
  },
  security: {
    summary:
      "Executive speeches frequently contain embargoed financial results, M&A plans, and sensitive policy announcements. SpeechCraft enforces strict zero-retention AI boundaries and end-to-end encryption by default.",
    controls: [
      {
        domain: "Zero-Retention AI Processing",
        policy: "Manuscripts submitted for critique are never stored or used to train foundation models.",
        implementation:
          "All server-side @google/genai Interactions API calls enforce store: false with isolated per-request context.",
      },
      {
        domain: "Credential & Secret Isolation",
        policy: "API keys and signing secrets never enter client-side JavaScript bundles.",
        implementation:
          "Strict server-side Express API proxy with environment-injected secrets and schema-validated payloads.",
      },
      {
        domain: "Transport & Storage Encryption",
        policy: "All drafts, annotations, and exported packets are encrypted in transit and at rest.",
        implementation:
          "TLS 1.3 enforced for all endpoints; AES-256-GCM encryption for stored manuscript versions.",
      },
      {
        domain: "Access Governance & Deletion",
        policy: "Speakers retain complete ownership with instant cryptographic purge capability.",
        implementation:
          "Role-based workspace permissions (Owner, Editor, Reviewer) and single-click hard delete across primary and backup stores.",
      },
    ],
  },
};
