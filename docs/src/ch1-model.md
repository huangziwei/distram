# 1. Model and objective

## The model

Observation $i$ has $K$ linear predictors:

$$
\eta_{ia} = x_{ia}^\top \beta + o_{ia}, \qquad a = 1, \dots, K.
\tag{model-eta}
$$

Usually each predictor has columns of its own, with $X_a$ zero elsewhere. Nothing below assumes
this, so predictors may share columns.

The log-likelihood is a weighted sum over observations:

$$
\ell(\beta) = \sum_{i=1}^{n} w_i \, \ell_i(\eta_{i1}, \dots, \eta_{iK}).
\tag{model-loglik}
$$

$\ell_i$ takes values in $[-\infty, \infty)$ and equals $-\infty$ off the support of the
distribution (ch. 2). A weight $w_i = 0$ removes observation $i$.

The penalty is a sum of fixed matrices scaled by smoothing parameters:

$$
S_\lambda = \sum_{j=1}^{m} \lambda_j S_j, \qquad \lambda_j = e^{\rho_j}.
\tag{model-penalty}
$$

Each $S_j$ is symmetric positive semi-definite and acts on the columns of one term; ch. 3 groups
the penalties into blocks. Working in $\rho$ keeps every $\lambda_j$ in $(0, \infty)$ without
constraints; the limits $\rho_j \to \pm\infty$ are treated as limits (ch. 6).

The penalized log-likelihood is

$$
L(\beta; \rho) = \ell(\beta) - \tfrac{1}{2} \beta^\top S_\lambda \beta,
\tag{model-pll}
$$

with maximizer $\hat\beta(\rho)$, and $H = -\nabla^2_\beta L$ evaluated at $\hat\beta$.

## The criterion

Read the penalty as a prior. Given $\rho$, $\beta$ has the improper density

$$
\pi(\beta \mid \rho) = (2\pi)^{-r/2} \, \lvert S_\lambda \rvert_+^{1/2}
\exp\!\left(-\tfrac{1}{2} \beta^\top S_\lambda \beta\right),
$$

which is Gaussian with precision $S_\lambda$ on the range of $S_\lambda$ and flat on its null
space. The rank $r$ of $S_\lambda$ does not depend on $\rho$ (penalty-null). The marginal
likelihood of $\rho$ is

$$
\int e^{\ell(\beta)} \, \pi(\beta \mid \rho) \, d\beta
= (2\pi)^{-r/2} \, \lvert S_\lambda \rvert_+^{1/2} \int e^{L(\beta;\rho)} \, d\beta .
$$

Expand $L$ to second order about $\hat\beta$, where its gradient vanishes:
$L(\beta) \approx L(\hat\beta) - \tfrac12 (\beta - \hat\beta)^\top H (\beta - \hat\beta)$.
Then $\int e^{L} \, d\beta \approx e^{L(\hat\beta)} (2\pi)^{p/2} \lvert H \rvert^{-1/2}$, and
taking logarithms gives

$$
V(\rho) = L(\hat\beta; \rho) + \tfrac{1}{2} \log \lvert S_\lambda \rvert_+
- \tfrac{1}{2} \log \lvert H \rvert + \tfrac{M_p}{2} \log 2\pi,
\qquad M_p = p - r.
\tag{model-laml}
$$

distram maximizes $V$ over $\rho$. mgcv uses the same criterion for general families and reports
$-V$ as its REML score, so the two can be compared at equal $\rho$.

When $L$ is quadratic in $\beta$ (a Gaussian likelihood, identity links, a known scale) the
expansion is exact, and $V$ is the log marginal likelihood itself. It then equals the integrated
likelihood of the mixed-model form of the model. Let $U_0$ and $U_r$ be orthonormal bases of
the null space and the range of $S_\lambda$. Write $F = X U_0$ and $Z = X U_r$, put
$\Sigma = \sigma^2 I + Z (U_r^\top S_\lambda U_r)^{-1} Z^\top$, and put
$P = \Sigma^{-1} - \Sigma^{-1} F (F^\top \Sigma^{-1} F)^{-1} F^\top \Sigma^{-1}$. Then

$$
V = -\tfrac{1}{2} \left[ \log \lvert \Sigma \rvert + \log \lvert F^\top \Sigma^{-1} F \rvert
+ y^\top P y + (n - M_p) \log 2\pi \right].
\tag{model-mixed}
$$

Here the null-space coefficients are fixed effects with a flat prior and the range coefficients
are Gaussian random effects. The two routes to $V$ share nothing but the data, which is what
makes the identity a check.

$V$ is unchanged by an orthogonal change of basis, $X_a \to X_a Q$ and $S_j \to Q^\top S_j Q$
with $Q^\top Q = I$: the values of $L$ do not change, and neither do $\lvert S_\lambda \rvert_+$
or $\lvert H \rvert$.

## Checks

- (model-laml) equals (model-mixed) for a Gaussian likelihood with identity link and known
  scale, with a penalty that has a null space ($M_p > 0$), to rounding.
- (model-laml) is invariant under a random orthogonal $Q$, to rounding.
