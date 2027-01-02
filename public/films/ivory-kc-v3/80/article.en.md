# Two Thermometers, How Many Clues?

From Symmetry to an Inverse Heat Problem

A metal rod gets warmer. Did someone turn up the heater, or did the rod lose heat more slowly? We slid two thermometers 5 cm to the right, keeping them 30 cm apart. The same move had opposite effects on two ways of estimating the answer.

## Two positions, how many clues?

Place your fingers at 35 and 65 cm on a metre rule. Imagine the rule is a uniform rod with a small heater at its centre. Both fingers are equally far from it. If you put thermometers there instead, which would warm up first?

Fold a paper copy of the rule at 50 cm. The marks meet. That is the reflection symmetry we learnt at school. For the **temperatures** to match, one more question matters. Would turning the whole experiment around change any of the physics?

Here the rod starts equally warm throughout. Its ends are insulated. The heater distributes heat symmetrically about the centre, and the cooling coefficient is the same everywhere along the rod. Turning it around leaves the heat equation and its starting conditions unchanged. Ideal probes at those two positions therefore read the same at every instant.

![Temperature traces coincide at 35 and 65 cm on a centrally heated rod. At 40 and 70 cm they separate.](/research-blog/films/ivory-kc-v3/80/figures/en/fig1.svg)

**Figure 1**　A simulation with both inputs changing and no measurement noise. Time is a fraction of the observation period. Temperature is the excess above ambient divided by the initial excess. The two symmetric traces deliberately overlap. Height and colour in the upper profiles show the field at $s=0.75$.

Read vertically at a single instant and you get the same number twice. Follow one curve to the right and you can compare early and late behaviour. Repeating a measurement may reduce noise. Waiting long enough to see a different response may give you a fresh clue.

