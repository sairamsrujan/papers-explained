#!/usr/bin/env python3
"""
Extract the long-sentence curve from Figure 3 (left) of arXiv:1409.3215v3.

WHY THIS FIGURE MATTERS
-----------------------
The popular story about sequence-to-sequence models is that a fixed-size vector
becomes a bottleneck and translation quality collapses on long sentences. This
paper's own Figure 3 says the opposite: "There is no degradation on sentences
with less than 35 words, there is only a minor degradation on the longest
sentences." Any explainer that animates a bottleneck failure for THIS paper is
contradicting its source.

So the curve is worth recovering exactly rather than redrawing from memory.

WHAT IS RECOVERABLE, AND WHAT IS NOT
------------------------------------
Both series survive as real polylines, and the axis tick labels survive as text
with positions, which together calibrate the plot:

    x ticks: 4 7 8 12 17 22 28 35 79   (sentence length buckets)
    y ticks: 20 25 30 35 40            (BLEU)

The eight polyline vertices line up with the tick centres for 7 … 79, so the
buckets are unambiguous. The leftmost bucket (4) is drawn at a y BELOW the plot's
clip rectangle and at a slightly different x in each series, which makes it a
rendering artifact rather than a data point — so it is deliberately NOT emitted.

This script emits NORMALISED positions plus the real axis ticks. It does not emit
per-point BLEU numbers, because the y-tick labels give a text BASELINE rather than
the tick position itself, leaving roughly ±0.3 BLEU of calibration uncertainty —
and the paper prints no per-bucket values to check against. The shape is the
finding; inventing three-significant-figure values from it would not be.
"""

from __future__ import annotations

import json
import re
import sys
from pathlib import Path

try:
    import pypdf
except ImportError:  # pragma: no cover
    sys.exit("pypdf is required:  python3 -m pip install pypdf")

PDF = Path(__file__).resolve().parents[2] / "Research Papers" / "1409.3215v3.pdf"
OUT = Path(__file__).resolve().parents[1] / "src" / "data" / "generated" / "figure3.json"

PAGE_INDEX = 6  # page 7, where Figure 3 is printed
SCALE = 0.1  # the page sets `0.1 0 0 0.1 0 0 cm`, so path units are tenths of a point

# The two series, by the stroke colour matplotlib gave them.
SERIES = {"0 0 1": "lstm", "1 0 0": "baseline"}


