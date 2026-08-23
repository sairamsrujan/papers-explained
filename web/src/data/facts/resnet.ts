import { defineFacts } from './schema';

/**
 * Numbers read out of "Deep Residual Learning for Image Recognition"
 * (arXiv:1512.03385), whose PDF lives in `Research Papers/downloaded/`.
 */

export const resnetFacts = defineFacts({
  'resnet.top5.ensemble': {
    id: 'resnet.top5.ensemble',
    value: 3.57,
    unit: '%',
    paper: '1512.03385',
    locator: 'Abstract, p.1',
    label: 'Top-5 error of the ResNet ensemble on the ImageNet test set',
    note: 'This entry won 1st place in ILSVRC 2015 classification.',
  },
  'resnet.depth.max': {
    id: 'resnet.depth.max',
    value: 152,
    unit: 'layers',
    paper: '1512.03385',
    locator: 'Abstract, p.1',
    label: 'Depth of the deepest residual net trained in the paper',
  },
  'resnet.vgg.ratio': {
    id: 'resnet.vgg.ratio',
    value: '8× deeper than VGG nets',
    paper: '1512.03385',
    locator: 'Abstract, p.1',
    label: 'Depth relative to VGG, at lower reported complexity',
  },
  'resnet.plain18.top1': {
    id: 'resnet.plain18.top1',
    value: 27.94,
    unit: '%',
    paper: '1512.03385',
    locator: 'Table 2, p.5',
    label: 'Top-1 error, 10-crop testing, 18-layer plain network',
  },
  'resnet.plain34.top1': {
    id: 'resnet.plain34.top1',
    value: 28.54,
    unit: '%',
    paper: '1512.03385',
    locator: 'Table 2, p.5',
    label: 'Top-1 error, 10-crop testing, 34-layer plain network',
    note: 'Worse than the 18-layer plain net despite more depth — the degradation problem, measured.',
  },
  'resnet.res18.top1': {
    id: 'resnet.res18.top1',
    value: 27.88,
    unit: '%',
    paper: '1512.03385',
    locator: 'Table 2, p.5',
    label: 'Top-1 error, 10-crop testing, 18-layer ResNet',
  },
  'resnet.res34.top1': {
    id: 'resnet.res34.top1',
    value: 25.03,
    unit: '%',
    paper: '1512.03385',
    locator: 'Table 2, p.5',
    label: 'Top-1 error, 10-crop testing, 34-layer ResNet',
    note: 'Depth now helps: 34 layers beat 18 once shortcuts carry identity forward.',
  },
  'resnet.single152.top5': {
    id: 'resnet.single152.top5',
    value: 4.49,
    unit: '%',
    paper: '1512.03385',
    locator: 'Table 4, p.6',
    label: 'Top-5 error, single ResNet-152 model, ImageNet validation',
  },
  'resnet.cifar110.err': {
    id: 'resnet.cifar110.err',
    value: 6.43,
    unit: '%',
    paper: '1512.03385',
    locator: 'Table 6, p.7',
    label: 'Classification error of ResNet-110 on the CIFAR-10 test set',
  },
  'resnet.sgd.batch': {
    id: 'resnet.sgd.batch',
    value: 256,
    paper: '1512.03385',
    locator: 'Section 3.4, Training, p.4',
    label: 'SGD mini-batch size for ImageNet training',
    note: 'Learning rate starts at 0.1, divided by 10 when the error plateaus.',
  },
});
