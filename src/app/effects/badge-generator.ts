import { ACCENT } from '@/shared/theme';
import { FEATURED_REPOS, GITHUB_USER } from '@/data/site';

export interface CompanyExperience {
  name: string;
  role: string;
  period: string;
  /** Letters printed in the tile. */
  monogram: string;
}

const DEFAULT_COMPANIES: CompanyExperience[] = [
  { name: 'Rogue Venture', role: 'AI Software Engineer', period: 'Oct 2026 - Present', monogram: 'RV' },
  { name: 'DrivePal', role: 'Full-Stack Developer', period: '2024 - Aug 2026', monogram: 'DP' },
  { name: 'GDG on Campus', role: 'Organizer', period: 'Present', monogram: 'GDG' },
];

/** One column of the contribution calendar: a date and `[weekday, level 0-4]` pairs. */
export interface ContributionWeek {
  start: string;
  days: [number, number][];
}

export interface BadgeData {
  /** Already formatted; a dash when GitHub could not be reached. */
  repositories: string;
  contributions: string;
  languages: string;
  weeks: ContributionWeek[];
  avatarImage: HTMLImageElement | null;
}

const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
const GRID_WEEKS = 26;

/**
 * Antigravity Spatial Design System - 3D Lanyard Badge Generator
 * Employs deep obsidian gradients, frosted glass bento cells,
 * precision HUD telemetry accents, and signature accent glowing elements.
 */

const drawGithubOctocat = (ctx: CanvasRenderingContext2D, cx: number, cy: number, size = 68) => {
  ctx.save();
  ctx.translate(cx, cy);
  const scale = size / 98;
  ctx.scale(scale, scale);
  ctx.translate(-49, -49);
  ctx.fillStyle = '#ffffff';
  const path = new Path2D(
    'M48.854 0C21.839 0 0 22 0 49.217c0 21.756 13.993 40.172 33.405 46.69 2.427.49 3.316-1.059 3.316-2.362 0-1.141-.08-5.052-.08-9.127-13.59 2.934-16.42-5.867-16.42-5.867-2.184-5.704-5.42-7.17-5.42-7.17-4.448-3.015.324-3.015.324-3.015 4.934.326 7.523 5.052 7.523 5.052 4.367 7.496 11.404 5.378 14.235 4.074.404-3.178 1.699-5.378 3.074-6.6-10.839-1.141-22.243-5.378-22.243-24.283 0-5.378 1.94-9.778 5.014-13.2-.485-1.222-2.184-6.275.486-13.038 0 0 4.125-1.304 13.426 5.052a46.97 46.97 0 0 1 12.214-1.63c4.125 0 8.33.571 12.213 1.63 9.302-6.356 13.427-5.052 13.427-5.052 2.67 6.763.97 11.816.485 13.038 3.155 3.422 5.015 7.822 5.015 13.2 0 18.905-11.404 23.06-22.324 24.283 1.78 1.548 3.316 4.481 3.316 9.126 0 6.6-.08 11.897-.08 13.526 0 1.304.89 2.853 3.316 2.364 19.412-6.52 33.405-24.935 33.405-46.691C97.707 22 75.788 0 48.854 0z',
  );
  ctx.fill(path);
  ctx.restore();
};

