# Sources and licences – Hallmere demo website

Demo website by PIXELPOP. Hallmere is a fictional company. Retrieved from Wikimedia Commons in December 2026 with the taste-skill `photos.mjs` tool. All files are stored locally; nothing is loaded from another site at runtime.

## Photographs (Wikimedia Commons)

Each photo is stored as `photo-<id>.webp` (1280 px wide), `photo-<id>-960.webp` and `photo-<id>-500.webp`. Changes to the files: resized and converted to WebP. The darker, desaturated look is applied by CSS on the page (`filter: saturate() brightness() contrast()`), not stored in the image files. Compared byte for byte with the downloaded originals, no colour change is baked into the files.

| File | Subject | Author | Licence | Source page |
|---|---|---|---|---|
| `assets/img/photo-f53472886*.webp` | Krakow at night, aerial view (dark-theme hero) | Vassia Atanassova – Spiritia | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | [File:Krakow-night-aerial-2.jpg](https://commons.wikimedia.org/wiki/File:Krakow-night-aerial-2.jpg) |
| `assets/img/photo-f71675620*.webp` | Good Night Vienna (closing band) | Faldrian | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) | [File:Good_Night_Vienna_(161406139).jpeg](https://commons.wikimedia.org/wiki/File:Good_Night_Vienna_(161406139).jpeg) |
| `assets/img/photo-f134195982*.webp` | NOIRLab HQ server racks (control-room section) | NOIRLab/NSF/AURA/T. Slovinský | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | [File:NOIRLab HQ Server Racks (6V6A0375-CC).jpg](https://commons.wikimedia.org/wiki/File:NOIRLab_HQ_Server_Racks_(6V6A0375-CC).jpg) |
| `assets/img/photo-f154234052*.webp` | CCTV camera on a brick wall (team and training) | Kent Madsen | [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/) | [File:UC Syd, CCTV camera.jpg](https://commons.wikimedia.org/wiki/File:UC_Syd,_CCTV_camera.jpg) |
| `assets/img/photo-f79461728*.webp` | CCTV cameras on a pole, Mumbai (services strip) | Punit Rajpal | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) | [File:CCTV cameras in Mumbai.jpg](https://commons.wikimedia.org/wiki/File:CCTV_cameras_in_Mumbai.jpg) |

The public credits page `credits.html` (linked from the footer of every page) lists each photo with a thumbnail, its title, author, licence link and changes. CC BY and CC BY-SA require attribution; that page provides it.

| Title | Used for | Changes | ShareAlike |
|---|---|---|---|
| “Krakow-night-aerial-2” | Opening image, dark theme (Kraków) | resized, converted to WebP; colour grading by CSS | yes, CC BY-SA 4.0: the adapted version stays under CC BY-SA 4.0 |
| “Good Night Vienna” | Closing band (Vienna) | resized, converted to WebP; colour grading by CSS | no |
| “NOIRLab HQ Server Racks (6V6A0375-CC)” | Control-room section | resized, converted to WebP; colour grading by CSS | no |
| “UC Syd, CCTV camera” | Team and training section | resized, converted to WebP; colour grading by CSS | yes, CC BY-SA 2.0: the adapted version stays under CC BY-SA 2.0 |
| “CCTV cameras in Mumbai” | Services strip | resized, converted to WebP; colour grading by CSS | no (CC0) |

The ShareAlike statement applies only to the adapted versions of the two CC BY-SA photos, not to the rest of the site. The two cities shown are Kraków and Vienna; both are real places, while the company and its Vienna base are fictional.

## Graphics made for this project

| File | What | Origin |
|---|---|---|
| `assets/img/emblem-line.svg`, `emblem-solid.svg` | Hallmere emblem (shield with H) | Original design by Miki (design.md). Not based on any real agency seal or insignia |
| `assets/img/favicon.svg` | Favicon | Solid emblem on a dark tile |
| `assets/img/topo-ink.svg`, `topo-light.svg` | Topographic contour maps, fictional terrain | Generated for this project; only the stroke colour was changed (ink for light theme, light for dark theme) |
| `assets/img/paper-noise.svg`, `stamp-ink.svg` | Paper grain and stamp-ink texture | Generated with SVG `feTurbulence` |
| `assets/img/chevron.svg` | Select-box arrow | Drawn for this project |
| UI icons | Inline SVG sprite in each page | Simple line icons drawn for this project |

## Fonts (all SIL Open Font License 1.1)

| Font | Files | Licence file |
|---|---|---|
| IBM Plex Sans, IBM Plex Serif, IBM Plex Mono, IBM Plex Sans Hebrew | `assets/fonts/ibm-plex-*` | `assets/fonts/OFL-IBM-Plex.txt` |
| Frank Ruhl Libre (Hebrew headings) | `assets/fonts/frank-ruhl-libre-hebrew-*` | `assets/fonts/OFL-Frank-Ruhl-Libre.txt` |
| Saira Stencil One (stamps only) | `assets/fonts/saira-stencil-one-latin-400-normal.woff2` | `assets/fonts/OFL-Saira-Stencil.txt` |

Obtained from the Fontsource npm packages and subset by unicode range (latin, latin-ext, hebrew).

## Code

| Component | Location | Licence |
|---|---|---|
| motion-anything recipes: scroll-reveal, fade-in-up, stagger-list | `assets/vendor/motion-anything/` | Apache License 2.0, see `assets/vendor/motion-anything/LICENSE.txt` |

The rejected recipes (decrypted-text, border-beam, spotlight-card, count-up) were removed.

## Copy

English, German and Hebrew copy comes from Yonatan's `brand.md` (kept outside the site folder), with additions in the same voice. All names, services, statements and examples are fictional.
