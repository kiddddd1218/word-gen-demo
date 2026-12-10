# Wordbench

[Open the fine-tune demo](https://kiddddd1218.github.io/word-gen-demo/)

Explore 18 Chinese Word generation and editing requests from two fictional projects held out from training. Each case contains the original prompt, any reference files, downloadable baseline and fine-tuned Word documents, PDF previews and individual checks. Cases can be linked directly, for example [the payment approval case](https://kiddddd1218.github.io/word-gen-demo/?case=q024).

Both arms used the same production stage prompts, renderer and greedy CPU decoding of the released Qwen3.8-27B INT4 model. The fine-tuned arm adds a rank-16 LoRA trained on 35 DeepSeek and 23 Kimi responses. The baseline passed 15 of 18 cases and the adapter passed 13. The adapter gained one strict pass and lost three. Fifteen accepted held-out teacher answers were used separately to measure token loss.

GitHub Pages serves the recorded outputs as a static site. To preview locally, run `python3 -m http.server 8000` from this directory. Font licenses are in `assets/`.
