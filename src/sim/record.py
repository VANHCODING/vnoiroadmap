"""Record completed Python statements without modifying the example's source."""
import ast
from collections import deque
from contextlib import redirect_stdout
from io import StringIO
from itertools import islice
import json
import math
import sys
from types import ModuleType


def compact(obj, depth=0, budget=None):
    """Copy a small, JSON-safe view. Never iterate generators or call user repr."""
    if budget is None:
        budget = [240]
    budget[0] -= 1
    if depth > 7 or budget[0] < 0:
        return "…"
    if obj is None or isinstance(obj, bool):
        return obj
    if isinstance(obj, int):
        if obj.bit_length() > 320:
            return f"{obj.bit_length()} bit"
        return str(obj) if abs(obj) > 2**53 - 1 else obj
    if isinstance(obj, float):
        if math.isfinite(obj):
            return float(f"{obj:.8g}")
        return "∞" if obj > 0 else "−∞" if obj < 0 else "NaN"
    if isinstance(obj, complex):
        return f"{obj.real:.4g}{obj.imag:+.4g}j"
    if isinstance(obj, str):
        return obj[:100] + ("…" if len(obj) > 100 else "")
    if isinstance(obj, (list, tuple, deque, set, frozenset, range)):
        out = []
        for val in islice(obj, 64):
            out.append(compact(val, depth + 1, budget))
            if budget[0] <= 0:
                break
        if len(obj) > len(out):
            out.append("…")
        return out
    if isinstance(obj, dict):
        out = {}
        for key, val in islice(obj.items(), 48):
            out[str(compact(key, depth + 1, budget))[:64]] = compact(val, depth + 1, budget)
            if budget[0] <= 0:
                break
        if len(obj) > len(out):
            out["…"] = "…"
        return out
    if hasattr(obj, "__dict__") and type(obj).__module__ == "__main__":
        return compact(vars(obj), depth, budget)
    return type(obj).__name__


def record(code, limit=1400):
    source = code.splitlines()
    tree = ast.parse(code, "lesson.py")
    program = compile(tree, "lesson.py", "exec")
    scope = {"__name__": "__main__"}
    stdout = StringIO()
    steps, stack, pending = [], [], {}
    previous = {}
    output = ""
    skipped = size = 0

    def capture(frame, line, event, result=None):
        nonlocal previous, output, skipped, size
        if len(steps) >= limit or size > 1400000:
            skipped += 1
            if skipped == 1:
                sys.settrace(None)
            return
        local = frame.f_locals
        data = {**scope, **local} if local is not scope else local
        values = {k: compact(v) for k, v in data.items() if k != "_" and
                  not k.startswith("__") and not isinstance(v, ModuleType) and not callable(v)}
        if event == "return":
            values["↩"] = compact(result)
        changes = {k: v for k, v in values.items() if k not in previous or previous[k] != v}
        remove = list(previous.keys() - values.keys())
        text = stdout.getvalue()[:2400]
        out = text[len(output):]
        if not changes and not remove and not out and event == "line":
            t = source[line-1].strip()
            if t.startswith(("import ", "from ", "def ", "class ", "@", "#")):
                return
            if steps and steps[-1][0] == line and steps[-1][2] == stack[-8:]:
                return
        previous = values
        output = text
        item = [line, event, stack[-8:], changes, remove, out]
        steps.append(item)
        size += len(json.dumps(item, ensure_ascii=False))

    def trace(frame, event, arg):
        nonlocal skipped
        if skipped or frame.f_code.co_filename != "lesson.py":
            return None
        name = frame.f_code.co_name
        if name.startswith("<") and name != "<module>":
            return None
        if event == "call":
            if name != "<module>":
                stack.append(name)
                capture(frame, frame.f_lineno, "call")
            return trace
        if event not in ("line", "return"):
            return trace
        line = pending.pop(frame, None)
        if event == "line":
            if line is not None:
                capture(frame, line, "line")
            pending[frame] = frame.f_lineno
        else:
            if line is not None:
                capture(frame, line, "return" if stack else "line", arg)
            if stack:
                stack.pop()
        return trace

    old_trace = sys.gettrace()
    with redirect_stdout(stdout):
        try:
            sys.settrace(trace)
            exec(program, scope)
        finally:
            sys.settrace(old_trace)
            pending.clear()
    return {"steps": steps, "cut": bool(skipped), "output": stdout.getvalue()[:2400]}
