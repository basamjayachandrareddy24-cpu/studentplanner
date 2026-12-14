import { jsPDF } from 'jspdf';

/**
 * Generates and downloads a formatted multi-page PDF of the user's career roadmap.
 */
export function exportRoadmapPdf(roadmapEntry, completedTaskIds = []) {
  const { data, profile } = roadmapEntry;
  const {
    meta = {},
    latestNewsAndFastTrack,
    skillGap = {},
    roadmap = [],
    courses = [],
    internships = [],
    weeklyPlan = [],
    marketInsights = {},
    portfolioProjects = [],
  } = data;

  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 44;
  const contentWidth = pageWidth - margin * 2;
  let y = 52;

  const ensureSpace = (needed = 24) => {
    if (y + needed > pageHeight - 48) {
      doc.addPage();
      y = 48;
    }
  };

  const addSectionTitle = (title) => {
    ensureSpace(36);
    y += 8;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.setTextColor(14, 116, 144);
    doc.text(title, margin, y);
    y += 6;
    doc.setDrawColor(203, 213, 225);
    doc.line(margin, y, pageWidth - margin, y);
    y += 14;
  };

  const addWrappedText = (text, { size = 10, bold = false, color = [30, 41, 59], indent = 0 } = {}) => {
    if (!text) return;
    doc.setFont('helvetica', bold ? 'bold' : 'normal');
    doc.setFontSize(size);
    doc.setTextColor(...color);
    const lines = doc.splitTextToSize(String(text), contentWidth - indent);
    for (const line of lines) {
      ensureSpace(size + 5);
      doc.text(line, margin + indent, y);
      y += size + 4;
    }
  };

  // Header Banner
  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, pageWidth, 88, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.setTextColor(34, 211, 238);
  doc.text('PathFinder AI — Personalized Career Roadmap', margin, 36);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  doc.setTextColor(226, 232, 240);
  doc.text(
    `Target Role: ${meta.targetRole || 'Career Path'}  |  Timeframe: ${meta.estimatedTotalDuration || 'N/A'}  |  ${profile?.preferences?.weeklyHours || 12} hrs/week`,
    margin,
    58
  );
  doc.setFontSize(9);
  doc.setTextColor(148, 163, 184);
  doc.text(
    `Prepared for: ${profile?.basic?.name || 'Explorer'} (${profile?.basic?.country || 'Global'})  |  Generated: ${new Date().toLocaleDateString()}`,
    margin,
    74
  );

  y = 112;

  addWrappedText(meta.summary, { size: 10.5 });
  if (meta.motivationalNote) {
    y += 4;
    addWrappedText(`Mentor Note: ${meta.motivationalNote}`, { size: 9.5, color: [71, 85, 105] });
  }

  // Latest AI Generation & News Fast-Track
  if (latestNewsAndFastTrack) {
    addSectionTitle('Current AI Generation & Fast-Track Strategy');
    addWrappedText(latestNewsAndFastTrack.fastTrackStrategy, { size: 10 });
    for (const news of latestNewsAndFastTrack.latestIndustryNews || []) {
      y += 2;
      addWrappedText(`• [${news.dateLabel}] ${news.headline}`, { size: 9.5, bold: true });
      addWrappedText(`Action: ${news.actionToTake}`, { size: 9, indent: 10, color: [71, 85, 105] });
    }
  }

  // Skill Gap Matrix
  addSectionTitle('Skill-Gap Analysis');
  addWrappedText(
    `Skills You Have: ${(skillGap.skillsYouHave || []).map((s) => `${s.name} (${s.level})`).join(', ') || 'None listed'}`,
    { size: 9.5 }
  );
  y += 4;
  addWrappedText('Priority Skills to Build:', { size: 9.5, bold: true });
  for (const gap of skillGap.skillsYouNeed || []) {
    addWrappedText(`• ${gap.name} [${gap.priority} -> ${gap.targetLevel}]: ${gap.reason}`, {
      size: 9,
      indent: 8,
      color: [71, 85, 105],
    });
  }

  // Interactive Phases
  addSectionTitle('Step-by-Step Roadmap');
  for (const phase of roadmap) {
    y += 4;
    addWrappedText(`Phase ${phase.phaseNumber}: ${phase.title} (${phase.duration})`, {
      size: 11,
      bold: true,
      color: [15, 23, 42],
    });
    addWrappedText(phase.objective, { size: 9.5, color: [71, 85, 105] });

    for (const m of phase.milestones || []) {
      addWrappedText(`Milestone: ${m.title} (${m.duration})`, {
        size: 9.5,
        bold: true,
        indent: 10,
      });
      for (const task of m.tasks || []) {
        const done = completedTaskIds.includes(task.id) ? '[Done]' : '[ ]';
        addWrappedText(`${done} ${task.title} (${task.duration}, ${task.type})`, {
          size: 9,
          indent: 20,
          color: [51, 65, 85],
        });
      }
    }
  }

  // Courses
  addSectionTitle('Recommended Courses & Resources');
  for (const c of courses) {
    addWrappedText(
      `• ${c.title} — ${c.platform} (${c.priceLabel}, ${c.durationLabel}, ${c.level})`,
      { size: 9.5, bold: true }
    );
    addWrappedText(`Fit: ${c.whyItFits} | Link: ${c.url}`, {
      size: 8.5,
      indent: 10,
      color: [71, 85, 105],
    });
  }

  // Internships
  addSectionTitle('Matched Internships & Opportunities');
  for (const intItem of internships) {
    addWrappedText(
      `• ${intItem.role} (${intItem.workMode}, ${intItem.matchScore}% Match) — ${intItem.stipendOrRange || ''}`,
      { size: 9.5, bold: true }
    );
    addWrappedText(
      `Add skills: ${(intItem.skillsToAdd || []).join(', ')} | Apply: ${(intItem.recommendedPlatforms || []).map((p) => p.name).join(', ')}`,
      { size: 8.5, indent: 10, color: [71, 85, 105] }
    );
  }

  // Weekly Plan
  addSectionTitle('Weekly Study Schedule');
  for (const slot of weeklyPlan) {
    addWrappedText(`• ${slot.day} (${slot.durationHours}h): ${slot.focus} — ${(slot.tasks || []).join('; ')}`, {
      size: 9,
    });
  }

  // Market & Portfolio
  addSectionTitle('Market Insights & Portfolio Projects');
  if (marketInsights.salaryRange) {
    addWrappedText(
      `Salary Bands: Entry ${marketInsights.salaryRange.entry} | Mid ${marketInsights.salaryRange.mid} | Senior ${marketInsights.salaryRange.senior} (${marketInsights.demandGrowth || ''})`,
      { size: 9.5, bold: true }
    );
  }
  for (const proj of portfolioProjects) {
    addWrappedText(`• ${proj.title} (${proj.difficulty}, ~${proj.estimatedHours}h): ${proj.description}`, {
      size: 9,
      indent: 6,
    });
  }

  const slug = (meta.targetRole || 'career-roadmap')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  doc.save(`PathFinder-AI-${slug}.pdf`);
}
