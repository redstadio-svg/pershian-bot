/**
 * OpenBot's color scheme: every color every app draws with, light and dark, in one place.
 *
 * This is the source. `bun run tokens:generate` writes it into each app's copy (the list is in
 * `targets.ts`), and `tokens/tests/generated.test.ts` fails when a copy differs. Change a color
 * here, never in a copy. A new color is a change to the scheme: agree it first, then add it here
 * with a light and a dark value (docs/app-guidelines.md).
 *
 * The names are shadcn's, so a stock shadcn theme drops in, plus `success`, `warning`,
 * `in-progress` and the empty-state pattern's color.
 *
 * A color is never renamed or removed. A customer's theme (brand.yaml's `skin.stylesheet`) sets
 * these names, and a theme that sets one the scheme no longer has would quietly stop working. Change
 * a value; add a color; never take a name away.
 */

/** What each color is for. A color that doesn't mean one of these is no color. */
export const MEANING = {
  background: "The panel a page sits in.",
  foreground: "Text on the background.",
  card: "A card on the panel: the lightest surface.",
  "card-foreground": "Text on a card.",
  popover: "Menus, pickers and popovers.",
  "popover-foreground": "Text in a popover.",
  primary: "The main action.",
  "primary-foreground": "Text on the main action.",
  secondary: "A quieter action, or a badge.",
  "secondary-foreground": "Text on a secondary fill.",
  muted: "A quiet fill.",
  "muted-foreground": "Quieter text: descriptions, hints, times.",
  accent: "The highlighted row in a menu or a list.",
  "accent-foreground": "Text on the highlighted row.",
  destructive: "What deletes, or what failed.",
  success: "What worked, or is working.",
  warning:
    "What needs the person: something waits on them, or may not go as they expect. Never decoration.",
  "in-progress":
    "What is under way and has no outcome yet: a run, a task or a step that hasn't finished.",
  border: "Lines between things.",
  input: "A field's border.",
  ring: "Focus.",
  "chart-1": "A chart's first series.",
  "chart-2": "A chart's second series.",
  "chart-3": "A chart's third series.",
  "chart-4": "A chart's fourth series.",
  "chart-5": "A chart's fifth series.",
  "empty-pattern-color": "The pattern behind an empty state.",
  sidebar: "The frame: the sidebar, and the window edge it shares a tint with.",
  "sidebar-foreground": "Text in the sidebar.",
  "sidebar-primary": "The main action in the sidebar.",
  "sidebar-primary-foreground": "Text on the sidebar's main action.",
  "sidebar-accent": "The selected sidebar row.",
  "sidebar-accent-foreground": "Text on the selected sidebar row.",
  "sidebar-border": "Lines in the sidebar.",
  "sidebar-ring": "Focus in the sidebar.",
} as const;

export type Token = keyof typeof MEANING;

export type Palette = Record<Token, string>;

/*
 * Persian Bot's palette: parchment light mode, obsidian surfaces, antique gold actions, Persian
 * turquoise selection states, and lapis-toned progress accents. Surface hierarchy remains explicit;
 * semantic tokens retain their roles so the existing accessible component system stays intact.
 */
const light: Palette = {
  background: "oklch(0.975 0.012 82)",
  foreground: "oklch(0.20 0.022 258)",
  card: "oklch(0.995 0.006 82)",
  "card-foreground": "oklch(0.20 0.022 258)",
  popover: "oklch(0.995 0.006 82)",
  "popover-foreground": "oklch(0.20 0.022 258)",
  primary: "oklch(0.34 0.075 76)",
  "primary-foreground": "oklch(0.99 0.006 82)",
  secondary: "oklch(0.925 0.035 184)",
  "secondary-foreground": "oklch(0.23 0.035 190)",
  muted: "oklch(0.94 0.015 78)",
  "muted-foreground": "oklch(0.43 0.02 258)",
  accent: "oklch(0.92 0.04 184)",
  "accent-foreground": "oklch(0.20 0.03 190)",
  destructive: "oklch(0.46 0.173 22.6)",
  success: "oklch(0.461 0.0903 168.6)",
  /*
   * The kit's warning/25, a step deeper than its warning (warning/30, #a84900): a badge draws its
   * words in the status color on its 10% tint, and #a84900 reads at 4.20:1 there over a muted row.
   */
  warning: "oklch(0.492 0.143 44)",
  "in-progress": "oklch(0.448 0.189 261.7)",
  /*
   * Every line (`border`, `input`, `sidebar-border`) is one opaque gray, the design's `Lines/border`:
   * #E7E7E8 here, #2B323A in dark. That is about 1.24:1 against a card in light and 1.38:1 in dark;
   * on a gray fill it is fainter: 1.11:1 on `secondary` in light, and 1.03:1 on `muted` and the
   * sidebar, which are nearly its own gray. A line is never the only cue of a control: a
   * checkbox's or a radio's edge is `muted-foreground` (docs/design-system.md).
   */
  border: "oklch(0.928 0.001 252)",
  input: "oklch(0.928 0.001 252)",
  ring: "oklch(0.58 0.105 185)",
  /*
   * Five perceptually distinct series (lapis, amber, turquoise, vermilion, jade): each remains
   * colorful and at least 3:1 against the card, with neighbors separated for common color-vision
   * deficiencies (tokens/tests/chart.test.ts guards both themes).
   */
  "chart-1": "oklch(0.46 0.2 264)",
  "chart-2": "oklch(0.66 0.146 66)",
  "chart-3": "oklch(0.62 0.122 170)",
  "chart-4": "oklch(0.5 0.2 18)",
  "chart-5": "oklch(0.6 0.2 286)",
  "empty-pattern-color": "oklch(0.58 0.105 185)",
  sidebar: "oklch(0.95 0.015 78)",
  "sidebar-foreground": "oklch(0.20 0.022 258)",
  "sidebar-primary": "oklch(0.34 0.075 76)",
  "sidebar-primary-foreground": "oklch(0.99 0.006 82)",
  "sidebar-accent": "oklch(0.88 0.05 184 / 40%)",
  "sidebar-accent-foreground": "oklch(0.20 0.03 190)",
  "sidebar-border": "oklch(0.928 0.001 252)",
  "sidebar-ring": "oklch(0.58 0.105 185)",
};

