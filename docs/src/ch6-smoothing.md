# 6. Smoothing parameters

This chapter moves $\rho$ at the current $\beta$.

## The gradient of V

Three quantities recur:

$$
\tau_j = \lambda_j \operatorname{tr}\!\left(S_\lambda^{+} S_j\right), \qquad
\gamma_j = \lambda_j \operatorname{tr}\!\left(H^{-1} S_j\right), \qquad
\nu_j = \lambda_j \, \hat\beta^\top S_j \hat\beta .
\tag{fs-quantities}
$$

$\tau_j$ is the prior trace of (penalty-dlogdet), $\gamma_j$ the posterior trace, and $\nu_j$
the penalty's value. Differentiating (model-laml):

$$
\frac{\partial V}{\partial \rho_j} = -\tfrac12 \nu_j + \tfrac12 \tau_j
- \tfrac12 \operatorname{tr}\!\left(H^{-1} \frac{dH}{d\rho_j}\right).
\tag{fs-gradient}
$$

The first term is the envelope theorem: $g(\hat\beta) = 0$, so the total derivative of
$L(\hat\beta(\rho); \rho)$ is its partial derivative $-\tfrac12 \lambda_j \hat\beta^\top S_j
\hat\beta$. The second is (penalty-dlogdet), and the third is Jacobi's formula. $dH/d\rho_j$ has
a direct part, $\lambda_j S_j$, and a part that moves with $\hat\beta$ through the third
derivatives of $\ell$; ch. 8 computes the second part.

## The partial gradient

Keeping only the direct part of $dH/d\rho_j$:

$$
G_j = \tfrac12 \left(\tau_j - \gamma_j - \nu_j\right).
\tag{fs-partial}
$$

When $H$ does not depend on $\beta$ — a Gaussian likelihood with identity links and known scale
(family-gaussian) — $G = \nabla V$ exactly, and everything below finds stationary points of $V$.
Otherwise the zeros of $G$ sit near those of $\nabla V$, and ch. 8 closes the remaining gap.

The traces come from the factor already in hand. With $H = R^\top R$ and $S_j = E_j E_j^\top$
(ch. 3):

$$
\gamma_j = \lambda_j \left\lVert R^{-\top} E_j \right\rVert_F^2, \qquad
\nu_j = \lambda_j \left\lVert E_j^\top \hat\beta \right\rVert^2 .
\tag{fs-trace}
$$

## The Fellner–Schall update

Wood & Fasiolo (2017):

$$
\Delta\rho_j = \log \frac{\tau_j - \gamma_j}{\nu_j},
\qquad \text{defined when } \tau_j > \gamma_j \text{ and } \nu_j > 0 .
\tag{fs-update}
$$

Its sign is the sign of $\tau_j - \gamma_j - \nu_j = 2 G_j$, and $\Delta\rho_j = 0$ exactly when
$G_j = 0$. It is defined whenever the likelihood part of $H$ is positive semi-definite:

$$
H - S_\lambda \succeq 0 \;\Longrightarrow\; \gamma_j \le \tau_j .
\tag{fs-positive}
$$

*Proof.* For $x \in \mathcal{R}$, $x^\top H^{-1} x = \sup_v (2 v^\top x - v^\top H v) \le
\sup_v (2 v^\top x - v^\top S_\lambda v) = x^\top S_\lambda^{+} x$. Write
$\lambda_j S_j = \sum_k s_k e_k e_k^\top$ with $e_k \in \mathcal{R}$ (penalty-null). Then
$\gamma_j = \sum_k s_k \, e_k^\top H^{-1} e_k \le \sum_k s_k \, e_k^\top S_\lambda^{+} e_k =
\tau_j$. ∎

The surrogate of (step-surrogate) satisfies $\widetilde{H} - S_\lambda \succeq 0$ by construction.
The observed information does not have to. Take one coefficient with $S_1 = 1$, $\lambda_1 = 1$
and observed information $-\tfrac12$ (the log-likelihood curves upward there). Then
$H = \tfrac12 \succ 0$, $\tau_1 = 1$ and $\gamma_1 = 2$: the update is undefined although $H$ is
positive definite.

## The EM form

The same stationarity condition, $\tau_j = \gamma_j + \nu_j$, can be split the other way:

$$
\Delta\rho_j = \log \frac{\tau_j}{\gamma_j + \nu_j} .
\tag{fs-em}
$$

- It is defined whenever $H \succ 0$: $\tau_j > 0$ (ch. 3) and $\gamma_j > 0$.
- It has the sign of $G_j$ and the same zeros, because $\tau_j \gtrless \gamma_j + \nu_j$ exactly
  when $G_j \gtrless 0$.
- For a block with one penalty it is the EM update of the precision $\lambda_j$, with $\beta$
  treated as missing data under the Laplace posterior $N(\hat\beta, H^{-1})$:
  $E[\beta^\top S_j \beta] = \hat\beta^\top S_j \hat\beta + \operatorname{tr}(H^{-1} S_j)$, and
  maximizing $\tfrac{r_j}{2} \log \lambda_j - \tfrac{\lambda_j}{2} E[\beta^\top S_j \beta]$ gives
  $\lambda_j \, e^{\Delta\rho_j} = r_j / E[\beta^\top S_j \beta]$, since $\tau_j = r_j$ by
  (penalty-single).
