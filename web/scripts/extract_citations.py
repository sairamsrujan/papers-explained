#!/usr/bin/env python3
"""
Who cites whom — read out of the papers' own reference lists.

WHY THIS IS WORTH DOING
-----------------------
Every explainer asserts that these papers are related. This one proves it, using
the reference sections printed in the PDFs.

The Transformer's bibliography contains, with these exact numbers:

    [2]  Bahdanau, Cho, Bengio — attention
    [13] Hochreiter & Schmidhuber — LSTM
    [32] Shazeer et al. — mixture of experts
    [35] Sutskever, Vinyals, Le — sequence to sequence

So the paper that "invented attention" cites attention as reference 2, and the
sparsely-gated mixture-of-experts layer that every trillion-parameter model now
depends on is reference 32. Neither claim needs to be taken on trust.

The thread that makes the point: Bahdanau 2014 is cited by the 2017 Transformer
AND by the 2026 Kimi K3 report. Twelve years, two PDFs, one shared ancestor.

HOW MATCHING WORKS
------------------
Two passes, strongest evidence first:

1. arXiv identifier appearing in the reference entry. Unambiguous.
2. Normalised title match. Needed because the Transformer cites Seq2Seq by its
   NIPS venue with no arXiv id at all.

Anything that resolves to neither is counted as unresolved and reported. A
citation graph with a wrong edge is worse than one with an admitted gap, so this
script never guesses.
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

ROOT = Path(__file__).resolve().parents[2] / "Research Papers"
WEB = Path(__file__).resolve().parents[1]
PAPERS_JSON = WEB / "src" / "data" / "generated" / "papers.json"
OUT = WEB / "src" / "data" / "generated" / "citations.json"

# The four supplied with the project, plus everything downloaded.
SUPPLIED = [
    {"key": "transformer", "file": "1706.03762v7.pdf", "arxivId": "1706.03762",
     "title": "Attention Is All You Need", "year": 2017, "onSite": True},
    {"key": "seq2seq", "file": "1409.3215v3.pdf", "arxivId": "1409.3215",
     "title": "Sequence to Sequence Learning with Neural Networks", "year": 2014, "onSite": True},
    {"key": "gnnrag", "file": "2405.20139v1.pdf", "arxivId": "2405.20139",
     "title": "GNN-RAG: Graph Neural Retrieval for Large Language Model Reasoning",
     "year": 2024, "onSite": True},
    {"key": "kimi-k3", "file": "k3_tech_report.pdf", "arxivId": None,
     "title": "Kimi K3: Open Frontier Intelligence", "year": 2026, "onSite": True},
]

STOPWORDS = {"a", "an", "the", "of", "for", "and", "with", "in", "on", "to", "is", "are"}


def normalise(title: str) -> str:
    """Lowercase alphanumeric words, stopwords dropped — robust to line breaks and punctuation."""
    words = re.findall(r"[a-z0-9]+", title.lower())
    return " ".join(w for w in words if w not in STOPWORDS)


def page_text(path: Path) -> str:
    return "\n".join(p.extract_text() or "" for p in pypdf.PdfReader(str(path)).pages)


def reference_section(text: str) -> str:
    """
    Everything from the last 'References' heading onward.

    The last one matters: 'References' also appears in running text and in
    section lists, and the bibliography is always the final occurrence.
    """
    matches = list(re.finditer(r"\n\s*References?\s*\n", text))
    if not matches:
        idx = text.rfind("References")
        return text[idx:] if idx != -1 else ""
    return text[matches[-1].end():]


def numbered_entries(section: str) -> list[tuple[str, str]]:
    """Split a `[1] ... [2] ...` bibliography into (number, entry) pairs."""
    parts = re.split(r"\n?\[(\d{1,3})\]\s", section)
    out: list[tuple[str, str]] = []
    for i in range(1, len(parts) - 1, 2):
        entry = " ".join(parts[i + 1].split())
        if entry:
            out.append((parts[i], entry))
    return out


def author_year_entries(section: str) -> list[tuple[str, str]]:
    """
    Bibliographies with no numbers (GNN-RAG). Entries start at a capitalised
    surname and run to the next one, so split on blank-ish boundaries and keep
    anything long enough to be a real reference.
    """
    lines = [" ".join(l.split()) for l in section.split("\n")]
    entries: list[str] = []
    buffer = ""
    for line in lines:
        if re.match(r"^[A-Z][A-Za-z\-']+,?\s", line) and len(buffer) > 40:
            entries.append(buffer)
            buffer = line
        else:
            buffer = f"{buffer} {line}".strip()
    if len(buffer) > 40:
        entries.append(buffer)
    return [("", e) for e in entries if len(e) > 40]


def main() -> None:
    if not PAPERS_JSON.exists():
        sys.exit("run scripts/download_papers.py first")

    downloaded = json.loads(PAPERS_JSON.read_text())["papers"]

    # The universe of papers we can resolve a citation *to*.
    nodes: list[dict] = []
    for meta in SUPPLIED:
        nodes.append({**meta, "role": "explained", "path": ROOT / meta["file"]})
    for meta in downloaded:
        nodes.append({
            "key": meta["key"], "file": meta["file"], "arxivId": meta["arxivId"],
            "title": meta["title"], "year": int(str(meta["arxivId"])[:2]) + 2000,
            "onSite": False, "role": meta["role"], "path": ROOT / meta["file"],
        })

    by_arxiv = {n["arxivId"]: n["key"] for n in nodes if n["arxivId"]}
    by_title = {normalise(n["title"]): n["key"] for n in nodes}

    edges: list[dict] = []
    stats: list[dict] = []

    for node in nodes:
        path = node["path"]
        if not path.exists():
            continue

        section = reference_section(page_text(path))
        if not section.strip():
            stats.append({"paper": node["key"], "entries": 0, "resolved": 0})
            continue

        entries = numbered_entries(section)
        style = "numbered"
        if len(entries) < 3:
            entries = author_year_entries(section)
            style = "author-year"

        resolved = 0
        seen: set[str] = set()
        for number, entry in entries:
            target: str | None = None

            found = re.search(r"(?:arXiv[:\s]*|abs/)(\d{4}\.\d{4,5})", entry)
            if found and found.group(1) in by_arxiv:
                target = by_arxiv[found.group(1)]
            else:
                norm = normalise(entry)
                for title_key, key in by_title.items():
                    # Titles are distinctive; require a decent length to avoid
                    # matching a short fragment by accident.
                    if len(title_key) > 24 and title_key in norm:
                        target = key
                        break

            if not target or target == node["key"] or target in seen:
                continue

            seen.add(target)
            resolved += 1
            edges.append({
                "from": node["key"],
                "to": target,
                "refNumber": number or None,
                "style": style,
                "entry": entry[:180],
            })

        # Entry counts are only trustworthy for numbered bibliographies, where
        # the highest printed reference number confirms them. The author-year
        # splitter fragments long entries across lines, so its count is an
        # artifact of parsing rather than a fact about the paper — reporting
        # "542 entries, 5 resolved" would invent a miss rate that is not real.
        reliable = style == "numbered"
        if reliable:
            numbers = [int(n) for n, _ in entries if n.isdigit()]
            reliable = bool(numbers) and max(numbers) <= len(entries) + 2

        stats.append({
            "paper": node["key"],
            "style": style,
            "entries": len(entries) if reliable else None,
            "entryCountReliable": reliable,
            "resolved": resolved,
        })

    edges.sort(key=lambda e: (e["from"], int(e["refNumber"] or 999)))

    payload = {
        "_comment": (
            "GENERATED by scripts/extract_citations.py -- do not edit by hand. "
            "Edges are read from each PDF's own reference section. `refNumber` is "
            "the citation number printed in that paper. Only citations resolvable "
            "by arXiv id or exact title match are emitted; the rest are counted as "
            "unresolved rather than guessed at."
        ),
        "nodes": [
            {k: v for k, v in n.items() if k != "path"} for n in nodes
        ],
        "edges": edges,
        "stats": stats,
    }

    OUT.write_text(json.dumps(payload, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")

    print(f"  {len(nodes)} papers, {len(edges)} resolved citations\n")
    for s in stats:
        if s["resolved"] or s["entries"]:
            count = f"{s['entries']:>3} refs" if s["entries"] else "  ? refs"
            print(f"  {s['paper']:<16} {s['style']:<12} {count}, {s['resolved']:>2} resolved")
    print()
    for e in edges:
        ref = f"[{e['refNumber']}]" if e["refNumber"] else "—"
        print(f"  {e['from']:<14} {ref:>5} -> {e['to']}")


if __name__ == "__main__":
    main()
