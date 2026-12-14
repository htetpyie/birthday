import type { StoryTexts } from '../types/story';

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const segmenter =
    typeof Intl !== 'undefined' && 'Segmenter' in Intl
      ? new Intl.Segmenter('my', { granularity: 'grapheme' })
      : null;

  const tokens = segmenter
    ? Array.from(segmenter.segment(text), (s) => s.segment)
    : Array.from(text);

  const lines: string[] = [];
  let current = '';

  for (const ch of tokens) {
    const test = current + ch;
    if (ctx.measureText(test).width > maxWidth && current.length > 0) {
      lines.push(current.trim());
      current = ch.trimStart();
    } else {
      current = test;
    }
  }
  if (current.trim()) lines.push(current.trim());
  return lines;
}

/**
 * Renders a crisp 9:16 high-resolution Keepsake Birthday Card PNG
 * combining royal.jpg, ornate golden framing, 12 JANUARY, and the Burmese love letter.
 */
export async function downloadKeepsakeCard(texts: StoryTexts): Promise<void> {
  const width = 1080;
  const height = 1920;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Base velvet crimson background
  ctx.fillStyle = '#140307';
  ctx.fillRect(0, 0, width, height);

  // Load royal.jpg portrait
  const img = new Image();
  img.crossOrigin = 'anonymous';
  const loaded = await new Promise<boolean>((resolve) => {
    img.onload = () => resolve(true);
    img.onerror = () => resolve(false);
    img.src = '/images/royal.jpg';
  });

  if (loaded) {
    // Cover-fit focusing on upper-middle faces (object-position 50% 22%)
    const scale = Math.max(width / img.width, height / img.height);
    const drawW = img.width * scale;
    const drawH = img.height * scale;
    const dx = (width - drawW) / 2;
    const dy = (height - drawH) * 0.22;
    ctx.drawImage(img, dx, dy, drawW, drawH);
  }

  // Soft velvet gradient over lower half for crystal-clear typography
  const grad = ctx.createLinearGradient(0, height * 0.42, 0, height);
  grad.addColorStop(0, 'rgba(20, 3, 7, 0)');
  grad.addColorStop(0.32, 'rgba(20, 3, 7, 0.55)');
  grad.addColorStop(0.65, 'rgba(20, 3, 7, 0.88)');
  grad.addColorStop(1, 'rgba(20, 3, 7, 0.96)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Ornate Royal Gold Card Box in lower half
  const cardX = 68;
  const cardY = 1050;
  const cardW = width - 136;
  const cardH = 790;
  const radius = 44;

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(cardX, cardY, cardW, cardH, radius);
  ctx.fillStyle = 'rgba(20, 3, 7, 0.78)';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = 'rgba(245, 208, 118, 0.65)';
  ctx.stroke();

  // Inner filigree border
  ctx.beginPath();
  ctx.roundRect(cardX + 18, cardY + 18, cardW - 36, cardH - 36, radius - 14);
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = 'rgba(245, 208, 118, 0.32)';
  ctx.stroke();
  ctx.restore();

  ctx.textAlign = 'center';

  // Date pill
  ctx.font = '600 26px Cinzel, Georgia, serif';
  ctx.fillStyle = '#f5d076';
  ctx.fillText(`✦  ${texts.date}  ✦`, width / 2, cardY + 96);

  // Heading
  const goldGrad = ctx.createLinearGradient(cardX + 120, 0, cardX + cardW - 120, 0);
  goldGrad.addColorStop(0, '#d4a348');
  goldGrad.addColorStop(0.5, '#fff3cf');
  goldGrad.addColorStop(1, '#d4a348');
  ctx.font = '700 46px "Noto Serif Myanmar", Georgia, serif';
  ctx.fillStyle = goldGrad;
  ctx.fillText(texts.act5Heading, width / 2, cardY + 175);

  // Honoree Name
  ctx.font = '600 36px "Noto Serif Myanmar", Georgia, serif';
  ctx.fillStyle = '#fff8f0';
  ctx.fillText(texts.act5Name, width / 2, cardY + 242);

  ctx.font = '500 22px Cinzel, Georgia, serif';
  ctx.fillStyle = 'rgba(245, 208, 118, 0.85)';
  ctx.fillText(texts.honoreeEn, width / 2, cardY + 286);

  // Divider line
  ctx.strokeStyle = 'rgba(245, 208, 118, 0.45)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cardX + 110, cardY + 332);
  ctx.lineTo(width / 2 - 36, cardY + 332);
  ctx.moveTo(width / 2 + 36, cardY + 332);
  ctx.lineTo(cardX + cardW - 110, cardY + 332);
  ctx.stroke();

  ctx.font = '28px sans-serif';
  ctx.fillStyle = '#e11d48';
  ctx.fillText('❤️', width / 2, cardY + 342);

  // Love letter wrapped cleanly
  ctx.font = '400 31px "Noto Sans Myanmar", Padauk, sans-serif';
  ctx.fillStyle = 'rgba(255, 248, 240, 0.94)';
  const lines = wrapText(ctx, texts.act5Letter, cardW - 130);
  let y = cardY + 412;
  for (const line of lines.slice(0, 6)) {
    ctx.fillText(line, width / 2, y);
    y += 54;
  }

  // Signature
  ctx.font = '600 32px "Noto Serif Myanmar", Georgia, serif';
  ctx.fillStyle = '#f5d076';
  ctx.fillText(`— ${texts.act5Signature} —`, width / 2, cardY + cardH - 64);

  // Trigger download
  const link = document.createElement('a');
  link.download = 'Thiri-Ko-Ko-12-January-Birthday-Card.png';
  link.href = canvas.toDataURL('image/png');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