[An earlier study](https://skckenneth.github.io/research-blog/writing/when-local-precision-hides-the-wrong-source/) asked whether a heat source was on the left or the right. Here the source is at the centre. We want to know **how much the heating strength and the cooling coefficient each changed**.

[Open the temperature field](/research-blog/films/ivory-kc-v3/80/figures/field-en.html) and set the time to 0.75. Check that both probes read 1.2399, then shift the pair 5 cm to the right. Which reading rises? You can also [download all six figures as a PDF](/research-blog/films/ivory-kc-v3/80/figures/Thermometers-en.pdf).

## Do two equations determine two numbers?

Put the thermometers aside. Two numbers add up to 10. Double both numbers and the total becomes 20.

$$
\begin{aligned}
x+y&=10\\
2x+2y&=20
\end{aligned}
$$

Both $(3,7)$ and $(5,5)$ work. So do infinitely many other pairs. Plot the two lines and they coincide. Only one row of coefficients is independent. The matrix has **rank** one.

Keep the first equation and change the second to $x+2y=15$. Subtracting gives $y=5$, so $x=5$. The lines meet at exactly one point. Change 15 to 15.1 and the point only moves to $(4.9,5.1)$.

Now try $x+1.05y=10.25$ for the second equation. We still start at $(5,5)$. Increase the right side by the same 0.1 and eliminate $x$. That leaves $0.05y=0.35$, giving $y=7$ and $x=3$. Each coordinate moved twenty times as far as before.

![Perturbing the second equation moves the crossing from 5,5 to 4.9,5.1 in one case and 3,7 in the other.](/research-blog/films/ivory-kc-v3/80/figures/en/fig2.svg)

**Figure 2**　A geometric illustration. We add 0.1 to the second right-hand side in both systems. The intersection travels further when the lines are almost parallel.

> Coincident lines give many answers. Nearly parallel lines can give a unique answer that moves a long way in response to a small error.

#### Where the factor of twenty comes from

Write the second equation as $x+cy=d$. The determinant of the coefficient matrix is $c-1$. Elimination leaves

$$
(c-1)y=d-10.
$$

For $c\ne 1$, adding $\delta$ to the right side changes $y$ by $\delta/(c-1)$ and $x$ by the opposite amount. Here the first equation and the scaling of both equations are fixed. Multiplying a row by a large number changes the determinant while leaving the line in place. We need comparable units and noise scales before comparing experiments.

## A small error in the reading. How far does the answer move?

Divide the temperature change by the elapsed time to find an average rate. Shrink the time interval and you approach a derivative. This time, hold the clock fixed. What happens to the reading if we turn the heater up a little?

Let $a$ measure how much the heating increases and $b$ how much the cooling weakens. Write the predicted reading at observation $i$ as $U_i(a,b)$. Vary $a$ alone to find one slope and $b$ alone to find another. These are partial derivatives. For small changes,

$$
\Delta U_i \approx
\frac{\partial U_i}{\partial a}\Delta a+
\frac{\partial U_i}{\partial b}\Delta b.
$$

The straight line describes the response **near one candidate answer**. Put the slopes in a matrix $J$, one row per reading. The effect of the heater may take time to become noticeable at a probe, while cooling acts along the entire rod. An early and a late reading at one probe can then give rows pointing in different directions.

With noise, these lines will rarely all meet. Least squares looks for an answer that makes the sum of squared prediction errors as small as possible. To find the easiest change to miss, move a fixed distance in each possible direction in parameter space. Which direction changes the collection of readings least? The **smallest singular value** measures that minimum response.

#### From a circle to a condition number

Collect the unknowns in $\theta$. A small change $v$ alters the readings by approximately $Jv$. Divide reading changes by the noise standard deviation $\sigma$. Measure input changes using the heating and cooling scales 0.6 and 0.2 introduced in Chapter 5. Write the corresponding changes as $\delta f=0.6\,\delta A$ and $\delta q=-0.2\,\delta B$.

$$
\begin{aligned}
v^\top Gv&=\int_0^1\left[\left(\frac{\delta f}{0.6}\right)^2+
 \left(\frac{\delta q}{0.2}\right)^2\right]ds\\
 &=\int_0^1[(\delta A)^2+(\delta B)^2]\,ds .
\end{aligned}
$$

Factor the resulting weight matrix as $G=LL^\top$ to put the directions on comparable scales.

$$
\begin{aligned}
z &=L^\top v,\quad M=JL^{-\top}/\sigma,\\
\sigma_{\min}(M)&=\min_{\|z\|_2=1}\|Mz\|_2.
\end{aligned}
$$

In two dimensions, the matrix maps a unit circle to an ellipse. Its shortest semi-axis gives the minimum above. When the minimum is positive, the ratio of the longest to the shortest semi-axis is the two-norm condition number. The definition works for a vector of 200 readings, so we can use the whole record.

For a continuously differentiable finite-dimensional observation map at an interior point, full column rank lets us pick a square, invertible set of rows. The inverse function theorem then gives local uniqueness. The converse can fail. The slope of $y=x^3$ vanishes at zero, yet only one input produces zero.

## What warms a short piece of the rod?

Pick out a short length of rod. Its temperature depends on heat crossing its ends, heat supplied by the heater and heat lost along its length. When its centre is hotter than both neighbours, heat flows out in both directions.

Write $x$ for distance as a fraction of rod length and $s$ for elapsed time as a fraction of the observation period. The temperature excess above ambient, divided by its initial value, is $u$. It starts at 1. All the quantities in the equation are dimensionless.

$$
u_s=0.04\,u_{xx}-q(s)u+f(s)g(x).
$$

On the left is the rate of warming. On the right are diffusion, cooling and heating. The profile $g(x)$ peaks at the centre. A larger $f$ supplies more heat. For a rod warmer than its surroundings, a smaller $q$ reduces heat loss. The rod can be warmer than the baseline and still be cooling down.

Predicting temperatures from $f,q$ is the forward problem. Hide the heater and cooling records and infer $f,q$ from the two probes. That is the inverse problem. **Identifiability** asks whether different causes can produce exactly the same observations.

#### From conservation of heat to the mirror identity

The rightward heat flux is $j=-0.04\,u_x$. The change in heat stored on $[x,x+\ell]$ is the net inward flux plus the integrated heating and cooling.

$$
\begin{aligned}
\frac{d}{ds}\int_x^{x+\ell}u\,d\xi
 &=j(x,s)-j(x+\ell,s)\\
 &\quad+\int_x^{x+\ell}(fg-qu)\,d\xi.
\end{aligned}
$$

Divide by $\ell$ and let it approach zero. The net influx per unit length tends to $-j_x=0.04u_{xx}$. Our heater, initial state and end conditions are

$$
\begin{aligned}
g(x)&=\exp\!\left[-\frac{(x-0.5)^2}{2(0.1)^2}\right],\\
u(x,0)&=1,\quad u_x(0,s)=u_x(1,s)=0.
\end{aligned}
$$

The ends are insulated, while the rod can still release heat along its length. Since $g(1-x)=g(x)$, the reflected field $u(1-x,s)$ obeys the same equation with the same initial and boundary data. Call the difference between the fields $w$. For sufficiently smooth solutions, multiply the difference equation by $w$ and integrate by parts. Both boundary terms vanish.

$$
\begin{aligned}
\frac12\frac{d}{ds}\|w\|_2^2
 &=-0.04\|w_x\|_2^2-q(s)\|w\|_2^2\\
 &\leq 0.
\end{aligned}
$$

The norms here are over the length of the rod. Since $q$ is nonnegative and the difference starts at zero, its squared norm stays zero. A mirror probe adds no new spatial signal. This argument compares two positions for the same inputs.

#### What the original two sensors measured

[Section 5.4 of the invheat preprint](https://arxiv.org/pdf/2612.41076#page=9) used a midpoint temperature and a weighted integral over the entire rod. The authors’ [Example 20](https://github.com/durdiev15/inverse_pde_solver/blob/f7a5b0e4464793e6ebda3bbc269c10f964b7f5a4/invheat.ipynb) uses a source profile that changes sign. Rerunning that example gave discrete relative two-norm errors of $2.65158\times10^{-4}$ for the cooling coefficient and $6.79512\times10^{-4}$ for the source. Both match the reported values to three significant figures. [See the rerun record](/research-blog/films/ivory-kc-v3/80/example20.json).

The 5% noise test in §5.3 recovered only the cooling coefficient. Our study uses a nonnegative heater and two point thermometers. We measure its errors separately.

## Two unknown amplitudes. Does moving help?

Suppose both changes grow gradually, hold steady and then fade. Call their common shape $h$. It rises linearly from 0 to 1 in the first quarter of the observation period, stays at 1 through the middle half, and falls linearly to 0 in the final quarter. Only two numbers remain to be estimated.

$$
\begin{aligned}
A(s)&=a\,h(s), & B(s)&=b\,h(s),\\
f(s)&=1+0.6A(s), & q(s)&=0.3-0.2B(s).
\end{aligned}
$$

Both $a,b$ lie in $[-1,1]$. Set both to 0.75. At the plateau the heating strength is 1.45 and the cooling coefficient is 0.15. One rises while the other falls. Both changes can raise the temperature relative to baseline.

![Contours of equal temperature misfit in the amplitude plane for two probe placements, with a cross for the truth and a circle for the fit.](/research-blog/films/ivory-kc-v3/80/figures/en/fig3.svg)

**Figure 3**　Both inputs change, with 2% noise and draw 2001. Each point is one pair of candidate amplitudes. Contours show equal root mean squared temperature residuals in the full numerical model. The magnified view compares the fit (○) to the truth (×). The contours carry no confidence level.

Take 100 readings at each of 35 and 65 cm. Repeat at 40 and 70 cm. Each paired run keeps the same heating, cooling, sampling times and two noise sequences. The physical temperatures change with position. Here 2% noise means a standard deviation of 2% of the initial excess above ambient.

**Mean absolute errors with the time shapes specified**

| Positions (cm) | a | b | Fits / runs |
| --- | ---: | ---: | ---: |
| 35 / 65 | 0.19226 | 0.19250 | 30 / 30 |
| 40 / 70 | 0.04522 | 0.04669 | 30 / 30 |
| 50 / 80 | 0.02087 | 0.02269 | 30 / 30 |

The symmetric probes already allow an estimate of both amplitudes. Shift the pair 5 cm to the right and the mean absolute errors in $a$ and $b$ both fall. The response in the weakest direction grows stronger. The two-amplitude condition number falls from 51.3 to 8.5.

![The smallest singular value increases at the measured shifts of 0, 1, 2, 5 and 15 cm in both models.](/research-blog/films/ivory-kc-v3/80/figures/en/fig4.svg)

**Figure 4**　At the truth with both inputs changing, using all sampling times and 2% noise scaling, before regularisation. Compare positions within each model. The two models admit different directions of change. The right panel shows all 14 singular values in the second model.

#### How much does a repeat measurement add?

Let the temperature predicted at either mirror position be $m$. The two noisy readings $y_1,y_2$ have average $\bar y$. Expanding the squares gives

$$
\begin{aligned}
(y_1-m)^2+(y_2-m)^2
 &=2(\bar y-m)^2\\
 &\quad+\tfrac12(y_1-y_2)^2.
\end{aligned}
$$

The last term is independent of the proposed answer. Averaging independent noise of equal variance reduces its standard deviation by a factor of $\sqrt{2}$. Weight the average accordingly and still divide by the original 200 readings to keep the relative penalty strength fixed. Numerical fits can differ slightly because the solver stops at finite tolerance. Across 60 paired checks covering both models, the largest absolute parameter difference was about $6.69\times10^{-6}$.

Using the common score in Chapter 7, one probe at 35 cm averages 0.16767 in this model. The symmetric pair averages 0.16086, and fitting the average gives 0.16086. The single probe has fewer observations and serves as a reference.

[Interactive experiment](/research-blog/writing/two-thermometers/#lab)

## Can we recover the shapes too?

Keep the temperature readings but remove the hint about $h$. Imagine nine equally spaced pins along each curve. The two ends are fixed at zero. We can move the other seven up and down, connecting neighbours by straight lines. The two curves now have 14 unknowns. The original plateau can still be represented exactly.

As before, $A$ controls $f$ and $B$ controls $q$. If we seek the closest match to the temperatures alone, some pins may follow measurement noise. We add **Tikhonov regularisation**, a penalty for sharp changes in the slopes of adjacent segments.

![For the two main placements, each input is shown with its true curve, median fit and pointwise percentile band.](/research-blog/films/ivory-kc-v3/80/figures/en/fig5.svg)

**Figure 5**　Both inputs change, with 2% noise and 30 regularised fits per placement. Shading spans the 10th to 90th percentiles at each time. It describes variation across runs and carries no confidence guarantee for an individual fit. Faint lines are individual runs. Colours in the scaled median error strips saturate at $\pm0.08$. The scores use the full errors.

[Try fitting two curves to the same readings](/research-blog/writing/two-thermometers/#lab)

#### How much bending do we allow?

Let $c$ denote the nine values on one curve. With time spacing $1/8$, the scaled second difference at an interior knot is

$$
D_i c =64(c_{i-1}-2c_i+c_{i+1}).
$$

For two probes, the objective to minimise is

$$
\begin{aligned}
\mathcal L&=\frac1{200}\sum_{j=1}^{200}
 \left(\frac{U_j-y_j}{\sigma}\right)^2\\
 &\quad+\frac{\lambda}{14}\sum_{i=1}^{7}
 [(D_iA)^2+(D_iB)^2].
\end{aligned}
$$

Every free knot lies in $[-1,1]$. For each noise level, separate calibration data tested 11 powers of ten from $10^{-8}$ through $10^2$. We chose the lowest average Chapter 7 score across both main placements. Both levels selected $\lambda=0.001$. The noise-free check uses unit scaling and $\lambda=0$. The first model has no smoothing penalty.

This penalty favours smooth curves. Successful fitting in a finite set of shapes cannot establish uniqueness for arbitrary functions of time.

### A brief dip in heating

In a held-out test, lower $A$ from 0.75 to 0.25 at the midpoint, keeping it at 0.75 on the shoulders at $s=0.375$ and $0.625$. Keep cooling unchanged. Pair each run with a flat plateau and identical noise. Count a dip when the average estimated shoulder value exceeds the centre by more than 0.25.

**Both placements missed all 30 dips.** Neither triggered a false alarm in the 30 flat controls. A smooth reconstruction can erase the very feature we want to find. This result concerns the specified dip, decision threshold, 2% noise and chosen smoothing strength.

[Try the dip test](/research-blog/writing/two-thermometers/#lab)

## Does moving the pair help?

It depends on what can change and how we treat noise. First, give both models a common scale. At the 100 sampling times, compute root mean squared errors for heating and cooling and divide by the prescribed scales.

$$
\begin{aligned}
E_f &= \mathrm{RMSE}(\hat f,f)/0.6,\\
E_q &= \mathrm{RMSE}(\hat q,q)/0.2,\\
S &= \max(E_f,E_q).
\end{aligned}
$$

We want both inputs to be accurate. Take the larger error in each run, then average those scores over 30 runs. Fixing the scales in advance also gives a meaningful error for an input that never changed.

**Both inputs change, 2% noise. Each column averages over runs**

| Model and positions (cm) | E<sub>f</sub> | E<sub>q</sub> | S | RMSE of u | n |
| --- | ---: | ---: | ---: | ---: | ---: |
| Amplitudes · 35 / 65 | 0.15700 | 0.15719 | 0.16086 | 0.01995 | 30 |
| Amplitudes · 40 / 70 | 0.03693 | 0.03812 | 0.04148 | 0.01994 | 30 |
| Amplitudes · 50 / 80 | 0.01704 | 0.01853 | 0.02131 | 0.01994 | 30 |
| Curves · 35 / 65 | 0.06061 | 0.06300 | 0.06468 | 0.01997 | 30 |
| Curves · 40 / 70 | 0.06694 | 0.07268 | 0.07517 | 0.01990 | 30 |
| Curves · 50 / 80 | 0.05223 | 0.06656 | 0.06767 | 0.01986 | 30 |
| Curves, λ=0 · 35 / 65 | 0.29871 | 0.32310 | 0.34116 | 0.01966 | 30 |
| Curves, λ=0 · 40 / 70 | 0.21743 | 0.24496 | 0.25331 | 0.01942 | 30 |

**Two amplitudes.** Moving from 35 and 65 cm to 40 and 70 cm reduced the mean score from 0.16086 to 0.04148. With two curves and no penalty, the same move also reduced the error, from 0.34116 to 0.25331.

**Two curves with the selected penalty.** In the prespecified main comparison, both inputs changing with 2% noise, the mean score rose from 0.06468 to 0.07517. Subtract the symmetric score from the shifted score within each pair. Moving helped in 8 of 30 pairs. The mean difference was **+0.01049**, with a paired 95% bootstrap interval of **[0.00177, 0.01938]**. The interval covers variation from the simulated noise in this setting.

![A 5 cm shift lowers the mean score for amplitudes and unpenalised curves but raises it for regularised curves.](/research-blog/films/ivory-kc-v3/80/figures/en/fig6.svg)

**Figure 6**　Each point represents the difference in score for matched noise. The half-density profiles rise where differences cluster. Negative favours moving right. Each row has 30 complete pairs. Only the comparison with the selected penalty on the curves was primary. The other rows help interpret it.

How can the smallest singular value rise in Figure 4 while the error grows? That figure measures how much the readings respond to a small input change near the truth. Here we score the distance between the truth and a fitted curve after smoothing. Noise, model restrictions and smoothing bias can all affect that distance. The reversal when the penalty is removed tells us to report the fitting rule alongside the probe positions. This comparison alone cannot assign each effect a share.

Two other checks matter. At 0.5% noise, the regularised curve score fell from 0.04371 to 0.04029. At 2% noise with heating alone changing, the mean error in the unchanged cooling input fell from 0.31055 to 0.05707. With cooling alone changing, the corresponding error in heating fell from 0.28521 to 0.05159. These are descriptive comparisons in those specific cases.

#### A closer look at cooling bias and spread after the experiment

For this exploratory check we used both inputs changing, 2% noise and $\lambda=0.001$. Take the signed cooling error $e=(\hat q-q)/0.2$. At each time, average over the 30 draws. Take the root mean square of the 100 resulting averages. After the 5 cm shift, this measure of bias fell from 0.05768 to 0.04984.

Now calculate the standard deviation across draws at each time, using 30 as the variance divisor. The root mean square of the 100 standard deviations rose from 0.02767 to 0.05565. The average fitted curve got closer to the truth while individual fits spread out.

The squares of these two measures sum to the mean square of $e$ over all 3,000 time and draw combinations. This post hoc calculation concerns cooling alone. It cannot directly decompose $S$, which takes the larger of two errors within each draw. [See the breakdown and controls](/research-blog/films/ivory-kc-v3/80/diagnostics.json).

> At the start, the mirror probes drew one temperature curve. Moving them really did reveal different temperatures. To decide how useful those differences are, we have to say what we want to recover and how much we are prepared to assume about its shape.

#### How to check the numbers

Generating the data used 400 spatial intervals and 1,600 time steps. Fitting used 100 intervals and 400 steps. We sampled at $s=0.01,0.02,\ldots,1$. The initial state only sets the starting point. Gaussian noise was independent across probes and times, with zero mean and standard deviation 0.005 or 0.02.

The spatial discretisation uses second differences with reflecting end conditions and a discrete cosine basis. Set $Q(s)=\int_0^s q(r)\,dr$ and $v=e^Qu$ to remove the cooling term. With $N$ spatial intervals the decay rate of mode $k$ is

$$
\rho_k=4(0.04)N^2\sin^2\frac{k\pi}{2N}.
$$

Over a time step $\Delta s$, evaluate $fe^Q$ at the midpoint and integrate the diffusion kernel exactly. Write $g_k$ for the corresponding cosine coefficient of the heating profile. The step is

$$
\begin{aligned}
v_{k,j+1}&\approx e^{-\rho_k\Delta s}v_{k,j}\\
 &\quad +g_k(fe^Q)_{j+1/2}W_k,\\
W_k&=\frac{1-e^{-\rho_k\Delta s}}{\rho_k},
\quad k>0,\\
W_0&=\Delta s.
\end{aligned}
$$

Multiply by $e^{-Q}$ to recover temperature. The bounded least-squares solver uses analytic derivatives of the discrete model. Central differences check the slopes, and a separate matrix exponential checks the constant-coefficient case. Doubling the fitting resolution gave a primary mean difference of +0.01042. Changing the initial guess gave +0.01049.

Calibration used seeds 1001–1010, regular tests 2001–2030, and dip controls 3001–3030. The primary 95% interval used seed 4001 for 10,000 resamples of whole pairs with replacement, taking the 2.5th and 97.5th percentiles of the resampled mean differences. We ran 720 fits at the two main placements, 360 at the additional placement and 120 in the dip test. Including noise-free and method checks gives 1584 recorded fits, with 0 failures. Calibration is separate.

[Fixed settings](/research-blog/films/ivory-kc-v3/80/locked.json) · [Numerical checks](/research-blog/films/ivory-kc-v3/80/preflight.json) · [Individual runs](/research-blog/films/ivory-kc-v3/80/trials.csv) · [Paired summary](/research-blog/films/ivory-kc-v3/80/summary.json) · [Model code](/research-blog/films/ivory-kc-v3/80/model.py.txt)

#### How far do these findings travel?

With a specific boundary control, [Theorem 2.2 of Zhao and colleagues](https://arxiv.org/pdf/1605.04673#page=5) identifies diffusivity and the initial state from one boundary trace. The unknowns differ from ours. [Theorem 2 of Pyatkov and Baranchuk](https://doi.org/10.17516/1997-1397-2021-14-4-463-474) requires a nondegenerate observation matrix, among other conditions. If those conditions fail, the theorem cannot settle uniqueness here.

[Fadale and colleagues](https://doi.org/10.1115/1.2822532) examined how errors and parameter interactions affect sensor placement. We tested specific positions. We cannot name a universally optimal placement, and we did not model probe contact errors, position errors or shared drift.

## References

1. Durdimurod Durdiev, Halim Turdiev & Dilshod Durdiev (2026). [invheat: An Open-Source Python Package for Direct and Inverse Problems in Classical and Fractional Heat Equations](https://arxiv.org/abs/2612.41076v1). § 5.3–5.4, arXiv:2612.41076v1.

2. Zhi-Xue Zhao, Mapundi Kondwani Banda & Bao-Zhu Guo (2016). [Simultaneous Identification of Coefficient and Initial State for One-Dimensional Heat Equation from Boundary Control and Measurement](https://arxiv.org/abs/1605.04673v2). Theorem 2.2, arXiv:1605.04673v2.

3. S. G. Pyatkov & V. A. Baranchuk (2021). [On Some Inverse Parabolic Problems with Pointwise Overdetermination](https://doi.org/10.17516/1997-1397-2021-14-4-463-474). § 2, Theorem 2. Journal of Siberian Federal University. Mathematics & Physics, 14(4), 463–474.

4. T. D. Fadale, A. V. Nenarokomov & A. F. Emery (1995). [Two Approaches to Optimal Sensor Locations](https://doi.org/10.1115/1.2822532). Journal of Heat Transfer, 117(2), 373–379.
