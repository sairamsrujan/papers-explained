# Papers, Explained

Fifty-five landmark AI papers, every one on disk — fourteen explained in depth
with scroll-driven architecture walkthroughs, forty more with interactive
profiles, and every figure rebuilt from the source PDF with every number
traceable to a page in it — plus a map of the open-weight models you can
download today and the published ideas they are assembled from.

**Fifty-five PDFs on disk** — four supplied with the project, fifty-one fetched
with recorded checksums: the model reports this site cites — the open-weight
lineage from LLaMA through Kimi K3, plus the closed-model reports GPT-3, GPT-4
and Gemini — the landmark papers of the wider field (Word2Vec, VAE, GANs, Adam,
DQN, BatchNorm, ResNet, U-Net, AlphaGo, AlphaGo Zero, PPO, BERT, T5, scaling
laws, RAG, diffusion, ViT, CLIP, LoRA, chain-of-thought, RLHF, Chinchilla,
Mamba, GRPO), and the classics that were never posted to arXiv (AlexNet from
the NeurIPS proceedings, the ImageNet dataset paper, GPT-2 from OpenAI,
AlphaGo and AlphaFold 2 from Nature, AlphaGo Zero via UCL Discovery).

**Two tiers of sourcing, never blended.** Nine of the twelve model entries have
their technical report in this repository and their figures were read out of it.
Three releases are too recent to have published one; those are compiled from
vendor announcements and community trackers gathered in August 2026, and are
marked *secondary* on their cards. A test asserts every model claiming the primary
tier points at a PDF that actually exists.

Downloading the reports corrected things. Trackers put GLM at 744B, 745B, 753B and
1T within days of each other; the GLM-4.5 paper states 355B with 32B activated.
Where sources still conflict, the conflict is printed rather than resolved.

Next.js (App Router) · TypeScript strict · Tailwind v3.4 · Motion · KaTeX · Zod ·
Vitest. Static export. **No LLM calls from the browser, no API keys, no runtime
network requests of any kind** — fonts are self-hosted at build time.

## Running it

```bash
npm install
npm run dev          # http://localhost:3000
npm run build        # static export into out/
npm test             # 270 tests
npm run typecheck
```

To preview the built site exactly as it ships:

```bash
cd out && python3 -m http.server 3100
```

## Routes

| Route | What it is |
|---|---|
| `/` | Lineage graph across the four papers |
| `/library` | All 55 papers on disk as spines in publication order — filterable, checksummed |
| `/paper/attention-is-all-you-need` | Tier 1 — the Transformer |
| `/paper/resnet` | Scroll-driven walkthrough — the residual fix, animated from Table 2 and Table 4 |
| `/paper/bert` | Scroll-driven walkthrough — masking, NSP, fine-tuning, ablations |
| `/paper/gan` | Scroll-driven walkthrough — the minimax game and its equilibrium |
| `/paper/ddpm` | Scroll-driven walkthrough — the noise chain, ε-prediction, the U-Net |
| `/paper/alphago-zero` | Scroll-driven walkthrough — the self-play loop, from blank board to Elo 5,185 |
| `/paper/instructgpt` | Scroll-driven walkthrough — SFT, reward model, PPO, and the 1.3B-beats-175B result |
| `/paper/clip` | Scroll-driven walkthrough — the contrastive matrix and zero-shot by captioning |
| `/paper/mamba` | Scroll-driven walkthrough — selection mechanism, fused scan, vs Transformers 2× size |
| `/paper/word2vec` | Scroll-driven walkthrough — meaning as geometry, king − man + woman ≈ queen |
| `/paper/moe` | Scroll-driven walkthrough — the gate, load balancing, 137B sparse parameters |
| `/paper/scaling-laws` | Scroll-driven walkthrough — power laws in N, D and C, and the playbook they wrote |
| `/paper/[slug]` | Interactive profile for each of the other 40 papers — lede, cited stat strip, four scroll-driven chapters (pipeline / bars / loop / hero figures), sourcing footnote |
| `/paper/sequence-to-sequence` | Tier 1 — Seq2Seq |
| `/paper/gnn-rag` | Tier 2 — knowledge-graph QA |
| `/viz/attention-beams` | The Figure 4 visualization, standalone |
| `/models` | The open-weight landscape, what each is built from, and what it takes to run |
| `/citations` | Who cites whom, read from the papers' own reference lists |
| `/glossary` | Every technical word, in plain language |
| `/styleguide` | Every design token |
| `/provenance` | Every number, with its citation |

