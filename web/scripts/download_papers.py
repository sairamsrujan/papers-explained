#!/usr/bin/env python3
"""
Fetch the primary papers this site cites, so nothing rests on a blog post.

WHY
---
The `/models` page was originally compiled from vendor announcements and
community release trackers, which contradict each other — GLM's total parameter
count alone is reported as 744B, 745B, 753B and 1T by different pages published
within days. That is not a standard the rest of this site is held to.

Most of those model families do publish real technical reports. This script
downloads them, so a claim on the models page can point at a page of a paper
instead of at somebody's summary of it.

WHERE THINGS GO
---------------
Downloads land in `Research Papers/downloaded/`, deliberately separate from the
four PDFs the user supplied. Their originals are never touched or overwritten.
Most come from arXiv; a handful of landmarks that were never posted there are
fetched from their publisher's or authors' own archive instead, and carry a
`sourceLabel` rather than an arXiv id.

Idempotent: an already-downloaded, valid PDF is skipped. Re-running is cheap and
safe, and the recorded SHA-256 lets anyone verify they fetched the same bytes.
"""

from __future__ import annotations

import hashlib
import json
import ssl
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

try:
    import pypdf
except ImportError:  # pragma: no cover
    sys.exit("pypdf is required:  python3 -m pip install pypdf")


def ssl_context() -> ssl.SSLContext:
    """
    A verifying SSL context that actually has roots to verify against.

    python.org framework builds on macOS ship without a CA bundle wired in, so
    every HTTPS request fails with CERTIFICATE_VERIFY_FAILED until you run their
    "Install Certificates" helper. Rather than silently disabling verification —
    which would mean downloading papers over a connection nobody checked — point
    the context at certifi's bundle when the default has no roots.
    """
    context = ssl.create_default_context()
    if context.cert_store_stats().get("x509_ca", 0) == 0:
        try:
            import certifi

            context = ssl.create_default_context(cafile=certifi.where())
        except ImportError:  # pragma: no cover
            sys.exit(
                "No CA certificates available. Either run\n"
                '  "/Applications/Python 3.14/Install Certificates.command"\n'
                "or install certifi:  python3 -m pip install certifi"
            )
    return context


SSL_CONTEXT = ssl_context()

ROOT = Path(__file__).resolve().parents[2]
DEST = ROOT / "Research Papers" / "downloaded"
OUT = Path(__file__).resolve().parents[1] / "src" / "data" / "generated" / "papers.json"

USER_AGENT = "papers-explained/1.0 (educational site build; contact via repository)"

