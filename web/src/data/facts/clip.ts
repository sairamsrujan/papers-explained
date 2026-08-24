import { defineFacts } from './schema';

/** Numbers read out of "CLIP" (arXiv:2103.00020). */

export const clipFacts = defineFacts({
  'clip.pairs': {
    id: 'clip.pairs',
    value: '400 million pairs',
    paper: '2103.00020',
    locator: 'Abstract, p.1',
    label: 'Web-collected (image, text) pairs used for pre-training',
  },
  'clip.resnet50.match': {
    id: 'clip.resnet50.match',
    value: 'matches ResNet-50, zero-shot',
    paper: '2103.00020',
    locator: 'Abstract, p.1',
    label: 'Zero-shot ImageNet accuracy matches the original supervised ResNet-50',
    note: 'Without using any of the 1.28 million ImageNet training examples.',
  },
  'clip.imagenet.train': {
    id: 'clip.imagenet.train',
    value: '1.28 million examples',
    paper: '2103.00020',
    locator: 'Abstract, p.1',
    label: 'Size of the labelled ImageNet training set CLIP matched without touching',
  },
  'clip.prompt.gain': {
    id: 'clip.prompt.gain',
    value: '≈5 points',
    paper: '2103.00020',
    locator: 'Figure 4, p.7',
    label: 'Zero-shot accuracy gained from prompt engineering and ensembling',
  },
  'clip.datasets': {
    id: 'clip.datasets',
    value: 27,
    paper: '2103.00020',
    locator: 'Section 3.1.1, Figure 5, p.8',
    label: 'Datasets in the zero-shot transfer benchmark suite',
  },
});
