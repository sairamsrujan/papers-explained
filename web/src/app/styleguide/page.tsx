import type { Metadata } from 'next';
import { Sheet, Column, Section } from '@/components/Sheet';
import { Swatch, SwatchGrid } from '@/components/Swatch';
import { contrastRatio } from '@/lib/contrast';
import { GROUND, PAPER, INK, CHALK, RULE, SIGNAL, SURFACE_PAPER, SURFACE_GROUND } from '@/lib/tokens';

export const metadata: Metadata = {
  title: 'Design Tokens',
  description: 'Every colour, type role, rule weight and motion token in the system.',
};

const PAPER_SURFACE = { label: 'paper', hex: SURFACE_PAPER };
const GROUND_SURFACE = { label: 'ground', hex: SURFACE_GROUND };

export default function StyleguidePage() {
  return (
    <Sheet stamp="tokens · phase 0 · scientific instrument">
      <Column>
        <p className="font-mono text-2xs uppercase tracking-label text-ink-500">
          Design system
        </p>
        <h1 className="mt-3 font-display text-3xl text-ink-900">Design tokens</h1>
        <p className="mt-4 text-ink-700">
          The complete token set. Nothing on this page is decorative: every value here is
          referenced by name from <code className="font-mono text-sm">tailwind.config.ts</code>,
          and components may not use a colour, size or duration that does not appear below.
        </p>
      </Column>

      <div className="mt-8 border-t-heavy border-t-rule-heavy" />

      <Section title="Surfaces">
        <Column>
          <p className="text-ink-700">
            Two surfaces. The deep blue-slate <strong className="font-medium">ground</strong> is
            the instrument housing — the plane the document sits on. The{' '}
            <strong className="font-medium">paper</strong> surface carries all reading content. It
            is biased very slightly cool, toward the ground, rather than warm: a laser-printed
            preprint, not letterpress cream.
          </p>
        </Column>
        <div className="mt-6">
          <SwatchGrid>
            <Swatch name="ground-900" hex={GROUND['900']} swatchClass="bg-ground-900" />
            <Swatch name="ground-800" hex={GROUND['800']} swatchClass="bg-ground-800" />
            <Swatch name="ground-700" hex={GROUND['700']} swatchClass="bg-ground-700" />
            <Swatch name="ground-600" hex={GROUND['600']} swatchClass="bg-ground-600" />
            <Swatch name="ground-500" hex={GROUND['500']} swatchClass="bg-ground-500" />
          </SwatchGrid>
        </div>
        <div className="mt-8">
          <SwatchGrid>
            <Swatch name="paper-000" hex={PAPER['000']} swatchClass="bg-paper-000" />
            <Swatch name="paper-100" hex={PAPER['100']} swatchClass="bg-paper-100" />
            <Swatch name="paper-200" hex={PAPER['200']} swatchClass="bg-paper-200" />
          </SwatchGrid>
        </div>
      </Section>

      <Section title="Ink">
        <Column>
          <p className="text-ink-700">
            Text on paper, and text on ground. Each swatch reports its measured contrast against
            the surface it is meant for — computed from the hex at build time, so the number
            cannot drift away from the colour.
          </p>
        </Column>
        <div className="mt-6">
          <SwatchGrid>
            <Swatch name="ink-900" hex={INK['900']} swatchClass="bg-ink-900" role="Primary text" against={PAPER_SURFACE} job="text" />
            <Swatch name="ink-700" hex={INK['700']} swatchClass="bg-ink-700" role="Body, secondary" against={PAPER_SURFACE} job="text" />
            <Swatch name="ink-500" hex={INK['500']} swatchClass="bg-ink-500" role="Labels, captions" against={PAPER_SURFACE} job="text" />
            <Swatch name="ink-300" hex={INK['300']} swatchClass="bg-ink-300" role="Axis ticks — never body copy" against={PAPER_SURFACE} job="large-text" />
          </SwatchGrid>
        </div>
        <div className="mt-8">
          <SwatchGrid>
            <Swatch name="chalk-000" hex={CHALK['000']} swatchClass="bg-chalk-000" role="Primary on ground" against={GROUND_SURFACE} job="text" />
            <Swatch name="chalk-300" hex={CHALK['300']} swatchClass="bg-chalk-300" role="Secondary on ground" against={GROUND_SURFACE} job="text" />
            <Swatch name="chalk-500" hex={CHALK['500']} swatchClass="bg-chalk-500" role="Margin stamp, rails" against={GROUND_SURFACE} job="large-text" />
          </SwatchGrid>
        </div>
      </Section>

      <Section title="The reserved hue">
        <Column>
          <p className="text-ink-700">
            One saturated hue exists in this system. It encodes attention weight and signal, it
            appears only inside visualizations, and it never appears in UI chrome — a test fails
            the build if a <code className="font-mono text-sm">signal-*</code> class is used
            outside a visualization component.
          </p>
          <p className="mt-4 text-ink-700">
            The hue is matplotlib <code className="font-mono text-sm">tab10</code> C4,{' '}
            <code className="font-mono text-sm">#9467BD</code> — the ink Vaswani et al. used to
            draw head 5&rsquo;s attention beams in Figure 4 of{' '}
            <span className="font-mono text-sm">1706.03762</span>. Steps are generated at a fixed
            OKLCH hue of 306.9° and validated as an ordinal ramp against both surfaces.
          </p>
        </Column>

        <div className="mt-6">
          <SwatchGrid>
            <Swatch name="signal-900" hex={SIGNAL['900']} swatchClass="bg-signal-900" role="Heaviest beam, on paper" against={PAPER_SURFACE} job="mark" />
            <Swatch name="signal-700" hex={SIGNAL['700']} swatchClass="bg-signal-700" role="Beam, on paper" against={PAPER_SURFACE} job="mark" />
            <Swatch name="signal-500" hex={SIGNAL['500']} swatchClass="bg-signal-500" role="Anchor ≈ tab10 C4" against={PAPER_SURFACE} job="mark" />
            <Swatch name="signal-400" hex={SIGNAL['400']} swatchClass="bg-signal-400" role="Beam, on ground" against={GROUND_SURFACE} job="mark" />
            <Swatch name="signal-300" hex={SIGNAL['300']} swatchClass="bg-signal-300" role="Lightest beam, on ground" against={GROUND_SURFACE} job="mark" />
          </SwatchGrid>
        </div>

        <Column>
          <p className="mt-8 text-ink-700">
            Amber was the intuitive choice for an instrument palette and it is wrong. A hue
            reserved for attention weight has to hold on whichever surface a figure sits on, and
            amber only holds on the dark one:
          </p>
        </Column>

        <div className="mt-5 max-w-measure overflow-x-auto">
          <table className="booktabs">
            <caption className="sr-only">
              Measured contrast of two candidate signal hues against both surfaces
            </caption>
            <thead>
              <tr>
                <th scope="col">Candidate</th>
                <th scope="col">On paper</th>
                <th scope="col">On ground</th>
                <th scope="col">Verdict</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="num">#E8992E</td>
                <td className="num">{contrastRatio('#E8992E', SURFACE_PAPER)}</td>
                <td className="num">{contrastRatio('#E8992E', SURFACE_GROUND)}</td>
                <td>Below the 3:1 mark floor on paper</td>
              </tr>
              <tr>
                <td className="num">#9467BD</td>
                <td className="num">{contrastRatio('#9467BD', SURFACE_PAPER)}</td>
                <td className="num">{contrastRatio('#9467BD', SURFACE_GROUND)}</td>
                <td>Clears on both</td>
              </tr>
            </tbody>
          </table>
        </div>
        <Column>
          <p className="footnote-rule text-sm text-ink-500">
            Mark contrast floor is 3:1. Ratios computed at build time from the token hexes.
          </p>
        </Column>
      </Section>

      <Section title="Type">
        <Column>
          <p className="text-ink-700">
            Three roles, three letterform classes, so a reader can tell which register they are in
            without reading a word.
          </p>
        </Column>

        <div className="mt-8 flex flex-col gap-10">
          <div>
            <p className="font-mono text-2xs uppercase tracking-label text-ink-500">
              display · Fraunces · headings only, never inside a figure
            </p>
            <p className="mt-3 font-display text-4xl text-ink-900">Attention Is All You Need</p>
            <p className="mt-2 font-display text-2xl text-ink-700">
              Sequence to Sequence Learning
            </p>
          </div>

          <div>
            <p className="font-mono text-2xs uppercase tracking-label text-ink-500">
              body · IBM Plex Sans · 19px / 68ch measure
            </p>
            <p className="mt-3 max-w-measure text-ink-900">
              The dominant sequence transduction models are based on complex recurrent or
              convolutional neural networks that include an encoder and a decoder. We propose a new
              simple network architecture, the Transformer, based solely on attention mechanisms,
              dispensing with recurrence and convolutions entirely.
            </p>
          </div>

          <div>
            <p className="font-mono text-2xs uppercase tracking-label text-ink-500">
              mono · IBM Plex Mono · every number, shape and dimension
            </p>
            <p className="mt-3 font-mono text-base text-ink-900">
              [batch, seq_len, d_model] → [batch, h, seq_len, d_k]
            </p>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3">
          {(
            [
              ['4xl', 'text-4xl'],
              ['3xl', 'text-3xl'],
              ['2xl', 'text-2xl'],
              ['xl', 'text-xl'],
              ['lg', 'text-lg'],
              ['base', 'text-base'],
              ['sm', 'text-sm'],
              ['xs', 'text-xs'],
              ['2xs', 'text-2xs'],
            ] as const
          ).map(([name, cls]) => (
            <div key={name} className="flex items-baseline gap-5 border-b-hair border-b-rule-faint pb-3">
              <span className="w-16 shrink-0 font-mono text-2xs uppercase tracking-label text-ink-500">
                {name}
              </span>
              <span className={`${cls} truncate font-body text-ink-900`}>
                Scaled dot-product attention
              </span>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Numerals">
        <Column>
          <p className="text-ink-700">
            Every number on this site is monospaced and tabular. A dimension, a tensor shape and a
            BLEU score are all machine facts, and they are set so they read as machine facts —
            columns of digits align, and a shape never dissolves into the prose around it.
          </p>
        </Column>
        <div className="mt-6 max-w-measure overflow-x-auto">
          <table className="booktabs">
            <caption className="sr-only">Numeral treatment specimen</caption>
            <thead>
              <tr>
                <th scope="col">Quantity</th>
                <th scope="col">Value</th>
                <th scope="col">Set as</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Model dimension</td>
                <td className="num">512</td>
                <td className="font-mono text-xs text-ink-500">d_model</td>
              </tr>
              <tr>
                <td>Attention heads</td>
                <td className="num">8</td>
                <td className="font-mono text-xs text-ink-500">h</td>
              </tr>
              <tr>
                <td>Key dimension</td>
                <td className="num">64</td>
                <td className="font-mono text-xs text-ink-500">d_k = d_v = d_model / h</td>
              </tr>
              <tr>
                <td>Feed-forward inner</td>
                <td className="num">2048</td>
                <td className="font-mono text-xs text-ink-500">d_ff</td>
              </tr>
              <tr>
                <td>Encoder / decoder layers</td>
                <td className="num">6</td>
                <td className="font-mono text-xs text-ink-500">N</td>
              </tr>
            </tbody>
          </table>
        </div>
      </Section>

      <Section title="Rules">
        <Column>
          <p className="text-ink-700">
            Three rule weights, borrowed from the <code className="font-mono text-sm">booktabs</code>{' '}
            package every one of these papers is typeset with: a heavy rule above the header, a
            hairline under it, a heavy rule to close. There are no vertical rules anywhere in this
            system, because there are none in an academic table.
          </p>
        </Column>
        <div className="mt-6">
          <SwatchGrid>
            <Swatch name="rule-heavy" hex={RULE.heavy} swatchClass="bg-rule-heavy" />
            <Swatch name="rule-hair" hex={RULE.hair} swatchClass="bg-rule-hair" />
            <Swatch name="rule-faint" hex={RULE.faint} swatchClass="bg-rule-faint" />
            <Swatch name="rule-ondark" hex={RULE.ondark} swatchClass="bg-rule-ondark" />
          </SwatchGrid>
        </div>
        <div className="mt-8 flex max-w-measure flex-col gap-4">
          <div>
            <p className="font-mono text-2xs uppercase tracking-label text-ink-500">
              border-heavy · 2px · \toprule and \bottomrule
            </p>
            <div className="mt-2 border-t-heavy border-t-rule-heavy" />
          </div>
          <div>
            <p className="font-mono text-2xs uppercase tracking-label text-ink-500">
              border-mid · 1.5px
            </p>
            <div className="mt-2 border-t-mid border-t-rule-heavy" />
          </div>
          <div>
            <p className="font-mono text-2xs uppercase tracking-label text-ink-500">
              border-hair · 1px · \midrule
            </p>
            <div className="mt-2 border-t-hair border-t-rule-hair" />
          </div>
        </div>
      </Section>

      <Section title="Space and measure">
        <Column>
          <p className="text-ink-700">
            Body text holds a 68-character measure. Figure plates are permitted to break out of
            that column to the full width of the sheet — the plate is the only element that does.
          </p>
        </Column>
        <div className="mt-6">
          <div className="max-w-measure border-hair border-rule-hair bg-paper-100 px-4 py-3">
            <span className="font-mono text-2xs uppercase tracking-label text-ink-500">
              max-w-measure · 68ch · prose
            </span>
          </div>
          <div className="mt-3 max-w-plate border-hair border-rule-hair bg-paper-100 px-4 py-3">
            <span className="font-mono text-2xs uppercase tracking-label text-ink-500">
              max-w-plate · 78rem · figure plates
            </span>
          </div>
        </div>
      </Section>

      <Section title="Motion">
        <Column>
          <p className="text-ink-700">
            Four durations and three easings. Visualizations animate transform and opacity only,
            so every transition stays on the compositor. Under{' '}
            <code className="font-mono text-sm">prefers-reduced-motion</code> the system renders
            the populated final state — never a blank frame, never a disabled figure.
          </p>
        </Column>
        <div className="mt-6 max-w-measure overflow-x-auto">
          <table className="booktabs">
            <caption className="sr-only">Motion tokens</caption>
            <thead>
              <tr>
                <th scope="col">Token</th>
                <th scope="col">Value</th>
                <th scope="col">Used for</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="font-mono text-xs">duration-fast</td>
                <td className="num">120ms</td>
                <td>Hover and focus response</td>
              </tr>
              <tr>
                <td className="font-mono text-xs">duration-base</td>
                <td className="num">200ms</td>
                <td>Beam reveal, state change</td>
              </tr>
              <tr>
                <td className="font-mono text-xs">duration-slow</td>
                <td className="num">320ms</td>
                <td>Layout and plate transitions</td>
              </tr>
              <tr>
                <td className="font-mono text-xs">duration-slower</td>
                <td className="num">560ms</td>
                <td>Orchestrated sequences</td>
              </tr>
              <tr>
                <td className="font-mono text-xs">ease-standard</td>
                <td className="num">0.2, 0, 0, 1</td>
                <td>Default</td>
              </tr>
            </tbody>
          </table>
        </div>
      </Section>

      <Section title="Focus">
        <Column>
          <p className="text-ink-700">
            A single focus treatment across the whole site: a two-pixel signal-hue outline, offset
            by two. Tab to the control below to see it. Focus is never removed and never invisible.
          </p>
        </Column>
        <div className="mt-6 flex flex-wrap gap-4">
          <button
            type="button"
            className="border-hair border-rule-heavy bg-paper-100 px-4 py-2 font-mono text-sm text-ink-900 transition-colors duration-fast ease-standard hover:bg-paper-200"
          >
            Focusable control
          </button>
          <a
            href="#s1"
            className="border-hair border-rule-heavy bg-paper-000 px-4 py-2 font-mono text-sm text-ink-900 transition-colors duration-fast ease-standard hover:bg-paper-100"
          >
            Focusable link
          </a>
        </div>
      </Section>
    </Sheet>
  );
}
