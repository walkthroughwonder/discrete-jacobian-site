# The Discrete Jacobian — research site

The standalone multilingual site for the research in
[`walkthroughwonder/discrete-jacobian`](https://github.com/walkthroughwonder/discrete-jacobian).

Production URL: <https://edwinrosero.com/research/>

## What this repository contains

- A researcher-facing account of the splice collision and the scoped AI+/CI− converse
- Interactive labs for successor classes, the 𝒟₂ multiplicity criterion,
  exact occurrence causality, and the three-vertex boundary
- Explicit evidence labels: Lean-checked cores, hand proof, bounded computation, open
- Complete English, French, and Spanish localization
- Responsive, keyboard-accessible, reduced-motion-aware presentation; decorative
  motion and the texture layer are disabled on phones
- No application dependencies or build step

The public Discrete Jacobian repository and its Zenodo archive (release v1.4.0) are the
source of record for the splice collision, the corrected rigidity theorem and the
classification of small rules. The AI+/CI− theorem of August is presented here with
explicit hypotheses, proof mechanism, exact witness data, and claim boundaries. Its proof
is in the public repository since December 2026 (`PROOF_two_vertices.md` and
`schedulers/lean/Sched/August.lean`), after release v1.4.0, and gets a DOI with the next
release. This repository contains only the website.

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

The page distinguishes proof-assistant coverage from human proofs, executable
audits, bounded computation, and open questions. The AI+/CI− theorem is Lean-checked
for graphs themselves, without Mathlib and without compiled code: the delta-swap
criterion, the three rules among 136, the chain and antichain histories of all three
rules, the six-edge bound, the three-vertex collisions, the obstruction on arbitrary
graphs, and which changes of the setting get around it. Only the numbers of history
classes (4 and 24) rest on computation, by two independent programs. The older partial
formalization `FORM-3` is not needed any more.
