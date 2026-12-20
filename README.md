<div align="center">

<p align="center">
  <img src="assets/logos/universities.svg" alt="University of Science and Technology of China · National University of Singapore · The Hong Kong University of Science and Technology (Guangzhou)" width="88%">
</p>

<h2 align="center">PITA: Unified Multimodal Flow Modeling in Raw Pixel Space</h2>

<p align="center">
  Yi&nbsp;Zhang<sup>1</sup> &nbsp;·&nbsp; Run&nbsp;Luo<sup>2</sup> &nbsp;·&nbsp; Xiaohao&nbsp;Liu<sup>2</sup> &nbsp;·&nbsp; Jiaheng&nbsp;Wei<sup>3</sup> &nbsp;·&nbsp; Lu&nbsp;Wang<sup>1</sup> &nbsp;·&nbsp; Xiaobo&nbsp;Xia<sup>1,†</sup>
</p>

<p align="center">
  <sup>1</sup>USTC &nbsp;·&nbsp; <sup>2</sup>NUS &nbsp;·&nbsp; <sup>3</sup>HKUST (Guangzhou)
</p>

<!-- Fill in the empty href values with the corresponding release URLs. -->
<p align="center">
  <a href=""><img src="assets/badges/daily-paper.svg" alt="Daily Paper"></a>
  <a href="https://yizhangagi.github.io/PITA/"><img src="assets/badges/project-page.svg" alt="Project Page"></a>
  <a href=""><img src="assets/badges/arxiv.svg" alt="arXiv"></a>
</p>

</div>

<p align="center">
  <img src="assets/pita-overview.png" alt="Overview of PITA: unified raw-pixel image generation, visual understanding, multi-round patch-exact local editing, zero-shot extrapolation, and internalized 3D feature manifold." width="100%">
</p>

<!-- Fill in the Daily Paper URL once live on Hugging Face. -->
<h3 align="center">
If you find PITA useful, please upvote our <a href="">Daily Paper</a> on Hugging Face.<br>
Thank you for your support!
</h3>

## Abstract

Unified continuous multimodal flows model images and text inside a single flow-matching Transformer, yet existing methods still operate in frozen latent spaces through external visual codecs. This design imposes a single-encoder trade-off between spatial structure and semantics, adds deployment overhead, and relies on lossy fixed-resolution representations. We propose **PITA**, a unified continuous multimodal flow operating directly on raw pixels without external visual encoders or decoders at inference. During training, PITA internalizes complementary geometric and semantic priors into a middle Transformer layer via bidirectional dual-teacher alignment, paired with stabilized single-pass pixel-text flow modeling and confidence-gated parallel text decoding. Trained from scratch without pretrained language models, PITA matches or surpasses strong generation-only, LLM-initialized, and latent-flow baselines on text-to-image generation at half the sampling evaluations of 50-NFE baselines, leads non-LLM unified models on six of eight visual understanding benchmarks, and runs **1.6× faster** on generation and **6.5× faster** on VQA than JUICE-2B on a single GPU with fewer deployed parameters. Operating directly in pixel space further enables patch-exact local editing, order-free coupled spatial planning, and zero-shot resolution and aspect-ratio extrapolation.

## Highlights

- **Codec-Free Raw-Pixel Flow.** Eliminates frozen visual encoders and decoders at inference, unifying generation, understanding, editing, and joint planning in one Transformer.
- **Training-Only Dual Bi-REPA.** Aligns a single middle layer to frozen DINOv2 and SigLIP2 across both noisy and clean pathways, adding zero inference overhead.
- **Fast Single-Pass & Few-Step Inference.** Combines a bidirectional pixel interface, end-to-end 1-pass CFG, high-noise text grounding, and training-free **Manifold-Snap** decoding.
- **Pixel-Native Capabilities.** Unlocks bit-exact out-of-patch local editing, order-free spatial planning, and zero-shot `512×512` and non-square extrapolation.

## TODO List

- [x] **Paper & repository overview**
- [x] **Project page**
- [ ] **Code**
- [ ] **Model**

## Method Overview

<p align="center">
  <img src="assets/pita-architecture.png" alt="Overview of the PITA architecture." width="100%">
</p>

PITA trains a single raw-pixel flow-matching Transformer end-to-end across 199M, 665M, and 2.1B scales, combining the lightweight bidirectional pixel interface **Bi-PiT**, training-only middle-layer **Dual Bi-REPA** with DINOv2 and SigLIP2 teachers, single-pass EMA-guided `x`-prediction, high-noise text grounding, and training-free **Manifold-Snap** decoding.

