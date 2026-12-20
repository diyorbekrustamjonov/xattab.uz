import type { ImageMetadata } from "astro";
import sharp from "sharp";

/**
 * The colour of the top rows of a phone screenshot, and whether text on it should be
 * dark. The iPhone status bar takes it, the way Safari on iOS tints the bar to the page.
 * Astro keeps the source path of an imported image as a hidden fsPath; without it the
 * bar stays white.
 */
export async function topTint(image: ImageMetadata): Promise<{ colour: string; dark: boolean }> {
  const file = (image as ImageMetadata & { fsPath?: string }).fsPath;
  if (!file) return { colour: "#fff", dark: true };
  const { data, info } = await sharp(file)
    .extract({ left: 0, top: 0, width: image.width, height: 8 })
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const sum = [0, 0, 0];
  for (let i = 0; i < data.length; i += info.channels) {
    for (let c = 0; c < 3; c++) sum[c] += data[i + c];
  }
  const pixels = data.length / info.channels;
  const [r, g, b] = sum.map((s) => Math.round(s / pixels));
  return { colour: `rgb(${r} ${g} ${b})`, dark: 0.2126 * r + 0.7152 * g + 0.0722 * b > 150 };
}
