"""Create a small drag-and-drop source distribution without changing local lessons."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
import json
import re

root = Path(__file__).resolve().parents[1]
target = root / 'output' / 'PyRoad-GitHub'
archive = target.with_suffix('.zip')


def read(path):
    return (root / path).read_bytes().decode('utf8')


def encode(obj):
    return json.dumps(obj, ensure_ascii=False, separators=(',', ':')).encode('utf8')


files = {}
for name in ['.gitignore', 'ART.md', 'README.md', 'Mo-PyRoad.cmd', 'index.html',
             'package-lock.json', 'public/logo.svg', 'public/python-worker.js',
             'public/summit.png']:
    files[name] = (root / name).read_bytes()
for folder in ('src', 'scripts'):
    for file in sorted((root / folder).rglob('*')):
        if file.is_file() and file.suffix in {'.jsx', '.js', '.json', '.mjs', '.py', '.css'}:
            files[file.relative_to(root).as_posix()] = file.read_bytes()

lessons = {}
for file in sorted((root / 'examples').glob('*.py')):
    stem = file.stem
    assert re.fullmatch(r'\d\d-\d\d(?:_\d+)?', stem)
    program = read(file)
    recording = read('public/steps/' + stem + '.json')
    info = json.loads(recording)
    assert info['code'] == program.replace('\r\n', '\n').split('"""', 2)[2].strip(), stem
    assert info['steps'], stem
    lessons[stem] = dict(program=program, recording=recording)
assert set(lessons) == {f.stem for f in (root / 'public/steps').glob('*.json')}
assert all(item['id'] in lessons for chapter in json.loads(read('src/roadmap.json'))
           for item in chapter['lessons'])
files['lessons.json'] = encode(lessons)

config = read('vite.config.js')
loader = "import './scripts/lessons.mjs'"
if loader not in config:
    config = loader + '\n' + config
files['vite.config.js'] = config.encode('utf8')
package = json.loads(read('package.json'))
package['scripts'].update({
    'pretest': 'node scripts/lessons.mjs',
    'presteps': 'node scripts/lessons.mjs',
    'poststeps': 'node scripts/lessons.mjs --repack',
})
files['package.json'] = (json.dumps(package, ensure_ascii=False, indent=2) + '\n').encode()
for path in ['examples/', 'public/steps/']:
    if path not in files['.gitignore'].decode().splitlines():
        files['.gitignore'] += ('\n' + path + '\n').encode()
intro = """## Bản gọn cho GitHub

Tệp `lessons.json` chứa mã Python và dữ liệu mô phỏng. Khi chạy Vite, dự án tự tạo
`examples/` và `public/steps/` từ tệp này. Giữ `lessons.json` ở cùng cấp với
`package.json`. Sau khi chỉnh các ví dụ, chạy `npm.cmd run steps` để cập nhật
`lessons.json`. Nếu cần bản để tải lên qua trình duyệt, chạy
`python scripts/github.py` sau khi tạo lại các bước.

"""
readme = read('README.md').replace('\r\n', '\n')
if intro not in readme:
    readme = readme.replace('## Mở trên Windows', intro + '## Mở trên Windows')
files['README.md'] = readme.encode('utf8')
assert len(files) < 100
if target.exists():
    extras = [p for p in target.rglob('*') if p.is_file()
              and p.relative_to(target).as_posix() not in files]
    if extras:
        raise RuntimeError(f'Unexpected files in {target}, e.g. {extras[0]}')
for name, content in files.items():
    path = target / name
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(content)
with ZipFile(archive, 'w', ZIP_DEFLATED) as z:
    for name in files:
        z.write(target / name, name)
with ZipFile(archive) as z:
    assert z.testzip() is None and len(z.namelist()) == len(files)
print(len(files), 'files,', len(lessons), 'programs and recordings,', archive.stat().st_size, 'bytes')
