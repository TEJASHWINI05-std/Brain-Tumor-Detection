# MODULE 02 — CHAPTER 2: LITERATURE SURVEY

> **Note on sourcing:** All content in this chapter is drawn from external, published
> research located through web search, and is clearly separate from the project's own
> implementation (documented in Modules 09–14). No paper results below are fabricated;
> where a paper reports a specific number, that number is attributed to the paper, not
> presented as this project's result. This project's own result (93.3125% test
> accuracy) is not comparable on a like-for-like basis with the papers below, because
> each uses a different dataset size, class count, split protocol, and evaluation
> methodology.

## 2.1 Foundational Architecture: DenseNet

The core backbone used in this project, **DenseNet201**, belongs to the DenseNet
("Densely Connected Convolutional Network") family introduced by Huang, Liu, van der
Maaten, and Weinberger at CVPR 2017 <cite index="16-1">In this paper, the authors introduce the Dense Convolutional Network, which connects each layer to every other layer in a feed-forward manner, giving an L-layer network on the order of L² direct connections instead of the L connections found in a conventional feed-forward CNN</cite>. <cite index="19-1">The authors report that this dense connectivity pattern alleviates the vanishing-gradient problem, strengthens feature propagation, encourages feature reuse, and substantially reduces the number of parameters relative to comparably deep networks</cite>. This parameter efficiency and strong gradient flow are part of the motivation for using a DenseNet-family backbone in transfer-learning settings such as this project, where a large pretrained feature extractor must be adapted to a much smaller, domain-specific dataset.

**Relevance to this project:** DenseNet201 (the 201-layer variant of this family,
pretrained on ImageNet) is used unmodified as the convolutional feature-extraction
backbone; Section 2.6 below discusses why this family is popular for MRI
classification.

## 2.2 DenseNet-Family Models for Brain Tumor MRI Classification

Several recent studies apply DenseNet variants specifically to brain tumor MRI
classification:

**Dense169-LIME-TumorNet (DenseNet169 + explainability).** <cite index="2-1">This model was trained and evaluated on a publicly available Brain Tumor MRI Dataset containing 2,870 images spanning three tumor types, and the authors report a classification accuracy of 98.78%, outperforming architectures including Inception V3, ResNet50, MobileNet V2, and EfficientNet variants</cite>. The study also integrates LIME for visual explanation of predictions. *Relevance:* demonstrates strong DenseNet-family performance on a brain-tumor MRI task, but on a smaller three-class dataset than the one used in this project, and with an explainability layer this project does not implement (see Module 18, Limitations).

**DenseNet121 vs. ResNet50 comparison.** <cite index="3-1">In a comparative study, DenseNet121 was reported to consistently outperform ResNet50, achieving 94.3% versus 92.5% accuracy on a brain-tumor classification task, using models trained on a Kaggle dataset of 7,023 brain MRI images</cite>, with Grad-CAM used for explainability. *Relevance:* the reported dataset size (7,023 images) is close to the 7,200 images used in this project, and the result supports the general finding that DenseNet-family backbones perform competitively on this task, though the exact class taxonomy and split protocol differ from this project's.

**DenseNet121-based transfer learning.** <cite index="8-1">One study proposes an automated DenseNet121-based transfer-learning method for multi-class brain tumor classification and reports an average accuracy improvement of 96.90%, positioning the approach as faster and less dependent on manual interpretation than prior techniques</cite>. *Relevance:* supports transfer learning (rather than training a CNN from scratch) as an effective strategy for this task, consistent with this project's own two-phase transfer-learning approach.

**Dilated SE-DenseNet.** <cite index="6-1">This work proposes a DenseNet-121-based architecture enhanced with dilated convolutional layers and Squeeze-and-Excitation attention, trained and evaluated on a Kaggle brain tumor dataset, and reports that it outperforms ResNet-101, VGG-19, plain DenseNet-121, MobileNet-V2, and transformer-based models (ViT-L/16, Swin-B) across F1-score, accuracy, precision, and recall</cite>, while <cite index="6-1">using a comparatively lightweight design with roughly 8.08 million parameters</cite>. *Relevance:* illustrates an active research direction (architectural enhancement of DenseNet with attention) that this project does not pursue; this project instead relies on a custom pooling/dense head rather than architectural modification of the backbone itself.

## 2.3 Ensemble and Hybrid Approaches

**Weighted-voting ensembles.** <cite index="5-1">One study proposes a weighted ensemble that combines ResNet101, DenseNet121, Xception, a custom CNN, and ResNet50 with edge-enhanced images, together with SVM and KNN classifiers using HOG features, applying a weighted-voting mechanism that favours higher-accuracy individual models</cite>. *Relevance:* represents an alternative to this project's single-model approach; ensembling was considered out of scope for this project (see Module 20, Future Scope).

**DenseNet + Vision Transformer hybrids.** <cite index="9-1">A hierarchical DenseNet-Swin Transformer architecture has been proposed in which DenseNet performs structured local feature learning while a Swin Transformer models global tumor morphology; on a large-scale MRI dataset of 40,260 images across four tumor classes, the authors report 98.50% accuracy and recall on the unseen test set</cite>. *Relevance:* uses the same four-class taxonomy as this project (via its four tumor classes) but with a substantially larger dataset and a hybrid CNN-transformer design, which is more architecturally complex than this project's pure-CNN transfer-learning approach.

## 2.4 Explainability in Brain Tumor Classification

