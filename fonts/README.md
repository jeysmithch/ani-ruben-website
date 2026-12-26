# Local web fonts

These are unmodified normal-style WOFF2 files from the `files/` directory of each Fontsource npm package. Each file varies only along the weight axis (`wght`). The font versions and weight ranges below come from the files’ OpenType tables.

| Font and subset | Font version | Weight range | Source package | License |
| --- | --- | --- | --- | --- |
| [Outfit Latin](outfit-latin-wght-normal.woff2) | 1.100 | 100–900 | [@fontsource-variable/outfit 6.0.0](https://www.npmjs.com/package/@fontsource-variable/outfit/v/6.0.0) | [SIL OFL 1.1](outfit-OFL.txt) |
| [Nunito Latin](nunito-latin-wght-normal.woff2) | 3.602 | 200–1000 | [@fontsource-variable/nunito 6.0.0](https://www.npmjs.com/package/@fontsource-variable/nunito/v/6.0.0) | [SIL OFL 1.1](nunito-OFL.txt) |
| [Noto Sans Armenian](noto-sans-armenian-armenian-wght-normal.woff2) | 2.008 | 100–900 | [@fontsource-variable/noto-sans-armenian 6.0.0](https://www.npmjs.com/package/@fontsource-variable/noto-sans-armenian/v/6.0.0) | [SIL OFL 1.1](noto-sans-armenian-OFL.txt) |

Each license is the package’s original `LICENSE` file. When updating a font, copy its matching license alongside it and check the weight range in [design.css](../design.css). The browser uses system fallbacks for characters outside the bundled subsets.
