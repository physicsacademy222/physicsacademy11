$ErrorActionPreference = 'Stop'
$utf8NoBom = [System.Text.UTF8Encoding]::new($false)
$rq = [char]0x2019

$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$rootDir = Split-Path -Parent $scriptDir
$outPublicJson = Join-Path $rootDir 'data\cuet-pg-2027-mock1.json'
$outPublicJs   = Join-Path $rootDir 'js\cuet-pg-2027-mock1.js'
$outKeysJson   = Join-Path $rootDir 'data\cuet-pg-2027-mock1-keys.json'
$outKeysJs     = Join-Path $rootDir 'js\cuet-pg-2027-mock1-keys.js'

New-Item -ItemType Directory -Force -Path (Split-Path $outPublicJson), (Split-Path $outPublicJs) | Out-Null

$optLetters = @('a','b','c','d')
$publicQuestions = [System.Collections.Generic.List[object]]::new()
$keysMap = [ordered]@{}

function Add-CuetQ {
  param(
    [int]$Num,
    [string]$Question,
    [string[]]$Options,
    [string]$AnsLetter,
    [string]$Justification
  )
  if ($Options.Count -ne 4) { throw "Q$Num must have 4 options" }
  $ansIdx = $optLetters.IndexOf($AnsLetter.ToLower())
  if ($ansIdx -lt 0) { throw "Q$Num invalid option letter '$AnsLetter'" }
  if ([string]::IsNullOrWhiteSpace($Justification)) { throw "Q$Num missing justification" }

  $qId = "cuet-pg-2027-mock1-q$Num"
  $optIds = @('a','b','c','d' | ForEach-Object { "$qId-$_" })

  $publicQuestions.Add([ordered]@{
    id           = $qId
    questionId   = $qId
    number       = $Num
    part         = 'Physics'
    section      = 'Physics'
    subj         = 'Physics (SCQP24)'
    type         = 'MCQ'
    marks        = 4
    negMarks     = 1
    marksDisplay = '+4.00 / -1.00'
    question     = $Question
    options      = $Options
    optionIds    = $optIds
  })

  $keysMap[$qId] = [ordered]@{
    questionId      = $qId
    number          = $Num
    correctIndex    = $ansIdx
    correctOptionId = $optIds[$ansIdx]
    correctLabel    = "($($optLetters[$ansIdx]))"
    justification   = $Justification
  }
}

# Q1 - Q10
Add-CuetQ 1 `
  'A temperature field is given by \(T(x,y,z)=xy+yz+zx\). At \((1,2,0)\), which unit vector points in the direction of the fastest increase in temperature?' `
  @('\(\dfrac{\hat i+2\hat j+3\hat k}{\sqrt{14}}\)', '\(\dfrac{2\hat i+\hat j+3\hat k}{\sqrt{14}}\)', '\(\dfrac{2\hat i+\hat j}{\sqrt5}\)', '\(\dfrac{\hat i+\hat j+\hat k}{\sqrt3}\)') 'b' `
  'The direction of fastest increase is along \(\nabla T = (y+z)\hat i + (x+z)\hat j + (y+x)\hat k\). At \((1,2,0)\), \(\nabla T = 2\hat i+\hat j+3\hat k\) with magnitude \(\sqrt{2^2+1^2+3^2}=\sqrt{14}\), giving the unit vector \(\dfrac{2\hat i+\hat j+3\hat k}{\sqrt{14}}\).'

Add-CuetQ 2 `
  'Let \(u=x+y\) and \(v=x-y\). A region in the \(uv\)-plane occupies the rectangle \(0\le u\le4,\ 0\le v\le2\). What is its area in the \(xy\)-plane?' `
  @('\(2\)', '\(8\)', '\(16\)', '\(4\)') 'd' `
  'The Jacobian \(\left|\dfrac{\partial(u,v)}{\partial(x,y)}\right| = \left|\det\begin{pmatrix}1 & 1\\ 1 & -1\end{pmatrix}\right| = 2\), so \(dx\,dy = \frac{1}{2}\,du\,dv\). Integrating over the \(4\times 2\) rectangle gives \(\text{Area}=\frac{1}{2}(4\times 2)=4\).'

Add-CuetQ 3 `
  'A function satisfies \(\dfrac{dy}{dx}+\dfrac{2y}{x}=x\) for \(x>0\), with \(y(1)=0\). What is \(y(2)\)?' `
  @('\(\dfrac{15}{16}\)', '\(\dfrac34\)', '\(\dfrac{15}{8}\)', '\(\dfrac54\)') 'a' `
  'Using the integrating factor \(e^{\int (2/x)\,dx}=x^2\), \(\dfrac{d}{dx}(x^2 y)=x^3\), which integrates to \(x^2 y=\frac{x^4}{4}+C\). Applying \(y(1)=0\) gives \(C=-\frac{1}{4}\). At \(x=2\), \(4y(2)=4-\frac{1}{4}=\frac{15}{4}\), so \(y(2)=\frac{15}{16}\).'

Add-CuetQ 4 `
  'Which is a particular solution of \(\dfrac{d^2y}{dx^2}+4y=\sin(2x)\)?' `
  @('\(\dfrac{x}{4}\sin(2x)\)', '\(\dfrac{x}{4}\cos(2x)\)', '\(-\dfrac{x}{4}\cos(2x)\)', '\(-\dfrac14\sin(2x)\)') 'c' `
  'Because \(\sin(2x)\) is a homogeneous solution of \(y''''+4y=0\), try \(y_p = x(A\cos 2x + B\sin 2x)\). Differentiating twice gives \(y_p''''+4y_p = -4A\sin(2x)+4B\cos(2x) = \sin(2x)\), yielding \(A=-\frac{1}{4},\ B=0\), hence \(y_p=-\dfrac{x}{4}\cos(2x)\).'

Add-CuetQ 5 `
  'A \(2\times2\) matrix \(M\) has trace \(5\) and determinant \(6\). If \(I\) is the identity matrix, what is \(\det(M^{-1}+I)\)?' `
  @('\(1\)', '\(2\)', '\(\dfrac56\)', '\(\dfrac{11}{6}\)') 'b' `
  'The eigenvalues satisfy \(\lambda^2-5\lambda+6=0\), so \(\lambda_1=2\) and \(\lambda_2=3\). Thus \(M^{-1}+I\) has eigenvalues \(\frac{1}{2}+1=\frac{3}{2}\) and \(\frac{1}{3}+1=\frac{4}{3}\), and its determinant is \(\frac{3}{2}\times\frac{4}{3}=2\).'

Add-CuetQ 6 `
  'For \(z=\dfrac{1+i\sqrt3}{1-i}\), what is the principal argument of \(z\) in the interval \((-\pi,\pi]\)?' `
  @('\(\dfrac{\pi}{12}\)', '\(-\dfrac{7\pi}{12}\)', '\(\dfrac{5\pi}{12}\)', '\(\dfrac{7\pi}{12}\)') 'd' `
  'We have \(\arg(1+i\sqrt{3})=\frac{\pi}{3}\) and \(\arg(1-i)=-\frac{\pi}{4}\). Hence \(\arg z = \frac{\pi}{3}-\left(-\frac{\pi}{4}\right)=\frac{7\pi}{12}\), which lies inside \((-\pi,\pi]\).'

Add-CuetQ 7 `
  'The vector field \(\vec F=x\hat i+2y\hat j+3z\hat k\) is defined throughout a sphere of radius \(R\). What is the total outward flux through the sphere?' `
  @('\(8\pi R^3\)', '\(6\pi R^2\)', '\(4\pi R^3\)', '\(24\pi R^2\)') 'a' `
  'By the divergence theorem, \(\Phi = \iiint_V (\nabla\cdot\vec F)\,dV\) with \(\nabla\cdot\vec F = 1+2+3=6\). Multiplying by the sphere volume \(\frac{4}{3}\pi R^3\) gives \(\Phi = 6\times\frac{4}{3}\pi R^3 = 8\pi R^3\).'

Add-CuetQ 8 `
  @'
