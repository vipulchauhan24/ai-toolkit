#!/usr/bin/env python3
"""Turn a spring into a CSS linear() easing curve and report when it settles.

Usage:
    python3 spring_curve.py --duration 0.5 --bounce 0.2
    python3 spring_curve.py --stiffness 170 --damping 26 --mass 1
    python3 spring_curve.py --duration 0.5 --bounce 0.2 --points 30

Two ways to describe the spring:
    --duration SECONDS --bounce B   bounce runs from -1 to 1 (0 = no overshoot, 0.2 = slight).
                                    Mapping (mass 1): omega = 2*pi/duration; damping ratio =
                                    1 - bounce for bounce >= 0, and 1/(1 + bounce) below 0.
    --stiffness K --damping C --mass M   physical values (mass defaults to 1).

The curve is the step response from 0 to 1 with no starting velocity. The output is a linear()
function with evenly spaced points, plus the settle time (the last moment the spring is more than
1 percent away from 1). Use that settle time as the CSS transition duration.

Prints:
    --ease-spring: linear(...);
    settle: 412ms | damping ratio 0.800 | overshoot 1.5%

Standard library only. Python 3.8 or newer.
Exit 0: curve printed. Exit 2: bad arguments.
"""
import argparse
import math
import sys

TOLERANCE = 0.01


def spring_params(duration=None, bounce=None, stiffness=None, damping=None, mass=1.0):
    """Return (omega, zeta) for either input style."""
    if duration is not None:
        if duration <= 0:
            raise ValueError("duration must be above 0")
        if bounce is None:
            bounce = 0.0
        if not -1 < bounce < 1:
            raise ValueError("bounce must be between -1 and 1 (exclusive)")
        omega = 2 * math.pi / duration
        zeta = 1 - bounce if bounce >= 0 else 1 / (1 + bounce)
        return omega, zeta
    if stiffness is None or damping is None:
        raise ValueError("give --duration (and --bounce), or --stiffness and --damping")
    if stiffness <= 0 or mass <= 0 or damping < 0:
        raise ValueError("stiffness and mass must be above 0, damping 0 or more")
    omega = math.sqrt(stiffness / mass)
    zeta = damping / (2 * math.sqrt(stiffness * mass))
    return omega, zeta


def step_response(t, omega, zeta):
    """Position at time t of a spring pulled from 0 towards 1, starting at rest."""
    if t <= 0:
        return 0.0
    if zeta < 1:
        wd = omega * math.sqrt(1 - zeta * zeta)
        decay = math.exp(-zeta * omega * t)
        return 1 - decay * (math.cos(wd * t) + (zeta * omega / wd) * math.sin(wd * t))
    if zeta == 1:
        return 1 - math.exp(-omega * t) * (1 + omega * t)
    root = math.sqrt(zeta * zeta - 1)
    r1 = -omega * (zeta - root)
    r2 = -omega * (zeta + root)
    return 1 - (r2 * math.exp(r1 * t) - r1 * math.exp(r2 * t)) / (r2 - r1)


def settle_time(omega, zeta, step=0.001, limit=20.0):
    """Last time the spring is further than TOLERANCE from 1."""
    last_out = 0.0
    t = 0.0
    while t < limit:
        if abs(step_response(t, omega, zeta) - 1) > TOLERANCE:
            last_out = t
        t += step
    return last_out + step


def overshoot(omega, zeta, settle):
    peak = 0.0
    t = 0.0
    while t <= settle:
        peak = max(peak, step_response(t, omega, zeta))
        t += 0.001
    return max(0.0, peak - 1)


def linear_curve(omega, zeta, points=40):
    """Return (css_text, settle_seconds). Points are evenly spaced; the last is exactly 1."""
    if points < 3:
        raise ValueError("points must be 3 or more")
    settle = settle_time(omega, zeta)
    values = []
    for i in range(points):
        v = step_response(settle * i / (points - 1), omega, zeta)
        values.append(round(v, 4))
    values[0] = 0
    values[-1] = 1
    text = ", ".join(f"{v:g}" for v in values)
    return f"linear({text})", settle


def main(argv=None):
    ap = argparse.ArgumentParser(description="Make a CSS linear() curve from a spring.")
    ap.add_argument("--duration", type=float, help="perceptual duration in seconds")
    ap.add_argument("--bounce", type=float, help="-1 to 1; 0.2 is a slight overshoot")
    ap.add_argument("--stiffness", type=float)
    ap.add_argument("--damping", type=float)
    ap.add_argument("--mass", type=float, default=1.0)
    ap.add_argument("--points", type=int, default=40, help="points in the curve (default 40)")
    try:
        args = ap.parse_args(argv)
    except SystemExit as exc:
        return 2 if exc.code else 0
    try:
        omega, zeta = spring_params(args.duration, args.bounce, args.stiffness, args.damping, args.mass)
        css, settle = linear_curve(omega, zeta, args.points)
    except ValueError as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        return 2
    over = overshoot(omega, zeta, settle)
    print(f"--ease-spring: {css};")
    print(f"settle: {round(settle * 1000)}ms | damping ratio {zeta:.3f} | overshoot {over * 100:.1f}%")
    return 0


if __name__ == "__main__":
    sys.exit(main())
