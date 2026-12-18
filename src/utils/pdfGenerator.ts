import { jsPDF } from "jspdf";
import type { ProposalDocument } from "../data/proposalData";

export interface PdfExportOptions {
  includeStudioDraft?: boolean;
  studioDraftTitle?: string;
  studioDraftScript?: string;
  studioAudience?: string;
  studioTone?: string;
}

const COLORS = {
  ink: [28, 25, 23] as [number, number, number],
  muted: [87, 83, 78] as [number, number, number],
  lightMuted: [140, 134, 126] as [number, number, number],
  lapis: [30, 58, 138] as [number, number, number],
  hairline: [224, 219, 209] as [number, number, number],
  surface: [248, 246, 241] as [number, number, number],
  white: [255, 255, 255] as [number, number, number],
};

export function generateProposalPdf(proposal: ProposalDocument, options?: PdfExportOptions): void {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const marginX = 20;
  const contentWidth = pageWidth - marginX * 2;
  const bottomLimit = pageHeight - 22;

  let y = 24;

  const setColor = (rgb: [number, number, number]) => doc.setTextColor(rgb[0], rgb[1], rgb[2]);

  const drawRunningHeader = () => {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    setColor(COLORS.lightMuted);
    doc.text(`${proposal.metadata.title}  ·  PROFESSIONAL PROJECT PROPOSAL`, marginX, 13);
    doc.text(proposal.metadata.documentRef, pageWidth - marginX, 13, { align: "right" });
    doc.setDrawColor(...COLORS.hairline);
    doc.setLineWidth(0.25);
    doc.line(marginX, 16, pageWidth - marginX, 16);
  };

  const ensureSpace = (neededMm: number) => {
    if (y + neededMm > bottomLimit) {
      doc.addPage();
      drawRunningHeader();
      y = 24;
    }
  };

  const addParagraph = (
    text: string,
    opts?: {
      fontSize?: number;
      color?: [number, number, number];
      font?: "helvetica" | "times";
      style?: "normal" | "bold" | "italic";
      lineHeight?: number;
      spacingAfter?: number;
      indent?: number;
    }
  ) => {
    const fontSize = opts?.fontSize ?? 10;
    const lineHeight = opts?.lineHeight ?? 5.2;
    const indent = opts?.indent ?? 0;
    doc.setFont(opts?.font ?? "helvetica", opts?.style ?? "normal");
    doc.setFontSize(fontSize);
    setColor(opts?.color ?? COLORS.ink);

    const lines = doc.splitTextToSize(text, contentWidth - indent) as string[];
    for (const line of lines) {
      ensureSpace(lineHeight + 2);
      doc.text(line, marginX + indent, y);
      y += lineHeight;
    }
    y += opts?.spacingAfter ?? 3;
  };

  const addSectionHeading = (indexLabel: string, title: string) => {
    ensureSpace(18);
    y += 4;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.5);
    setColor(COLORS.lapis);
    doc.text(indexLabel.toUpperCase(), marginX, y);
    y += 6;

    doc.setFont("times", "bold");
    doc.setFontSize(17);
    setColor(COLORS.ink);
    doc.text(title, marginX, y);
    y += 3.5;

    doc.setDrawColor(...COLORS.hairline);
    doc.setLineWidth(0.35);
    doc.line(marginX, y, pageWidth - marginX, y);
    y += 7;
  };

  const addSubHeading = (title: string) => {
    ensureSpace(12);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10.5);
    setColor(COLORS.ink);
    doc.text(title, marginX, y);
    y += 5.5;
  };

  const addStructuredCard = (heading: string, rows: Array<{ label: string; value: string }>) => {
    // Calculate approximate height first to keep each row-block clean
    let estimatedHeight = 10;
    doc.setFontSize(9.2);
    for (const row of rows) {
      const wrapped = doc.splitTextToSize(row.value, contentWidth - 44) as string[];
      estimatedHeight += Math.max(1, wrapped.length) * 4.6 + 2;
    }
    ensureSpace(Math.min(estimatedHeight + 6, 70));

    doc.setFillColor(...COLORS.surface);
    doc.setDrawColor(...COLORS.hairline);
    doc.setLineWidth(0.25);

    const startY = y;
    y += 5.5;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    setColor(COLORS.lapis);
    doc.text(heading, marginX + 4, y);
    y += 5.5;

    for (const row of rows) {
      doc.setFont("helvetica", "bold");
      doc.setFontSize(8.5);
      setColor(COLORS.muted);
      doc.text(row.label, marginX + 4, y);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(9.2);
      setColor(COLORS.ink);
      const wrapped = doc.splitTextToSize(row.value, contentWidth - 44) as string[];
      for (const line of wrapped) {
        if (y > bottomLimit - 6) {
          doc.addPage();
          drawRunningHeader();
          y = 24;
        }
        doc.text(line, marginX + 38, y);
        y += 4.6;
      }
      y += 1.5;
    }

    const boxHeight = y - startY + 2;
    if (y > startY) {
      doc.setDrawColor(...COLORS.hairline);
      doc.roundedRect(marginX, startY, contentWidth, boxHeight, 1.5, 1.5, "S");
    }
    y += 6;
  };

  // ==================== COVER PAGE ====================
  doc.setFillColor(...COLORS.lapis);
  doc.rect(marginX, 24, 18, 1.2, "F");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  setColor(COLORS.lapis);
  doc.text("PROFESSIONAL PROJECT PROPOSAL", marginX, 33);

  doc.setFont("times", "bold");
  doc.setFontSize(34);
  setColor(COLORS.ink);
  doc.text(proposal.metadata.title, marginX, 49);

  y = 58;
  addParagraph(proposal.metadata.subtitle, {
    fontSize: 13,
    font: "times",
    style: "italic",
    color: COLORS.muted,
    lineHeight: 6.5,
    spacingAfter: 10,
  });

  // Metadata Box
  doc.setFillColor(...COLORS.surface);
  doc.setDrawColor(...COLORS.hairline);
  doc.setLineWidth(0.3);
  doc.roundedRect(marginX, y, contentWidth, 34, 2, 2, "FD");

  const metaLeftX = marginX + 6;
  const metaRightX = marginX + contentWidth / 2 + 4;
  let metaY = y + 9;

  const drawMetaPair = (x: number, my: number, label: string, val: string) => {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.8);
    setColor(COLORS.lightMuted);
    doc.text(label.toUpperCase(), x, my);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9.5);
    setColor(COLORS.ink);
    const lines = doc.splitTextToSize(val, contentWidth / 2 - 12) as string[];
    doc.text(lines[0] ?? val, x, my + 4.8);
  };

  drawMetaPair(metaLeftX, metaY, "Prepared For", proposal.metadata.preparedFor);
  drawMetaPair(metaRightX, metaY, "Prepared By", proposal.metadata.preparedBy);
  metaY += 15;
  drawMetaPair(metaLeftX, metaY, "Publication Date", proposal.metadata.date);
  drawMetaPair(metaRightX, metaY, "Document Reference", proposal.metadata.documentRef);

  y += 46;

  addSubHeading("Executive Abstract");
  addParagraph(proposal.metadata.executiveBrief, {
    fontSize: 10.5,
    lineHeight: 5.8,
    spacingAfter: 10,
  });

  addSubHeading("Contents");
  const tocItems = [
    ["01", "Project Concept & Problem Statement"],
    ["02", "Core Application Modules"],
    ["03", "AI Rhetorical & Delivery Features"],
    ["04", "Technology Architecture & Stack"],
    ["05", "Business Model & Commercial Tiers"],
    ["06", "24-Week Development Roadmap"],
    ["07", "Privacy, Governance & Security Strategy"],
  ];
  if (options?.includeStudioDraft && options.studioDraftScript?.trim()) {
    tocItems.push(["08", "Appendix: Live Studio Speech Specimen"]);
  }

  for (const [num, label] of tocItems) {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9.5);
    setColor(COLORS.lapis);
    doc.text(num, marginX, y);
    doc.setFont("helvetica", "normal");
    setColor(COLORS.ink);
    doc.text(label, marginX + 10, y);
    doc.setDrawColor(...COLORS.hairline);
    doc.setLineWidth(0.15);
    doc.line(marginX, y + 2.2, pageWidth - marginX, y + 2.2);
    y += 7.5;
  }

  // ==================== CHAPTER 01: PROJECT CONCEPT ====================
  doc.addPage();
  drawRunningHeader();
  y = 24;

  addSectionHeading("Section 01", "Project Concept & Problem Statement");
  addSubHeading("Market Context");
  addParagraph(proposal.concept.overview);
  addSubHeading("Core Friction");
  addParagraph(proposal.concept.problemStatement);
  addSubHeading("The SpeechCraft Thesis");
  addParagraph(proposal.concept.solutionThesis, { spacingAfter: 5 });

  // Pull quote block
  ensureSpace(20);
  doc.setFillColor(...COLORS.surface);
  doc.setDrawColor(...COLORS.hairline);
  const quoteLines = doc.splitTextToSize(`"${proposal.concept.pullQuote}"`, contentWidth - 16) as string[];
  const quoteBoxHeight = quoteLines.length * 6 + 10;
  doc.roundedRect(marginX, y, contentWidth, quoteBoxHeight, 1.5, 1.5, "FD");
  doc.setFont("times", "italic");
  doc.setFontSize(12);
  setColor(COLORS.lapis);
  let qy = y + 7.5;
  for (const ql of quoteLines) {
    doc.text(ql, marginX + 8, qy);
    qy += 6;
  }
  y += quoteBoxHeight + 8;

  addSubHeading("Primary Target Audiences");
  for (const seg of proposal.concept.targetSegments) {
    addParagraph(`•  ${seg}`, { indent: 2, spacingAfter: 2 });
  }

  // ==================== CHAPTER 02: APP MODULES ====================
  addSectionHeading("Section 02", "Core Application Modules");
  for (const mod of proposal.modules) {
    addStructuredCard(mod.name, [
      { label: "Purpose", value: mod.purpose },
      { label: "Capabilities", value: mod.keyCapabilities },
      { label: "Users", value: mod.primaryUsers },
    ]);
  }

  // ==================== CHAPTER 03: AI FEATURES ====================
  addSectionHeading("Section 03", "AI Rhetorical & Delivery Features");
  for (const feat of proposal.aiFeatures) {
    addStructuredCard(feat.title, [
      { label: "Mechanism", value: feat.mechanism },
      { label: "Outcome", value: feat.speakerOutcome },
    ]);
  }

  // ==================== CHAPTER 04: ARCHITECTURE ====================
  addSectionHeading("Section 04", "Technology Architecture & Stack");
  addParagraph(proposal.architecture.summary, { spacingAfter: 5 });
  for (const layer of proposal.architecture.layers) {
    addStructuredCard(layer.layer, [
      { label: "Stack", value: layer.technology },
      { label: "Scope", value: layer.responsibility },
      { label: "Target SLA", value: layer.slaTarget },
    ]);
  }

  // ==================== CHAPTER 05: BUSINESS MODEL ====================
  addSectionHeading("Section 05", "Business Model & Commercial Tiers");
  addParagraph(proposal.businessModel.summary, { spacingAfter: 5 });
  for (const tier of proposal.businessModel.tiers) {
    addStructuredCard(`${tier.tierName} — ${tier.priceMonthly}`, [
      { label: "Audience", value: tier.audienceLabel },
      { label: "Limits", value: tier.limits },
      { label: "Capabilities", value: tier.includedCapabilities },
    ]);
  }
  addSubHeading("Expansion & Retention Drivers");
  for (const driver of proposal.businessModel.revenueDrivers) {
    addParagraph(`•  ${driver}`, { indent: 2, spacingAfter: 2 });
  }

  // ==================== CHAPTER 06: ROADMAP ====================
  addSectionHeading("Section 06", "24-Week Development Roadmap");
  addParagraph(proposal.roadmap.summary, { spacingAfter: 5 });
  for (const phase of proposal.roadmap.phases) {
    addStructuredCard(`${phase.phase} (${phase.window})`, [
      { label: "Deliverables", value: phase.deliverables },
      { label: "Exit Criteria", value: phase.exitCriteria },
    ]);
  }

  // ==================== CHAPTER 07: SECURITY ====================
  addSectionHeading("Section 07", "Privacy, Governance & Security Strategy");
  addParagraph(proposal.security.summary, { spacingAfter: 5 });
  for (const ctrl of proposal.security.controls) {
    addStructuredCard(ctrl.domain, [
      { label: "Policy", value: ctrl.policy },
      { label: "Enforcement", value: ctrl.implementation },
    ]);
  }

  // ==================== OPTIONAL APPENDIX: LIVE STUDIO DRAFT ====================
  if (options?.includeStudioDraft && options.studioDraftScript?.trim()) {
    addSectionHeading("Appendix", options.studioDraftTitle || "Live Studio Speech Specimen");
    addParagraph(
      `Audience: ${options.studioAudience || "Executive Stakeholders"}  ·  Tone: ${options.studioTone || "Persuasive"}`,
      { fontSize: 9, color: COLORS.muted, spacingAfter: 4 }
    );
    addParagraph(options.studioDraftScript.trim(), {
      font: "times",
      fontSize: 10.5,
      lineHeight: 5.8,
    });
  }

  // Running Page Numbers across all pages
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setDrawColor(...COLORS.hairline);
    doc.setLineWidth(0.25);
    doc.line(marginX, pageHeight - 15, pageWidth - marginX, pageHeight - 15);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    setColor(COLORS.lightMuted);
    doc.text(
      `SPEECHCRAFT Proposal  ·  ${proposal.metadata.date}`,
      marginX,
      pageHeight - 10
    );
    doc.text(`Page ${p} of ${totalPages}`, pageWidth - marginX, pageHeight - 10, {
      align: "right",
    });
  }

  const safeSlug = proposal.metadata.title
    .trim()
    .replace(/[^a-z0-9]+/gi, "-")
    .replace(/^-|-$/g, "") || "SPEECHCRAFT";
  doc.save(`${safeSlug}-Project-Proposal.pdf`);
}
