"use client";

/**
 * Development-only panel for trying fonts on the "Gudauri Stay" wordmark. It sets CSS variables
 * that <Logo> reads (header and footer); without the panel the logo keeps its normal look.
 * Mounted from the [lang] layout only when running `next dev`.
 */

import { useEffect } from "react";
import { DialRoot, useDialKitController } from "dialkit";
import "dialkit/styles.css";

/** Google Fonts to try, with the weights each one actually has (min..max, or a list). */
const FONTS: Record<string, string> = {
  "Inter (current)": "",
  Manrope: "200..800",
  "Plus Jakarta Sans": "200..800",
  "DM Sans": "100..900",
  Outfit: "100..900",
  Sora: "100..800",
  Urbanist: "100..900",
  Lexend: "100..900",
  Figtree: "300..900",
  Onest: "100..900",
  "Space Grotesk": "300..700",
  "Work Sans": "100..900",
  Rubik: "300..900",
  Raleway: "100..900",
  "Josefin Sans": "100..700",
  Quicksand: "300..700",
  Comfortaa: "300..700",
  Nunito: "200..900",
  Montserrat: "100..900",
  Poppins: "100;200;300;400;500;600;700;800;900",
  "Bricolage Grotesque": "200..800",
  Syne: "400..800",
  Unbounded: "200..900",
  Archivo: "100..900",
  "Red Hat Display": "300..900",
  "Albert Sans": "100..900",
  "Instrument Sans": "400..700",
  Mulish: "200..900",
  Fraunces: "100..900",
  "Playfair Display": "400..900",
  Lora: "400..700",
  "DM Serif Display": "400",
};

const SITE_FONT = "Inter (current)";

/** Lightest and heaviest weight a font has, so the slider never asks for one it can't draw. */
function weightRange(spec: string): [number, number] {
  if (!spec) return [100, 900];
  const nums = spec.split(/\.\.|;/).map(Number);
  return [Math.min(...nums), Math.max(...nums)];
}

const VARS = [
  "--logo-font",
  "--logo-size",
  "--logo-weight",
  "--logo-tracking",
  "--logo-word",
  "--logo-case",
  "--logo-style",
  "--logo-color",
  "--logo-gap",
  "--logo-mark",
  "--logo-nudge",
];

export function LogoFontDial() {
  const dial = useDialKitController(
    "Logo font",
    {
      font: { type: "select", options: Object.keys(FONTS), default: SITE_FONT },
      weight: [550, 100, 900, 10],
      size: [19.5, 10, 40, 0.5],
      italic: false,
      case: {
        type: "select",
        options: ["none", "uppercase", "lowercase", "capitalize"],
        default: "none",
      },
      color: "#035E82",
      spacing: {
        letters: [-0.025, -0.1, 0.3, 0.005],
        words: [0, -0.3, 0.6, 0.01],
        gapToMark: [4, 0, 32, 1],
        nudgeUpDown: [0, -8, 8, 0.5],
      },
      mark: { height: [24, 12, 48, 1] },
      reset: { type: "action", label: "Back to the current logo" },
    },
    {
      id: "logo-font",
      persist: true,
      onAction: (action) => action === "reset" && dial.resetValues(),
    },
  );
  const p = dial.values;
  const spec = FONTS[p.font] ?? "";
  const [minW, maxW] = weightRange(spec);
  const weight = Math.min(maxW, Math.max(minW, p.weight));

  // Load the chosen Google Font once; the browser caches it after that.
  useEffect(() => {
    if (!spec) return;
    const id = `logo-font-${p.font.replace(/\W+/g, "-")}`;
    if (document.getElementById(id)) return;
    const link = document.createElement("link");
    link.id = id;
    link.rel = "stylesheet";
    link.href = `https://fonts.googleapis.com/css2?family=${p.font.replace(/ /g, "+")}:wght@${spec}&display=swap`;
    document.head.appendChild(link);
  }, [p.font, spec]);

  useEffect(() => {
    const s = document.documentElement.style;
    s.setProperty(
      "--logo-font",
      spec
        ? `"${p.font}", var(--font-sans)`
        : "var(--font-logo), var(--font-sans)",
    );
    s.setProperty("--logo-size", `${p.size}px`);
    s.setProperty("--logo-weight", String(weight));
    s.setProperty("--logo-tracking", `${p.spacing.letters}em`);
    s.setProperty("--logo-word", `${p.spacing.words}em`);
    s.setProperty("--logo-case", p.case);
    s.setProperty("--logo-style", p.italic ? "italic" : "normal");
    s.setProperty("--logo-color", p.color);
    s.setProperty("--logo-gap", `${p.spacing.gapToMark}px`);
    s.setProperty("--logo-mark", `${p.mark.height}px`);
    s.setProperty("--logo-nudge", `${-p.spacing.nudgeUpDown}px`);
  }, [p, spec, weight]);

  useEffect(
    () => () =>
      VARS.forEach((v) => document.documentElement.style.removeProperty(v)),
    [],
  );

  return <DialRoot position="bottom-right" />;
}
