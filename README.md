# Yanji He · 何言基

Personal academic homepage for [Yanji He](https://yanji-he.github.io/), on GitHub Pages.
The page opens in English. The 中文 button switches to Chinese, and the browser remembers that preference. All scripts, fonts and images are served locally. The site has no build step, analytics or external API dependency.

## Updating the site

- Edit [index.html](index.html) for the biography, research interests, news, publications, education, honors, academic service and footer. English and Chinese text uses the `.en` and `.zh` classes.
- To add a publication, duplicate an article in `#publications`. Give it a unique ID, choose its space-separated topic tags, and update the author list, year, venue, links and image. Add its BibTeX key and any publication details to `records` in [site.js](assets/site.js). The filter counts and BibTeX download reflect the papers shown. For first-author and co-first-author papers, link a short description in both languages in `#interests` to the article ID.
- Put figures in [assets/figures](assets/figures). Each preview opens the full-size figure. Public paper links point to the publisher or preprint.
- Preview locally with `python3 -m http.server 8000 --bind 127.0.0.1` and open [localhost](http://127.0.0.1:8000/). GitHub Pages serves the root of the `main` branch.

## Credits

Adapted from [Rongsheng Wang’s academic homepage](https://w-r-s.github.io/) and its [source repository](https://github.com/w-r-s/w-r-s.github.io/tree/cbb40216a48459111a1fc34337b4ee06f1869d8b). The original profile layout, glass header, navigation, resource icons, figure previews and ASCII ocean inspired or supplied parts of this site. The footer links to the original homepage and template.

[Outfit](https://github.com/Outfitio/Outfit-Fonts) is distributed under the [SIL Open Font License 1.1](assets/fonts/Outfit-OFL.txt). Institutional marks identify [The Hong Kong University of Science and Technology (Guangzhou) (HKUST(GZ))](https://www.hkust-gz.edu.cn/), [UESTC](https://xxgkw.uestc.edu.cn/__local/9/37/F2/C15F30D4379E9B3BE98275C15C4_C302B89D_7F7CB.pdf#page=1) and [Meituan LongCat](https://longcat.ai/). Research figures come from the corresponding papers, including Figure 1(a) of the [TCAD calibration paper](https://doi.org/10.1007/s11432-025-4974-4). The Guangzhou skyline and YH monogram were drawn for this site.