## Main Results

### Quality & Inference Efficiency

<p align="center">
  <img src="assets/pita-tradeoff.png" alt="Quality and latency trade-off across text-to-image generation and visual question answering." width="100%">
</p>

On a single **NVIDIA H200 GPU**, **PITA-2.1B** deploys `2.22B` total parameters with zero external visual codecs, achieving **0.886** GenEval and **85.38** DPG-Bench at **25 NFE** in `1.59 s`, **1.6×–8.5×** faster than latent flows. It also leads non-LLM unified models on six of eight visual understanding benchmarks at **4 NFE** in `373 ms`, **3.9×–6.6×** faster than latent flows.

### Controlled Paradigm Comparison

<p align="center">
  <img src="assets/pita-controlled.png" alt="Controlled paradigm scaling from 10k to 60k steps at the 665M and 199M scales." width="100%">
</p>

Under identical data, batch size, and 256 visual tokens, **Raw-Pixel + Dual Bi-REPA** breaks the single-encoder trade-off between `DINOv2 + RAE` and `SigLIP2 + RAE` using **less than half** the deployed parameters at 665M and roughly **one-fifth** at 199M.

### Scaling Behavior

<p align="center">
  <img src="assets/pita-scaling.png" alt="Stage-1 pretraining scaling behavior across 199M, 665M, and 2.1B backbones on downstream benchmarks and training losses." width="100%">
</p>

Across 199M, 665M, and 2.1B backbones over 94.4B matched pretraining tokens, total, image flow, text flow, and Dual Bi-REPA losses decrease smoothly and separate monotonically with model scale, translating into steady downstream gains across generation and visual understanding.

### Qualitative Generation & Zero-Shot Extrapolation

<p align="center">
  <img src="assets/pita-t2i.png" alt="Qualitative text-to-image results at native 384×384 and zero-shot extrapolated 448×448 and 512×512 resolutions." width="100%">
</p>

Without a fixed-resolution visual codec, the square-trained `384×384` model generalizes zero-shot to `512×512` at **0.869** GenEval and across unseen `9:16`, `3:4`, `4:3`, and `16:9` aspect ratios at **0.848–0.882** GenEval.

### Order-Free Spatial Planning & Patch-Exact Local Editing

<p align="center">
  <img src="assets/pita-capabilities.png" alt="(a) Order-free coupled spatial planning on unseen VSP Level 8 grids. (b) Multi-round patch-exact local editing in raw pixel space." width="100%">
</p>

Operating directly in raw pixel space enables **97.0%** coupled planning success on unseen VSP Level 8 grids compared with `69.0%` for JUICE-SigLIP2, and **100.0%** exact out-of-patch pixel preservation with **29.17 dB** background PSNR on PIE-Bench++ without post-processing pixel replacement.

## Acknowledgements

Our work is built upon prior open-source efforts including **JUICE** and **REPA**, with **DINOv2** and **SigLIP2** as training-only alignment teachers and **Flan-T5-Small** as the frozen text encoder. We also thank the authors of **GenEval**, **DPG-Bench**, **PIE-Bench++**, **VSP**, and the open-source multimodal benchmarks and dataset communities.

## License

The documentation and future code release in this repository are licensed under the [Apache License 2.0](LICENSE).

Institutional logos and third-party assets belong to their respective owners and retain their original licensing terms.

## Citation

If you find our work useful, please cite:

```bibtex
@article{zhang2026pita,
  title   = {PITA: Unified Multimodal Flow Modeling in Raw Pixel Space},
  author  = {Zhang, Yi and Luo, Run and Liu, Xiaohao and Wei, Jiaheng and Wang, Lu and Xia, Xiaobo},
  journal = {arXiv preprint arXiv:XXXX.XXXXX},
  year    = {2026}
}
```

## Star History

<a href="https://www.star-history.com/?type=date&repos=yizhangagi%2FPITA">
 <picture>
   <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/chart?repos=yizhangagi/PITA&type=date&theme=dark&legend=top-left" />
   <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/chart?repos=yizhangagi/PITA&type=date&legend=top-left" />
   <img alt="Star History Chart" src="https://api.star-history.com/chart?repos=yizhangagi/PITA&type=date&legend=top-left" />
 </picture>
</a>
