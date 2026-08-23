import type { Config } from 'tailwindcss';

/**
 * Design tokens — "scientific instrument".
 *
 * `theme.colors` is REPLACED, not extended, so Tailwind's default palette does
 * not exist in this project. If a colour is not named here it cannot be used.
 *
 * Three surfaces, one reserved hue:
 *
 *   ground  — deep desaturated blue-slate. The instrument housing: page plane,
 *             rails, chrome behind the document.
 *   paper   — the content surface. Biased very slightly COOL toward the ground
 *             (not warm cream) — truer to a laser-printed preprint, and it keeps
 *             the palette out of the cream/serif/terracotta cliché.
 *   ink     — text on paper.
 *   signal  — THE reserved hue. Attention weight / signal only. Permitted inside
 *             `components/viz/**` and nowhere else; a Vitest guardrail enforces it.
 *
 * The signal hue is matplotlib `tab10` C4 (#9467BD) — the literal ink Vaswani et
 * al. used to draw head 5's attention beams in Figure 4 of 1706.03762. Steps are
 * generated at a fixed OKLCH hue of 306.9° and validated as an ordinal ramp
 * against BOTH surfaces (monotone lightness, adjacent ΔL ≥ 0.06, light-end
 * contrast ≥ 2:1, single hue). It is the only candidate that clears the 3:1 mark
 * floor on paper AND on ground, so a figure plate can sit on either surface
 * without changing hue. Amber, the obvious "instrument" choice, measures 2.15:1
 * on paper and fails.
 *
 *   signal-700 #6e3b98  7.08:1 on paper   |  signal-400 #aa77d9  5.56:1 on ground
 *   signal-500 #925ebf  4.24:1 on paper   |  signal-300 #c490f4  7.56:1 on ground
 *   signal-400 #aa77d9  3.06:1 on paper   |  signal-200 #daadff  9.98:1 on ground
 */
const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    colors: {
      transparent: 'transparent',
      current: 'currentColor',
      inherit: 'inherit',

      /* Instrument housing */
      ground: {
        '900': '#0E151C',
        '800': '#141D26',
        '700': '#1C2733',
        '600': '#26333F',
        '500': '#3A4956',
      },

      /* Content surface */
      paper: {
        '000': '#F5F6F7',
        '100': '#ECEEF0',
        '200': '#E2E5E8',
      },

      /*
       * Text on paper. Each step is chosen to clear the floor for its job
       * against paper-000, not picked by eye:
       *   900 primary text      17.10:1
       *   700 secondary text     9.42:1
       *   500 small/label text   5.39:1  (≥ 4.5:1)
       *   300 muted chrome       3.19:1  (≥ 3:1 — axis ticks, never body copy)
       */
      ink: {
        '900': '#0F141A',
        '700': '#39424D',
        '500': '#5C6672',
        '300': '#828B95',
      },

      /* Text on ground */
      chalk: {
        '000': '#F5F6F7',
        '300': '#AEB9C4',
        '500': '#7C8996',
      },

      /*
       * Booktabs rules. Academic tables have exactly three rule weights and
       * NEVER a vertical rule — `rule-heavy` is \toprule and \bottomrule,
       * `rule-hair` is \midrule.
       */
      rule: {
        heavy: '#8F99A3',
        hair: '#C9CFD5',
        faint: '#E2E5E8',
        ondark: '#26333F',
      },

      /* THE reserved hue — visualizations only */
      signal: {
        '900': '#56267b',
        '700': '#6e3b98',
        '500': '#925ebf',
        '400': '#aa77d9',
        '300': '#c490f4',
        '200': '#daadff',
      },
    },

    fontFamily: {
      display: ['var(--font-display)', 'Georgia', 'serif'],
      body: ['var(--font-body)', 'system-ui', 'sans-serif'],
      mono: ['var(--font-mono)', 'ui-monospace', 'monospace'],
    },

    /*
     * Body sits at 19px with a ~68ch measure. The small end is deliberately
     * dense: figure captions and axis labels are set the way the papers set
     * them, one or two steps below running text.
     */
    fontSize: {
      '2xs': ['0.6875rem', { lineHeight: '1rem', letterSpacing: '0.08em' }],
      xs: ['0.75rem', { lineHeight: '1.125rem' }],
      sm: ['0.875rem', { lineHeight: '1.375rem' }],
      base: ['1.1875rem', { lineHeight: '1.75rem' }],
      lg: ['1.375rem', { lineHeight: '1.9rem' }],
      xl: ['1.75rem', { lineHeight: '2.1rem', letterSpacing: '-0.01em' }],
      '2xl': ['2.25rem', { lineHeight: '2.5rem', letterSpacing: '-0.015em' }],
      '3xl': ['3rem', { lineHeight: '3.15rem', letterSpacing: '-0.02em' }],
      '4xl': ['4rem', { lineHeight: '4.05rem', letterSpacing: '-0.025em' }],
    },

    fontWeight: {
      normal: '400',
      medium: '500',
      semibold: '600',
      bold: '700',
    },

    /*
     * Booktabs rule weights. Named `mid`/`heavy` rather than `rule` so the width
     * scale cannot collide with the `rule-*` colour group above.
     */
    borderWidth: {
      '0': '0',
      hair: '1px',
      DEFAULT: '1px',
      mid: '1.5px',
      heavy: '2px',
    },

    borderRadius: {
      none: '0',
      sm: '2px',
      DEFAULT: '3px',
      md: '4px',
      full: '9999px',
    },

    extend: {
      maxWidth: {
        measure: '68ch',
        plate: '78rem',
        page: '90rem',
      },
      minWidth: {
        /*
         * Floor for tappable SVG diagrams. Boxes inside an SVG scale with the
         * drawing, and no CSS min-height can reach them — below this width the
         * blocks in the architecture diagram fall under Apple's 44pt target. The
         * diagram scrolls horizontally inside its own container instead.
         */
        diagram: '40rem',
      },
      spacing: {
        rail: '3.5rem',
        gutter: '1.25rem',
      },
      transitionDuration: {
        fast: '120ms',
        base: '200ms',
        slow: '320ms',
        slower: '560ms',
      },
      transitionTimingFunction: {
        standard: 'cubic-bezier(0.2, 0, 0, 1)',
        enter: 'cubic-bezier(0, 0, 0.2, 1)',
        exit: 'cubic-bezier(0.4, 0, 1, 1)',
      },
      letterSpacing: {
        label: '0.08em',
        stamp: '0.14em',
      },
      zIndex: {
        beam: '10',
        chrome: '40',
        tooltip: '60',
      },
      /*
       * Named grid tracks. These exist so the numbered-step and glossary layouts
       * can be expressed without arbitrary values — if a measurement is worth
       * using it is worth naming.
       */
      gridTemplateColumns: {
        step: '2.25rem 1fr',
        'step-wide': '3rem 1fr',
        glossary: '13rem 1fr',
        /*
         * The scroll-driven explainer layout: a sticky architecture figure on
         * one side, the chapters of prose that drive it on the other. Named so
         * the split is a token, not a magic number at every call site.
         */
        scrolly: 'minmax(18rem, 46%) minmax(0, 1fr)',
      },
    },
  },
  plugins: [],
};

export default config;
