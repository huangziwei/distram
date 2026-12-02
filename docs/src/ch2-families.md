# 2. Families

## What the engine asks of a family

At observation $i$ and a point $\eta_i \in \mathbb{R}^K$, a family returns:

- $\ell_i(\eta_i) \in [-\infty, \infty)$;
- the first derivatives $\ell_{i,a}$ and the second derivatives $\ell_{i,ab}$, packed as in
  ch. 0;
- the third derivatives $\ell_{i,abc}$, only when the exact gradient of $V$ is wanted;
- optionally, the expected information $\mathcal{I}_i$, a positive semi-definite $K \times K$
  matrix;
- a starting point $\eta_i^0$ (ch. 7).

The derivatives are those of the unweighted $\ell_i$; the engine applies $w_i$. They are asked
for only where $\ell_i > -\infty$, because the line search of ch. 5 rejects a trial point on its
value before any derivative is needed.

Nothing in this contract depends on how the engine uses it. The same arrays serve the Newton
step, the Fellner–Schall update and the certificate. A family that supplies third derivatives
gains the exact gradient of ch. 8, and one that does not loses nothing else.

## Distribution and links

Most families are a distribution with parameters $\theta = (\theta_1, \dots, \theta_K)$, each
tied to one predictor by an inverse link, $\theta_a = h_a(\eta_a)$, where $h_a$ is smooth with
$h_a' \ne 0$. Then $\ell_i(\eta) = f_i(h_1(\eta_1), \dots, h_K(\eta_K))$, where $f_i$ is the log
density of $y_i$. Write $f_{i,a}$, $f_{i,ab}$ and $f_{i,abc}$ for the derivatives of $f_i$ in
$\theta$ at $\theta = h(\eta)$. Each $h_a$ depends on $\eta_a$ alone, so
$\partial h_a' / \partial \eta_b = [a = b] \, h_a''$, and differentiating three times gives:

$$
\ell_{i,a} = f_{i,a} \, h_a'
\tag{family-chain-1}
$$

$$
\ell_{i,ab} = f_{i,ab} \, h_a' h_b' + [a = b] \, f_{i,a} \, h_a''
\tag{family-chain-2}
$$

$$
\begin{aligned}
\ell_{i,abc} = {} & f_{i,abc} \, h_a' h_b' h_c'
+ [a = b] \, f_{i,ac} \, h_a'' h_c' + [a = c] \, f_{i,ab} \, h_a'' h_b' \\
& + [b = c] \, f_{i,ab} \, h_a' h_b'' + [a = b = c] \, f_{i,a} \, h_a'''
\end{aligned}
\tag{family-chain-3}
$$

This is the diagonal case of Faà di Bruno's formula. With $a = b = c$ it reduces to the
one-variable rule $f''' h'^3 + 3 f'' h' h'' + f' h'''$.

Under the model the score has mean zero, $E[f_{i,a}] = 0$, and
$E[-f_{i,ab}] = \mathcal{I}^\theta_{i,ab}$. Taking expectations of (family-chain-2) gives the
expected information in $\eta$:

$$
\mathcal{I}_{i,ab} = h_a' \, \mathcal{I}^\theta_{i,ab} \, h_b'.
\tag{family-fisher}
$$

It is positive semi-definite, and positive definite whenever $\mathcal{I}^\theta_i$ is, because
every $h_a' \ne 0$.

A family whose parameters are not tied one-to-one to predictors (a multinomial with a softmax,
or a projected normal with two Cartesian predictors) writes the derivatives in $\eta$ directly.
The links are the family's choice; the engine composes whichever it is given.

| inverse link | $h(\eta)$ | $h'$ | $h''$ | $h'''$ |
|---|---|---|---|---|
| identity | $\eta$ | $1$ | $0$ | $0$ |
| log | $e^\eta$ | $e^\eta$ | $e^\eta$ | $e^\eta$ |
| log, lower bound $b$ | $b + e^\eta$ | $e^\eta$ | $e^\eta$ | $e^\eta$ |
| logit | $1/(1 + e^{-\eta})$ | $h(1 - h)$ | $h'(1 - 2h)$ | $h'(1 - 6h + 6h^2)$ |

## The first two families

**Gaussian with known scale** ($K = 1$, identity link):

$$
\ell_i = -\tfrac12 \log(2\pi\sigma^2) - \frac{(y_i - \eta_i)^2}{2\sigma^2}, \quad
\ell_{i,1} = \frac{y_i - \eta_i}{\sigma^2}, \quad
\ell_{i,11} = -\frac{1}{\sigma^2}, \quad
\ell_{i,111} = 0, \quad
\mathcal{I}_i = \frac{1}{\sigma^2}.
\tag{family-gaussian}
$$

The observed and expected information coincide and do not depend on $\beta$, so $L$ is
quadratic. This is the exact case of ch. 1 and ch. 6.

**Gaussian location-scale** ($K = 2$). The parameters are $\theta = (\mu, \sigma)$, with
$f = -\log\sigma - \tfrac12 \log 2\pi - r^2/(2\sigma^2)$ and $r = y - \mu$:

$$
\begin{aligned}
f_\mu &= r/\sigma^2, & f_\sigma &= -1/\sigma + r^2/\sigma^3, \\
f_{\mu\mu} &= -1/\sigma^2, & f_{\mu\sigma} &= -2r/\sigma^3, \qquad
f_{\sigma\sigma} = 1/\sigma^2 - 3r^2/\sigma^4, \\
f_{\mu\mu\mu} &= 0, & f_{\mu\mu\sigma} &= 2/\sigma^3, \qquad
f_{\mu\sigma\sigma} = 6r/\sigma^4, \qquad
f_{\sigma\sigma\sigma} = -2/\sigma^3 + 12 r^2/\sigma^5,
\end{aligned}
\tag{family-gaulss-theta}
$$

$$
\mathcal{I}^\theta = \operatorname{diag}\!\left(1/\sigma^2, \; 2/\sigma^2\right).
\tag{family-gaulss-fisher}
$$

The links are $\mu = \eta_1$ (identity) and $\sigma = b + e^{\eta_2}$ (log with lower bound
$b \ge 0$). With $b = 0.01$ this is mgcv's `gaulss`, whose `logb` link is written on
$\tau = 1/\sigma$ as $\tau = 1/(b + e^{\eta_2})$. In $\eta$, by (family-fisher),
$\mathcal{I} = \operatorname{diag}\!\left(1/\sigma^2, \; 2(\sigma - b)^2/\sigma^2\right)$.

Each observation's own observed information is indefinite. With $b = 0$, (family-chain-2) gives

$$
N_i = \begin{pmatrix} 1/\sigma^2 & 2 r_i/\sigma^2 \\ 2 r_i/\sigma^2 & 2 r_i^2/\sigma^2 \end{pmatrix},
\qquad \det N_i = -\frac{2 r_i^2}{\sigma^4},
$$

which is negative whenever $r_i \ne 0$. Whether $H$ is positive definite is therefore a property
of the weighted sum over observations, never of a single term (ch. 5).

## Checks

- (family-chain-1): central differences of $\ell$ in $\eta$. (family-chain-2): central
  differences of (family-chain-1). (family-chain-3): central differences of (family-chain-2).
  All at random points, for every distribution and every link.
- The third-derivative array is symmetric under every permutation of $(a, b, c)$.
- (family-gaulss-fisher) and every other expected information: equal to
  $E[\nabla_\theta f \, \nabla_\theta f^\top]$ computed by quadrature over $y$.
- $\det N_i < 0$ for the location-scale family with $b = 0$ and $r_i \ne 0$.
- The packing index maps of ch. 0 round-trip.