# Every id here was checked for a live 200 before being written down.
# `role` distinguishes a paper that introduces a technique from one that
# describes a shipped model — the site uses them differently.
PAPERS: list[dict[str, str]] = [
    # --- techniques -------------------------------------------------------
    {"id": "1409.0473", "role": "technique", "key": "bahdanau", "title": "Neural Machine Translation by Jointly Learning to Align and Translate"},
    {"id": "1701.06538", "role": "technique", "key": "moe", "title": "Outrageously Large Neural Networks: The Sparsely-Gated Mixture-of-Experts Layer"},
    {"id": "1607.06450", "role": "technique", "key": "layernorm", "title": "Layer Normalization"},
    {"id": "2104.09864", "role": "technique", "key": "rope", "title": "RoFormer: Enhanced Transformer with Rotary Position Embedding"},
    {"id": "2205.14135", "role": "technique", "key": "flash-attention", "title": "FlashAttention: Fast and Memory-Efficient Exact Attention with IO-Awareness"},
    {"id": "2305.13245", "role": "technique", "key": "gqa", "title": "GQA: Training Generalized Multi-Query Transformer Models from Multi-Head Checkpoints"},
    {"id": "2305.18290", "role": "technique", "key": "dpo", "title": "Direct Preference Optimization: Your Language Model is Secretly a Reward Model"},
    # --- landmark papers of the wider field -------------------------------
    # The most-cited works that sit outside the open-weight LLM lineage but
    # that any honest map of AI research has to acknowledge.
    {"id": "1301.3781", "role": "technique", "key": "word2vec", "title": "Efficient Estimation of Word Representations in Vector Space"},
    {"id": "1312.6114", "role": "technique", "key": "vae", "title": "Auto-Encoding Variational Bayes"},
    {"id": "1312.5602", "role": "technique", "key": "dqn", "title": "Playing Atari with Deep Reinforcement Learning"},
    {"id": "1406.2661", "role": "technique", "key": "gan", "title": "Generative Adversarial Networks"},
    {"id": "1412.6980", "role": "technique", "key": "adam", "title": "Adam: A Method for Stochastic Optimization"},
    {"id": "1502.03167", "role": "technique", "key": "batchnorm", "title": "Batch Normalization: Accelerating Deep Network Training by Reducing Internal Covariate Shift"},
    {"id": "1512.03385", "role": "technique", "key": "resnet", "title": "Deep Residual Learning for Image Recognition"},
    {"id": "1707.06347", "role": "technique", "key": "ppo", "title": "Proximal Policy Optimization Algorithms"},
    {"id": "1712.01815", "role": "technique", "key": "alphazero", "title": "Mastering Chess and Shogi by Self-Play with a General Reinforcement Learning Algorithm"},
    {"id": "1810.04805", "role": "technique", "key": "bert", "title": "BERT: Pre-training of Deep Bidirectional Transformers for Language Understanding"},
    {"id": "1910.10683", "role": "technique", "key": "t5", "title": "Exploring the Limits of Transfer Learning with a Unified Text-to-Text Transformer"},
    {"id": "2001.08361", "role": "technique", "key": "scaling-laws", "title": "Scaling Laws for Neural Language Models"},
    {"id": "2005.11401", "role": "technique", "key": "rag", "title": "Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks"},
    {"id": "2006.11239", "role": "technique", "key": "ddpm", "title": "Denoising Diffusion Probabilistic Models"},
    {"id": "1505.04597", "role": "technique", "key": "unet", "title": "U-Net: Convolutional Networks for Biomedical Image Segmentation"},
    {"id": "2010.11929", "role": "technique", "key": "vit", "title": "An Image is Worth 16x16 Words: Transformers for Image Recognition at Scale"},
    {"id": "2103.00020", "role": "technique", "key": "clip", "title": "Learning Transferable Visual Models From Natural Language Supervision"},
    {"id": "2106.09685", "role": "technique", "key": "lora", "title": "LoRA: Low-Rank Adaptation of Large Language Models"},
    {"id": "2201.11903", "role": "technique", "key": "chain-of-thought", "title": "Chain-of-Thought Prompting Elicits Reasoning in Large Language Models"},
    {"id": "2203.02155", "role": "technique", "key": "instructgpt", "title": "Training language models to follow instructions with human feedback"},
    {"id": "2203.15556", "role": "technique", "key": "chinchilla", "title": "Training Compute-Optimal Large Language Models"},
    {"id": "2312.00752", "role": "technique", "key": "mamba", "title": "Mamba: Linear-Time Sequence Modeling with Selective State Spaces"},
    {"id": "2402.03300", "role": "technique", "key": "grpo", "title": "DeepSeekMath: Pushing the Limits of Mathematical Reasoning in Open Language Models"},
    # --- closed-model reports still worth having on disk ------------------
    {"id": "2005.14165", "role": "model", "key": "gpt3", "title": "Language Models are Few-Shot Learners"},
    {"id": "2303.08774", "role": "model", "key": "gpt4", "title": "GPT-4 Technical Report"},
    {"id": "2312.11805", "role": "model", "key": "gemini1", "title": "Gemini: A Family of Highly Capable Multimodal Models"},
    # --- model technical reports -----------------------------------------
    {"id": "2302.13971", "role": "model", "key": "llama1", "title": "LLaMA: Open and Efficient Foundation Language Models"},
    {"id": "2307.09288", "role": "model", "key": "llama2", "title": "Llama 2: Open Foundation and Fine-Tuned Chat Models"},
    {"id": "2310.06825", "role": "model", "key": "mistral7b", "title": "Mistral 7B"},
    {"id": "2401.04088", "role": "model", "key": "mixtral", "title": "Mixtral of Experts"},
    {"id": "2407.21783", "role": "model", "key": "llama3", "title": "The Llama 3 Herd of Models"},
    {"id": "2412.19437", "role": "model", "key": "deepseek-v3", "title": "DeepSeek-V3 Technical Report"},
    {"id": "2501.00656", "role": "model", "key": "olmo2", "title": "OLMo 2 Furious"},
    {"id": "2501.12948", "role": "model", "key": "deepseek-r1", "title": "DeepSeek-R1"},
    {"id": "2503.19786", "role": "model", "key": "gemma3", "title": "Gemma 3 Technical Report"},
    {"id": "2505.09388", "role": "model", "key": "qwen3", "title": "Qwen3 Technical Report"},
    {"id": "2508.06471", "role": "model", "key": "glm45", "title": "GLM-4.5"},
    {"id": "2508.10925", "role": "model", "key": "gpt-oss", "title": "gpt-oss"},
]

