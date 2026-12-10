# Wordbench

[Open the fine-tune demo](https://kiddddd1218.github.io/word-gen-demo/)

The [Long cases](https://kiddddd1218.github.io/word-gen-demo/long-cases.html) and [Short cases](https://kiddddd1218.github.io/word-gen-demo/short-cases.html) tabs compare the original INT4 model with a second adapter trained on 17 long-form teacher stages. They include the four-chapter tender, an equipment quotation and a repair pilot report. The tuned tender failed its first Word export. Its downloadable file is a repaired preview, and the original appendix response is available beside it.

The [Teachers tab](https://kiddddd1218.github.io/word-gen-demo/?view=teachers) shows the recorded DeepSeek Flash and Kimi K3.1 Pro answers on all 18 held-out cases. Each preview includes the downloadable Word file, the PDF and the teacher’s structured answer. Both teachers used the same renderer and editor as the student. DeepSeek passed all applicable checks on 15 cases and Kimi on 14.

Explore 18 Chinese Word generation and editing requests from two fictional projects held out from training. Each case contains the original prompt, any reference files, downloadable baseline and fine-tuned Word documents, PDF previews and individual checks. Cases can be linked directly, for example [the payment approval case](https://kiddddd1218.github.io/word-gen-demo/?case=q024).

Both arms used the same production stage prompts, renderer and greedy CPU decoding of the released Qwen3.8-27B INT4 model. The fine-tuned arm adds a rank-16 LoRA trained on 35 DeepSeek and 23 Kimi responses. The baseline passed 15 of 18 cases and the adapter passed 13. The adapter gained one strict pass and lost three. Fifteen accepted held-out teacher answers were used separately to measure token loss.

GitHub Pages serves the recorded outputs as a static site. To preview locally, run `python3 -m http.server 8000` from this directory. Font licenses are in `assets/`.

The [long-form teacher gallery](https://kiddddd1218.github.io/word-gen-demo/longform.html) contains two additional fictional Chinese assignments. The procurement brief uses four source files and a late amendment. The project evaluation uses only its prompt. Each gallery includes complete DOCX and PDF files, a page viewer, task parses and the selected provider answers with their exact stage prompts. These runs use a shared offline long-form renderer and are separate from the 18 held-out scores.
