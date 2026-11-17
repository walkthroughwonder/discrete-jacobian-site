# Provenance Geometry — research site

The standalone multilingual site for the research in
[`walkthroughwonder/provenance-geometry`](https://github.com/walkthroughwonder/provenance-geometry).

Earlier releases and registered DOI citations retain the historical title
*The Discrete Jacobian Program*.

Production URL: <https://edwinrosero.com/research/>

## What this repository contains

- A researcher-facing account of the splice collision
- An interactive named-successor → isomorphism-class experiment
- Progressive SVG rewrites, an exact output-support toggle, and local inverse recovery
- Explicit evidence labels: Lean-checked, hand proof, bounded computation, open
- Complete English, French, and Spanish localization
- Responsive, keyboard-accessible, reduced-motion-aware presentation
- No application dependencies or build step

The mathematical source, proofs, certificates, logs, and Lean formalization remain
in the separate research repository. This repository contains only the website.

The provenance controls transport the produced-edge support through the displayed
vertex relabeling. Undo reverses that exact support and displays the recovered
predecessor; it does not add the inverse rule to the forward system. The four
named matches give two decorated endpoint classes and one bare path class.
The animation direction draws on [NANKA DEKIRU](https://esoragototv.com/tools/nanka-dekiru/index.html)
examples S12 and S24; this implementation uses native SVG and Web Animations.

## Run locally

From the repository root:

```sh
python3 -m http.server 4173
```

Then open <http://localhost:4173/research/>.

Language deep links use a query parameter:

- <http://localhost:4173/research/?lang=en>
- <http://localhost:4173/research/?lang=fr>
- <http://localhost:4173/research/?lang=es>

## Structure

```text
research/
├── index.html
└── dj-assets/
    ├── favicon.svg
    ├── script.js
    ├── styles.css
    └── translations.js
```

The `/research/dj-assets/` namespace is deliberate. The portfolio already serves a
separate project at `/research/app/`; narrowly scoped Netlify proxy rules can publish
this site without capturing or modifying that route.

## Evidence scope

The page distinguishes the concrete Lean-checked collision from the hand-proved
rigidity theorem and the bounded computational census. See the linked research
repository for exact definitions, caveats, and reproducibility artifacts.
