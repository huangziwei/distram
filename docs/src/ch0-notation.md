# 0. Notation

## Symbols and identifiers

Code spells each symbol the same way in both implementations.

| symbol | meaning | identifier |
|---|---|---|
| $n$ | number of observations, indexed by $i$ | `n_obs` |
| $K$ | number of linear predictors, indexed by $a, b, c$ | `n_lp` |
| $p$ | number of coefficients | `n_coef` |
| $m$ | number of penalties, indexed by $j, k$ | `n_pen` |
| $\beta \in \mathbb{R}^p$ | coefficients | `beta` |
| $X_a \in \mathbb{R}^{n \times p}$ | design of predictor $a$; its row $i$ is $x_{ia}^\top$ | `x[a]` |
| $o_{ia}$ | offset | `offset` |
| $\eta_{ia}$ | linear predictor | `eta` |
| $w_i \ge 0$ | prior weight | `weight` |
| $\ell_i$ | log-likelihood of observation $i$ | `ll` |
| $\ell_{i,a}$, $\ell_{i,ab}$, $\ell_{i,abc}$ | its derivatives in $\eta_i$ | `ll_d1`, `ll_d2`, `ll_d3` |
| $N_i$ | observed information in $\eta_i$, the matrix $-[\ell_{i,ab}]$ | `info` |
| $\mathcal{I}_i$ | expected information in $\eta_i$ | `fisher` |
| $\theta_{ia} = h_a(\eta_{ia})$ | distribution parameter and inverse link | `theta`, `link` |
| $f_i(\theta_i)$ | log density of $y_i$ in its parameters | `logpdf` |
| $S_j$ | penalty matrix | `s[j]` |
| $\lambda_j = e^{\rho_j}$ | smoothing parameter and its logarithm | `lambda`, `rho` |
| $S_\lambda$ | total penalty $\sum_j \lambda_j S_j$ | `s_lambda` |
| $L$ | penalized log-likelihood | `pll` |
| $g$ | gradient of $L$ in $\beta$ | `grad` |
| $H$ | minus the Hessian of $L$ in $\beta$ | `hess` |
| $\hat\beta$ | maximizer of $L$ | `beta_hat` |
| $V$ | Laplace approximate marginal likelihood | `laml` |
| $r$, $M_p$ | rank of $S_\lambda$, dimension of its null space | `rank`, `null_dim` |
| $\delta^2$ | Newton decrement | `decrement` |
| $\tau_j$, $\gamma_j$, $\nu_j$ | prior trace, posterior trace, penalty value (ch. 6) | `tau`, `gamma`, `nu` |
| $G_j$ | partial gradient of $V$ (ch. 6) | `partial_grad` |

## Matrices

- $A \succeq B$ means $A - B$ is positive semi-definite, and $A \succ B$ that it is positive
  definite.
- For a symmetric positive semi-definite $M$: $M^+$ is its Moore–Penrose pseudo-inverse, and
  $\lvert M\rvert_+$ is its pseudo-determinant, the product of its positive eigenvalues.
- $\operatorname{diag}(v)$ is the diagonal matrix with diagonal $v$; $u \circ v$ is the
  elementwise product.
- $[P]$ is $1$ when the statement $P$ is true and $0$ otherwise. For example $[a = b]$ is the
  Kronecker delta.
- $u = 2^{-53}$ is the unit roundoff of IEEE double precision.

## Signs

- $\ell$ and $L$ are log-likelihoods, and distram maximizes them.
- $H = -\nabla^2_\beta L$, which is positive definite at a regular maximum.
- $N_i = -\nabla^2_{\eta_i} \ell_i$ is the observed information of one observation.
- $V$ is maximized over $\rho$. mgcv reports $-V$ as the REML score of general families.

## Packed derivative arrays

Per observation, the derivatives of $\ell_i$ in $\eta_i$ are stored as follows.

- First: $\ell_{i,a}$ for $a = 1, \dots, K$.
- Second: $\ell_{i,ab}$ for $a \le b$ in the order
  $(1,1), (1,2), \dots, (1,K), (2,2), \dots, (K,K)$. That is $K(K+1)/2$ values; with
  0-based indices, the pair $(a, b)$ sits at position $aK - a(a-1)/2 + (b - a)$.
- Third: $\ell_{i,abc}$ for $a \le b \le c$ in lexicographic order. That is
  $K(K+1)(K+2)/6$ values, and the code enumerates the index map once.

These are mgcv's orders, so families written for mgcv's general-family interface can be read
without reordering.