## Explaining to a reader with no background

Jargon is the failure mode this site exists to avoid, so it is handled
structurally rather than by good intentions:

- **`/glossary`** defines every technical word without using other technical
  words, and gives each one an everyday comparison. A definition you can picture
  is a definition you keep.
- **`<Term id="…">`** puts those definitions inline. Tap a dotted-underlined word
  and it opens where you are. It is click-driven, not hover-driven, because hover
  does not exist on a phone. A test asserts every `<Term id>` resolves.
- **No `§` anywhere.** Headings used to be prefixed `§1`, `§2` with copy claiming
  the numbers "match the paper's own". They did not — they were this site's own
  narrative order wearing a symbol borrowed from academic citation, which is
  decoration pretending to be structure. Headings are now unnumbered, and real
  paper sections are written out in full ("Section 3.2.2, p.5") where a reader can
  follow them. A test fails the build if the symbol reappears.
- **Diagrams are diagrams.** The Transformer architecture and the Seq2Seq pipeline
  are drawn as SVG block diagrams with boxes, arrows and the repeat brackets — not
  as lists of labels. Every box is tappable and carries both what it does and why
  it is there.
- **Architecture diagrams** name every block and say both what it does *and* why
  it is there — a test fails if any block omits either.
- **Step-by-step walkthroughs** close each paper page: the whole process from
  input to output, numbered, with each step linking back to the pieces above it.

Kimi K3 is deliberately a **card on the lineage graph, not a page**. It is a
47-page engineering catalogue with no single load-bearing insight, and a
narrative explainer template would misrepresent it. A test enforces this.

A route exists only when its content is real. There are no stubs, and a test
fails the build on any `TODO`, placeholder, or link to a route that doesn't exist.

Every page carries a running head — the publication on the left, the papers on
the right, separated by a rule — so navigation reads as part of the document
rather than chrome bolted on top. A skip link precedes it and every page exposes
an `#main` target.

## Where the numbers come from

Every quantity on the site resolves through `src/data/facts/`, is validated by
Zod, and carries a locator naming where in the PDF it lives. A test fails the
build if any entry lacks one, or if any `<Fact id>` in the codebase doesn't
resolve. `/provenance` is generated from that registry, so it cannot drift.

Two figures print no numbers at all in their papers, so they were decoded from
the PDFs' vector data. Both scripts are committed and re-runnable:

```bash
python3 scripts/download_papers.py    # fetch the 51 PDFs from arXiv + publisher archives (idempotent)
python3 scripts/extract_figure4.py    # attention weights from Figure 4
python3 scripts/extract_figure3.py    # the long-sentence curve
python3 scripts/extract_citations.py  # the citation graph
```

### The citation graph

`scripts/extract_citations.py` reads each PDF's reference section and resolves
citations by arXiv id, falling back to normalised title match (the Transformer
cites Seq2Seq by NIPS venue, with no id). It yields the site's central claim as
evidence rather than assertion — the Transformer's own bibliography lists
attention as `[2]`, layer normalisation as `[1]`, mixture-of-experts as `[32]`
and Seq2Seq as `[35]`.

The longest thread runs twelve years: Bahdanau 2014 is cited by the 2017
Transformer **and** by the 2026 Kimi K3 report, both PDFs in this repository.

It deliberately **under-reports**. A citation is drawn only when it resolves with
confidence; everything else is counted, not guessed. GNN-RAG resolves to nothing
here because its bibliography is knowledge-graph QA — a different literature.
Entry counts are reported only for numbered bibliographies, where the highest
printed reference number confirms them; the author-year splitter fragments long
entries, so quoting a count there would invent a miss rate.

### Downloaded papers

Fifty-one papers are fetched into `Research Papers/downloaded/` — the technical
reports the site cites, the landmark classics of the wider field from arXiv, and
the few that were never posted there from their publishers' or authors' own
archives — kept separate from the four supplied with the project, which are never
modified. Each is recorded with a SHA-256 in `src/data/generated/papers.json`.

