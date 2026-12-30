"""Seeded question/answer/metadata entries following Reasoning Gym's protocol."""
import random
from collections import deque
from itertools import product


def rules(a, b, kind):
    x = (-a, 1, 0)
    y = (-b, 0, 1) if kind == 'fork' else (0, -b, 1)
    forward = [x, y]
    if kind == 'branch':
        forward = [(*x, 0), (*y, 0), (-2, 0, 0, 1)]
    if kind == 'long':
        forward = [(*x, 0), (*y, 0), (0, 0, -2, 1)]
    if kind == 'gate':
        return forward
    return forward + [tuple(-v for v in d) for d in forward]


def reachable(start, moves):
    # Only internal generators supply moves. Positive conserved prices bound BFS.
    distance = {start: 0}
    queue = deque([start])
    while queue:
        s = queue.popleft()
        for d in moves:
            t = tuple(x + y for x, y in zip(s, d))
            if min(t) >= 0 and t not in distance:
                distance[t] = distance[s] + 1
                queue.append(t)
    return distance


def price(a, b, kind):
    return (1, a, b if kind == 'fork' else a*b) + {
        'branch': (2,), 'long': (2*a*b,)
    }.get(kind, ())


def value(s, weights):
    return sum(x*y for x, y in zip(s, weights))


def question(s, t, moves, surface):
    if surface:
        return (f'Warehouse inventory {s}. Requested shipment {t}. '
                f'Available adjustments {moves}. Apply any adjustment repeatedly, '
                'adding coordinate by coordinate. Can the stock match the shipment exactly '
                'without ever going negative?')
    return (f'Start {s}. Target {t}. Each turn add one vector from {moves}. '
            'All counts must stay nonnegative. Unlimited turns. Can you reach the target exactly?')


class Exchange:
    def __init__(self, seed, split, pairs=1):
        rng = random.Random(seed)
        self.entries = []
        groups = ['chain', 'gate']
        if split == 'test':
            groups += ['surface', 'fork', 'branch', 'long', 'ratio']
        if split == 'practice':
            groups += ['fork']
        # Dev, discovery and practice cannot draw test starts (reserved first coordinate).
        for kind in groups:
            rates = range(6, 10) if kind == 'ratio' else range(2, 6)
            configs = list(product(rates, repeat=2))
            rng.shuffle(configs)
            for a, b in configs[:10]:
                count = 2*pairs if split == 'test' and kind in ('chain','surface','gate') else pairs
                self.add_group(rng, kind, a, b, count, split)
        if split == 'test':
            for i in range(20*pairs):
                names = rng.sample('ABCDEFGHIJKLMNPQRSTUVWXYZ', 6)
                links = [f'{x} before {y}' for x, y in zip(names, names[1:])]
                rng.shuffle(links)
                x, y = sorted(rng.sample(range(6), 2))
                for u, v in [(x, y), (y, x)]:
                    q = ', '.join(links) + f'. Is {names[u]} before {names[v]}?'
                    self.entries.append(dict(question=q, answer='yes' if u < v else 'no',
                                             metadata=dict(kind='ordering', group=f'order-{i}')))
        rng.shuffle(self.entries)

    def add_group(self, rng, kind, a, b, pairs, split):
        moves = rules(a, b, kind)
        weights = price(a, b, kind)
        n = len(weights)
        # Split by starting inventory, including both renderings of a chain.
        first = {'discover': (0, 1), 'dev': (2, 3), 'practice': (4, 5),
                 'test': (8, 9) if kind == 'surface' else (6, 7)}[split]
        pool = list(product(first, range(13 if kind == "gate" else 6), *([range(4)] * (n-2))))
        rng.shuffle(pool)
        for s in pool:
            total = value(s, weights)
            # Trades both ways reach far more, so their search is kept smaller.
            if total > (150 if kind == 'gate' else 60):
                continue
            dist = reachable(s, moves)
            yes = [t for t, steps in dist.items() if steps >= 2 and max(t) <= 26]
            if not yes:
                continue
            # Generate a nearby but impossible target.
            possible = set()
            for t in yes:
                possible.update([(t[0]+1, *t[1:]), (t[0]-1, *t[1:])])
            if kind == 'gate':
                # A one-way trade always leaves fewer goods. Negatives that only ran
                # trades backwards had more, so counting goods scored 87% (exchange-1).
                # Every negative now has fewer too. Every other one keeps the price, and
                # is impossible only because of the direction. The rest break the price.
                fewer = {t for t in possible if sum(t) < sum(s)}
                kept = {(total-a*y-a*b*z, y, z) for z in range(total//(a*b)+1)
                        for y in range((total-a*b*z)//a+1)}
                kept = {t for t in kept if sum(t) < sum(s) and t != s}
                possible = kept if pairs % 2 else fewer
            no = sorted(t for t in possible if min(t) >= 0 and max(t) <= 26 and t not in dist)
            if not no:
                continue
            for answer, choices in [('yes', yes), ('no', no)]:
                t = rng.choice(choices)
                meta = dict(kind=kind, group=f'{kind}-{a}-{b}', start=s, target=t,
                            moves=moves, steps=dist.get(t))
                self.entries.append(dict(question=question(s, t, moves, kind == 'surface'),
                                         answer=answer, metadata=meta))
            pairs -= 1
            if not pairs:
                return
        raise ValueError(f'Insufficient distinct starts for {kind} {a} {b}')

    def __getitem__(self, i):
        return self.entries[i]

    def __len__(self):
        return len(self.entries)

    @staticmethod
    def score_answer(answer, entry):
        return float(answer.strip().lower() == entry['answer'])


def dataset(name, seed, split, pairs):
    if name == 'exchange':
        return Exchange(seed, split, pairs)
    if name == 'leg_counting':
        import reasoning_gym
        return reasoning_gym.create_dataset(name, seed=seed, size=120)
    raise ValueError(name)