/* The dark Persian Bot workspace: near-black obsidian, warm ivory text, gold primary actions,
 * and turquoise accents. Distinct surface elevations preserve legibility and affordance. */
const dark: Palette = {
  background: "oklch(0.135 0.015 258)",
  foreground: "oklch(0.94 0.014 82)",
  card: "oklch(0.185 0.017 258)",
  "card-foreground": "oklch(0.94 0.014 82)",
  popover: "oklch(0.20 0.018 258)",
  "popover-foreground": "oklch(0.94 0.014 82)",
  primary: "oklch(0.79 0.13 82)",
  "primary-foreground": "oklch(0.19 0.022 258)",
  secondary: "oklch(0.27 0.04 185)",
  "secondary-foreground": "oklch(0.94 0.014 82)",
  muted: "oklch(0.265 0.018 258)",
  "muted-foreground": "oklch(0.74 0.015 82)",
  accent: "oklch(0.29 0.045 185)",
  "accent-foreground": "oklch(0.96 0.012 82)",
  /*
   * A red, not a pink. The kit's pale #f6a8af, laid at a tint over these blue-gray surfaces, came
   * out a violet gray, and every delete confirmation and destructive card lost its red. This one
   * is as saturated as a red can be while its words still read at 4.5:1 on the page, a card, and
   * a badge's 10% and 12% tint over a muted row, and on a button's 20% and 25% fill (shadcn's
   * dark red, oklch(0.704 0.191 22.2), falls to 3.7:1 there). In dark, a destructive or warning
   * fill is 20%, as shadcn's is, where light's is 10% (docs/design-system.md, "Status fills");
   * tokens/tests/status-fill.test.ts holds the fill red and its words readable.
   */
  destructive: "oklch(0.77 0.135 22)",
  success: "oklch(0.782 0.1307 173)",
  warning: "oklch(0.783 0.156 60.7)",
  "in-progress": "oklch(0.821 0.089 262.1)",
  border: "oklch(0.314 0.017 251.8)",
  input: "oklch(0.314 0.017 251.8)",
  ring: "oklch(0.75 0.12 185)",
  "chart-1": "oklch(0.58 0.2 264)",
  "chart-2": "oklch(0.76 0.168 66)",
  "chart-3": "oklch(0.86 0.17 170)",
  "chart-4": "oklch(0.6 0.2 18)",
  "chart-5": "oklch(0.76 0.128 286)",
  "empty-pattern-color": "oklch(0.75 0.12 185)",
  sidebar: "oklch(0.105 0.012 258)",
  "sidebar-foreground": "oklch(0.94 0.014 82)",
  "sidebar-primary": "oklch(0.79 0.13 82)",
  "sidebar-primary-foreground": "oklch(0.19 0.022 258)",
  "sidebar-accent": "oklch(0.79 0.13 82 / 16%)",
  "sidebar-accent-foreground": "oklch(0.96 0.012 82)",
  "sidebar-border": "oklch(0.314 0.017 251.8)",
  "sidebar-ring": "oklch(0.75 0.12 185)",
};

export const scheme = { light, dark } as const;

export type Mode = keyof typeof scheme;

export const TOKENS = Object.keys(MEANING) as Token[];
