#!/usr/bin/env python3
"""
Extract the attention weights from Figure 4 of arXiv:1706.03762v7.

WHY THIS SCRIPT EXISTS
----------------------
"Attention Is All You Need" prints no attention weights anywhere. Figure 4 is a
picture. But it is a *vector* picture: the figure survives in the PDF as real
path geometry, and the renderer encoded each beam's weight as the stroke alpha in
an ExtGState dictionary. That alpha is quantised to 8 bits (n/255), which is why
the recovered values land on exact 255ths.

So the numbers this script emits are not read off a chart by eye and they are not
remembered from anywhere. They are decoded from the published file, and anyone
can re-run this and get the same bytes.

WHAT THE ENCODING LOOKS LIKE
----------------------------
Page 14 holds two form XObjects, each wrapping a single nested form:

    /Fm2 -> /Im5   Figure 4 TOP    "Full attentions for head 5"
    /Fm3 -> /Im6   Figure 4 BOTTOM "Isolated attentions from just the word 'its'
                                    for attention heads 5 and 6"

Inside each, every beam is its own tiny form drawn as:

    q /GS7 gs /Fm242 Do Q          <- /GS7 carries ca = 0.913727 = 233/255
    ...where /Fm242 contains:
    0.58 0.404 0.741 RG            <- matplotlib tab10 C4 -> head 5
    q 1 0 0 1 107.0195 135.1826 cm
    0 0 m  -78.856 -75.101 l  S    <- from x=107.02 (top row) to x=28.16 (bottom)

Token columns sit on a fixed 11.265pt pitch, so a beam's x maps to a token index
by  i = x / 11.265 - 1.5.  Head identity comes from the stroke colour matched
against the matplotlib tab10 cycle, 1-indexed -- which independently reproduces
the caption's claim that these are heads 5 and 6.

CAVEAT, CARRIED INTO THE UI
---------------------------
These are the figure's *rendering opacities*, not printed softmax weights. Beams
below the renderer's visibility threshold were drawn at alpha 0, so a row does
not sum to 1. The site says so wherever it shows a number.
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

PDF = Path(__file__).resolve().parents[2] / "Research Papers" / "1706.03762v7.pdf"
OUT = Path(__file__).resolve().parents[1] / "src" / "data" / "generated" / "figure4.json"

PAGE_INDEX = 13  # page 14, where Figure 4 is printed
COLUMN_PITCH = 11.265  # pt between token columns, measured from the label positions

# The sentence exactly as Figure 4 tokenises it, including the special tokens.
TOKENS = [
    "The", "Law", "will", "never", "be", "perfect", ",", "but", "its",
    "application", "should", "be", "just", "-", "this", "is", "what", "we",
    "are", "missing", ",", "in", "my", "opinion", ".", "<EOS>", "<pad>",
]

# matplotlib tab10, in cycle order. Heads are 1-indexed to match the caption.
TAB10 = {
    (0.122, 0.467, 0.706): 1,
    (1.0, 0.498, 0.055): 2,
    (0.173, 0.627, 0.173): 3,
    (0.839, 0.153, 0.157): 4,
    (0.58, 0.404, 0.741): 5,
    (0.549, 0.337, 0.294): 6,
    (0.89, 0.467, 0.761): 7,
    (0.498, 0.498, 0.498): 8,
}

BEAM_RE = re.compile(
    r"([\d.]+) ([\d.]+) ([\d.]+) RG"          # stroke colour -> head
    r".*?1 0 0 1 ([-\d.]+) ([-\d.]+) cm"      # translate to the beam's origin
    r"\s*0 0 m\s*([-\d.]+) ([-\d.]+) l",      # the line itself
    re.S,
)
DRAW_RE = re.compile(r"/(GS\d+)\s+gs|/(Fm\d+)\s+Do")


def token_index(x: float) -> int:
    return int(round(x / COLUMN_PITCH - 1.5))


def head_for(colour: tuple[float, float, float]) -> int | None:
    return TAB10.get(tuple(round(c, 3) for c in colour))


def extract_panel(page, form_name: str) -> list[dict]:
    """Decode every visible beam in one panel of the figure."""
    outer = page["/Resources"]["/XObject"][form_name].get_object()
    inner_names = list(outer["/Resources"]["/XObject"].keys())
    image = outer["/Resources"]["/XObject"][inner_names[0]].get_object()

    resources = image["/Resources"]
    alphas = {
        name: float(ref.get_object()["/ca"])
        for name, ref in resources["/ExtGState"].items()
    }
    subforms = resources["/XObject"]
    stream = image.get_data().decode("latin-1")

    beams: list[dict] = []
    current_alpha: float | None = None

    for match in DRAW_RE.finditer(stream):
        gs_name, fm_name = match.group(1), match.group(2)
        if gs_name:
            current_alpha = alphas.get("/" + gs_name)
            continue

        if not current_alpha:  # alpha 0 or unset -> the renderer drew nothing
            continue

        body = subforms["/" + fm_name].get_object().get_data().decode("latin-1")
        geometry = BEAM_RE.search(body)
        if not geometry:  # a column swatch rectangle, not a beam
            continue

        colour = (
            float(geometry.group(1)),
            float(geometry.group(2)),
            float(geometry.group(3)),
        )
        head = head_for(colour)
        if head is None:
            continue

        x0 = float(geometry.group(4))
        dx = float(geometry.group(6))
        source, target = token_index(x0), token_index(x0 + dx)
        if not (0 <= source < len(TOKENS) and 0 <= target < len(TOKENS)):
            continue

        beams.append(
            {
                "head": head,
                "source": source,
                "target": target,
                "sourceToken": TOKENS[source],
                "targetToken": TOKENS[target],
                "alpha8": round(current_alpha * 255),
                "alpha": round(current_alpha, 6),
            }
        )

    return beams


def main() -> None:
    if not PDF.exists():
        sys.exit(f"source PDF not found: {PDF}")

    reader = pypdf.PdfReader(str(PDF))
    page = reader.pages[PAGE_INDEX]

    top = extract_panel(page, "/Fm2")
    bottom = extract_panel(page, "/Fm3")

    its = TOKENS.index("its")
    from_its = sorted(
        (b for b in bottom if b["source"] == its),
        key=lambda b: (b["head"], -b["alpha8"]),
    )

    # Cross-check: head 5's its->Law beam is drawn in BOTH panels. If the two
    # disagree, the decode is wrong and the build should not proceed.
    def find(beams, head, target):
        return next(
            (b for b in beams if b["head"] == head and b["source"] == its and b["target"] == target),
            None,
        )

    law = TOKENS.index("Law")
    top_law, bottom_law = find(top, 5, law), find(bottom, 5, law)
    if not top_law or not bottom_law or top_law["alpha8"] != bottom_law["alpha8"]:
        sys.exit(
            "cross-check failed: head 5 its->Law differs between Figure 4's two panels "
            f"({top_law and top_law['alpha8']} vs {bottom_law and bottom_law['alpha8']})"
        )

    payload = {
        "_comment": (
            "GENERATED by scripts/extract_figure4.py -- do not edit by hand. "
            "Values are stroke opacities decoded from Figure 4's vector data, "
            "8-bit quantised. The paper prints no attention weights."
        ),
        "paper": {
            "arxivId": "1706.03762v7",
            "title": "Attention Is All You Need",
            "stamp": "arXiv:1706.03762v7  [cs.CL]  2 Aug 2023",
        },
        "figure": {
            "number": 4,
            "page": PAGE_INDEX + 1,
            "caption": (
                "Two attention heads, also in layer 5 of 6, apparently involved in anaphora "
                "resolution. Top: Full attentions for head 5. Bottom: Isolated attentions from "
                "just the word ‘its’ for attention heads 5 and 6. Note that the "
                "attentions are very sharp for this word."
            ),
            "layer": 5,
            "layersTotal": 6,
            "attentionType": "encoder self-attention",
        },
        "tokens": TOKENS,
        "sourceIndex": its,
        "crossCheck": {
            "description": "head 5 its->Law appears in both panels of Figure 4",
            "alpha8": top_law["alpha8"],
        },
        "beamsFromIts": from_its,
        "headsPresent": sorted({b["head"] for b in from_its}),
    }

    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(payload, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")

    print(f"wrote {OUT.relative_to(Path.cwd()) if OUT.is_relative_to(Path.cwd()) else OUT}")
    print(f"  cross-check OK: head 5 its->Law = {top_law['alpha8']}/255 in both panels")
    for b in from_its:
        print(
            f"  head {b['head']}  its -> {b['targetToken']:<12} "
            f"{b['alpha8']:>3}/255 = {b['alpha']:.4f}"
        )


if __name__ == "__main__":
    main()