const drawSignalMatrix = (ctx: CanvasRenderingContext2D, startX: number, bottomY: number) => {
  ctx.save();
  ctx.fillStyle = '#b5b9c2';
  const dotR = 2.2;
  const colGap = 7;
  const rowGap = 7;
  for (let c = 0; c < 4; c++) {
    const numDots = c + 1;
    for (let r = 0; r < numDots; r++) {
      const dx = startX + c * colGap;
      const dy = bottomY - r * rowGap;
      ctx.beginPath();
      ctx.arc(dx, dy, dotR, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
};

const drawDottedCorner = (ctx: CanvasRenderingContext2D, x: number, y: number) => {
  ctx.save();
  ctx.fillStyle = '#b5b9c2';
  const dotR = 2.2;
  const gap = 7.5;
  const coords = [
    [0, 0],
    [1, 0],
    [2, 0],
    [0, 1],
    [0, 2],
  ];
  coords.forEach(([cx, cy]) => {
    ctx.beginPath();
    ctx.arc(x + cx * gap, y + cy * gap, dotR, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();
};

/** The last 48 days, oldest first, top to bottom. */
const drawContributionHeatmap = (
  ctx: CanvasRenderingContext2D,
  startX: number,
  startY: number,
  weeks: ContributionWeek[],
) => {
  ctx.save();
  const squareSize = 15;
  const gap = 5.5;
  const radius = 3.5;
  const days = weeks.flatMap((week) => week.days.map(([, level]) => level)).slice(-48);
  const colors = [
    '#202227', // level 0 (dim/inactive)
    '#3e4350', // level 1
    '#687082', // level 2
    '#b6bcc7', // level 3
    '#f1f5f9', // level 4
  ];

  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 12; c++) {
      const level = days[c * 4 + r] ?? 0;
      ctx.fillStyle = colors[level];
      const x = startX + c * (squareSize + gap);
      const y = startY + r * (squareSize + gap);
      ctx.beginPath();
      ctx.roundRect(x, y, squareSize, squareSize, radius);
      ctx.fill();
    }
  }
  ctx.restore();
};

export const generateFrontBadge = (data: BadgeData): HTMLCanvasElement => {
  const canvas = document.createElement('canvas');
  canvas.width = 1530;
  canvas.height = 1000;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  const W = canvas.width;
  const H = canvas.height;

  // =========================================================================
  // EXACT MODERN MINIMAL ID CARD DESIGN
  // =========================================================================

  // 1. Deep Matte Obsidian Canvas Background
  ctx.fillStyle = '#0d0e10';
  ctx.fillRect(0, 0, W, H);

  // 2. Top Header Bar (Ultra-Readable)
  // Dotted Corner Glyphs at top-left
  drawDottedCorner(ctx, 70, 55);

  // "PROFILE" label
  ctx.save();
  ctx.fillStyle = '#cbd5e1';
  ctx.font = 'bold 24px "Doto", "Space Mono", monospace, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('PROFILE', 115, 72);

  // Red dot next to PROFILE
  ctx.fillStyle = ACCENT;
  ctx.beginPath();
  ctx.arc(235, 65, 7, 0, Math.PI * 2);
  ctx.fill();

  // 4-Column Signal Dot Matrix
  drawSignalMatrix(ctx, 1440, 72);
  ctx.restore();

  // 3. Left Column: Avatar + Details (Moved lower, larger image, no barcode)
  const avX = 65;
  const avY = 135;
  const avW = 460;
  const avH = 505;
  const avRadius = 32;

  // Avatar Container Box
  ctx.save();
  ctx.fillStyle = '#151619';
  ctx.beginPath();
  ctx.roundRect(avX, avY, avW, avH, avRadius);
  ctx.fill();

  // Clip inner viewport for Avatar Image
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(avX, avY, avW, avH, avRadius);
  ctx.clip();

  if (data.avatarImage && data.avatarImage.complete && data.avatarImage.naturalWidth > 0) {
    const img = data.avatarImage;
    const aspect = img.naturalWidth / img.naturalHeight;
    const frameAspect = avW / avH;
    let drawW, drawH, drawX, drawY;
    if (aspect > frameAspect) {
      drawH = avH;
      drawW = avH * aspect;
      drawX = avX + (avW - drawW) / 2;
      drawY = avY;
    } else {
      drawW = avW;
      drawH = avW / aspect;
      drawX = avX;
      drawY = avY + (avH - drawH) / 2;
    }
    ctx.drawImage(img, drawX, drawY, drawW, drawH);
  } else {
    const pGrad = ctx.createLinearGradient(avX, avY, avX + avW, avY + avH);
    pGrad.addColorStop(0, '#1c1c24');
    pGrad.addColorStop(1, '#0e0e14');
    ctx.fillStyle = pGrad;
    ctx.fillRect(avX, avY, avW, avH);

    ctx.fillStyle = ACCENT;
    ctx.font = 'bold 96px "Doto", "Space Mono", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('AK', avX + avW / 2, avY + avH / 2 + 32);
  }
  ctx.restore();

  // Subtle stroke around avatar
  ctx.strokeStyle = '#282b32';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(avX, avY, avW, avH, avRadius);
  ctx.stroke();
  ctx.restore();

  // Details Under Avatar (Nothing OS Inspired Typography)
  ctx.save();
  const underY = 690;

  ctx.fillStyle = '#e2e8f0';
  ctx.font = '22px "Space Mono", monospace, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('AI SOFTWARE ENGINEER', 75, underY);

  // Large Name
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 54px "Doto", "Space Mono", sans-serif';
  ctx.fillText('AHMAD KOLLAB', 75, underY + 80);

  // Subtitle
  ctx.fillStyle = '#a3a8b4';
  ctx.font = '26px "Space Mono", monospace, sans-serif';
  ctx.fillText('GAZA  ·  PS', 75, underY + 135);
  ctx.restore();

  // 4. Clean Vertical Separator Line (Spans full content height)
  const sepX = 555;
  const sepTopY = 125;
  const sepBottomY = 860;
  ctx.save();
  ctx.strokeStyle = '#282b32';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(sepX, sepTopY);
  ctx.lineTo(sepX, sepBottomY);
  ctx.stroke();
  ctx.restore();

  // 5. Right Column (Centered Vertically with Badge)
  const rightX = 590;
  const rightW = 875;

  // --- Row 1: GitHub Octocat + Divider + Handle + Dynamic Live Stats + Heatmap Grid ---
  const ghCenterY = 210;
  drawGithubOctocat(ctx, rightX + 44, ghCenterY, 68);

  // Vertical Divider Line next to Octocat
  ctx.save();
  ctx.strokeStyle = '#282b32';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(rightX + 104, ghCenterY - 46);
  ctx.lineTo(rightX + 104, ghCenterY + 46);
  ctx.stroke();

  // Handle Text
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 48px "Space Mono", monospace, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`@${GITHUB_USER}`, rightX + 130, ghCenterY - 8);

  // Dynamic Live Stats: Repositories | Commits | Techs
  ctx.fillStyle = '#cbd5e1';
  ctx.font = '22px "Space Mono", monospace, sans-serif';
  ctx.fillText(
    `${data.repositories} REPOS   ·   ${data.contributions} CONTRIBUTIONS   ·   ${data.languages} LANGUAGES`,
    rightX + 130,
    ghCenterY + 36,
  );
  ctx.restore();

  // GitHub Contribution Heatmap Grid (Moved to top & enlarged)
  drawContributionHeatmap(ctx, rightX + rightW - 240, ghCenterY - 90, data.weeks);

  // --- Row 2: WORK & ORGANIZATIONS Section Header ---
  const secY = 315;
  // Red vertical accent bar
  ctx.save();
  ctx.fillStyle = ACCENT;
  ctx.beginPath();
  ctx.roundRect(rightX, secY - 15, 6, 32, 3);
  ctx.fill();

  // Text (Nothing OS Dot Display)
  ctx.fillStyle = '#f1f5f9';
  ctx.font = 'bold 28px "Doto", "Space Mono", monospace, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('EXPERIENCE', rightX + 26, secY + 10);
  ctx.restore();

  // --- Row 3: Three Experience Cards (Enlarged, no background/border behind website logo) ---
  const cardStartY = 365;
  const itemCardH = 146;
  const itemCardGap = 18;

  DEFAULT_COMPANIES.forEach((comp, idx) => {
    const cy = cardStartY + idx * (itemCardH + itemCardGap);

    // Card Background & Border
    ctx.save();
    ctx.fillStyle = '#16171a';
    ctx.beginPath();
    ctx.roundRect(rightX, cy, rightW, itemCardH, 24);
    ctx.fill();
    ctx.strokeStyle = '#282b32';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Website Logo (No background box or border, clean rendering)
    const logoX = rightX + 28;
    const logoSize = 90;
    const logoY = cy + (itemCardH - logoSize) / 2;

    // Monogram tile
    ctx.fillStyle = '#0d0e10';
    ctx.beginPath();
    ctx.roundRect(logoX, logoY, logoSize, logoSize, 20);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = `bold ${comp.monogram.length > 2 ? 34 : 44}px "Space Mono", monospace, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(comp.monogram, logoX + logoSize / 2, logoY + logoSize / 2 + 2);
    ctx.textBaseline = 'alphabetic';

    const textX = logoX + logoSize + 26;

    // Top Row: Company Name (Nothing OS Dot Matrix) + Working Period side-by-side
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 34px "Doto", "Space Mono", monospace, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(comp.name, textX, cy + 56);

    const nameWidth = ctx.measureText(comp.name).width;

    if (comp.period) {
      ctx.fillStyle = ACCENT;
      ctx.font = 'bold 22px "Doto", "Space Mono", monospace, sans-serif';
      ctx.fillText('·', textX + nameWidth + 14, cy + 54);

      ctx.fillStyle = '#8e929b';
      ctx.font = '20px "Space Mono", monospace, sans-serif';
      ctx.fillText(comp.period, textX + nameWidth + 30, cy + 54);
    }

    // Bottom Row: Dedicated Role Text (Clean Nothing OS Monospace)
    ctx.fillStyle = '#a3a8b4';
    ctx.font = '22px "Space Mono", monospace, sans-serif';
    ctx.fillText(comp.role, textX, cy + 100);

    ctx.restore();
  });

  // 6. Straight Line Near Bottom Edge of ID Card
  ctx.save();
  ctx.strokeStyle = '#828488ff';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(65, 915);
  ctx.lineTo(W - 65, 915);
  ctx.stroke();
  ctx.restore();

  return canvas;
};

export const generateBackBadge = (data: BadgeData): HTMLCanvasElement => {
  const canvas = document.createElement('canvas');
  canvas.width = 1530;
  canvas.height = 1000;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  const W = canvas.width;
  const H = canvas.height;

  // 1. Deep Matte Obsidian Canvas Background matching front
  ctx.fillStyle = '#0d0e10';
  ctx.fillRect(0, 0, W, H);

  // 2. Top Header Bar (Matching user image & front badge scale)
  drawDottedCorner(ctx, 70, 55);

  ctx.save();
  ctx.fillStyle = '#cbd5e1';
  ctx.font = 'bold 24px "Doto", "Space Mono", monospace, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('CONTRIBUTIONS', 115, 72);

  // Red dot next to CONTRIBUTIONS
  ctx.fillStyle = ACCENT;
  ctx.beginPath();
  ctx.arc(335, 65, 7, 0, Math.PI * 2);
  ctx.fill();

  // 4-Column Signal Dot Matrix at top-right
  drawSignalMatrix(ctx, 1440, 72);
  ctx.restore();

  // 3. Top Profile / Stats (NO BACKGROUND BOX - completely removed as requested)
  const topCardX = 65;
  const topCardY = 115;
  const topCardW = 1400;
  const topCardH = 120;

  // Octocat Icon + Divider (No enclosing box background)
  const octoCenterY = topCardY + topCardH / 2;
  drawGithubOctocat(ctx, topCardX + 50, octoCenterY, 68);

  ctx.save();
  ctx.strokeStyle = '#282b32';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(topCardX + 115, topCardY + 16);
  ctx.lineTo(topCardX + 115, topCardY + topCardH - 16);
  ctx.stroke();

  // Handle Text
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 48px "Doto", "Space Mono", monospace, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`@${GITHUB_USER.toUpperCase()}`, topCardX + 145, topCardY + 74);

  // Right Bento Pills: CONTRIBUTIONS and REPOS
  const pill1W = 190;
  const pill2W = 165;
  const pillH = 92;
  const pillY = topCardY + Math.round((topCardH - pillH) / 2);
  const pill2X = topCardX + topCardW - pill2W - 10;
  const pill1X = pill2X - pill1W - 18;

  // Pill 1: CONTRIBUTIONS
  ctx.fillStyle = '#141519';
  ctx.beginPath();
  ctx.roundRect(pill1X, pillY, pill1W, pillH, 18);
  ctx.fill();
  ctx.strokeStyle = '#282b32';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = '#8e929b';
  ctx.font = '15px "Space Mono", monospace';
  ctx.fillText('CONTRIBUTIONS', pill1X + 24, pillY + 32);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 40px "Doto", "Space Mono", monospace';
  ctx.fillText(data.contributions, pill1X + 24, pillY + 74);

  // Pill 2: REPOS
  ctx.fillStyle = '#141519';
  ctx.beginPath();
  ctx.roundRect(pill2X, pillY, pill2W, pillH, 18);
  ctx.fill();
  ctx.strokeStyle = '#282b32';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = '#8e929b';
  ctx.font = '15px "Space Mono", monospace';
  ctx.fillText('REPOS', pill2X + 24, pillY + 32);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 40px "Doto", "Space Mono", monospace';
  ctx.fillText(data.repositories, pill2X + 24, pillY + 74);
  ctx.restore();

  // 4. Center Main GitHub Contribution Graph Solid Matte Bento Card (Last 6 Months - Lowered & Centered)
  const graphCardX = 65;
  const graphCardY = 280;
  const graphCardW = 1400;
  const graphCardH = 350;

  ctx.save();
  ctx.fillStyle = '#16171a';
  ctx.beginPath();
  ctx.roundRect(graphCardX, graphCardY, graphCardW, graphCardH, 24);
  ctx.fill();
  ctx.strokeStyle = '#282b32';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Card Header: Red bar + CONTRIBUTION ACTIVITY
  ctx.fillStyle = ACCENT;
  ctx.beginPath();
  ctx.roundRect(graphCardX + 34, graphCardY + 24, 6, 28, 3);
  ctx.fill();

  // Text: CONTRIBUTION ACTIVITY (LAST 6 MONTHS)
  ctx.fillStyle = '#e2e8f0';
  ctx.font = 'bold 24px "Doto", "Space Mono", monospace, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('CONTRIBUTION ACTIVITY', graphCardX + 54, graphCardY + 46);

  // Legend on the Right: Monochromatic shades of white
  const legX = graphCardX + graphCardW - 290;
  const legY = graphCardY + 30;
  ctx.fillStyle = '#8a919e';
  ctx.font = '15px "Space Mono", monospace, sans-serif';
  ctx.fillText('LESS', legX, legY + 13);

  // Shades of white: dark matte to radiant pure white for peak
  const legendColors = ['#17191f', '#3b404d', '#707787', '#b6bcc7', '#ffffff'];
  legendColors.forEach((color, idx) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(legX + 54 + idx * 22, legY, 16, 16, 3.5);
    ctx.fill();
    if (idx === 0) {
      ctx.strokeStyle = '#282b32';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  });

  ctx.fillStyle = '#8a919e';
  ctx.fillText('MORE', legX + 54 + 5 * 22 + 10, legY + 13);
  ctx.restore();

  // --- Last 6 Months (26 Weeks) GitHub Contribution Matrix ---
  const weeks = data.weeks.slice(-GRID_WEEKS);
  const numWeeks = GRID_WEEKS;
  const days = 7;
  const squareSize = 25;
  const gap = 7;
  const step = squareSize + gap; // 32px
  const gridW = numWeeks * step - gap; // 26 * 32 - 7 = 825px
  const gridStartX = graphCardX + Math.round((graphCardW - gridW) / 2) + 16;
  const gridStartY = graphCardY + 102;

  // Months along the top
  ctx.save();
  ctx.fillStyle = '#a3a8b4';
  ctx.font = 'bold 16px "Space Mono", monospace, sans-serif';
  ctx.textAlign = 'left';

  // A month is named above the first week that starts in it.
  weeks.forEach(({ start }, col) => {
    const month = start.slice(5, 7);
    if (col > 0 && weeks[col - 1].start.slice(5, 7) === month) return;
    if (col === 0 && weeks[1]?.start.slice(5, 7) !== month) return;
    ctx.fillText(MONTHS[Number(month) - 1], gridStartX + col * step, graphCardY + 82);
  });

  // Weekday labels on Left (MON, WED, FRI)
  ctx.fillStyle = '#a3a8b4';
  ctx.font = '15px "Space Mono", monospace, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('MON', gridStartX - 18, gridStartY + 1 * step + 18);
  ctx.fillText('WED', gridStartX - 18, gridStartY + 3 * step + 18);
  ctx.fillText('FRI', gridStartX - 18, gridStartY + 5 * step + 18);
  ctx.restore();

  // Render 6-Month Contribution Data with Monochromatic Shades of White
  for (let c = 0; c < numWeeks; c++) {
    const levels = new Map(weeks[c]?.days);
    for (let r = 0; r < days; r++) {
      const level = levels.get(r) ?? 0;

      const x = gridStartX + c * step;
      const y = gridStartY + r * step;

      ctx.fillStyle = legendColors[level];
      ctx.beginPath();
      ctx.roundRect(x, y, squareSize, squareSize, 4.5);
      ctx.fill();

      // Subtle stroke on empty cells for crisp definition
      if (level === 0) {
        ctx.strokeStyle = '#23262e';
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    }
  }

  if (!weeks.length) {
    ctx.save();
    ctx.fillStyle = '#a3a8b4';
    ctx.font = '18px "Space Mono", monospace, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('LIVE DATA UNAVAILABLE', graphCardX + graphCardW / 2, graphCardY + 82);
    ctx.restore();
  }

  // 5. TOP REPOSITORIES: Larger Side-by-Side Clean Pills (Repo Name Only)
  const totalPillAreaW = 1400;
  const pillStartX = 65;
  const pillGap = 25;
  const pillCount = FEATURED_REPOS.length;
  const repoPillW = Math.floor((totalPillAreaW - (pillCount - 1) * pillGap) / pillCount); // (1400 - 50) / 3 = 450px
  const repoPillH = 74;
  const repoPillR = repoPillH / 2; // 37px true capsule pill radius
  const repoPillY = 708;

  // Larger Section Header
  ctx.save();
  ctx.fillStyle = '#94a3b8';
  ctx.font = 'bold 22px "Space Mono", monospace';
  ctx.textAlign = 'left';
  ctx.fillText('FEATURED REPOSITORIES', pillStartX, 672);

  ctx.fillStyle = ACCENT;
  ctx.beginPath();
  ctx.arc(pillStartX + 305, 665, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  FEATURED_REPOS.forEach((repo, idx) => {
    const px = pillStartX + idx * (repoPillW + pillGap);
    const py = repoPillY;

    ctx.save();
    // Grayish Pill Background
    ctx.fillStyle = '#252832';
    ctx.beginPath();
    ctx.roundRect(px, py, repoPillW, repoPillH, repoPillR);
    ctx.fill();

    // Crisp White Border
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Repo Name Only — Large, Centered, Crisp White
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 24px "Space Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(repo.name, px + repoPillW / 2, py + repoPillH / 2);

    ctx.restore();
  });

  // 6. Straight Line Near Bottom Edge of ID Card (Same color #828488ff and position Y: 915 as front badge)
  ctx.save();
  ctx.strokeStyle = '#828488ff';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(65, 915);
  ctx.lineTo(W - 65, 915);
  ctx.stroke();

  // Footer Signoff
  ctx.fillStyle = '#a3a8b4';
  ctx.font = '20px "Space Mono", monospace';
  ctx.textAlign = 'right';
  ctx.fillText('GITHUB ACTIVITY  —  AHMAD KOLLAB', W - 65, 955);
  ctx.restore();

  return canvas;
};

export const generateStrapImage = (): HTMLCanvasElement => {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 192;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  // 1. Tactical Carbon Obsidian Weave Base
  ctx.fillStyle = '#08080a';
  ctx.fillRect(0, 0, 768, 192);

  // Ballistic herringbone texture
  ctx.fillStyle = 'rgba(255, 255, 255, 0.025)';
  for (let x = 0; x < 768; x += 8) {
    ctx.fillRect(x, 0, 2, 192);
  }

  // 2. High-Visibility Crimson Edge Piping
  ctx.fillStyle = ACCENT;
  ctx.fillRect(0, 0, 768, 8);
  ctx.fillRect(0, 184, 768, 8);

  // Darker inner border rail
  ctx.fillStyle = '#1c1c22';
  ctx.fillRect(0, 8, 768, 10);
  ctx.fillRect(0, 174, 768, 10);

  // 3. High-Tensile Safety Stitched Dashes
  ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
  for (let x = 8; x < 768; x += 18) {
    ctx.fillRect(x, 12, 8, 2.5);
    ctx.fillRect(x, 177, 8, 2.5);
  }

  // 4. Centered Repeated Tactical Typography
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 24px "Satoshi", sans-serif, -apple-system';
  ctx.shadowColor = 'rgba(0, 0, 0, 0.8)';
  ctx.shadowBlur = 8;
  ctx.fillText('★  AHMAD KOLLAB  //  GITHUB : AHMADKOLLAB  //  GAZA  ★', 384, 96);
  ctx.restore();

  return canvas;
};
