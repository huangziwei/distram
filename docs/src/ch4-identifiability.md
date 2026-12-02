# 4. Identifiability

## The condition

Let $X_a^{+}$ be $X_a$ with the rows of zero weight removed, and $\Phi \beta = (X_1^{+} \beta,
\dots, X_K^{+} \beta)$ the map from coefficients to the linear predictors that the likelihood
sees. The model is identifiable when

$$
\operatorname{null}(\Phi) \cap \operatorname{null}(S_\lambda) = \{0\},
\tag{identify-condition}
$$

for one $\lambda > 0$ and hence, by (penalty-null), for all.

**It is necessary.** Let $v \ne 0$ lie in both null spaces. Then $\eta_i(\beta + t v) =
\eta_i(\beta)$ for every observation of positive weight, and $S_\lambda v = 0$, so
$L(\beta + t v) = L(\beta)$ for every $t$. $L$ has no unique maximizer, and $H v = 0$.

**It makes $H$ positive definite** whenever the information is:

$$
\text{(identify-condition) and } N_i \succ 0 \text{ for every } i \text{ with } w_i > 0
\;\Longrightarrow\; H \succ 0 .
\tag{identify-pd}
$$

*Proof.* With $u_i = (x_{i1}^\top v, \dots, x_{iK}^\top v)$,
$v^\top H v = \sum_i w_i \, u_i^\top N_i u_i + v^\top S_\lambda v$, and both terms are
non-negative. If the sum is zero, then $S_\lambda v = 0$ and $u_i = 0$ for every $i$ with
$w_i > 0$, so $v$ lies in both null spaces and $v = 0$. ∎

The same argument holds with each $N_i$ replaced by any positive definite matrix, such as the
expected information of a regular family. That is what makes the step of ch. 5 well defined
(step-surrogate).

## The check, once, before the loop

Let $Z$ be an orthonormal basis of $\operatorname{null}(S_\lambda)$, a $p \times M_p$ matrix made
of the unpenalized columns and each block's penalty null space (ch. 3). Then

$$
\text{(identify-condition)} \iff
\operatorname{rank} \begin{pmatrix} X_1^{+} Z \\ \vdots \\ X_K^{+} Z \end{pmatrix} = M_p .
\tag{identify-rank}
$$

The stacked matrix has only $M_p$ columns: intercepts, parametric terms and penalty null
spaces. Its rank is read from a singular value decomposition, counting singular values above
$\max(\text{rows}, M_p) \, u$ times the largest.

**Interim rule.** When the rank falls short, distram refuses to fit. It reports the
unidentified directions $Z v$, for $v$ spanning the null space of the stacked matrix, as
coefficient vectors. Reducing the model to its identifiable part changes the model, so that
belongs to the caller; nothing is dropped inside the iteration.

## What this does not cover

A likelihood that is flat in some direction of $\eta$ at some observations has singular $N_i$.
That is a property of the family at the current point, not of the design, and ch. 5 deals with
it.

## Checks

- A design with two identical unpenalized columns is refused. The reported direction
  $e_1 - e_2$ (normalized) is annihilated by $\Phi$ and by $S_\lambda$.
- Removing one of the two columns makes the same design pass.
- (identify-pd): with random identifiable designs and random positive definite $N_i$, the
  Cholesky factorization of $H$ succeeds.