An integrable periodic function satisfies \(f(-x)=-f(x)\) and has period \(2L\). Which statements about its Fourier series on \([-L,L]\) are correct?

(A) Its constant coefficient vanishes.
(B) All its cosine coefficients vanish.
(C) Every sine coefficient must be nonzero.
(D) Its integral over \([-L,L]\) vanishes.
'@.Trim() `
  @('A and C only', 'B, C and D only', 'A, B and D only', 'A, B, C and D') 'c' `
  'For an odd function on symmetric interval \([-L,L]\), \(\int_{-L}^L f(x)\,dx=0\), so statement (D) and constant term \(a_0=0\) (A) hold, and \(f(x)\cos(n\pi x/L)\) is odd so all \(a_n=0\) (B). However, individual sine coefficients \(b_n\) can vanish (for instance, \(f(x)=\sin(\pi x/L)\) has \(b_2=0\)), making (C) false.'

Add-CuetQ 9 `
  @'
Match each mathematical operation in List I with its result in List II.

| List I | List II |
|---|---|
| A. \(\nabla\cdot(\nabla\times\vec F)\), for smooth \(\vec F\) | I. \(6\) |
| B. \(\nabla^2(x^2+y^2+z^2)\) | II. \(2x\) |
| C. \(\partial(x^2y)/\partial y\) | III. \(0\) |
| D. \(d(x^2)/dx\) | IV. \(x^2\) |
'@.Trim() `
  @('A–I, B–III, C–IV, D–II', 'A–III, B–I, C–IV, D–II', 'A–III, B–II, C–I, D–IV', 'A–IV, B–I, C–II, D–III') 'b' `
  'Div of a curl vanishes: A \(\to\) III (\(0\)); Laplacian \(\nabla^2(x^2+y^2+z^2)=2+2+2=6\): B \(\to\) I; \(\partial(x^2 y)/\partial y = x^2\): C \(\to\) IV; \(d(x^2)/dx=2x\): D \(\to\) II. Hence A–III, B–I, C–IV, D–II.'

Add-CuetQ 10 `
  'A triangular path \(C\) with vertices \((0,0)\), \((2,0)\), and \((0,3)\) is traversed counterclockwise. What is \(\displaystyle\oint_C(-y\,dx+x\,dy)\)?' `
  @('\(3\)', '\(12\)', '\(-6\)', '\(6\)') 'd' `
  'By Green''s theorem, \(\oint_C(-y\,dx+x\,dy)=\iint_R\left(\frac{\partial x}{\partial x}-\frac{\partial(-y)}{\partial y}\right)dA = 2\,\text{Area}(R)\). The triangle has area \(\frac{1}{2}(2)(3)=3\), so the integral equals \(2\times 3=6\).'

# Q11 - Q20
Add-CuetQ 11 `
  'A function satisfies \(dU=(2xy+3)\,dx+(x^2+4y)\,dy\). If \(U(0,0)=0\), what is \(U(1,2)\)?' `
  @('\(13\)', '\(9\)', '\(11\)', '\(15\)') 'a' `
  'Since \(\frac{\partial}{\partial y}(2xy+3)=2x=\frac{\partial}{\partial x}(x^2+4y)\), \(dU\) is exact with potential \(U(x,y)=x^2 y+3x+2y^2\). Evaluating at \((1,2)\) gives \(1^2(2)+3(1)+2(2^2)=2+3+8=13\).'

Add-CuetQ 12 `
  'A bead moves radially outward at \(0.50\,\mathrm{m\,s^{-1}}\) relative to a horizontal disc rotating anticlockwise at \(4\,\mathrm{rad\,s^{-1}}\), as viewed from above. What is its Coriolis acceleration in the rotating frame?' `
  @('\(2\,\mathrm{m\,s^{-2}}\), tangentially anticlockwise', '\(4\,\mathrm{m\,s^{-2}}\), radially outward', '\(4\,\mathrm{m\,s^{-2}}\), tangentially clockwise', '\(2\,\mathrm{m\,s^{-2}}\), tangentially clockwise') 'c' `
  'With \(\vec\omega = +4\,\hat k\,\mathrm{rad\,s^{-1}}\) and \(\vec v_r = 0.50\,\hat r\,\mathrm{m\,s^{-1}}\), the Coriolis acceleration is \(\vec a_c = -2(\vec\omega\times\vec v_r) = -2(4\times 0.50)\,(\hat k\times\hat r) = -4\,\hat\phi\,\mathrm{m\,s^{-2}}\), which is \(4\,\mathrm{m\,s^{-2}}\) tangentially clockwise.'

Add-CuetQ 13 `
  ('A satellite{0}s nearest and farthest distances from a planet{0}s centre are \(2R\) and \(5R\). What is the ratio of its kinetic energy at the nearest point to its kinetic energy at the farthest point?' -f $rq) `
  @('\(\dfrac52\)', '\(\dfrac{25}{4}\)', '\(\dfrac4{25}\)', '\(\sqrt{\dfrac52}\)') 'b' `
  'At the nearest and farthest points, velocity is perpendicular to the radius vector, so angular momentum conservation gives \(r_1 v_1 = r_2 v_2\). Therefore \(\frac{K_1}{K_2} = \left(\frac{v_1}{v_2}\right)^2 = \left(\frac{r_2}{r_1}\right)^2 = \left(\frac{5R}{2R}\right)^2 = \frac{25}{4}\). '

Add-CuetQ 14 `
  'A particle of mass \(m\) moves in the potential \(U(x)=ax^4-bx^2\), where \(a,b>0\). What is the angular frequency of small oscillations about either stable equilibrium point?' `
  @('\(\sqrt{\dfrac bm}\)', '\(\sqrt{\dfrac{2b}{m}}\)', '\(\sqrt{\dfrac{8b}{m}}\)', '\(2\sqrt{\dfrac bm}\)') 'd' `
  'At stable equilibrium, \(U''(x)=4ax^3-2bx=0\) with \(x_0\neq 0\), giving \(x_0^2=\frac{b}{2a}\). The second derivative is \(U''''(x_0)=12ax_0^2-2b=6b-2b=4b\), so \(\omega=\sqrt{\frac{U''''(x_0)}{m}}=\sqrt{\frac{4b}{m}}=2\sqrt{\frac{b}{m}}\).'

Add-CuetQ 15 `
  'A body of mass \(m\) moving at speed \(u\) collides head-on and elastically with a stationary body of mass \(3m\). What fraction of the initial kinetic energy is transferred to the heavier body?' `
  @('\(\dfrac34\)', '\(\dfrac14\)', '\(\dfrac12\)', '\(\dfrac3{16}\)') 'a' `
  'In a 1D elastic collision with a stationary target of mass \(m_2=3m\), the target speed is \(v_2 = \frac{2m}{m+3m}u = \frac{u}{2}\). Thus the kinetic energy transferred is \(K_2 = \frac{1}{2}(3m)\left(\frac{u}{2}\right)^2 = \frac{3}{4}\left(\frac{1}{2}mu^2\right)\), so the fraction is \(\frac{3}{4}\). '

Add-CuetQ 16 `
  'A uniform thin disc has mass \(M\) and radius \(R\). What is its moment of inertia about a tangent lying in its own plane?' `
  @('\(\dfrac32MR^2\)', '\(\dfrac34MR^2\)', '\(\dfrac54MR^2\)', '\(2MR^2\)') 'c' `
  'The moment of inertia about an in-plane diameter is \(I_{\mathrm{diam}}=\frac{1}{4}MR^2\). Using the parallel-axis theorem shifted by \(R\) in the same plane gives \(I = \frac{1}{4}MR^2 + MR^2 = \frac{5}{4}MR^2\).'