# Landmarks that were never posted to arXiv, fetched from the publisher's or
# the authors' own archive instead — NeurIPS proceedings, Nature open access,
# UCL Discovery (the authors' institutional repository), OpenAI's CDN and
# image-net.org. Each was probed for a live PDF before being written down.
ARCHIVE_PAPERS: list[dict[str, object]] = [
    {
        "key": "alexnet", "role": "model",
        "title": "ImageNet Classification with Deep Convolutional Neural Networks",
        "sourceLabel": "NeurIPS 2012",
        "file": "alexnet-neurips-2012.pdf",
        "pdf": "https://papers.nips.cc/paper_files/paper/2012/file/c399862d3b9d6b76c8436e924a68c45b-Paper.pdf",
        "landing": "https://papers.nips.cc/paper_files/paper/2012/hash/c399862d3b9d6b76c8436e924a68c45b-Abstract-Conference.html",
    },
    {
        "key": "imagenet", "role": "technique",
        "title": "ImageNet: A Large-Scale Hierarchical Image Database",
        "sourceLabel": "CVPR 2009",
        "file": "imagenet-cvpr09.pdf",
        "pdf": "https://image-net.org/static_files/papers/imagenet_cvpr09.pdf",
        "landing": "https://image-net.org/",
    },
    {
        "key": "gpt2", "role": "model",
        "title": "Language Models are Unsupervised Multitask Learners",
        "sourceLabel": "OpenAI 2019",
        "file": "gpt2-openai-2019.pdf",
        "pdf": "https://cdn.openai.com/better-language-models/language_models_are_unsupervised_multitask_learners.pdf",
        "landing": "https://openai.com/index/better-language-models/",
    },
    {
        "key": "alphago", "role": "model",
        "title": "Mastering the game of Go with deep neural networks and tree search",
        "sourceLabel": "Nature 532 (2016)",
        "file": "alphago-nature-2016.pdf",
        "pdf": "https://storage.googleapis.com/deepmind-media/alphago/AlphaGoNaturePaper.pdf",
        "fallbacks": ["https://www.nature.com/articles/nature16961.pdf"],
        "landing": "https://www.nature.com/articles/nature16961",
    },
    {
        "key": "alphago-zero", "role": "model",
        "title": "Mastering the game of Go without human knowledge",
        "sourceLabel": "Nature 550 (2017)",
        "file": "alphago-zero-nature-2017.pdf",
        "pdf": "https://discovery.ucl.ac.uk/id/eprint/10045895/1/agz_unformatted_nature.pdf",
        "landing": "https://www.nature.com/articles/nature24270",
    },
    {
        "key": "alphafold2", "role": "model",
        "title": "Highly accurate protein structure prediction with AlphaFold",
        "sourceLabel": "Nature 596 (2021)",
        "file": "alphafold2-nature-2021.pdf",
        "pdf": "https://www.nature.com/articles/s41586-021-03819-2.pdf",
        "fallbacks": ["https://pmc.ncbi.nlm.nih.gov/articles/PMC8371605/pdf/41586_2021_Article_3819.pdf"],
        "landing": "https://www.nature.com/articles/s41586-021-03819-2",
    },
]


