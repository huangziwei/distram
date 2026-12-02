# 5. The step

This chapter moves $\beta$ at fixed $\rho$.

## Gradient and information

$$
g = \sum_{a} X_a^\top \left(w \circ \ell_{\cdot,a}\right) - S_\lambda \beta
\tag{step-gradient}
$$

$$
H = \sum_{a,b} X_a^\top \operatorname{diag}\!\left(w \circ N_{\cdot,ab}\right) X_b + S_\lambda,
\qquad N_{i,ab} = -\ell_{i,ab}
\tag{step-hessian}
$$

Here $\ell_{\cdot,a} = (\ell_{1,a}, \dots, \ell_{n,a})$, and likewise for $N_{\cdot,ab}$. The
terms for $(a, b)$ and $(b, a)$ are transposes of each other, so only $a \le b$ is computed.
Each $X_a$ enters only through its nonzero columns.

## Newton

When $H \succ 0$, which is exactly when its Cholesky factorization $H = R^\top R$ exists, the
step is

$$
\Delta = H^{-1} g .
\tag{step-newton}
$$

## When H is not positive definite

$H$ is then replaced by a surrogate that is positive semi-definite in every observation:

$$
\widetilde{H} = \sum_{a,b} X_a^\top \operatorname{diag}\!\left(w \circ \widetilde{N}_{\cdot,ab}\right) X_b
+ S_\lambda, \qquad \widetilde{N}_i \succeq 0,
\tag{step-surrogate}
$$

with $\widetilde{N}_i = \mathcal{I}_i$, the expected information, when the family supplies it
(Fisher scoring), and otherwise $\widetilde{N}_i = N_i^{+}$, which is $N_i$ with its negative
eigenvalues set to zero:

$$
N^{+} = \sum_k \max(\mu_k, 0) \, v_k v_k^\top
\quad \text{for} \quad N = \sum_k \mu_k \, v_k v_k^\top .
\tag{step-psd}
$$

$N^{+}$ is the positive semi-definite matrix nearest to $N$ in the Frobenius norm, and
$N^{+} \succeq N$. For $K = 1$, $N^{+} = \max(N, 0)$. For $K = 2$ it has a closed form. With
$m = (N_{11} + N_{22})/2$, $s = \sqrt{((N_{11} - N_{22})/2)^2 + N_{12}^2}$ and
$\mu_\pm = m \pm s$:

$$
N^{+} =
\begin{cases}
N & \mu_- \ge 0, \\
0 & \mu_+ \le 0, \\
\mu_+ \, (N - \mu_- I) / (\mu_+ - \mu_-) & \text{otherwise},
\end{cases}
\tag{step-psd-2}
$$

since $(N - \mu_- I)/(\mu_+ - \mu_-)$ is the projector onto the eigenvector of $\mu_+$. For
$K \ge 3$ each observation's matrix is diagonalized. The step is $\widetilde{\Delta} = \widetilde{H}^{-1} g$.

**When the surrogate is singular.** $\widetilde{H} \succeq S_\lambda$. With the expected information
of a regular family ($\mathcal{I}_i \succ 0$) and an identifiable model, $\widetilde{H} \succ 0$ by
(identify-pd). With the projection, $\widetilde{H}$ is singular only if some
$v \in \operatorname{null}(S_\lambda)$ has $(x_{i1}^\top v, \dots, x_{iK}^\top v)$ in the null
space of $N_i^{+}$ for every observation of positive weight, which is a non-generic coincidence. *Interim rule:* if
the Cholesky factorization of $\widetilde{H}$ fails, the fit stops with the status "singular
surrogate" and reports the direction. Nothing is added to the diagonal.

**Why Newton comes first.** The per-observation $N_i$ are routinely indefinite (for the
Gaussian location-scale family, at every observation with a nonzero residual; ch. 2), yet their
weighted sum is positive definite near the maximum. The observed information is used whenever
the sum allows it, and the surrogate only when it does not, typically in the first iterations
from a cold start. A step built from per-observation surrogates at every iteration would give up
Newton's quadratic convergence exactly where it is available.

**Why the projection, not a shift.** The alternative is a Levenberg–Marquardt shift of the
assembled matrix, $H + \mu I$. It needs a rule for $\mu$ and several factorizations per step,
and it is not invariant to the scaling of $\beta$. The projection uses nothing beyond the
family's derivatives, has a closed form for $K \le 2$, and its definiteness condition is the one
above. The shift remains the alternative if the projection proves slow.

## The line search

For a positive definite $M$ (either $H$ or $\widetilde{H}$) and $g \ne 0$, the step
$\Delta = M^{-1} g$ satisfies $g^\top \Delta = g^\top M^{-1} g > 0$, so it is an ascent
direction of $L$. The first $t \in \{1, \tfrac12, \tfrac14, \dots\}$ with

$$
L(\beta + t \Delta) \ge L(\beta) + c \, t \, g^\top \Delta, \qquad c = 10^{-4},
\tag{step-armijo}
$$

is accepted. Any $c \in (0, \tfrac12)$ keeps the theory; $10^{-4}$ is the customary value
(Nocedal & Wright 2006, §3.1). The search terminates because
$L(\beta + t\Delta) = L(\beta) + t \, g^\top \Delta + o(t)$ with $c < 1$, and because
$\{\beta : \ell > -\infty\}$ is open around $\beta$. A trial at which some $\ell_i = -\infty$
fails the inequality like any other, so it needs no special case. In floating point the search
ends when $\beta + t\Delta$ equals $\beta$ in every component. That is reported as the status
"no ascent step", never accepted silently.

## The Newton decrement

$$
\delta^2 = g^\top M^{-1} g = g^\top \Delta .
\tag{step-decrement}
$$

$\delta^2 / 2$ is the increase of the quadratic model of $L$ at its maximum, which is the
predicted remaining gain in nats. It does not change under a linear change of the
coefficients' basis (Boyd & Vandenberghe 2004, §9.5). It is the $\beta$ part of the stopping
rule (loop-stop).

## Checks

- (step-gradient), (step-hessian): central differences of $L$ in $\beta$.
- (step-psd-2): equal to the eigendecomposition route; $N^{+} \succeq 0$ and $N^{+} \succeq N$.
- (step-armijo): accepted points satisfy the inequality; the search terminates on a function
  with a region where it is $-\infty$.
- Near $\hat\beta$, $\delta^2$ roughly squares from one Newton step to the next.
- For the Gaussian family with known scale (family-gaussian), $N_i = \mathcal{I}_i$, and one
  Newton step from any $\beta$ reaches $\hat\beta$.
- For the location-scale family from a cold start (constant predictors), where $H$ is not
  positive definite, the first step uses $\widetilde{H}$ with the expected information, and later
  steps use $H$.