Add-CuetQ 17 `
  'Three point masses \(m,2m,3m\) are located at \((0,0)\), \((3a,0)\), and \((0,2a)\), respectively. Where is their centre of mass?' `
  @('\((a,2a)\)', '\((a,a)\)', '\((2a,a)\)', '\((a/2,a)\)') 'b' `
  'Total mass is \(m+2m+3m=6m\). The centre-of-mass coordinates are \(x_{\mathrm{cm}}=\frac{m(0)+2m(3a)+3m(0)}{6m}=a\) and \(y_{\mathrm{cm}}=\frac{m(0)+2m(0)+3m(2a)}{6m}=a\), giving \((a,a)\).'

Add-CuetQ 18 `
  'Water of density \(\rho\) flows steadily through a horizontal pipe whose radius decreases from \(2r\) to \(r\). If its speed in the wider section is \(v\), what is \(P_{\mathrm{wide}}-P_{\mathrm{narrow}}\)? Assume incompressible, nonviscous flow.' `
  @('\(\dfrac32\rho v^2\)', '\(3\rho v^2\)', '\(\dfrac{15}{8}\rho v^2\)', '\(\dfrac{15}{2}\rho v^2\)') 'd' `
  'By continuity \(A_1 v_1 = A_2 v_2\), halving the radius quarters the area and multiplies speed by \(4\), so \(v_{\mathrm{narrow}}=4v\). Bernoulli''s equation on a horizontal pipe gives \(P_{\mathrm{wide}}-P_{\mathrm{narrow}}=\frac{1}{2}\rho\left((4v)^2-v^2\right)=\frac{15}{2}\rho v^2\).'

Add-CuetQ 19 `
  'A rocket expels exhaust backward at constant speed \(u\) relative to the rocket. External forces are negligible. If its mass decreases from \(M\) to \(M/4\), what is its increase in speed?' `
  @('\(u\ln4\)', '\(\dfrac{3u}{4}\)', '\(4u\)', '\(u\ln(4/3)\)') 'a' `
  'By the Tsiolkovsky rocket equation in free space, \(\Delta v = u\ln\left(\frac{M_i}{M_f}\right) = u\ln\left(\frac{M}{M/4}\right) = u\ln 4\).'

Add-CuetQ 20 `
  @'
Consider the following assertion and reason.

**Assertion (A).** A particle moving under a central force sweeps out equal areas in equal times about the force centre.
**Reason (R).** The torque of a central force about the force centre is zero.
'@.Trim() `
  @('A is true and R is false.', 'Both are true, but R does not explain A.', 'Both are true, and R explains A.', 'A is false and R is true.') 'c' `
  'Because \(\vec F \parallel \vec r\), the torque \(\vec\tau=\vec r\times\vec F=0\), so angular momentum \(\vec L\) is conserved (R is true). Since areal velocity is \(\frac{dA}{dt}=\frac{L}{2m}\), constant \(\vec L\) directly produces Kepler''s second law (A is true, and R explains A).'

# Q21 - Q30
Add-CuetQ 21 `
  'A uniform solid cylinder rolls without slipping from rest through a vertical height \(h\). What fraction of its final kinetic energy is rotational about its centre of mass?' `
  @('\(\dfrac12\)', '\(\dfrac13\)', '\(\dfrac23\)', '\(\dfrac14\)') 'b' `
  'For a solid cylinder, \(I=\frac{1}{2}MR^2\) and \(\omega = v/R\), so \(K_{\mathrm{rot}}=\frac{1}{2}I\omega^2=\frac{1}{4}Mv^2\) while \(K_{\mathrm{trans}}=\frac{1}{2}Mv^2\). Thus \(K_{\mathrm{rot}}/K_{\mathrm{total}}=\frac{1/4}{1/2+1/4}=\frac{1}{3}\). '

Add-CuetQ 22 `
  'Two springs of spring constants \(k\) and \(3k\) support a mass \(m\), first in series and then in parallel. What is \(T_{\mathrm{series}}/T_{\mathrm{parallel}}\)?' `
  @('\(\dfrac2{\sqrt3}\)', '\(\sqrt3\)', '\(\dfrac{\sqrt3}{4}\)', '\(\dfrac4{\sqrt3}\)') 'd' `
  'Series equivalent is \(k_s=\frac{k\cdot 3k}{k+3k}=\frac{3}{4}k\) and parallel equivalent is \(k_p=k+3k=4k\). Since \(T=2\pi\sqrt{m/k_{\mathrm{eff}}}\), \(T_{\mathrm{series}}/T_{\mathrm{parallel}}=\sqrt{k_p/k_s}=\sqrt{\frac{4k}{3k/4}}=\frac{4}{\sqrt{3}}\).'

Add-CuetQ 23 `
  'The amplitude of a weakly damped harmonic oscillator decreases exponentially to one-third of its initial value in \(12\,\mathrm s\). How long does its energy envelope take to decrease to one-third of its initial value?' `
  @('\(6\,\mathrm s\)', '\(12\,\mathrm s\)', '\(18\,\mathrm s\)', '\(24\,\mathrm s\)') 'a' `
  'Amplitude decays as \(A(t)=A_0 e^{-\gamma t}\) while total mechanical energy scales as \(A^2(t)\propto e^{-2\gamma t}\). Since the decay constant for energy is doubled, decaying to the same fraction takes half the time: \(12\,\mathrm{s}/2=6\,\mathrm{s}\).'

Add-CuetQ 24 `
  'A particle undergoes perpendicular oscillations \(x=a\cos\omega t\) and \(y=2a\sin\omega t\), with \(a,\omega>0\). With \(x\) increasing rightward and \(y\) upward, which trajectory does it follow?' `
  @('A clockwise circle of radius \(a\)', 'A clockwise ellipse with its major axis along \(x\)', 'An anticlockwise ellipse with its major axis along \(y\)', 'A straight line of slope \(2\)') 'c' `
  'Eliminating \(t\) gives \(\frac{x^2}{a^2}+\frac{y^2}{(2a)^2}=1\), an ellipse with semi-major axis \(2a\) along \(y\). At \(t=0\), \((x,y)=(a,0)\) and \(dy/dt=2a\omega>0\), so the motion begins upward from \((a,0)\) and proceeds anticlockwise.'

Add-CuetQ 25 `
  'A wave packet has dispersion relation \(\omega=Ak^2+B\), where \(A,B>0\). At which positive wave number are its phase and group velocities equal?' `
  @('\(\sqrt{\dfrac AB}\)', '\(\sqrt{\dfrac BA}\)', '\(\dfrac B{2A}\)', '\(2\sqrt{\dfrac BA}\)') 'b' `
  'Phase velocity is \(v_p=\omega/k=Ak+B/k\) and group velocity is \(v_g=d\omega/dk=2Ak\). Setting \(2Ak = Ak+B/k\) yields \(Ak^2=B\), so \(k=\sqrt{B/A}\).'

Add-CuetQ 26 `
  ('A pipe closed at one end has fundamental frequency \(f\). Both ends are then opened, and the pipe{0}s length is increased to \(3/2\) of its original length. What is its new fundamental frequency? Take the speed of sound as constant and neglect end corrections.' -f $rq) `
  @('\(\dfrac{3f}{4}\)', '\(\dfrac{2f}{3}\)', '\(\dfrac{3f}{2}\)', '\(\dfrac{4f}{3}\)') 'd' `
  'For a closed pipe of length \(L\), \(f=\frac{v}{4L}\). Opening both ends and setting \(L''=\frac{3}{2}L\) gives \(f''=\frac{v}{2L''}=\frac{v}{3L}=\frac{4}{3}\left(\frac{v}{4L}\right)=\frac{4f}{3}\). '

Add-CuetQ 27 `
  'In a double-slit experiment, each slit has width \(a\), and the centre-to-centre separation is \(4a\). How many bright interference orders lie strictly between the first diffraction minima on either side of the central peak?' `
  @('\(7\)', '\(8\)', '\(9\)', '\(5\)') 'a' `
  'The first diffraction minima occur at \(a\sin\theta=\pm\lambda\), where interference order \(m=\frac{d\sin\theta}{\lambda}=\pm\frac{4a}{a}=\pm 4\). The missing-order interference peaks are \(m=\pm 4\), leaving \(m\in\{-3,-2,-1,0,1,2,3\}\), i.e. \(7\) bright orders strictly inside.'

