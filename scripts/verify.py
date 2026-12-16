"""Run every lesson in a separate namespace, then check core algorithms."""
from pathlib import Path
from contextlib import redirect_stdout
from math import gcd, comb
from bisect import bisect_left
import ast
import io
import json
import random

root = Path(__file__).resolve().parents[1]
chapters = json.loads((root / 'src/roadmap.json').read_text(encoding='utf8'))
ids = [lesson['id'] for chapter in chapters for lesson in chapter['lessons']]
assert len(chapters) == 26 and len(set(ids)) == len(ids) == 126
samples = {}
for f in sorted((root / 'examples').glob('*.py')):
    assert f.stem.split('_')[0] in ids
    code = f.read_text(encoding='utf8')
    assert ast.get_docstring(ast.parse(code)), f
    scope = {'__name__': '__main__'}
    output = io.StringIO()
    with redirect_stdout(output):
        exec(compile(code, str(f), 'exec'), scope)
    assert output.getvalue().strip(), f
    samples[f.stem] = scope

assert set(ids) <= samples.keys()
print('Passed:', len(samples), 'programs for', len(ids), 'lessons')
rng = random.Random(2026)
for _ in range(100):
    a = [rng.randrange(25) for _ in range(rng.randrange(25))]
    b = sorted(a)
    assert samples['04-03']['merge_sort'](a) == b
    assert samples['04-04']['radix_sort'](a) == b
    inv = sum(x > y for i, x in enumerate(a) for y in a[i+1:])
    assert samples['20-04']['count'](a) == (b, inv)
    samples['04-02']['quick_sort'](a, 0, len(a) - 1)
    assert a == b
    x, y = rng.randrange(40), rng.randrange(40)
    assert samples['06-02']['lower_bound'](b, x) == bisect_left(b, x)
    assert samples['03-01']['gcd'](x, y) == gcd(x, y)
    assert samples['03-06']['choose'](x, y) == comb(x, y)
    assert samples['15-02']['count'](x, 3) == x // 3 + 1
    if a:
        w = samples['22-05']['Wavelet'](a)
        assert [w.kth(0, len(a), i+1) for i in range(len(a))] == b
primes = samples['03-02']['sieve'](300)
assert primes == [n for n in range(301) if samples['17-01']['is_prime'](n)]
for p in primes:
    for a in range(p):
        r = samples['24-02']['sqrt_mod'](a, p)
        if r is None:
            assert not any(x*x % p == a for x in range(p))
        else:
            assert r*r % p == a
assert samples['10-03']['dijkstra']([[(1, 2)], [], []], 0) == [0, 2, float('inf')]
assert samples['24-03']['multiply']([1, 2], [3, 4]) == [3, 10, 8]
rb = samples['08-03_90']
def check_red_black(t):
    if t is None:
        return 1
    assert not rb['red'](t['right'])
    assert not (t['red'] and rb['red'](t['left']))
    h = check_red_black(t['left'])
    assert h == check_red_black(t['right'])
    return h + int(not t['red'])

tree = None
keys = set()
for _ in range(100):
    x = rng.randrange(80)
    keys.add(x)
    tree = rb['insert'](tree, x)
    tree['red'] = False
    check_red_black(tree)
    assert rb['inorder'](tree) == sorted(keys)

assert set(samples['09-07_90']['tin']) == set(range(5))
assert not samples['09-07_90']['active']
print('Algorithm checks passed')
