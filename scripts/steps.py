"""Build per-example recordings for instant playback without starting Pyodide."""
import json
import sys
import contextlib
from pathlib import Path
import io
import ast

root = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(root / "src/sim"))
from record import record

folder = root / "public/steps"
folder.mkdir(exist_ok=True)
sizes, cuts = {}, []
def inputs(code):
    """Locate editable inputs by source span. Keep the program intact."""
    fields = []
    lines = code.splitlines()
    def add(node, label):
        if node.lineno != node.end_lineno:
            return
        text = ast.get_source_segment(code, node)
        if len(text) > 250 or not any(c in text for c in "0123456789'\""):
            return
        try:
            val = ast.literal_eval(node)
        except (ValueError, SyntaxError, TypeError):
            val = None
        if val is None and not isinstance(node, (ast.List, ast.Tuple)):
            return
        start = len(lines[node.lineno-1].encode()[:node.col_offset].decode())
        kind = "array" if (isinstance(val, list) and len(val) > 1 and
            all(type(v) == int and 0 <= v < 100 for v in val)) else "literal"
        fields.append([node.lineno - 1, start, text, label, kind])
    for stmt in ast.parse(code).body:
        if isinstance(stmt, ast.Assign):
            name = ast.unparse(stmt.targets[0])
            if '[' not in name and '.' not in name:
                if isinstance(stmt.targets[0], ast.Tuple) and isinstance(stmt.value, ast.Tuple):
                    for key,value in zip(stmt.targets[0].elts,stmt.value.elts):
                        add(value, ast.unparse(key))
                else:
                    add(stmt.value, name)
        elif isinstance(stmt, ast.For):
            add(stmt.iter, ast.unparse(stmt.target))
            if isinstance(stmt.iter, ast.Call) and isinstance(stmt.iter.func,ast.Attribute) and stmt.iter.func.attr == 'split':
                add(stmt.iter.func.value, ast.unparse(stmt.target))
        elif isinstance(stmt, ast.Expr) and isinstance(stmt.value, ast.Call) and isinstance(stmt.value.func,ast.Attribute) and stmt.value.func.attr == 'append':
            add(stmt.value.args[0], ast.unparse(stmt.value.func))
    # Function arguments, e.g. print(gcd(252,105)) and for i in range(10).
    for stmt in ast.parse(code).body:
        if not isinstance(stmt, (ast.Expr, ast.For, ast.Assign)):
            continue
        for call in ast.walk(stmt.iter if isinstance(stmt, ast.For) else stmt.value):
            if not isinstance(call, ast.Call) or not call.args or not isinstance(call.func, ast.Name):
                continue
            if call.func.id in ('print', 'float', 'int', 'len','enumerate','zip','reversed'):
                continue
            for i,value in enumerate(call.args):
                if any(v[0] == value.lineno - 1 for v in fields):
                    continue
                if len(call.args)>1 and call.lineno == call.end_lineno:
                    group = ast.Tuple(elts=call.args, ctx=ast.Load())
                    ast.copy_location(group, call.args[0])
                    group.end_col_offset = call.args[-1].end_col_offset
                    add(group, call.func.id + '(…)')
                    break
                add(value, call.func.id + '(…)')
    return sorted(fields)[:6]
for file in sorted((root / "examples").glob("*.py")):
    code = file.read_text(encoding="utf8").strip().split('"""', 2)[2].strip()
    result = record(code)
    with contextlib.redirect_stdout(io.StringIO()) as out:
        exec(compile(code, "reference.py", "exec"), {"__name__": "__main__"})
    assert result["output"] == out.getvalue()[:2400], file
    assert result["steps"] and result["output"].strip(), file
    sizes[file.stem] = len(result["steps"])
    if result["cut"]:
        cuts.append(file.stem)
    if "--test" not in sys.argv:
        (folder / (file.stem + ".json")).write_text(json.dumps(
            dict(code=code, fields=inputs(code), **result), separators=(",", ":"), ensure_ascii=False
        ), encoding="utf8")
    else:
        cached = json.loads((folder / (file.stem + ".json")).read_text(encoding="utf8"))
        assert cached["code"] == code, f"Rebuild {file.name} using python scripts/steps.py"
        assert cached["steps"] and cached["output"], file
print(len(sizes), "recordings,", sum(sizes.values()), "steps. Limited:", cuts)
print("Short:", [k for k in sizes if sizes[k] < 3])