Add-CuetQ 28 `
  'Two coherent beams of intensities \(9I_0\) and \(I_0\) interfere with the same polarization. What is their fringe visibility \(\dfrac{I_{\max}-I_{\min}}{I_{\max}+I_{\min}}\)?' `
  @('\(\dfrac45\)', '\(\dfrac9{10}\)', '\(\dfrac35\)', '\(\dfrac13\)') 'c' `
  'Fringe visibility is \(V=\dfrac{2\sqrt{I_1 I_2}}{I_1+I_2}=\dfrac{2\sqrt{9I_0^2}}{9I_0+I_0}=\dfrac{6}{10}=\dfrac{3}{5}\). '

Add-CuetQ 29 `
  'A diffraction grating is used in second order to just resolve wavelengths \(600.0\,\mathrm{nm}\) and \(600.2\,\mathrm{nm}\). Using \(600.0\,\mathrm{nm}\) as the reference wavelength, how many illuminated lines are required?' `
  @('\(750\)', '\(1500\)', '\(3000\)', '\(6000\)') 'b' `
  'Grating resolving power is \(mN = \frac{\lambda}{\Delta\lambda} = \frac{600.0}{0.2} = 3000\). In second order (\(m=2\)), the number of illuminated lines needed is \(N = 3000/2 = 1500\).'

Add-CuetQ 30 `
  'Unpolarized light of intensity \(I_0\) passes successively through three ideal polarizers with transmission axes at \(0^\circ,\ 30^\circ,\ 90^\circ\). What is the final intensity?' `
  @('\(0\)', '\(\dfrac{3I_0}{16}\)', '\(\dfrac{I_0}{8}\)', '\(\dfrac{3I_0}{32}\)') 'd' `
  'After polarizer 1, \(I_1=I_0/2\). After polarizer 2 at \(30^\circ\), \(I_2=I_1\cos^2 30^\circ=\frac{I_0}{2}\cdot\frac{3}{4}=\frac{3I_0}{8}\). Angle between axes 2 and 3 is \(90^\circ-30^\circ=60^\circ\), so \(I_3=I_2\cos^2 60^\circ=\frac{3I_0}{8}\cdot\frac{1}{4}=\frac{3I_0}{32}\). '

# Q31 - Q40
Add-CuetQ 31 `
  'A thin converging lens of focal length \(+20\,\mathrm{cm}\) and a thin diverging lens of focal length \(-30\,\mathrm{cm}\) are separated by \(10\,\mathrm{cm}\) in air. What is their equivalent focal length?' `
  @('\(+30\,\mathrm{cm}\)', '\(+60\,\mathrm{cm}\)', '\(-30\,\mathrm{cm}\)', '\(+15\,\mathrm{cm}\)') 'a' `
  'Using \(\frac{1}{F}=\frac{1}{f_1}+\frac{1}{f_2}-\frac{d}{f_1 f_2}\) with \(f_1=+20\,\mathrm{cm},\ f_2=-30\,\mathrm{cm},\ d=10\,\mathrm{cm}\): \(\frac{1}{F}=\frac{1}{20}-\frac{1}{30}+\frac{10}{600}=\frac{3-2+1}{60}=\frac{1}{30}\,\mathrm{cm^{-1}}\), so \(F=+30\,\mathrm{cm}\).'

Add-CuetQ 32 `
  'A circular aperture is used to resolve two distant point sources. The wavelength increases by \(20\%\), and the aperture diameter increases by \(50\%\). Under the Rayleigh criterion, what is the ratio of the new minimum resolvable angle to its original value?' `
  @('\(1.25\)', '\(1.80\)', '\(0.80\)', '\(0.60\)') 'c' `
  'Under the Rayleigh criterion, \(\theta_{\min}=1.22\lambda/D\). Thus \(\frac{\theta_{\min}''}{\theta_{\min}}=\frac{1.20\lambda}{1.50 D}=0.80\). '

Add-CuetQ 33 `
  'Two loudspeakers emit sound in phase at \(680\,\mathrm{Hz}\). At point \(P\), the path difference is \(0.75\,\mathrm m\), and the waves have equal amplitudes. If the speed of sound is \(340\,\mathrm{m\,s^{-1}}\), what occurs at \(P\)?' `
  @('Constructive interference with twice the single-speaker intensity', 'Complete destructive interference', 'Constructive interference with four times the single-speaker intensity', 'Beats at \(340\,\mathrm{Hz}\)') 'b' `
  'The wavelength is \(\lambda=v/f=340/680=0.50\,\mathrm{m}\). A path difference of \(\Delta x=0.75\,\mathrm{m}=1.5\lambda\) produces a phase difference of \(3\pi\), resulting in complete destructive interference for equal-amplitude waves.'

Add-CuetQ 34 `
  'A point charge \(+q\) is placed off-centre inside the cavity of an isolated conducting shell carrying net charge \(-3q\). What are the total charges on the inner and outer surfaces, respectively, in electrostatic equilibrium?' `
  @('\(+q,-4q\)', '\(-2q,-q\)', '\(0,-3q\)', '\(-q,-2q\)') 'd' `
  'By Gauss''s law inside the conductor where \(\vec E=0\), the inner surface induces charge \(-q\) regardless of off-centre placement. Since the shell carries net charge \(-3q\), the outer surface charge is \(-3q-(-q)=-2q\).'

Add-CuetQ 35 `
  'An isolated parallel-plate capacitor with air between its plates stores energy \(U\). A dielectric of relative permittivity \(4\) fills the gap. The plate separation is then doubled while the dielectric continues to fill the entire gap. What is the final stored energy?' `
  @('\(U/2\)', '\(2U\)', '\(U/4\)', '\(U\)') 'a' `
  'Because the capacitor is isolated, charge \(Q\) stays constant and \(U=Q^2/(2C)\). Inserting dielectric (\(\kappa=4\)) and doubling separation \(d\) yields \(C''=\frac{4}{2}C_0=2C_0\), so \(U''=Q^2/(2\cdot 2C_0)=U/2\). '

Add-CuetQ 36 `
  'In a charge-free region, the potential is \(V(x,y)=A(x^2-y^2)\), where \(A>0\). What is the electric field at \((a,a)\)?' `
  @('\(2Aa(\hat i+\hat j)\)', '\(2Aa(\hat i-\hat j)\)', '\(2Aa(-\hat i+\hat j)\)', '\(0\)') 'c' `
  'The electric field is \(\vec E=-\nabla V=(-2Ax)\hat i+(2Ay)\hat j\). Evaluating at \((x,y)=(a,a)\) gives \(\vec E=2Aa(-\hat i+\hat j)\). '

Add-CuetQ 37 `
  'A proton and an alpha particle enter the same uniform magnetic field perpendicular to it with equal nonrelativistic kinetic energies. Given \(m_\alpha=4m_p\) and \(q_\alpha=2e\), what is \(r_\alpha/r_p\)?' `
  @('\(2\)', '\(1\)', '\(\dfrac12\)', '\(4\)') 'b' `
  'Cyclotron radius is \(r=\frac{mv}{qB}=\frac{\sqrt{2mK}}{qB}\). With equal \(K\) and \(B\), \(\frac{r_\alpha}{r_p}=\frac{\sqrt{4m_p}/(2e)}{\sqrt{m_p}/e}=\frac{2}{2}=1\). '

