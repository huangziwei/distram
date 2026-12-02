# 3. Penalties

## Blocks

The coefficients fall into blocks of columns $C_1, \dots, C_B$ that do not overlap. Each block
carries one or more penalties, and every $S_j$ is zero outside the rows and columns of its block.
Columns in no block are unpenalized. $S_\lambda$ is therefore block diagonal, and
$\log\lvert S_\lambda\rvert_+$ and every trace below are sums over blocks.

A block arrives with its penalties $S_j$, $j \in J_b$, and with its rank $r_b$: the dimension of
the range of $\sum_{j \in J_b} S_j$. The basis knows that number; a penalty on the second
differences of $k$ coefficients, for instance, has rank $k - 2$. The rank is an input, never a
guess from the eigenvalues of the current iterate.

## The range does not depend on λ

$$
\operatorname{null}(S_\lambda) = \bigcap_{j} \operatorname{null}(S_j)
\quad \text{for every } \lambda \in (0, \infty)^m .
\tag{penalty-null}
$$

*Proof.* $S_\lambda$ is positive semi-definite, so $S_\lambda x = 0$ exactly when
$x^\top S_\lambda x = \sum_j \lambda_j x^\top S_j x = 0$. Every term is non-negative and every
$\lambda_j > 0$, so that holds exactly when $x^\top S_j x = 0$, that is $S_j x = 0$, for every
$j$. ∎

So the range $\mathcal{R}$ of $S_\lambda$ is $\sum_j \operatorname{range}(S_j)$, the same for
every $\lambda$. Its dimension $r$ and $M_p = p - r$ are constants of the model, and
$\operatorname{range}(S_j) \subseteq \mathcal{R}$ for every $j$.

## The log pseudo-determinant

Let $U$ be a $p \times r$ matrix with orthonormal columns spanning $\mathcal{R}$; by
(penalty-null) it is fixed once for all $\lambda$. Then $S_\lambda = U (U^\top S_\lambda U)
U^\top$ with $U^\top S_\lambda U \succ 0$, so

$$
\log \lvert S_\lambda \rvert_+ = \log \det (U^\top S_\lambda U),
\tag{penalty-logdet}
$$

and by Jacobi's formula, with $S_\lambda^+ = U (U^\top S_\lambda U)^{-1} U^\top$,

$$
\frac{\partial \log \lvert S_\lambda \rvert_+}{\partial \rho_j}
= \lambda_j \operatorname{tr}\!\left(S_\lambda^+ S_j\right) =: \tau_j .
\tag{penalty-dlogdet}
$$

$\tau_j$ lies in $(0, \operatorname{rank} S_j]$ when $S_j \ne 0$. On $\mathcal{R}$,
$0 \preceq \lambda_j S_j \preceq S_\lambda$, so the eigenvalues of
$S_\lambda^{+} \lambda_j S_j$ lie in $[0, 1]$, and $\operatorname{rank} S_j$ of them are
positive.

## One penalty in a block

When block $b$ carries a single penalty $S$ with smoothing parameter $\lambda$, its factor is
$\lambda \, U_b^\top S U_b$, so

$$
\log \lvert \lambda S \rvert_+ = r_b \log \lambda + \log \lvert S \rvert_+ ,
\qquad \tau = r_b .
\tag{penalty-single}
$$

$\log \lvert S \rvert_+$ is computed once. The formula is exact at every $\lambda$, and most
blocks are of this kind.

## Several penalties in a block

**The direct route.** Factor $M_b = U_b^\top S_\lambda U_b = R_b^\top R_b$ (Cholesky). Then
$\log\det M_b = 2 \sum \log \operatorname{diag}(R_b)$ and
$\tau_j = \lambda_j \operatorname{tr}(M_b^{-1} U_b^\top S_j U_b)$.

