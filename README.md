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
explicit hypotheses, proof mechanism, exact witness data, and claim boundaries. Its pinned FORM-3 source exists in the private working
repository, but neither that source nor the theorem certificate is represented by
the public repository or DOI; their public archival release is still pending.
This repository contains only the website and does not expose the private notebook.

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
audits, bounded computation, and open questions. The AI+/CI− theorem has a
Lean-checked `FORM-3` core: the delta-swap criterion, supported natural inverse
reconstruction, the three distinct admissible count-rule orbits, and the exact
`R₅₃` chain/antichain causal-poset witness.

That formalization is deliberately narrower than the full theorem. Generic ambient
graph matching, the six-edge causal-width bound, the `R₇₇` and `R₁₂₄` occurrence
fixtures, and the decorated double-comatch obstruction remain outside Lean and are
identified on the page as human-proved or executable evidence. The public DOI and
public research repository do not yet archive this theorem or its
`FORM-3` source; the page scopes reproduction and citation links accordingly.