Add-CuetQ 38 `
  'A spatially uniform magnetic field perpendicular to a circular loop of radius \(a\) varies as \(B(t)=B_0t^2\), with \(B_0>0\). Assuming cylindrical symmetry, what is the magnitude of the induced tangential electric field on the loop at \(t>0\)?' `
  @('\(2aB_0t\)', '\(a^2B_0t\)', '\(\dfrac{aB_0t}{2}\)', '\(aB_0t\)') 'd' `
  'By Faraday''s law around radius \(a\), \(E(2\pi a)=\left|\frac{d\Phi_B}{dt}\right|=\pi a^2 \frac{d}{dt}(B_0 t^2)=2\pi a^2 B_0 t\), giving \(E=aB_0 t\). '

Add-CuetQ 39 `
  'A capacitor of capacitance \(C\), initially charged to voltage \(V_0\), discharges through a resistor \(R\). When does its stored energy fall to one-quarter of its initial value?' `
  @('\(RC\ln2\)', '\(RC\ln4\)', '\(RC/4\)', '\(2RC\ln4\)') 'a' `
  'During RC discharge, \(V(t)=V_0 e^{-t/(RC)}\), so stored energy is \(U(t)=\frac{1}{2}CV_0^2 e^{-2t/(RC)}\). Setting \(e^{-2t/(RC)}=\frac{1}{4}\) gives \(e^{-t/(RC)}=\frac{1}{2}\), hence \(t=RC\ln 2\). '

Add-CuetQ 40 `
  'A series RLC circuit has \(R=30\,\Omega,\ X_L=50\,\Omega,\ X_C=10\,\Omega\). Which statement describes its current and power factor?' `
  @('Current leads the source voltage, and the power factor is \(0.60\).', 'Current lags the source voltage, and the power factor is \(0.80\).', 'Current lags the source voltage, and the power factor is \(0.60\).', 'Current leads the source voltage, and the power factor is \(0.80\).') 'c' `
  'Since \(X_L=50\,\Omega > X_C=10\,\Omega\), net reactance is inductive, so current lags source voltage. Impedance is \(Z=\sqrt{R^2+(X_L-X_C)^2}=\sqrt{30^2+40^2}=50\,\Omega\), giving power factor \(\cos\phi=R/Z=30/50=0.60\). '

# Q41 - Q50
Add-CuetQ 41 `
  'A plane electromagnetic wave in vacuum travels along \(+\hat y\). At a given point and instant, its electric field is \(E_0\hat z\). What is its magnetic field there?' `
  @('\(-\dfrac{E_0}{c}\hat x\)', '\(+\dfrac{E_0}{c}\hat x\)', '\(+cE_0\hat x\)', '\(-\dfrac{E_0}{c}\hat y\)') 'b' `
  'In vacuum, \(\vec B=\frac{1}{c}(\hat k_{\mathrm{prop}}\times\vec E)=\frac{1}{c}(\hat y\times E_0\hat z)=+\frac{E_0}{c}\hat x\). '

Add-CuetQ 42 `
  'A circular parallel-plate capacitor of plate radius \(R\) is charging at constant current \(I\). The electric field between the plates is uniform. What is the magnetic field magnitude at a distance \(R/2\) from the axis between the plates?' `
  @('\(\dfrac{\mu_0I}{\pi R}\)', '\(\dfrac{\mu_0I}{2\pi R}\)', '\(\dfrac{\mu_0I}{8\pi R}\)', '\(\dfrac{\mu_0I}{4\pi R}\)') 'd' `
  'Enclosed displacement current at radius \(r=R/2\) is \(I_d(r)=I\left(\frac{r}{R}\right)^2=\frac{I}{4}\). By Ampere–Maxwell''s law, \(B\cdot 2\pi(R/2)=\mu_0(I/4)\), yielding \(B=\frac{\mu_0 I}{4\pi R}\). '

Add-CuetQ 43 `
  'Light is normally incident from air \((n_1=1)\) onto a transparent, nonmagnetic medium \((n_2=1.5)\). What fraction of the incident intensity is reflected at the interface?' `
  @('\(0.04\)', '\(0.20\)', '\(0.40\)', '\(0.96\)') 'a' `
  'At normal incidence for nonmagnetic media, reflectance is \(R=\left(\frac{n_2-n_1}{n_2+n_1}\right)^2=\left(\frac{1.5-1}{1.5+1}\right)^2=(0.2)^2=0.04\). '

Add-CuetQ 44 `
  @'
Match the physical quantity in List I with its SI unit in List II.

| List I | List II |
|---|---|
| A. Magnetic flux | I. \(\mathrm{W\,m^{-2}}\) |
| B. Inductance | II. \(\mathrm{C\,m^{-2}}\) |
| C. Magnitude of the Poynting vector | III. weber |
| D. Electric displacement | IV. henry |
'@.Trim() `
  @('A–IV, B–III, C–II, D–I', 'A–III, B–I, C–IV, D–II', 'A–III, B–IV, C–I, D–II', 'A–II, B–IV, C–I, D–III') 'c' `
  'Magnetic flux is measured in weber (A–III), inductance in henry (B–IV), Poynting vector energy flux density in \(\mathrm{W\,m^{-2}}\) (C–I), and electric displacement \(\vec D\) in \(\mathrm{C\,m^{-2}}\) (D–II).'

Add-CuetQ 45 `
  ('A spacecraft moving at \(0.6c\) relative to Earth launches a probe forward at \(0.6c\) relative to the spacecraft. What is the probe{0}s speed relative to Earth?' -f $rq) `
  @('\(0.75c\)', '\(\dfrac{15}{17}c\)', '\(1.2c\)', '\(\dfrac{12}{17}c\)') 'b' `
  'By relativistic velocity addition, \(V=\frac{u+v}{1+uv/c^2}=\frac{0.6c+0.6c}{1+(0.6)(0.6)}=\frac{1.2c}{1.36}=\frac{15}{17}c\). '

Add-CuetQ 46 `
  'A particle of rest mass \(m\) has kinetic energy \(mc^2\). What is the magnitude of its relativistic momentum?' `
  @('\(mc\)', '\(2mc\)', '\(\sqrt2\,mc\)', '\(\sqrt3\,mc\)') 'd' `
  'Total energy is \(E=K+mc^2=2mc^2\). Using \(E^2=(pc)^2+(mc^2)^2\), \((pc)^2=4(mc^2)^2-(mc^2)^2=3(mc^2)^2\), giving \(p=\sqrt{3}\,mc\). '

Add-CuetQ 47 `
  'Light of photon energy \(4.5\,\mathrm{eV}\) produces a stopping potential of \(1.2\,\mathrm V\) for a metal surface. What is the stopping potential when the photon energy increases to \(6.0\,\mathrm{eV}\)?' `
  @('\(2.7\,\mathrm V\)', '\(1.5\,\mathrm V\)', '\(3.3\,\mathrm V\)', '\(4.8\,\mathrm V\)') 'a' `
  'From Einstein''s photoelectric equation \(eV_s=h\nu-\phi\), the work function is \(\phi=4.5-1.2=3.3\,\mathrm{eV}\). At \(h\nu=6.0\,\mathrm{eV}\), \(eV_s''=6.0-3.3=2.7\,\mathrm{eV}\), so \(V_s''=2.7\,\mathrm{V}\). '

