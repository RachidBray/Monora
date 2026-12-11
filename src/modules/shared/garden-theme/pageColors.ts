import type { IGardenTheme } from "@zendeskgarden/react-theming";

/**
 * The colors the page is showing right now: the theme's design tokens after
 * the color preset and light or dark mode are applied.
 */
export interface PageColors {
  scheme: "light" | "dark";
  background: string;
  text: string;
  accent: string;
  onAccent: string;
  /** The theme's button hover color, when the page has one */
  accentHover: string;
}

export function readPageColors(): PageColors | null {
  const style = window.getComputedStyle(document.documentElement);
  const read = (name: string) => style.getPropertyValue(name).trim();
  const background = read("--mn-bg");
  const text = read("--mn-text");
  const accent = read("--mn-accent");
  const onAccent = read("--mn-on-accent");
  if (!background || !text || !accent || !onAccent) return null;
  return {
    scheme: style.colorScheme === "dark" ? "dark" : "light",
    background,
    text,
    accent,
    onAccent,
    accentHover: read("--mn-accent-hover"),
  };
}

type Rgb = [number, number, number];

function parseColor(value: string): Rgb | null {
  const hex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(value);
  if (hex) {
    const digits =
      hex[1]!.length === 3
        ? hex[1]!.replace(/./g, (digit) => digit + digit)
        : hex[1]!;
    return [0, 2, 4].map((index) =>
      parseInt(digits.slice(index, index + 2), 16)
    ) as Rgb;
  }
  const rgb = /^rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)/i.exec(value);
  if (rgb) return [Number(rgb[1]), Number(rgb[2]), Number(rgb[3])];
  // How browsers give a computed color-mix() in sRGB: channels from 0 to 1
  const srgb = /^color\(srgb\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)/i.exec(value);
  if (srgb)
    return [srgb[1], srgb[2], srgb[3]].map((channel) =>
      Math.round(Number(channel) * 255)
    ) as Rgb;
  return null;
}

// Tokens built with color-mix() read back as the expression, so the browser
// computes them on a hidden element first
function resolveColor(value: string): Rgb | null {
  const parsed = parseColor(value);
  if (parsed || !value) return parsed;
  const probe = document.createElement("span");
  probe.style.color = value;
  if (!probe.style.color) return null;
  probe.hidden = true;
  document.documentElement.appendChild(probe);
  const computed = window.getComputedStyle(probe).color;
  probe.remove();
  return parseColor(computed);
}

function mix(color: Rgb, base: Rgb, weight: number): string {
  return (
    "#" +
    color
      .map((channel, index) =>
        Math.round(channel * weight + base[index]! * (1 - weight))
          .toString(16)
          .padStart(2, "0")
      )
      .join("")
  );
}

// How much accent each shade holds (the rest is the page background).
// Garden draws primary elements with shade 700 in light mode and 600 in
// dark mode, and moves one or two shades for hover and active. Those steps
// mix towards the background, like the theme's own buttons.
const SHADE_WEIGHTS = {
  light: {
    100: 0.08,
    200: 0.14,
    300: 0.24,
    400: 0.4,
    500: 0.6,
    600: 0.8,
    700: 1,
    800: 0.82,
    900: 0.7,
    1000: 0.6,
    1100: 0.5,
    1200: 0.4,
  },
  dark: {
    100: 0.4,
    200: 0.5,
    300: 0.6,
    400: 0.7,
    500: 0.82,
    600: 1,
    700: 0.8,
    800: 0.6,
    900: 0.4,
    1000: 0.24,
    1100: 0.14,
    1200: 0.08,
  },
} as const;

// Garden's greys (borders, hints, placeholders) from the page's text and
// background, so they stay neutral and keep their contrast in both modes
const NEUTRAL_WEIGHTS = [
  0.03, 0.07, 0.14, 0.22, 0.35, 0.5, 0.62, 0.72, 0.8, 0.86, 0.92, 0.96,
];

function neutralPalette(page: PageColors): Record<number, string> | null {
  const text = parseColor(page.text);
  const background = parseColor(page.background);
  if (!text || !background) return null;
  const palette: Record<number, string> = {};
  const last = NEUTRAL_WEIGHTS.length - 1;
  for (let index = 0; index <= last; index++) {
    // Shade 100 is the lightest grey in both modes
    const position = page.scheme === "light" ? index : last - index;
    palette[(index + 1) * 100] = mix(
      text,
      background,
      NEUTRAL_WEIGHTS[position]!
    );
  }
  return palette;
}

function accentPalette(page: PageColors): Record<number, string> | null {
  const accent = parseColor(page.accent);
  const background = parseColor(page.background);
  if (!accent || !background) return null;
  const palette: Record<number, string> = {};
  for (const [shade, weight] of Object.entries(SHADE_WEIGHTS[page.scheme])) {
    palette[Number(shade)] = mix(accent, background, weight);
  }
  // Light mode hover and active follow the theme's button hover, which the
  // colored presets make darker: lighter shades of a mid-tone accent would
  // drop white text under 4.5:1. Active sits halfway back to the accent.
  const hover = resolveColor(page.accentHover);
  if (page.scheme === "light" && hover) {
    palette[800] = mix(hover, background, 1);
    palette[900] = mix(hover, accent, 0.5);
  }
  return palette;
}

/** Returns the theme with the page's current colors and light or dark base */
export function withPageColors(theme: IGardenTheme): IGardenTheme {
  const page = readPageColors();
  if (!page) return theme;
  const variables = theme.colors.variables[page.scheme];
  const palette = accentPalette(page);
  const neutral = neutralPalette(page);
  return {
    ...theme,
    palette: {
      ...theme.palette,
      // Some of Zendesk's components ask for "blue" by name (the service
      // catalog's categories, approval links and labels): blue is the accent
      ...(palette && { monoraAccent: palette, blue: palette }),
      ...(neutral && { monoraNeutral: neutral }),
    },
    colors: {
      ...theme.colors,
      base: page.scheme,
      primaryHue: palette ? "monoraAccent" : page.accent,
      neutralHue: neutral ? "monoraNeutral" : theme.colors.neutralHue,
      variables: {
        ...theme.colors.variables,
        [page.scheme]: {
          ...variables,
          background: {
            ...variables.background,
            default: page.background,
            raised: page.background,
            recessed: page.background,
            subtle: page.background,
          },
          foreground: {
            ...variables.foreground,
            default: page.text,
            onEmphasis: page.onAccent,
          },
        },
      },
    },
  };
}

/** Calls back when the visitor switches mode or their system mode changes */
export function onPageColorsChange(callback: () => void): () => void {
  const observer = new MutationObserver(callback);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-mode"],
  });
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  media.addEventListener("change", callback);
  return () => {
    observer.disconnect();
    media.removeEventListener("change", callback);
  };
}