This moved most of `/models` from secondary web sourcing to primary, and
corrected things: trackers put GLM at 744–753B total parameters, while the
GLM-4.5 paper states 355B with 32B activated. A test asserts every model claiming
the primary tier points at a PDF that actually exists on disk.

**`scripts/extract_figure4.py`** — Figure 4 of 1706.03762. Each attention beam's
weight is stored as its stroke opacity in an ExtGState dictionary, quantised to 8
bits, which is why every recovered value lands on an exact 255th. Head identity
comes from the matplotlib `tab10` stroke colour, independently reproducing the
caption's claim that these are heads 5 and 6. The decode is cross-checked: head
5's beam to `Law` is drawn in both panels and both encode `233/255`; the script
refuses to emit data if they ever disagree.

These are the *figure's rendering opacities*, not printed softmax weights, and
beams below the renderer's threshold were drawn at zero — so a head's values do
not sum to one. The UI says so wherever it shows a number.

**`scripts/extract_figure3.py`** — Figure 3 (left) of 1409.3215. Both series
survive as polylines and the axis ticks survive as positioned text, which
together calibrate the plot. Deliberately emits **normalised positions, not BLEU
values**: the y-tick text gives a text baseline rather than the tick position,
leaving roughly ±0.3 BLEU of uncertainty, and the paper prints no per-bucket
numbers to check against. The shape is the finding.

## Design system

Tailwind v3 with `theme.colors` **replaced**, not extended — the default palette
does not exist here. Three surfaces (`ground`, `paper`, `ink`/`chalk`) and exactly
one saturated hue, `signal`, reserved for attention weight and permitted only
inside `components/viz/**`. A test fails the build if it leaks into UI chrome,
and another rejects Tailwind arbitrary values in components.

The signal hue is matplotlib `tab10` C4 (`#9467BD`) — the ink Vaswani et al. used
to draw head 5's beams in Figure 4. It is also the only candidate that clears the
3:1 mark-contrast floor on *both* surfaces, so a figure plate can sit on paper or
on ground without changing hue. (Amber, the intuitive "instrument" choice,
measures 2.15:1 on paper and fails.)

Typographic apparatus is borrowed from the papers themselves: booktabs rules
(heavy/hairline/heavy, never vertical), the arXiv margin stamp rotated in the
left rail, flush-right equation numbers, captions below the plate with a bold
`Figure n:` prefix, and `§`-numbered sections used as real anchors.

## iPhone

The layout is built mobile-first and verified at 375×812 and 390×844.

- `viewportFit: 'cover'` plus `env(safe-area-inset-*)` padding on `body`, so the
  page paints edge to edge without anything landing under the rounded corners,
  the Dynamic Island or the home indicator.
- `themeColor` set to the ground colour, so the status bar matches the page.
- **Zoom is deliberately not capped.** Setting `maximumScale` is a common way to
  make a page feel app-like and it takes pinch-zoom away from anyone who needs it.
- Every control clears Apple's 44×44pt minimum under `@media (pointer: coarse)`.
  Note that `min-height` does nothing to a non-replaced *inline* element, so those
  rules set `display: inline-flex` as well — without it the rule silently does
  nothing, which is exactly what an earlier version of it did.
- Links inside running prose are deliberately left inline. They are part of a
  sentence, and inflating them to 44px would blow the line spacing apart; the
  floor applies to controls and navigation, the things a reader aims at.
- No interaction is hover-only. The attention figure's `its` toggles on tap, and
  glossary terms are disclosure buttons.

## Accessibility and motion

Every visualization is keyboard operable with a visible focus ring, has a
table-view twin so no value is reachable only by hover, and carries alt text
describing what it shows rather than that it is a chart. Visualizations animate
transform and opacity only. Under `prefers-reduced-motion` they render the
populated final state — never a blank frame.

## Known limitations

- Figure 3's per-bucket BLEU values are not recoverable to publishable precision;
  the chart shows shape against the real axis and claims nothing more.
- GNN-RAG's headline "8.9–15.5 points" is not printed as a table anywhere. It is
  the mean of the two benchmarks using the `+RA` variant, which the figure caption
  does not state. The page discloses that derivation rather than repeating the
  range as if it were a printed result.