Add-CuetQ 48 `
  ('An X-ray photon scatters from a free electron initially at rest. At what photon scattering angle is the wavelength shift equal to half the electron{0}s Compton wavelength?' -f $rq) `
  @('\(30^\circ\)', '\(90^\circ\)', '\(60^\circ\)', '\(120^\circ\)') 'c' `
  'The Compton shift formula is \(\Delta\lambda=\lambda_C(1-\cos\theta)\). Setting \(\lambda_C(1-\cos\theta)=\frac{1}{2}\lambda_C\) gives \(\cos\theta=\frac{1}{2}\), so \(\theta=60^\circ\). '

Add-CuetQ 49 `
  'A hydrogen atom and a \(\mathrm{He}^{+}\) ion each undergo the transition \(n=4\rightarrow n=2\). Neglecting reduced-mass corrections, what is \(\lambda_{\mathrm{He}^{+}}/\lambda_{\mathrm H}\)?' `
  @('\(4\)', '\(\dfrac14\)', '\(\dfrac12\)', '\(2\)') 'b' `
  'For hydrogen-like species, \(1/\lambda=R_\infty Z^2\left(\frac{1}{n_1^2}-\frac{1}{n_2^2}\right)\propto Z^2\). Since \(Z=2\) for \(\mathrm{He}^+\) and \(Z=1\) for \(\mathrm{H}\), \(\lambda_{\mathrm{He}^+}/\lambda_{\mathrm{H}}=1/2^2=1/4\). '

Add-CuetQ 50 `
  'A particle is in the normalized state \(\psi=\dfrac{1}{\sqrt3}\phi_1+\sqrt{\dfrac23}\phi_2\). The orthonormal energy eigenstates \(\phi_1\) and \(\phi_2\) have energies \(E\) and \(4E\), respectively. What is the expectation value of energy?' `
  @('\(2E\)', '\(\dfrac{5E}{2}\)', '\(\dfrac{10E}{3}\)', '\(3E\)') 'd' `
  'Expanding in orthonormal eigenstates, \(\langle E\rangle = |c_1|^2 E_1 + |c_2|^2 E_2 = \left(\frac{1}{3}\right)E + \left(\frac{2}{3}\right)(4E) = \frac{9E}{3} = 3E\). '

# Q51 - Q60
Add-CuetQ 51 `
  'A particle in an infinite well of width \(L\) has ground-state wave function \(\psi(x)=\sqrt{\dfrac2L}\sin\left(\dfrac{\pi x}{L}\right)\) for \(0<x<L\). What is the probability of finding it in \(0<x<L/4\)?' `
  @('\(\dfrac14-\dfrac1{2\pi}\)', '\(\dfrac14+\dfrac1{2\pi}\)', '\(\dfrac12-\dfrac1\pi\)', '\(\dfrac18\)') 'a' `
  'Evaluating the probability integral: \(P=\frac{2}{L}\int_0^{L/4}\sin^2\left(\frac{\pi x}{L}\right)dx=\frac{1}{L}\int_0^{L/4}\left(1-\cos\frac{2\pi x}{L}\right)dx=\frac{1}{4}-\frac{1}{2\pi}\sin(\pi/2)=\frac{1}{4}-\frac{1}{2\pi}\). '

Add-CuetQ 52 `
  'For an electron with position uncertainty \(\Delta x\), the minimum possible momentum uncertainty is \(\Delta p_0\). If the position uncertainty is reduced to \(\Delta x/3\), what is the new minimum momentum uncertainty?' `
  @('\(\Delta p_0/9\)', '\(\Delta p_0/3\)', '\(3\Delta p_0\)', '\(9\Delta p_0\)') 'c' `
  'At the Heisenberg minimum-uncertainty bound \(\Delta x\,\Delta p = \hbar/2\), reducing \(\Delta x\) by a factor of \(3\) increases the minimum \(\Delta p\) by a factor of \(3\), giving \(3\Delta p_0\). '

Add-CuetQ 53 `
  'The activity of a radioactive sample decreases from \(A_0\) to \(A_0/8\) in 18 hours. What is its mean lifetime?' `
  @('\(6\ln2\,\mathrm h\)', '\(\dfrac6{\ln2}\,\mathrm h\)', '\(\dfrac{18}{\ln2}\,\mathrm h\)', '\(3\ln2\,\mathrm h\)') 'b' `
  'Since \(A_0/8 = A_0(1/2)^3\), \(18\,\mathrm{h}\) spans \(3\) half-lives, so \(t_{1/2}=6\,\mathrm{h}\). Mean lifetime is \(\tau = \frac{t_{1/2}}{\ln 2} = \frac{6}{\ln 2}\,\mathrm{h}\). '

Add-CuetQ 54 `
  'A crystal plane cuts the crystallographic axes at \(2a,\ 3b,\ \infty\). What are its Miller indices?' `
  @('\((230)\)', '\((231)\)', '\((321)\)', '\((320)\)') 'd' `
  'Taking reciprocals of intercept multiples \((2,3,\infty)\) gives \(\left(\frac{1}{2},\frac{1}{3},0\right)\). Multiplying by the LCM \(6\) clears fractions to yield Miller indices \((320)\). '

Add-CuetQ 55 `
  'A monatomic face-centred cubic crystal has conventional lattice parameter \(a\) and atomic mass \(m\). Which pair gives its mass density and nearest-neighbour distance, respectively?' `
  @('\(\dfrac{4m}{a^3},\ \dfrac{a}{\sqrt2}\)', '\(\dfrac{2m}{a^3},\ \dfrac{\sqrt3\,a}{2}\)', '\(\dfrac{4m}{a^3},\ \dfrac a2\)', '\(\dfrac{m}{a^3},\ a\)') 'a' `
  'An FCC unit cell contains \(8\times\frac{1}{8}+6\times\frac{1}{2}=4\) atoms in volume \(a^3\), giving density \(\frac{4m}{a^3}\). Nearest neighbours touch along half a face diagonal, at distance \(\frac{a\sqrt{2}}{2}=\frac{a}{\sqrt{2}}\). '

Add-CuetQ 56 `
  'In a cubic crystal, first-order Bragg reflections from the \((100)\) and \((110)\) planes are both allowed. For the same X-ray wavelength, what is \(\sin\theta_{110}/\sin\theta_{100}\)?' `
  @('\(\dfrac1{\sqrt2}\)', '\(2\)', '\(\sqrt2\)', '\(\dfrac12\)') 'c' `
  'From Bragg''s law \(2d_{hkl}\sin\theta_{hkl}=\lambda\) and cubic plane spacing \(d_{hkl}=a/\sqrt{h^2+k^2+l^2}\), \(\sin\theta_{hkl}\propto\sqrt{h^2+k^2+l^2}\). Therefore \(\frac{\sin\theta_{110}}{\sin\theta_{100}}=\frac{\sqrt{1^2+1^2+0}}{\sqrt{1^2+0+0}}=\sqrt{2}\). '

Add-CuetQ 57 `
  'A semiconductor in thermal equilibrium has intrinsic carrier concentration \(n_i=10^{10}\,\mathrm{cm^{-3}}\) and electron concentration \(n=2\times10^{15}\,\mathrm{cm^{-3}}\). Assuming the mass-action law applies, what is the hole concentration?' `
  @('\(2\times10^5\,\mathrm{cm^{-3}}\)', '\(5\times10^4\,\mathrm{cm^{-3}}\)', '\(5\times10^5\,\mathrm{cm^{-3}}\)', '\(2\times10^{10}\,\mathrm{cm^{-3}}\)') 'b' `
  'Applying the mass-action law \(np=n_i^2\): \(p=\frac{(10^{10}\,\mathrm{cm^{-3}})^2}{2\times 10^{15}\,\mathrm{cm^{-3}}}=0.5\times 10^5 = 5\times 10^4\,\mathrm{cm^{-3}}\). '

