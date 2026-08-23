/**
 * Plain-language definitions.
 *
 * Rule for every entry: a reader who has never opened a machine-learning paper
 * must be able to read the `plain` line and understand it, and the `analogy`
 * must be something from ordinary life — not another piece of jargon wearing a
 * friendly hat. If a definition needs a second technical term to make sense,
 * that term gets its own entry.
 */

export interface Term {
  id: string;
  term: string;
  /** How it is pronounced or written, when that is itself a barrier. */
  aka?: string;
  plain: string;
  analogy: string;
  /** Where a reader meets this on the site. */
  group: 'reading' | 'basics' | 'transformer' | 'seq2seq' | 'graph' | 'measurement';
}

export const GLOSSARY: readonly Term[] = [
  /* ---------------------------------------------------------------- reading */
  {
    id: 'arxiv',
    term: 'arXiv',
    aka: 'pronounced "archive"',
    plain:
      'A free website where scientists post papers before, or instead of, formal publication. Every paper gets a permanent number like 1706.03762. The stamp running down the left edge of these pages is that identifier.',
    analogy:
      'A public noticeboard for research. Anyone can pin up a paper, and anyone can read it without paying a journal.',
    group: 'reading',
  },
  {
    id: 'preprint',
    term: 'preprint',
    plain:
      'A paper shared publicly before other scientists have formally reviewed it. All four papers here were preprints first.',
    analogy: 'Publishing the draft so people can start using it while the review grinds on.',
    group: 'reading',
  },

  /* ----------------------------------------------------------------- basics */
  {
    id: 'model',
    term: 'model',
    plain:
      'A very large mathematical function. You feed numbers in, numbers come out, and the millions of adjustable constants inside were tuned automatically until the outputs were useful.',
    analogy:
      'A mixing desk with a million knobs. Nobody set the knobs by hand — they were nudged, over and over, until the sound came out right.',
    group: 'basics',
  },
  {
    id: 'parameter',
    term: 'parameter',
    plain:
      'One adjustable number inside a model — one of the knobs. "384M parameters" means 384 million of them. Training is the process of setting their values.',
    analogy:
      'A single knob on that mixing desk. Alone it means nothing; the arrangement of all of them is what the model knows.',
    group: 'basics',
  },
  {
    id: 'training',
    term: 'training',
    plain:
      'Showing the model millions of examples and adjusting its parameters slightly each time it is wrong, until it stops being wrong so often.',
    analogy:
      'Learning to throw darts. Each throw that misses tells you which way to shift, and after enough throws your arm has quietly encoded the answer.',
    group: 'basics',
  },
  {
    id: 'gradient',
    term: 'gradient',
    plain:
      'The direction and amount to nudge each parameter to make the model slightly less wrong. If the gradient is nearly zero the model gets almost no information from that example and barely learns.',
    analogy:
      'The slope under your feet in fog. It tells you which way is downhill. On a dead-flat plateau you get no signal at all — that is a "vanishing" gradient.',
    group: 'basics',
  },
  {
    id: 'token',
    term: 'token',
    plain:
      'The chunk a model reads at a time — usually a word or a piece of one. The sentence on this site is split into 27 tokens, with punctuation counted separately.',
    analogy:
      'The individual tiles in a game of Scrabble. The board is built from tiles, not from whole words.',
    group: 'basics',
  },
  {
    id: 'vector',
    term: 'vector',
    plain:
      'An ordered list of numbers, like [0.2, -1.4, 3.0]. Models represent everything — words, sentences, images — as vectors, because arithmetic works on numbers and not on words.',
    analogy:
      'A location given as coordinates. "Three streets east, two north" is a vector; it pins a point down using only numbers.',
    group: 'basics',
  },
  {
    id: 'dimension',
    term: 'dimension',
    plain:
      'How many numbers are in a vector. A 512-dimension vector is a list of 512 numbers. More dimensions means more room to store distinctions.',
    analogy:
      'Describing a person by height alone is one dimension. Add age and weight and you have three — and can tell far more people apart.',
    group: 'basics',
  },
  {
    id: 'embedding',
    term: 'embedding',
    plain:
      'The vector that stands in for a word. Words used in similar ways end up with similar vectors, which is how the model gets any notion of meaning at all.',
    analogy:
      'Seating a party by who gets on with whom. Nobody wrote down "these two are similar" — it shows up in where they end up sitting.',
    group: 'basics',
  },
  {
    id: 'layer',
    term: 'layer',
    plain:
      'One processing stage. The output of layer 1 becomes the input to layer 2, and so on. Both Transformer stacks here are 6 layers deep; the Seq2Seq model is 4.',
    analogy:
      'An assembly line. Each station does one job to the thing passing through, and the product is finished only after the last one.',
    group: 'basics',
  },
  {
    id: 'inference',
    term: 'inference',
    plain:
      'Actually using a trained model to get an answer, as opposed to training it. Training happens once and is expensive; inference happens every time someone asks a question.',
    analogy: 'The difference between studying for the exam and sitting it.',
    group: 'basics',
  },

  /* ------------------------------------------------------------ transformer */
  {
    id: 'attention',
    term: 'attention',
    plain:
      'A way for the model to let every word look at every other word and decide which ones matter for understanding it. The result is a set of weights — shares of a fixed budget of relevance.',
    analogy:
      'Reading a contract and, at the word "it", flicking your eyes back to find what "it" refers to. You do not re-read everything equally; you weight it.',
    group: 'transformer',
  },
  {
    id: 'self-attention',
    term: 'self-attention',
    plain:
      'Attention where a sentence looks at itself, rather than at some other sentence. Every word compares itself to every word in the same sentence, including itself.',
    analogy:
      'A team going round the table so each person can say who else they need to hear from before they can do their job.',
    group: 'transformer',
  },
  {
    id: 'head',
    term: 'attention head',
    plain:
      'One independent copy of the attention computation. The Transformer runs 8 of them side by side on different slices of the data, and they learn different jobs without being told to.',
    analogy:
      'Eight proof-readers on the same page: one checks grammar, one checks names, one checks numbers. Same text, different attention.',
    group: 'transformer',
  },
  {
    id: 'qkv',
    term: 'query, key, value',
    plain:
      'The three vectors each word produces. The query is what this word is looking for, the key is what it advertises about itself, and the value is what it actually contributes if selected.',
    analogy:
      'A library search. The query is what you type, the key is the spine label the search matches against, and the value is the book you walk away with.',
    group: 'transformer',
  },
  {
    id: 'dot-product',
    term: 'dot product',
    plain:
      'Multiply two lists of numbers position by position, then add up the results. One number comes out, and it is large when the two lists point the same way — which is why it is used as a similarity score.',
    analogy:
      'Scoring how well two shopping lists match by counting the items they share. One number, and bigger means more alike.',
    group: 'transformer',
  },
  {
    id: 'softmax',
    term: 'softmax',
    plain:
      'A step that turns any set of scores into positive shares that add up to exactly 1. It keeps the ranking but forces the values to behave like proportions.',
    analogy:
      'Splitting a single pie between people according to their scores. Whatever the scores were, the slices always add up to one whole pie.',
    group: 'transformer',
  },
  {
    id: 'recurrence',
    term: 'recurrence',
    aka: 'recurrent',
    plain:
      'Processing a sequence strictly one step at a time, carrying a running summary forward. Word 50 cannot be handled until words 1–49 have been. Removing this is what the Transformer paper is actually famous for.',
    analogy:
      'A single-file queue at one till. Nothing about it can be done in parallel — everyone waits for the person in front.',
    group: 'transformer',
  },
  {
    id: 'feed-forward',
    term: 'feed-forward network',
    plain:
      'A small processing block applied to each position separately, after attention has gathered context. Attention decides what to mix; this decides what to make of the mixture.',
    analogy:
      'After the meeting gathers everyone’s input, each person goes back to their desk and does their own thinking on it.',
    group: 'transformer',
  },
  {
    id: 'residual',
    term: 'residual connection',
    aka: 'skip connection',
    plain:
      'A shortcut that adds a block’s input to its output, so the original information is never lost and gradients have a short path back. It is what makes deep stacks trainable.',
    analogy:
      'Editing a document with track changes on. The original is still there underneath — the edit is added to it, not substituted for it.',
    group: 'transformer',
  },
  {
    id: 'layer-norm',
    term: 'layer normalisation',
    plain:
      'Rescaling the numbers flowing through a layer so they stay in a sensible range. Without it, values drift to extremes and training falls apart.',
    analogy:
      'Automatic volume levelling. Whatever comes in, what goes out sits in a range the next stage can handle.',
    group: 'transformer',
  },
  {
    id: 'positional-encoding',
    term: 'positional encoding',
    plain:
      'Extra numbers added to each word vector to record where in the sentence it sits. Attention alone has no sense of order, so without this "dog bites man" and "man bites dog" would look identical.',
    analogy:
      'Numbering the pages before throwing the manuscript in the air. The order survives because it is written on each sheet.',
    group: 'transformer',
  },
  {
    id: 'encoder',
    term: 'encoder',
    plain:
      'The half of the model that reads the input and builds an internal representation of it. It does not produce any words.',
    analogy: 'The person who listens to the whole question before anyone starts answering.',
    group: 'transformer',
  },
  {
    id: 'decoder',
    term: 'decoder',
    plain:
      'The half that writes the output, one token at a time, using the encoder’s representation and everything it has written so far.',
    analogy: 'The person who answers — able to consult the listener’s notes, and their own sentence so far.',
    group: 'transformer',
  },
  {
    id: 'anaphora',
    term: 'anaphora',
    aka: 'pronounced an-AF-or-a',
    plain:
      'Using a word like "it", "its" or "they" to point back at something mentioned earlier. Working out what it points at is anaphora resolution, and you do it constantly without noticing.',
    analogy:
      '"I left the cake on the table because it was hot." You instantly know whether "it" is the cake or the table — from meaning, not grammar.',
    group: 'transformer',
  },

  /* --------------------------------------------------------------- seq2seq */
  {
    id: 'lstm',
    term: 'LSTM',
    aka: 'Long Short-Term Memory',
    plain:
      'A kind of recurrent network with an internal memory it can deliberately write to, keep, or erase. It was the standard tool for sequences before the Transformer.',
    analogy:
      'Reading with a notepad. You jot things you will need later, cross out what stops mattering, and carry the pad forward.',
    group: 'seq2seq',
  },
  {
    id: 'hidden-state',
    term: 'hidden state',
    plain:
      'The running summary a recurrent model carries as it reads. After the last word, that summary is everything it retained about the sentence.',
    analogy:
      'What is left in your head after reading a paragraph — not the words, but what you took from them.',
    group: 'seq2seq',
  },
  {
    id: 'beam-search',
    term: 'beam search',
    plain:
      'When generating, instead of always taking the single best next word, keep the best few running candidates and pick the best complete sentence at the end. "Beam 12" means keeping 12.',
    analogy:
      'Planning a route by keeping a dozen promising options open rather than committing to the first turn that looks good.',
    group: 'seq2seq',
  },
  {
    id: 'ensemble',
    term: 'ensemble',
    plain:
      'Several separately trained models voting on the answer. It reliably beats any one of them, at several times the cost.',
    analogy:
      'Asking five doctors and going with the consensus. Better odds, five times the bill.',
    group: 'seq2seq',
  },
  {
    id: 'vocabulary',
    term: 'vocabulary',
    plain:
      'The fixed list of words a model can read or write. Anything outside it becomes an "unknown" placeholder — which is why a limited vocabulary costs accuracy.',
    analogy:
      'A phrasebook. Fluent within its pages, mute the moment the conversation leaves them.',
    group: 'seq2seq',
  },

  /* ----------------------------------------------------------------- graph */
  {
    id: 'knowledge-graph',
    term: 'knowledge graph',
    plain:
      'Facts stored as a network: things are dots, relationships are lines between them. "Jamaica — language spoken — English" is one fact, one line.',
    analogy:
      'A family tree, but for every kind of relationship at once: who was born where, who works for whom, what borders what.',
    group: 'graph',
  },
  {
    id: 'triple',
    term: 'triple',
    plain:
      'One fact in a knowledge graph, in three parts: a subject, a relationship, an object. Millions of these make up the graph.',
    analogy: 'A single line in a ledger: who, did what, to what.',
    group: 'graph',
  },
  {
    id: 'hop',
    term: 'hop',
    plain:
      'One step along a line in the graph. A question needing two hops cannot be answered from any single stored fact — you must chain two together.',
    analogy:
      '"Who is my mother’s employer?" — one hop to your mother, a second to her employer. No single fact holds the answer.',
    group: 'graph',
  },
  {
    id: 'gnn',
    term: 'graph neural network',
    aka: 'GNN',
    plain:
      'A model built to work on networks rather than on text. Each dot repeatedly exchanges information with its neighbours, so knowledge spreads along the connections.',
    analogy:
      'Gossip through a friendship network. After a few rounds, everyone knows something about people they have never met, via the people in between.',
    group: 'graph',
  },
  {
    id: 'rag',
    term: 'RAG',
    aka: 'retrieval-augmented generation',
    plain:
      'Look up relevant facts first, paste them into the question, and let the language model answer from those instead of from memory. It reduces invention and lets the answer be checked.',
    analogy:
      'An open-book exam. Instead of trusting recall, you find the page first and answer from it.',
    group: 'graph',
  },
  {
    id: 'entity',
    term: 'entity',
    plain:
      'A specific named thing — a person, place, company, language. The dots in a knowledge graph are entities.',
    analogy: 'The proper nouns in a sentence: the things you could point at.',
    group: 'graph',
  },
  {
    id: 'moe',
    term: 'mixture of experts',
    aka: 'MoE',
    plain:
      'A design where the model contains many specialised sub-networks but uses only a few for any given token. It is how a model can have trillions of parameters yet stay affordable to run.',
    analogy:
      'A hospital with hundreds of specialists. Your visit involves two of them, not all of them — but the hospital still needs all of them on staff.',
    group: 'graph',
  },
  {
    id: 'gqa',
    term: 'grouped-query attention',
    aka: 'GQA',
    plain:
      'Letting several attention heads share one set of keys and values instead of each keeping its own. It shrinks the memory the model must hold while it generates, which is what makes very long inputs affordable.',
    analogy:
      'A team sharing one filing cabinet instead of each member keeping a private photocopy of the same files.',
    group: 'graph',
  },
  {
    id: 'open-weight',
    term: 'open weight',
    plain:
      'The finished model can be downloaded and run on your own machine. It does NOT mean you can see what it was trained on, or rebuild it — that is open source, and almost no large model qualifies.',
    analogy:
      'Being given a cake you can eat, slice and serve versus being given the recipe. Most “open” models are the cake.',
    group: 'graph',
  },
  {
    id: 'licence',
    term: 'licence',
    plain:
      'The legal terms attached to a model. MIT and Apache 2.0 are genuinely permissive — use it commercially, modify it, ship it. Custom “community” licences can look similar while adding conditions such as user-count thresholds.',
    analogy:
      'The difference between a book you own and a book you have borrowed under conditions. Both sit on your shelf; only one is unconditionally yours.',
    group: 'graph',
  },
  {
    id: 'context-window',
    term: 'context window',
    plain:
      'The most text a model can consider at once. Beyond it, the earliest material simply falls out of view.',
    analogy: 'How much of a document fits on the desk. Anything more has to go back in the drawer.',
    group: 'graph',
  },

  /* ----------------------------------------------------------- measurement */
  {
    id: 'bleu',
    term: 'BLEU',
    aka: 'pronounced "blue"',
    plain:
      'A score from 0 to 100 for machine translation, measuring how much a machine translation overlaps with a human one. Higher is better; a gain of 2 points is a serious result.',
    analogy:
      'Marking an essay by how many phrases match the model answer. Crude, but consistent enough to compare systems.',
    group: 'measurement',
  },
  {
    id: 'perplexity',
    term: 'perplexity',
    plain:
      'How surprised the model is by the correct next word, on average. Lower is better. Perplexity 5 means it was about as unsure as if choosing between 5 equally likely words.',
    analogy:
      'How many options you were torn between before the answer was revealed. Being torn between two beats being torn between fifty.',
    group: 'measurement',
  },
  {
    id: 'f1',
    term: 'F1',
    plain:
      'A single score balancing two failures: answers you gave that were wrong, and correct answers you missed. It is used when a question can have several right answers.',
    analogy:
      'Judging a search by both the junk it returned and the good results it left out — one number for both mistakes.',
    group: 'measurement',
  },
  {
    id: 'hit',
    term: 'Hit / Hits@1',
    plain:
      'Hit asks whether any correct answer appeared at all. Hits@1 is stricter: was the very first answer correct?',
    analogy:
      'Hit is "the right restaurant was somewhere on the list". Hits@1 is "the right restaurant was the top result".',
    group: 'measurement',
  },
  {
    id: 'benchmark',
    term: 'benchmark',
    plain:
      'A fixed set of questions with known answers, used so different systems can be compared on identical terms.',
    analogy: 'A standardised exam. The point is not the questions — it is that everybody sits the same one.',
    group: 'measurement',
  },
  {
    id: 'sota',
    term: 'state of the art',
    aka: 'SOTA',
    plain:
      'The best published result on a benchmark so far. "Did not beat the state of the art" means someone else’s system still scored higher.',
    analogy: 'The current world record. Beating everyone in your heat is not the same as beating it.',
    group: 'measurement',
  },
];

export const GROUP_LABELS: Record<Term['group'], string> = {
  reading: 'Reading a paper',
  basics: 'The basics',
  transformer: 'Attention and Transformers',
  seq2seq: 'Sequence models',
  graph: 'Graphs and retrieval',
  measurement: 'How results are measured',
};

const BY_ID = new Map(GLOSSARY.map((t) => [t.id, t]));

export function getTerm(id: string): Term | undefined {
  return BY_ID.get(id);
}

export function termsInGroup(group: Term['group']): Term[] {
  return GLOSSARY.filter((t) => t.group === group);
}
