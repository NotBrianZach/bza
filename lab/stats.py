"""Uncertainty for matched training runs. Standard library only."""
import math
import random
from statistics import mean, stdev

# Two-sided 95% Student t, by degrees of freedom.
T95 = (12.706,4.303,3.182,2.776,2.571,2.447,2.365,2.306,2.262,2.228,2.201,2.179,2.160,2.145,2.131)


def seed_interval(values):
    """Interval for the mean over training seeds, the unit that was replicated.

    None with one seed: a single run says nothing about how much runs differ.
    """
    if len(values)<2:
        return None
    df = len(values)-1
    half = (T95[df-1] if df<=len(T95) else 1.96+2.5/df)*stdev(values)/math.sqrt(len(values))
    return [mean(values)-half,mean(values)+half]


def bank_interval(groups, draws=4000):
    """Resample rule sets inside each kind. Holds the trained models fixed.

    groups is {kind: [mean difference of each rule set]}. This is the spread from which
    puzzles were asked, and leaves out the spread from training again.
    """
    rng = random.Random(148)
    means = sorted(mean(mean(rng.choices(g,k=len(g))) for g in groups.values()) for _ in range(draws))
    return [means[int(draws*.025)],means[int(draws*.975)-1]]


def contrast(values, margin=0):
    interval = seed_interval(values)
    return dict(mean=mean(values),seeds=values,ci95=interval,
                above=bool(interval and interval[0]>margin))