def looks_like_pdf(path: Path) -> bool:
    try:
        with path.open("rb") as fh:
            return fh.read(4) == b"%PDF"
    except OSError:
        return False


def fetch(urls: list[str], dest: Path, attempts: int = 2) -> bool:
    """Download one PDF from the first URL that yields a valid PDF. True if usable."""
    for url in urls:
        for attempt in range(1, attempts + 1):
            try:
                request = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
                with urllib.request.urlopen(request, timeout=60, context=SSL_CONTEXT) as response:
                    payload = response.read()
                if not payload.startswith(b"%PDF"):
                    print(f"    attempt {attempt}: response was not a PDF")
                    continue
                dest.write_bytes(payload)
                return True
            except (urllib.error.URLError, TimeoutError, OSError) as exc:
                print(f"    attempt {attempt} failed: {exc}")
                time.sleep(2 * attempt)
    return False


def describe(path: Path, meta: dict[str, object]) -> dict[str, object]:
    reader = pypdf.PdfReader(str(path))
    digest = hashlib.sha256(path.read_bytes()).hexdigest()
    arxiv_id = meta.get("id")
    landing = meta.get("landing")
    return {
        "arxivId": arxiv_id if arxiv_id else None,
        "key": meta["key"],
        "role": meta["role"],
        "title": meta["title"],
        "sourceLabel": meta.get("sourceLabel") or f"arXiv {arxiv_id}",
        "file": f"downloaded/{path.name}",
        "pages": len(reader.pages),
        "bytes": path.stat().st_size,
        "sha256": digest,
        "url": landing if landing else f"https://arxiv.org/abs/{meta['id']}",
    }


def main() -> None:
    DEST.mkdir(parents=True, exist_ok=True)
    records: list[dict[str, object]] = []
    failures: list[str] = []

    # (meta, candidate URLs, target path) for every paper in both lists.
    jobs: list[tuple[dict[str, object], list[str], Path]] = [
        (meta, [f"https://arxiv.org/pdf/{meta['id']}"], DEST / f"{meta['id']}.pdf")
        for meta in PAPERS
    ] + [
        (
            meta,
            [str(meta["pdf"])] + [str(u) for u in meta.get("fallbacks", [])],
            DEST / str(meta["file"]),
        )
        for meta in ARCHIVE_PAPERS
    ]

    for meta, urls, target in jobs:
        label = str(meta.get("id") or meta["key"])
        if target.exists() and looks_like_pdf(target):
            print(f"  have  {label}  {str(meta['title'])[:52]}")
        else:
            print(f"  fetch {label}  {str(meta['title'])[:52]}")
            if not fetch(urls, target):
                failures.append(label)
                target.unlink(missing_ok=True)
                continue
            time.sleep(1)  # be polite between requests

        try:
            records.append(describe(target, meta))
        except Exception as exc:  # noqa: BLE001 - report and continue
            print(f"    could not read back {label}: {exc}")
            failures.append(label)

    records.sort(key=lambda r: str(r["key"]))

    payload = {
        "_comment": (
            "GENERATED by scripts/download_papers.py -- do not edit by hand. "
            "These PDFs are downloaded from arXiv -- and, for the handful that "
            "were never posted there, from their publisher's or authors' own "
            "archive -- into 'Research Papers/downloaded/', kept separate from "
            "the four papers supplied with this project. The sha256 of each "
            "lets anyone confirm they have the same bytes."
        ),
        "retrieved": time.strftime("%Y-%m-%d"),
        "papers": records,
    }

    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(payload, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")

    total_mb = sum(int(r["bytes"]) for r in records) / 1_000_000
    print(f"\n  {len(records)} papers on disk, {total_mb:.1f} MB")
    print(f"  wrote {OUT.name}")
    if failures:
        print(f"  FAILED: {', '.join(failures)}")
        sys.exit(1)


if __name__ == "__main__":
    main()