Add-CuetQ 58 `
  'A \(5.1\,\mathrm V\) Zener diode regulates the voltage across a \(1.0\,\mathrm{k\Omega}\) load. A \(12.0\,\mathrm V\) source feeds the parallel combination through a \(500\,\Omega\) resistor. Under ideal regulation, what is the Zener current?' `
  @('\(13.8\,\mathrm{mA}\)', '\(5.1\,\mathrm{mA}\)', '\(18.9\,\mathrm{mA}\)', '\(8.7\,\mathrm{mA}\)') 'd' `
  'With the load held at \(5.1\,\mathrm{V}\), source current is \(I_s=\frac{12.0-5.1}{500\,\Omega}=13.8\,\mathrm{mA}\) and load current is \(I_L=\frac{5.1\,\mathrm{V}}{1000\,\Omega}=5.1\,\mathrm{mA}\). Thus \(I_Z=I_s-I_L=13.8-5.1=8.7\,\mathrm{mA}\). '

Add-CuetQ 59 `
  'A transistor in its active region has common-base current gain \(\alpha=0.98\) and emitter current \(I_E=5.0\,\mathrm{mA}\). Neglecting leakage, what are its base current and common-emitter current gain, respectively?' `
  @('\(0.10\,\mathrm{mA},\ 49\)', '\(0.10\,\mathrm{mA},\ 50\)', '\(0.20\,\mathrm{mA},\ 49\)', '\(4.90\,\mathrm{mA},\ 50\)') 'a' `
  'Here \(\beta=\frac{\alpha}{1-\alpha}=\frac{0.98}{1-0.98}=49\) and \(I_B=I_E-I_C=I_E(1-\alpha)=5.0\,\mathrm{mA}\times 0.02=0.10\,\mathrm{mA}\). '

Add-CuetQ 60 `
  'An ideal inverting summing amplifier has a grounded non-inverting input and a \(20\,\mathrm{k\Omega}\) feedback resistor. Inputs of \(+0.30\,\mathrm V\) and \(-0.20\,\mathrm V\) reach the inverting terminal through \(10\,\mathrm{k\Omega}\) and \(5\,\mathrm{k\Omega}\), respectively. What is the output voltage?' `
  @('\(-0.20\,\mathrm V\)', '\(-1.40\,\mathrm V\)', '\(+0.20\,\mathrm V\)', '\(+1.40\,\mathrm V\)') 'c' `
  'Using \(V_{\mathrm{out}}=-R_f\left(\frac{V_1}{R_1}+\frac{V_2}{R_2}\right)\): \(V_{\mathrm{out}}=-20\,\mathrm{k\Omega}\left(\frac{+0.30\,\mathrm{V}}{10\,\mathrm{k\Omega}}+\frac{-0.20\,\mathrm{V}}{5\,\mathrm{k\Omega}}\right)=-20(0.03-0.04)=+0.20\,\mathrm{V}\). '

# Q61 - Q75
Add-CuetQ 61 `
  'An ideal non-inverting amplifier has a \(9\,\mathrm{k\Omega}\) resistor from its output to its inverting input and a \(3\,\mathrm{k\Omega}\) resistor from that input to ground. The input sine wave has peak amplitude \(0.25\,\mathrm V\). In linear operation, what is the peak-to-peak output voltage?' `
  @('\(1.0\,\mathrm V\)', '\(2.0\,\mathrm V\)', '\(0.75\,\mathrm V\)', '\(1.5\,\mathrm V\)') 'b' `
  'The closed-loop gain is \(A_v = 1+\frac{R_f}{R_1}=1+\frac{9}{3}=4\). An input peak of \(0.25\,\mathrm{V}\) has peak-to-peak swing \(0.50\,\mathrm{V}\), so the output peak-to-peak voltage is \(4\times 0.50\,\mathrm{V}=2.0\,\mathrm{V}\). '

Add-CuetQ 62 `
  'A logic circuit has output \(Y=(A+B)(A+\overline B)\). Which expression is equivalent to \(Y\) for every input combination?' `
  @('\(B\)', '\(AB\)', '\(A+B\)', '\(A\)') 'd' `
  'By Boolean distributivity and complementarity, \(Y=(A+B)(A+\overline{B})=A+B\overline{B}=A+0=A\). '

Add-CuetQ 63 `
  'Which hexadecimal number equals the binary number \((11010.101)_2\)?' `
  @('\((1A.A)_{16}\)', '\((1A.5)_{16}\)', '\((2A.A)_{16}\)', '\((1D.5)_{16}\)') 'a' `
  'Grouping binary digits into 4-bit nibbles around the binary point gives \((0001\ 1010\ .\ 1010)_2\). Since \(0001_2=1\), \(1010_2=A_{16}\), and \(.1010_2=.A_{16}\), the hexadecimal value is \((1A.A)_{16}\). '

Add-CuetQ 64 `
  @'
Which statements about a sinusoidal feedback oscillator are correct?

(A) For sustained oscillations, the total loop phase shift at the oscillation frequency is \(0\) modulo \(2\pi\).
(B) The effective loop-gain magnitude is unity in steady operation.
(C) The small-signal loop-gain magnitude is commonly made slightly greater than unity for startup.
(D) An external periodic input is required throughout operation.
'@.Trim() `
  @('A and D only', 'B and D only', 'A, B and C only', 'A, B, C and D') 'c' `
  'By the Barkhausen criteria, sustained self-oscillation requires zero net phase shift modulo \(2\pi\) (A) and steady effective loop gain \(|A\beta|=1\) (B), while startup uses \(|A\beta|>1\) (C) before nonlinearity limits amplitude. Self-oscillators need no continuous external periodic input (D is false).'

Add-CuetQ 65 `
  'Two amplifier stages are connected in cascade with negligible loading. Each has a midband voltage gain of \(-10\). What are the total voltage gain and its magnitude in decibels?' `
  @('\(-20,\ 26\,\mathrm{dB}\)', '\(+100,\ 40\,\mathrm{dB}\)', '\(+20,\ 40\,\mathrm{dB}\)', '\(-100,\ 20\,\mathrm{dB}\)') 'b' `
  'Total voltage gain multiplies: \(A_v=(-10)\times(-10)=+100\). In decibels, \(20\log_{10}|100|=20\times 2=40\,\mathrm{dB}\). '

Add-CuetQ 66 `
  'Inputs \(A\) and \(B\) enter an XOR gate. Its output and input \(C\) enter an AND gate. With inputs written in the order \((A,B,C)\), which pair gives output \(1\) in both cases?' `
  @('\(001,\ 111\)', '\(010,\ 100\)', '\(011,\ 111\)', '\(011,\ 101\)') 'd' `
  'The output is \(Y=(A\oplus B)\cdot C\), which equals \(1\) iff \(C=1\) and \(A\neq B\). Only pair \((011,\ 101)\) satisfies both \(C=1\) and \(A\neq B\) in both combinations.'

Add-CuetQ 67 `
  @'
Consider the following assertion and reason.

**Assertion (A).** At thermal equilibrium, an unbiased \(p\)–\(n\) junction carries zero net current.
**Reason (R).** The built-in electric field produces a drift current that balances the diffusion current.
'@.Trim() `
  @('Both are true, and R explains A.', 'Both are true, but R does not explain A.', 'A is true and R is false.', 'A is false and R is true.') 'a' `
  'At thermal equilibrium without external bias, majority-carrier diffusion across the junction is exactly counteracted by minority-carrier drift driven by the built-in depletion field, so both statements are true and R directly explains A.'

Add-CuetQ 68 `
  'A particle of mass \(m\) moves in a circular orbit of radius \(r_0\) in the potential \(U(r)=-k/r\), where \(k>0\). What minimum energy must be added for the particle to escape to infinity with zero final speed?' `
  @('\(\dfrac{k}{r_0}\)', '\(\dfrac{2k}{r_0}\)', '\(\dfrac{k}{2r_0}\)', '\(\dfrac{k}{4r_0}\)') 'c' `
  'For a circular inverse-square orbit, centripetal balance \(\frac{mv^2}{r_0}=\frac{k}{r_0^2}\) gives \(K=\frac{k}{2r_0}\) and \(U=-\frac{k}{r_0}\), so total energy is \(E=K+U=-\frac{k}{2r_0}\). Raising energy to \(E_{\infty}=0\) requires adding \(\frac{k}{2r_0}\). '