**DenseNet + Grad-CAM.** <cite index="3-1">Grad-CAM heatmaps were used to visualize which image regions influenced DenseNet121's predictions, with the authors observing that DenseNet121 consistently focused on core pathological regions, while a compared ResNet50 model sometimes attended to peripheral, non-pathological areas</cite>. **Relevance:** this technique (Grad-CAM) is **not implemented** in this project; its absence is explicitly listed as a limitation in Module 18 and as a future-scope item in Module 20.

**Fusion of DL and rule-based reasoning.** <cite index="7-1">A separate study combines MobileNetV2 and DenseNet121 through soft voting to classify glioma, meningioma, and pituitary tumors, trained on the Figshare dataset with stratified 5-fold cross-validation, and layers on a Grad-CAM++ explainability module together with a symbolic clinical-decision-rule overlay</cite>. *Relevance:* illustrates the direction of combining deep learning with rule-based clinical reasoning — a design choice outside this project's scope, which is limited to raw model-confidence output.

## 2.5 Deployment- and Resource-Oriented Work

<cite index="4-1">One paper addresses the difficulty of deploying deep models for brain-tumor MRI classification in low-resource clinical settings, proposing a compression framework that includes quantization-aware training and knowledge distillation from a larger DenseNet teacher model to a smaller DenseNet student model, plus Float16 post-training quantization on a MobileNetV2 backbone</cite>. *Relevance:* this project does not perform quantization or model compression; the deployed `.keras` model is used at full precision. This is noted as a potential future-scope item.

## 2.6 Why DenseNet-Family Architectures Are Common for MRI Classification

Across the studies above, DenseNet-family backbones (DenseNet121, DenseNet169,
DenseNet201) recur as a preferred choice for brain-tumor MRI classification. This is
broadly attributable to the properties described in Section 2.1 — feature reuse
through dense connectivity, mitigated vanishing gradients, and relatively efficient
parameter usage compared to very deep plain or residual networks of similar depth —
combined with the wide availability of ImageNet-pretrained DenseNet weights, which
makes transfer learning straightforward in common deep-learning frameworks such as
TensorFlow/Keras. This project's choice of DenseNet201 (the deepest, 201-layer
variant, as opposed to the more commonly used DenseNet121) follows the same rationale,
trading additional computational cost for a larger feature-extraction capacity.

## 2.7 Related Work Comparison Table

| Study | Backbone(s) | Dataset (as reported) | Classes | Reported Result | Explainability | Relevance to this project |
|---|---|---|---|---|---|---|
| Dense169-LIME-TumorNet | DenseNet169 | Kaggle Brain Tumor MRI, 2,870 images | 3 | 98.78% accuracy | LIME | Same domain, smaller dataset/class count, adds explainability this project lacks |
| DenseNet121 vs. ResNet50 (Explainable DL) | DenseNet121, ResNet50 | Kaggle, 7,023 brain MRI images | Not specified in excerpt | 94.3% (DenseNet121) vs 92.5% (ResNet50) | Grad-CAM | Similar dataset scale to this project (7,200 images) |
| DenseNet121 transfer learning | DenseNet121 | Not specified in excerpt | Multi-class | 96.90% average accuracy | None reported | Supports transfer-learning strategy used here |
| Dilated SE-DenseNet | DenseNet121 + SE + dilation | Kaggle brain tumor dataset | Not specified in excerpt | Outperforms ResNet-101, VGG-19, DenseNet-121, MobileNet-V2, ViT-L/16, Swin-B | None reported | Shows architectural-enhancement direction not used in this project |
| Weighted-voting ensemble | ResNet101, DenseNet121, Xception, CNN, ResNet50, SVM, KNN | Not specified in excerpt | Not specified in excerpt | >99% (ensemble) | None reported | Ensemble alternative to this project's single-model design |
| DenseNet-Swin hybrid (EDSH) | DenseNet + Swin Transformer | 40,260 images | 4 (same taxonomy) | 98.50% accuracy/recall (unseen test) | None reported | Same 4-class taxonomy, much larger dataset, hybrid architecture |
| DenseNet121 + MobileNetV2 fusion + CDRO | DenseNet121, MobileNetV2 | Figshare dataset | 3 | Not specified in excerpt | Grad-CAM++, rule overlay | Illustrates clinical-reasoning fusion, out of this project's scope |
| Quantized brain-tumor models | DenseNet (teacher/student), MobileNetV2 | Not specified in excerpt | Not specified in excerpt | Not specified in excerpt | None reported | Shows compression/deployment direction not pursued here |
| **This project** | **DenseNet201** | **Nickparvar Kaggle dataset, 7,200 images** | **4 (glioma, meningioma, no tumor, pituitary)** | **93.3125% test accuracy (1,493/1,600)** | **None (documented limitation)** | — |

## 2.8 Summary and Positioning of This Project

The literature confirms that DenseNet-family backbones, used through transfer
learning, are a well-established and competitive approach for brain tumor MRI
classification, consistent with the architectural choice made in this project.
Reported accuracies in the literature range broadly (roughly the low-90s to
high-90s percent range) depending heavily on dataset size, class taxonomy, and
evaluation protocol — reinforcing that this project's own 93.3125% test-set result
(Module 12) should be interpreted **in the context of its own dataset and protocol**,
not directly benchmarked against externally reported numbers that use different data.
Two directions that recur in current literature — **explainability** (Grad-CAM/LIME)
and **ensembling/hybrid architectures** — are explicitly absent from this project and
are discussed as limitations and future work in Modules 18 and 20.
