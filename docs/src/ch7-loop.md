# 7. The loop

## One sweep

The state is $(\beta, \rho)$, together with the family's derivatives at $\beta$. A sweep makes
four moves:

1. Assemble $H(\beta; \rho)$, or $\widetilde{H}$ when $H$ is not positive definite, and factor it.
   Take the step $\Delta$ and the decrement $\delta^2$ (ch. 5).
2. Run the line search (step-armijo) to get $\beta^{+}$, and evaluate the family's derivatives
   there.
3. Assemble $H(\beta^{+}; \rho)$, or $\widetilde{H}$, factor it, and form $\tau$, $\gamma$ and $\nu$
   at $\beta^{+}$. The rule (fs-rule) gives $\Delta\rho$.
4. Set $\beta \leftarrow \beta^{+}$ and $\rho \leftarrow \rho + \Delta\rho$.

$$
(\beta, \rho) \mapsto \left(\beta^{+}, \; \rho + \Delta\rho(\beta^{+}, \rho)\right),
\qquad \beta^{+} = \beta + t \Delta(\beta, \rho).
\tag{loop-sweep}
$$

Step 3 uses $\beta$ and $H$ at the same point, $\beta^{+}$. The data part
$\sum_{a,b} X_a^\top \operatorname{diag}(w \circ N_{\cdot,ab}) X_b$ assembled in step 3 is the
one step 1 of the next sweep needs, because only $S_\lambda$ changes in between. A sweep
therefore costs:

- one evaluation of the family with derivatives, plus value-only evaluations for rejected trial
  points;
- one assembly of the data part, $O(n p^2)$, restricted to the nonzero columns of each $X_a$;
- two Cholesky factorizations, $O(p^3)$;
- triangular solves for the traces, $O(p^2 \sum_j \operatorname{rank} S_j)$.

## Fixed points

$$
(\beta^*, \rho^*) \text{ is fixed by (loop-sweep)} \iff
g(\beta^*; \rho^*) = 0 \text{ and } G(\rho^*) = 0 \text{ at } \beta^* .
\tag{loop-fixed}
$$

The matrix of the step is positive definite, so $\Delta = 0$ exactly when $g = 0$; and
$\Delta\rho = 0$ exactly when $G = 0$, by (fs-rule). If in addition $H(\beta^*; \rho^*) \succ 0$,
then $\beta^* = \hat\beta(\rho^*)$ is a strict local maximizer of $L$, and $\rho^*$ is a zero of
the partial gradient (fs-partial).

## The start

1. **Predictors.** The family supplies $\eta_i^0$. For the location-scale family of ch. 2, every
   observation gets $\mu = $ the mean of $y$ and $\sigma = $ its standard deviation.
2. **Smoothing parameters.** Let
   $A = \sum_{a,b} X_a^\top \operatorname{diag}(w \circ \mathcal{I}_{\cdot,ab}(\eta^0)) X_b$,
   with $N^{+}$ in place of $\mathcal{I}$ when the family has no expected information, and let
   $[A]_{C_j}$ be its principal submatrix on the columns of $S_j$'s block. Then

   $$
   \lambda_j^0 = \frac{\operatorname{tr}\,[A]_{C_j}}{\operatorname{tr} S_j} .
   \tag{loop-rho0}
   $$

   The penalty and the data then carry equal trace on the term's columns, so neither dominates
   any term at the start. The start changes how many sweeps are needed
   and, where $L$ has several local maxima, which one is found. It does not change the fixed
   points.
3. **Coefficients.** One penalized Fisher-scoring step from $\eta^0$, the usual IRLS start
   written for $K$ predictors:

   $$
   \beta^0 = \left(A + S_{\lambda^0}\right)^{-1} \sum_a X_a^\top \Big( w \circ \big(
   \ell_{\cdot,a}(\eta^0) + \textstyle\sum_b \mathcal{I}_{\cdot,ab}(\eta^0) \circ
   (\eta^0_{\cdot,b} - o_{\cdot,b}) \big) \Big).
   \tag{loop-beta0}
   $$

   It maximizes the quadratic model of $L$ about $\eta^0$, whether or not $\eta^0$ is reachable
   as $X\beta + o$.
4. **Settle $\beta$ first.** Steps of ch. 5 at fixed $\rho^0$, until $\delta^2/2 \le
   \varepsilon_\beta$, before the first update of $\rho$. The Fellner–Schall update is derived
   at $\beta = \hat\beta$; starting there keeps an early $\nu_j$ from being an artefact of the
   start.

## Stopping

The loop stops after a sweep when

$$
\tfrac12 \delta^2 \le \varepsilon_\beta
\quad \text{and, for every } j, \quad
\lvert \Delta\rho_j \rvert \le \varepsilon_\rho
\ \text{ or } \ \lvert G_j \rvert \le \varepsilon_V .
\tag{loop-stop}
$$

At exit, a $\rho_j$ that met only the second alternative is at a limit (ch. 6). The loop also
stops, without convergence, on a status from ch. 5 ("singular surrogate", "no ascent step"),
or when its sweep budget is spent ("stalled"). The budget is a resource limit; reaching it
never counts as convergence.

| tolerance | default | unit | reason |
|---|---|---|---|
| $\varepsilon_\beta$ | $10^{-8}$ | nats | well above the resolution of $L$, about $u \lvert L \rvert$; for $\lvert L \rvert \le 10^{7}$ the test is never decided by rounding |
| $\varepsilon_\rho$ | $10^{-5}$ | $\log\lambda$ | the error left in $V$ is second order, $\tfrac12 \lvert \partial^2 V/\partial\rho^2 \rvert (\varepsilon_\rho/(1-\omega))^2$ for an iteration contracting by $\omega$ per sweep: below $10^{-6}$ nats for curvature up to $10$ and $\omega \le 0.95$ |
| $\varepsilon_V$ | $10^{-6}$ | nats | the gain below which a limit is declared (ch. 6) |
| $c$ | $10^{-4}$ | — | Armijo constant (step-armijo) |
| budget | $200$ sweeps | sweeps | a resource limit |

## What is and is not known about convergence

**Locally.** Near a fixed point with $H \succ 0$, the $\beta$ step is a full Newton step (the
Armijo test accepts $t = 1$ there, since $c < \tfrac12$), so
$\beta^{+} - \hat\beta(\rho) = O(\lVert \beta - \hat\beta(\rho) \rVert^2)$. The Jacobian of
(loop-sweep) at the fixed point is therefore block triangular: zero in the $\beta$ block, and in
the $\rho$ block the Jacobian of the reduced map $\rho \mapsto \rho + \Delta\rho(\hat\beta(\rho),
\rho)$. The loop converges locally when the reduced map's spectral radius is below one, and then
at the reduced map's rate, which is linear.

**Globally there is no guarantee.** (loop-sweep) does not ascend a single merit function: the
$\beta$ step increases $L(\cdot\,; \rho)$ at fixed $\rho$, and the $\rho$ step follows the sign
of $V$'s partial gradient. The certificate checks the fixed-point conditions (loop-fixed) at
exit, recomputed from scratch, and that check, not the path, is what "converged" means.

## Checks

- At exit, $g$ and $G$ recomputed from scratch satisfy (loop-stop).
- For the Gaussian family with known scale, $V$ is exact and $G = \nabla V$. The loop's $\rho^*$
  equals the maximizer of $V$ found by a general-purpose optimizer.
- Where $V$ has one maximum, several starts reach the same fixed point.
- (loop-beta0) maximizes the quadratic model: its gradient there is zero.
