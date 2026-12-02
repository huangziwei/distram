# distram: theory

distram fits distributional generalized additive models. Each observation's log-likelihood
depends on $K$ linear predictors; each predictor is an additive model whose smooth terms carry
quadratic penalties; and the smoothing parameters are chosen by maximizing the Laplace
approximate marginal likelihood (LAML). Coefficients and smoothing parameters move in a single
loop: a Newton step for the coefficients, then a Fellner–Schall step for the smoothing
parameters.

This book is the specification of the engine. Each chapter derives what one module computes.
The engine is implemented twice from the same equations: in Rust, and in numpy as a twin that is
optimized as far as numpy allows. The twin is there to measure what the language and runtime
cost, and the two implementations check each other. Each labelled equation is implemented by
one Rust function and one numpy function, and both are shown beneath it. Each derivation states
the check that tests it.

| chapter | Rust module | numpy twin |
|---|---|---|
| [0. Notation](ch0-notation.md) | (all) | (all) |
| [1. Model and objective](ch1-model.md) | `model.rs` | `model.py` |
| [2. Families](ch2-families.md) | `family/` | `family/` |
| [3. Penalties](ch3-penalties.md) | `penalty.rs` | `penalty.py` |
| [4. Identifiability](ch4-identifiability.md) | `identify.rs` | `identify.py` |
| [5. The step](ch5-step.md) | `step.rs` | `step.py` |
| [6. Smoothing parameters](ch6-smoothing.md) | `smoothing.rs` | `smoothing.py` |
| [7. The loop](ch7-loop.md) | `fit.rs` | `fit.py` |

## Conventions

**Labels.** An equation that code implements, or that a test or another chapter cites, ends with
`\tag{label}`. A label is a chapter prefix and a name, joined by hyphens, in lower case: for
example `step-newton`. It is a name rather than a number, so inserting an equation renumbers
nothing that code cites. The prefixes are `notation`, `model`, `family`, `penalty`, `identify`,
`step`, `fs`, `loop`, `grad`, `cert` and `post`, one per chapter in that order.

**References.** In prose, in doc comments and docstrings, and in tests, an equation is cited by
its label in parentheses. A Rust doc comment reads `/// Implements (step-newton).` and a numpy
docstring reads `"""Implements (step-newton)."""`, never a chapter or equation number.

**Code beside its equation.** The function that implements an equation sits between
`ANCHOR: step-newton` and `ANCHOR_END: step-newton` comments: `//` comments in Rust, `#`
comments in the numpy twin. The chapter includes both directly under the equation:

````text
```rust
\{{#include ../../crates/distram/src/step.rs:step-newton}}
```
```python
\{{#include ../../python/distram/twin/step.py:step-newton}}
```
````

The page therefore shows the code that runs, not a copy of it.

**Checks.** Each chapter ends with the checks for its equations: finite differences for every
derivative, closed forms where they exist, invariances where they hold. The tests implement
exactly these checks.

**Tolerances.** Every tolerance has a name, a unit and a stated reason, and is defined where it
is used. No numerical constant appears in the code without an equation or a definition here.

## Building and checking

The book is published at <https://huangziwei.github.io/distram/> by the `docs` workflow
(`.github/workflows/docs.yml`), which runs every check below and fails on any warning from the
build.

- `mdbook build docs` renders the book with mdBook 0.5.3. Math is rendered at build time by the
  `mdbook-katex` 0.10.0 preprocessor, which is built against that mdBook.
- `deno run --allow-read docs/check.ts` checks the conventions above. It confirms that labels are
  unique and well formed, that every cited label exists, that every include resolves to an anchor,
  that every anchored function (Rust or numpy) is shown in the book, and that an equation
  implemented in one language is implemented in the other.
- `deno run --allow-read --allow-env --allow-net=registry.npmjs.org docs/check.ts --katex` also
  typesets every formula with the KaTeX version mdbook-katex uses. It rejects a formula whose
  rendered text contains a character that the markdown pass after the preprocessor would act on,
  such as the `~` drawn by `\tilde` (write `\widetilde{...}`). The network is needed only on the
  first run, to fetch KaTeX.
- After a build, `deno run --allow-read docs/check.ts --book` confirms that each page holds as
  many formulas as its source, and that none was altered after KaTeX rendered it.

## References

- Boyd, S. & Vandenberghe, L. (2004). *Convex Optimization*. Cambridge University Press.
- Nocedal, J. & Wright, S. J. (2006). *Numerical Optimization*, 2nd ed. Springer.
- Wood, S. N. (2011). Fast stable restricted maximum likelihood and marginal likelihood
  estimation of semiparametric generalized linear models. *JRSS B* 73, 3–36.
- Wood, S. N. & Fasiolo, M. (2017). A generalized Fellner–Schall method for smoothing parameter
  optimization with application to Tweedie location, scale and shape models. *Biometrics* 73,
  1071–1081.
- Wood, S. N., Pya, N. & Säfken, B. (2016). Smoothing parameter and model selection for general
  smooth models. *JASA* 111, 1548–1563.
