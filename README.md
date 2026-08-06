# The Discrete Jacobian — research site

The standalone multilingual site for the research in
[`walkthroughwonder/discrete-jacobian`](https://github.com/walkthroughwonder/discrete-jacobian).

Production URL: <https://edwinrosero.com/research/>

## What this repository contains

- A researcher-facing account of the splice collision and the scoped AI+/CI− converse
- Interactive labs for successor classes, the 𝒟₂ multiplicity criterion,
  exact occurrence causality, and the three-vertex boundary
- Explicit evidence labels: Lean-checked, hand proof, bounded computation, open
- Complete English, French, and Spanish localization
- Responsive, keyboard-accessible, reduced-motion-aware presentation; decorative
  motion and the texture layer are disabled on phones
- No application dependencies or build step

The public Discrete Jacobian repository linked by the page remains the source of
record for the original splice result. The newer AI+/CI− theorem is presented here
with explicit hypotheses, proof mechanism, exact witness data, and claim boundaries;
its archival source release is still pending. This repository contains only the
website and does not silently expose a separate private research notebook.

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

Run the dependency-free structural and localization gate with:

```sh
python3 scripts/validate_site.py
```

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

The page distinguishes the original concrete Lean-checked collision from hand
proofs, exact occurrence replay, bounded computation, and open questions. The new
𝒟₂ result is labeled as proved, not publicly Lean-checked: its public presentation
states the unbounded delta criterion, declared grammar caps, exact chain/antichain
witness, three-vertex counterexample, global obstruction hypotheses, and physical
scope red lines.
