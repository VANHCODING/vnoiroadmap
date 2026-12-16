// A new interpreter for each run keeps input, imports and globals isolated.
const runtime = new URL('../site/runtime/', self.location.href).href
importScripts(runtime + 'pyodide.js')
onmessage = async ({ data: { code, input, recorder } }) => {
  try {
    const py = await loadPyodide({ indexURL: runtime })
    py.globals.set('source', code)
    py.globals.set('stdin', input)
    if (recorder) {
      await py.runPythonAsync(recorder)
      const trace = await py.runPythonAsync(
        'json.dumps(record(source), ensure_ascii=False)',
      )
      postMessage({ trace: JSON.parse(trace) })
      return
    }
    const result = await py.runPythonAsync(`
import sys, io, traceback
sys.stdin = io.StringIO(stdin)
sys.stdout = sys.stderr = io.StringIO()
failed = False
try:
    exec(compile(source, 'main.py', 'exec'), {'__name__': '__main__'})
except SystemExit as e:
    if e.code:
        failed = True
        print(e)
except BaseException as e:
    failed = True
    traceback.print_exception(type(e), e, e.__traceback__.tb_next)
sys.stdout.getvalue()[:50000]
`)
    postMessage({ result, error: py.globals.get('failed') })
  } catch (e) {
    postMessage({ result: String(e), error: true })
  }
}