Rounding perturbs $M_b$ by about $u \lVert M_b \rVert$, so the computed log-determinant carries
an error of order $u \, \kappa(M_b)$. Forming the sum already does this: an entry
$\lambda_a (S_a)_{kl} + \lambda_b (S_b)_{kl}$ keeps the smaller term only to within
$u \, \lambda_a \lvert (S_a)_{kl} \rvert$. The condition number grows with the ratio of the
largest to the smallest $\lambda_j \lVert S_j \rVert$. Take a block of $20$ coefficients with a
second-difference penalty $e^{\rho} S_a$ and a ridge $0.8 \, I$, and compute its log-determinant
exactly, in rational arithmetic from the same double-precision inputs. The direct route is off
by $3 \times 10^{-7}$ at $\kappa \approx 10^{10}$, by $4 \times 10^{-6}$ at
$\kappa \approx 10^{12}$, and by $4 \times 10^{-4}$ at $\kappa \approx 2 \times 10^{14}$.

**The split by dominance.** Choose the dominant penalties $D \subset J_b$. Let $U_1$ span
$\operatorname{range}\big(\sum_{j \in D} S_j\big)$ and $U_2$ the rest of the block's range, both
orthonormal and both fixed. In the basis $(U_1, U_2)$,

$$
M_b = \begin{pmatrix} A & B \\ B^\top & C \end{pmatrix}, \qquad
\log \det M_b = \log \det A + \log \det \left(C - B^\top A^{-1} B\right).
\tag{penalty-schur}
$$

A dominant penalty vanishes on $U_2$, since $S_j U_2 = 0$ for $j \in D$. So $B$ and $C$ are
formed from the other penalties alone, and the sum over all penalties is never formed. $A$ does
mix scales, but its dominant part is positive definite on its own, so the smaller terms perturb
a matrix whose conditioning does not grow with the dominance. Applied recursively, to $A$ by its
own dominance split and to the Schur complement, the split never asks a large term to carry a
small one. On the example above its error stays below $10^{-13}$ at every $\kappa$ up to
$2 \times 10^{14}$. Wood (2011, Appendix B) builds its stable evaluation on the same separation
by dominance.

$H$ contains $S_\lambda$, so $\log \lvert H \rvert$ loses accuracy the same way. Near a limit
$\rho_j \to +\infty$ both log-determinants in $V$ grow like $r_j \rho_j / 2$, and the growth has
to cancel. Ch. 6 shows that the limit is the criterion of a smaller model, which is the exact way
to evaluate $V$ there.

**Interim rule.** Version 1 uses the direct route. The certificate reports $\kappa(M_b)$ for
every block with more than one penalty, and flags a block where $u \, \kappa(M_b)$ exceeds
$\varepsilon_V$ (ch. 7). The split is implemented when a fit needs it.

## The range basis

$U_b$ consists of the eigenvectors of the unit-scaled sum $\sum_{j \in J_b} S_j / \lVert S_j
\rVert_F$ that belong to its $r_b$ largest eigenvalues. It is computed once, and by
(penalty-null) it spans the block's range. A block that arrives without $r_b$ gets the number
of eigenvalues above $n_b \, u$ times the largest, the usual threshold for numerical rank, and
the certificate says the rank was computed rather than supplied.

For the traces of ch. 6, each penalty also gets a square root $S_j = E_j E_j^\top$, with $E_j$
of size $p \times \operatorname{rank} S_j$, computed once from its eigendecomposition.

## Checks

- (penalty-null): at random $\lambda$, the rank of $S_\lambda$ equals the supplied $r_b$.
- (penalty-logdet) and (penalty-single): equal to the sum of the logarithms of the positive
  eigenvalues of $S_\lambda$, at moderate ratios.
- (penalty-dlogdet): central differences in $\rho$; and $0 < \tau_j \le \operatorname{rank}
  S_j$.
- (penalty-schur): equal to the direct route at moderate ratios, and to the exact value
  (rational arithmetic) of the two-penalty example at every ratio, without ever forming
  $S_\lambda$.