def main() -> None:
    if not PDF.exists():
        sys.exit(f"source PDF not found: {PDF}")

    reader = pypdf.PdfReader(str(PDF))
    stream = reader.pages[PAGE_INDEX].get_contents().get_data().decode("latin-1")

    # The plot's clip rectangle bounds the drawable area.
    clip = re.search(r"([\d.]+) ([\d.]+) ([\d.]+) ([\d.]+) re W n\s*[\d.]+ w", stream)
    if not clip:
        sys.exit("could not locate the plot clip rectangle")
    x0, y0, w, h = (float(clip.group(i)) * SCALE for i in range(1, 5))
    plot = {"left": x0, "bottom": y0, "width": w, "height": h}

    # Axis tick labels, drawn as text with an absolute text matrix.
    ticks_x: list[tuple[float, str]] = []
    ticks_y: list[tuple[float, str]] = []
    for block in re.finditer(r"10 0 0 10 0 0 cm BT.*?ET", stream, re.S):
        body = block.group(0)
        tm = re.search(r"1 0 0 1 ([-\d.]+) ([-\d.]+) Tm", body)
        if not tm:
            continue
        text = "".join(re.findall(r"\((.*?)\)", body))
        tx, ty = float(tm.group(1)), float(tm.group(2))
        digits = re.match(r"^(\d{1,2})", text)
        if not digits:
            continue
        # Figure 3 has two panels sharing an x-axis label row, so the x ticks must
        # also be constrained to the LEFT panel's horizontal span or the right
        # panel's ticks are swept up too.
        if abs(ty - 247.16) < 0.5 and x0 - 2 <= tx <= x0 + w + 2:
            ticks_x.append((tx, digits.group(1)))
        elif abs(tx - 151.2) < 1.0:  # the y-axis label column
            ticks_y.append((ty, digits.group(1)))

    ticks_x.sort()
    ticks_y.sort()

    # Both series' polylines, in draw order.
    series: dict[str, list[tuple[float, float]]] = {}
    for match in re.finditer(r"(0 0 1|1 0 0) RG\s*((?:[-\d.]+ [-\d.]+ [ml]\s*)+)S", stream):
        name = SERIES[match.group(1)]
        if name in series:
            continue  # the first occurrence is the left plot, which is the one we want
        points = [
            (float(x) * SCALE, float(y) * SCALE)
            for x, y, _ in re.findall(r"([-\d.]+) ([-\d.]+) ([ml])", match.group(2))
        ]
        series[name] = points

    if set(series) != {"lstm", "baseline"}:
        sys.exit(f"expected both series, found {sorted(series)}")

    # Drop vertices outside the clip rectangle — see the module docstring.
    def usable(points: list[tuple[float, float]]) -> list[tuple[float, float]]:
        return [(x, y) for x, y in points if y0 <= y <= y0 + h]

    lstm = usable(series["lstm"])
    baseline = usable(series["baseline"])

    if len(lstm) != len(baseline):
        sys.exit(f"series lengths disagree: {len(lstm)} vs {len(baseline)}")

    # The two series must share x positions — that is what proves the vertices are
    # real bucket centres rather than rendering artifacts.
    for (xa, _), (xb, _) in zip(lstm, baseline):
        if abs(xa - xb) > 0.01:
            sys.exit(f"series x positions disagree: {xa} vs {xb}")

    # Match each vertex to its tick label by x proximity.
    def bucket_for(x: float) -> str | None:
        best, best_d = None, 3.0
        for tx, label in ticks_x:
            d = abs((tx + 1.3) - x)  # +1.3 ≈ half a label's width, to reach its centre
            if d < best_d:
                best, best_d = label, d
        return best

    buckets = [bucket_for(x) for x, _ in lstm]
    if any(b is None for b in buckets):
        sys.exit(f"could not match every vertex to a tick: {buckets}")

    def normalise(points: list[tuple[float, float]]) -> list[float]:
        return [round((y - y0) / h, 6) for _, y in points]

    payload = {
        "_comment": (
            "GENERATED by scripts/extract_figure3.py -- do not edit by hand. "
            "Positions are NORMALISED (0 = plot floor, 1 = plot ceiling). No per-point "
            "BLEU values are emitted: the y-tick text gives a baseline rather than the "
            "tick position, and the paper prints no per-bucket numbers to calibrate "
            "against. The shape is the finding."
        ),
        "paper": {
            "arxivId": "1409.3215v3",
            "title": "Sequence to Sequence Learning with Neural Networks",
            "stamp": "arXiv:1409.3215v3  [cs.CL]  14 Dec 2014",
        },
        "figure": {
            "number": 3,
            "page": PAGE_INDEX + 1,
            "panel": "left",
            "caption": (
                "The left plot shows the performance of our system as a function of sentence "
                "length, where the x-axis corresponds to the test sentences sorted by their "
                "length and is marked by the actual sequence lengths. There is no degradation "
                "on sentences with less than 35 words, there is only a minor degradation on "
                "the longest sentences."
            ),
            "xLabel": "test sentences sorted by their length",
            "yLabel": "BLEU score",
        },
        "plot": {k: round(v, 4) for k, v in plot.items()},
        "axis": {
            "x": [label for _, label in ticks_x],
            "y": [label for _, label in ticks_y],
        },
        "buckets": buckets,
        "series": {
            "lstm": {"label": "LSTM", "overall": 34.8, "normalised": normalise(lstm)},
            "baseline": {"label": "baseline", "overall": 33.3, "normalised": normalise(baseline)},
        },
        "omitted": {
            "bucket": ticks_x[0][1] if ticks_x else None,
            "reason": (
                "drawn below the plot's clip rectangle and at a different x in each series, "
                "so it is a rendering artifact rather than a data point"
            ),
        },
    }

    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(payload, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")

    print(f"wrote {OUT.name}")
    print(f"  x ticks: {' '.join(l for _, l in ticks_x)}")
    print(f"  y ticks: {' '.join(l for _, l in ticks_y)}")
    print(f"  buckets kept: {' '.join(b or '?' for b in buckets)}")
    print(f"  omitted bucket: {payload['omitted']['bucket']}")
    for name in ("lstm", "baseline"):
        vals = payload["series"][name]["normalised"]
        print(f"  {name:9s} normalised: {[f'{v:.3f}' for v in vals]}")


if __name__ == "__main__":
    main()