- It never takes a larger step than (fs-update) where both are defined. The two ratios lie on
  the same side of $1$, with the Fellner–Schall ratio farther out, because
  $(\tau_j - \gamma_j)(\gamma_j + \nu_j) - \tau_j \nu_j = \gamma_j (\tau_j - \gamma_j - \nu_j) =
  2 \gamma_j G_j$.

## The rule

$$
\Delta\rho_j =
\begin{cases}
\log\big((\tau_j - \gamma_j)/\nu_j\big) & \tau_j > \gamma_j \text{ and } \nu_j > 0, \\
\log\big(\tau_j / (\gamma_j + \nu_j)\big) & \text{otherwise}.
\end{cases}
\tag{fs-rule}
$$

Both branches have the sign of $G_j$ and vanish exactly where $G_j$ does. The rule therefore has
exactly the fixed points $G = 0$, and it moves every $\rho_j$ uphill on the partial criterion.
Where $\nu_j = 0$ ($\hat\beta$ in the null space of $S_j$) and $\tau_j > \gamma_j$, the
Fellner–Schall ratio is infinite; the rule instead increases $\rho_j$ by the finite amount
$\log(\tau_j / \gamma_j)$.

**Which matrix.** The traces use the matrix of the current step. When $H$ is positive definite
that is $H$, so the fixed points are those of $V$'s partial gradient. In a sweep where $H$ is not
positive definite it is $\widetilde{H}$; $V$ itself, which needs $\log\lvert H\rvert$, is undefined
there in any case. A fixed point that the certificate accepts has $H \succ 0$.

**Interim rule on step size.** The steps are taken in full, with no clip, cap or damping. The
rule is sign-correct and its fallback branch is the conservative one. Ch. 7 starts the
iteration from a converged $\beta$, so $\nu_j$ reflects the data from the first update on.
Damping will be derived if a measured fit oscillates.

## The limits

As $\rho_j \to +\infty$ with the other $\rho$ fixed, $V$ tends to the criterion of a smaller
model:

$$
\lim_{\rho_j \to +\infty} V(\rho) = V^{(j)},
\tag{fs-limit}
$$

where $V^{(j)}$ is (model-laml) for the model whose coefficients are restricted to
$\operatorname{null}(S_j)$, with the other penalties restricted there too.

*Sketch.* Let $U_j$ span $\operatorname{range}(S_j)$, and complete it to an orthonormal basis.
In that basis both the matrix of (penalty-logdet) and $H$ have the leading block
$\lambda_j U_j^\top S_j U_j + O(1)$. By the Schur complement, the log-determinant of each is
$r_j \rho_j + \log\det(U_j^\top S_j U_j) + O(\lambda_j^{-1})$ plus the log-determinant of a
Schur complement. These complements tend to the penalty and to the Hessian of the restricted
model. The first two terms cancel in $\tfrac12 \log\lvert S_\lambda\rvert_+ - \tfrac12
\log\lvert H\rvert$, $\hat\beta$ tends to the restricted maximizer, and $M_p$ does not change.
The approach is exponential, $\lvert V^{(j)} - V(\rho) \rvert = O(e^{-\rho_j})$, and so is
$\partial V / \partial \rho_j$; integrating the second from $\rho_j$ to $\infty$ shows that the
gain left is of the order of $\lvert G_j \rvert$ itself.

As $\rho_j \to -\infty$, let $r_j^\circ$ be the number of dimensions that only $S_j$ penalizes.
Then $\tfrac12 \log\lvert S_\lambda\rvert_+$ contains $\tfrac12 r_j^\circ \rho_j$. If
$r_j^\circ > 0$ and the data identify those directions, $V \to -\infty$, and $\lambda_j = 0$ is
never the optimum. If $r_j^\circ = 0$, $V$ tends to the criterion of the model without $S_j$.

A smoothing parameter "at working infinity" is therefore a named limit model, not a clipped
$\lambda$.

**Declaring a limit.** When the iteration stops (loop-stop), $\rho_j$ is reported at $+\infty$
(or $-\infty$) when its last step exceeds $\varepsilon_\rho$ (or is below $-\varepsilon_\rho$)
while $\lvert G_j \rvert \le \varepsilon_V$. The iteration would still move it, but by the
estimate above the gain left is below $\varepsilon_V$ nats. *Interim rule:* the fit is reported
at the last finite $\rho_j$. Evaluating $V$ exactly at the limit model, which avoids the
accuracy loss of ch. 3, is deferred.

## Checks

- (fs-partial): equal to central differences of $V$ in $\rho$ for the Gaussian family with known
  scale.
- (fs-positive): $\gamma_j \le \tau_j$ for random positive semi-definite likelihood parts; the
  one-coefficient example gives $\gamma_1 > \tau_1$ with $H \succ 0$.
- (fs-em): equal to the EM M-step for a single-penalty block; never a larger step than
  (fs-update); the same sign.
- (fs-rule): its fixed point equals a root of $G$ found by an independent root-finder.
- (fs-limit): a Gaussian model with a two-penalty block (second differences plus a ridge) and a
  second one-penalty block. $e^{\rho_a} (V - V^{(a)})$ agrees at $\rho_a = 8, 11, 14$ to within
  1%. Larger $\rho_a$ tests rounding, not the limit: by $\rho_a = 20$ the gap, about
  $3 \times 10^{-7}$, is the size of the direct route's error in ch. 3.
