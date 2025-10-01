import React, { useState, useCallback } from "react";
import styles from "./generatePwaIcons.module.css";
import { APP_NAME_SHORT } from "./branding";

const ICON_SIZES = [48, 72, 96, 144, 168, 192, 512];
const MASKABLE_ICON_SIZES = [192, 512];

// Using hex values directly as this is a generator tool and might be run
// outside the main app's CSS context. These colors are based on a "Calm Tech" palette.
const COLORS = {
  background: "#111827", // A deep, calm blue/grey
  foreground: "#E5E7EB", // A soft off-white for text
  primary: "#38BDF8", // A vibrant but not jarring blue for accents
};

const FONT_FAMILY = "Sora, sans-serif";

/**
 * Draws the base icon design onto a canvas context.
 * @param ctx - The 2D rendering context of the canvas.
 * @param size - The size (width and height) of the icon.
 * @param isMaskable - If true, the design is constrained to the maskable safe zone.
 */
const drawIcon = (
  ctx: CanvasRenderingContext2D,
  size: number,
  isMaskable: boolean
) => {
  // Clear canvas and set background
  ctx.fillStyle = COLORS.background;
  ctx.fillRect(0, 0, size, size);

  const logoText = APP_NAME_SHORT.substring(0, 1); // "O" for OmniPA
  const outerCircleRadius = size * 0.35;
  const innerCircleRadius = size * 0.28;
  const centerX = size / 2;
  const centerY = size / 2;

  // For maskable icons, the main content should be within a safe zone.
  // The safe zone is a circle with a radius of 40% of the icon's width.
  // Our design (35% radius) fits comfortably within this.
  if (isMaskable) {
    // Optional: Draw a visual guide for the safe zone (40% radius)
    // ctx.strokeStyle = 'rgba(255,0,0,0.5)';
    // ctx.beginPath();
    // ctx.arc(centerX, centerY, size * 0.4, 0, 2 * Math.PI);
    // ctx.stroke();
  }

  // Draw outer circle (accent)
  ctx.beginPath();
  ctx.arc(centerX, centerY, outerCircleRadius, 0, 2 * Math.PI);
  ctx.fillStyle = COLORS.primary;
  ctx.fill();

  // Carve out inner circle to create a ring
  ctx.beginPath();
  ctx.arc(centerX, centerY, innerCircleRadius, 0, 2 * Math.PI);
  ctx.fillStyle = COLORS.background;
  ctx.fill();

  // Draw the initial "O" in the center
  ctx.fillStyle = COLORS.foreground;
  ctx.font = `bold ${size * 0.35}px ${FONT_FAMILY}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(logoText, centerX, centerY);
};

/**
 * Generates a single icon as a data URL.
 * @param size - The size of the icon to generate.
 * @param isMaskable - Whether to generate a maskable version.
 * @returns A promise that resolves with the data URL of the generated icon.
 */
const generateIconDataUrl = (
  size: number,
  isMaskable: boolean
): Promise<string> => {
  return new Promise((resolve) => {
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");

    if (!ctx) {
      throw new Error("Could not get canvas context");
    }

    // Font needs to be loaded for canvas to use it.
    // We check if the font is loaded before drawing.
    document.fonts.load(`bold 12px ${FONT_FAMILY}`).then(() => {
      drawIcon(ctx, size, isMaskable);
      resolve(canvas.toDataURL("image/png"));
    });
  });
};

/**
 * Triggers a browser download for a given data URL.
 * @param dataUrl - The data URL of the file to download.
 * @param filename - The name of the file.
 */
const downloadDataUrl = (dataUrl: string, filename: string) => {
  const link = document.createElement("a");
  link.href = dataUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

/**
 * A React component that provides a UI to generate and download PWA icons.
 */
export const PwaIconGenerator = () => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedIcons, setGeneratedIcons] = useState<
    { name: string; url: string }[]
  >([]);

  const handleGenerateAndDownload = useCallback(async () => {
    setIsGenerating(true);
    setGeneratedIcons([]);
    console.log("Starting PWA icon generation...");

    try {
      const allIcons: { name: string; url: string }[] = [];
      const generationTasks: Promise<void>[] = [];

      // Generate standard icons
      for (const size of ICON_SIZES) {
        const task = generateIconDataUrl(size, false).then((url) => {
          const name = `icon-${size}x${size}.png`;
          downloadDataUrl(url, name);
          allIcons.push({ name, url });
        });
        generationTasks.push(task);
      }

      // Generate maskable icons
      for (const size of MASKABLE_ICON_SIZES) {
        const task = generateIconDataUrl(size, true).then((url) => {
          const name = `maskable-icon-${size}x${size}.png`;
          downloadDataUrl(url, name);
          allIcons.push({ name, url });
        });
        generationTasks.push(task);
      }

      await Promise.all(generationTasks);
      setGeneratedIcons(allIcons.sort((a, b) => a.name.localeCompare(b.name)));
      console.log("PWA icon generation complete.");
    } catch (error) {
      console.error("Failed to generate PWA icons:", error);
      // Here you might want to show a toast notification to the user
    } finally {
      setIsGenerating(false);
    }
  }, []);

  return (
    <div className={styles.container}>
      <h2 className={styles.title}>PWA Icon Generator</h2>
      <p className={styles.description}>
        Generate and download all necessary PWA icons for the application
        manifest. The icons will be downloaded directly to your browser's
        download folder.
      </p>
      <button
        onClick={handleGenerateAndDownload}
        disabled={isGenerating}
        className={styles.generateButton}
      >
        {isGenerating ? "Generating..." : "Generate & Download All Icons"}
      </button>

      {generatedIcons.length > 0 && (
        <div className={styles.previewContainer}>
          <h3 className={styles.previewTitle}>Generated Previews</h3>
          <div className={styles.grid}>
            {generatedIcons.map((icon) => (
              <div key={icon.name} className={styles.previewItem}>
                <img
                  src={icon.url}
                  alt={icon.name}
                  className={styles.previewImage}
                />
                <p className={styles.previewName}>{icon.name}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};