Add-CuetQ 69 `
  'A particle of mass \(m\) is confined in a three-dimensional infinite rectangular box with side lengths \(L,L,2L\). Let \(C=\dfrac{\pi^2\hbar^2}{2mL^2}\). What is the energy gap between the ground state and the first excited state?' `
  @('\(3C\)', '\(\dfrac{3C}{4}\)', '\(\dfrac C4\)', '\(\dfrac{9C}{4}\)') 'b' `
  'Eigenenergies are \(E_{n_x,n_y,n_z}=C\left(n_x^2+n_y^2+\frac{n_z^2}{4}\right)\). The ground state \((1,1,1)\) has \(E_0=C\left(1+1+\frac{1}{4}\right)=\frac{9}{4}C\). The lowest excited state is \((1,1,2)\) with \(E_1=C\left(1+1+\frac{4}{4}\right)=3C=\frac{12}{4}C\), giving gap \(E_1-E_0=\frac{3}{4}C\). '

Add-CuetQ 70 `
  'Two Carnot engines operate in series between \(600\,\mathrm K\) and \(150\,\mathrm K\). All the heat rejected by the first engine enters the second. If the two engines have equal efficiencies, what is the intermediate temperature?' `
  @('\(375\,\mathrm K\)', '\(450\,\mathrm K\)', '\(225\,\mathrm K\)', '\(300\,\mathrm K\)') 'd' `
  'Equal Carnot efficiencies give \(1-\frac{T}{600}=1-\frac{150}{T}\), so \(T=\sqrt{600\times 150}=\sqrt{90000}=300\,\mathrm{K}\). '

Add-CuetQ 71 `
  'Two moles of a monatomic ideal gas are heated at constant volume from \(T\) to \(2T\). What is the entropy change of the gas?' `
  @('\(3R\ln2\)', '\(2R\ln2\)', '\(5R\ln2\)', '\(\dfrac32R\ln2\)') 'a' `
  'For \(n=2\) moles of a monatomic ideal gas, \(C_V=n\left(\frac{3}{2}R\right)=3R\). At constant volume, \(\Delta S=\int_T^{2T}\frac{C_V\,dT''}{T''}=3R\ln 2\). '

Add-CuetQ 72 `
  @'
Match each thermodynamic potential in List I with its natural variables in List II for a simple compressible system of fixed composition.

| List I | List II |
|---|---|
| A. Internal energy \(U\) | I. \(T,P\) |
| B. Enthalpy \(H\) | II. \(T,V\) |
| C. Helmholtz free energy \(F\) | III. \(S,V\) |
| D. Gibbs free energy \(G\) | IV. \(S,P\) |
'@.Trim() `
  @('A–IV, B–III, C–I, D–II', 'A–III, B–II, C–IV, D–I', 'A–III, B–IV, C–II, D–I', 'A–II, B–I, C–III, D–IV') 'c' `
  'From the fundamental differentials \(dU=T\,dS-P\,dV\), \(dH=T\,dS+V\,dP\), \(dF=-S\,dT-P\,dV\), and \(dG=-S\,dT+V\,dP\), the natural variable pairs are \(U(S,V)\to\text{III}\), \(H(S,P)\to\text{IV}\), \(F(T,V)\to\text{II}\), and \(G(T,P)\to\text{I}\). '

Add-CuetQ 73 `
  'An ideal gas of rigid diatomic molecules undergoes reversible adiabatic expansion from volume \(V\) to \(4V\). Rotational degrees of freedom are active and vibrational modes are frozen. What is \(T_f/T_i\)?' `
  @('\(4^{-2/3}\)', '\(4^{-2/5}\)', '\(4^{-5/2}\)', '\(4^{2/5}\)') 'b' `
  'A rigid diatomic gas has \(f=5\) degrees of freedom (\(3\) translational + \(2\) rotational), so \(\gamma=1+\frac{2}{5}=\frac{7}{5}\) and \(\gamma-1=\frac{2}{5}\). Along a reversible adiabat, \(TV^{\gamma-1}=\text{const}\), giving \(\frac{T_f}{T_i}=\left(\frac{V}{4V}\right)^{2/5}=4^{-2/5}\). '

Add-CuetQ 74 `
  'A system in thermal equilibrium has a nondegenerate ground level of energy zero and an excited level of energy \(\epsilon\) with degeneracy \(3\). These are its only energy levels. At a temperature satisfying \(\epsilon=k_BT\ln3\), what is the probability that the system occupies the excited level?' `
  @('\(\dfrac14\)', '\(\dfrac13\)', '\(\dfrac34\)', '\(\dfrac12\)') 'd' `
  'The canonical partition function is \(Z=1\cdot e^0+3e^{-\epsilon/(k_B T)}=1+3e^{-\ln 3}=1+3(1/3)=2\). Thus the occupation probability of the excited level is \(\frac{3(1/3)}{2}=\frac{1}{2}\). '

Add-CuetQ 75 `
  'An ideal gas is compressed so that its pressure doubles while its absolute temperature increases by a factor of \(3/2\). If the molecular collision diameter stays constant, what is the ratio of the final mean free path to the initial mean free path?' `
  @('\(\dfrac34\)', '\(\dfrac43\)', '\(\dfrac12\)', '\(\dfrac32\)') 'a' `
  'Mean free path is \(\lambda = \frac{1}{\sqrt{2}\pi d^2 n} = \frac{k_B T}{\sqrt{2}\pi d^2 P} \propto \frac{T}{P}\). With \(T_f/T_i=3/2\) and \(P_f/P_i=2\), \(\frac{\lambda_f}{\lambda_i}=\frac{3/2}{2}=\frac{3}{4}\). '

$publicPaper = [ordered]@{
  examTitle       = 'CUET PG Physics 2027 — Mock Test 1'
  paperKey        = 'cuet-pg-2027-mock1'
  paperCode       = 'SCQP24'
  category        = 'CUET PG Physics Examination'
  year            = '2027'
  paperName       = 'CUET PG Physics 2027 — Mock Test 1'
  durationMinutes = 90
  totalQuestions  = $publicQuestions.Count
  maxMarks        = 300
  correctMark     = 4
  incorrectMark   = 1
  language        = 'English'
  sections        = @(
    [ordered]@{ name = 'Physics'; label = 'Physics (Q1–Q75)'; part = 'Physics'; start = 0; count = 75; maxMarks = 300 }
  )
  questions       = $publicQuestions
}

$keysPayload = [ordered]@{
  paperKey = 'cuet-pg-2027-mock1'
  keys     = $keysMap
}

$publicJsonStr = $publicPaper | ConvertTo-Json -Depth 8
$keysJsonStr   = $keysPayload | ConvertTo-Json -Depth 8

[System.IO.File]::WriteAllText($outPublicJson, $publicJsonStr, $utf8NoBom)
[System.IO.File]::WriteAllText($outPublicJs, "window.cuetPg2027Mock1 = $publicJsonStr;`n", $utf8NoBom)
[System.IO.File]::WriteAllText($outKeysJson, $keysJsonStr, $utf8NoBom)
[System.IO.File]::WriteAllText($outKeysJs, "window.cuetPg2027Mock1Keys = $($keysMap | ConvertTo-Json -Depth 6);`n", $utf8NoBom)

Write-Output ("BUILT CUET PG 2027 MOCK 1: Total=$($publicQuestions.Count) Qs, MaxMarks=$($publicPaper.maxMarks), Keys=$($keysMap.Count)")
