// Runs the learner's Python in a Web Worker using Pyodide (CPython compiled to WebAssembly).
const BASE = 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/';
importScripts(BASE + 'pyodide.js');

const ready = loadPyodide({ indexURL: BASE });

// Splits a reference solution into starter stubs and the tests that follow them
const SPLIT = `
import ast, json
tree = ast.parse(solution)
keep = (ast.Import, ast.ImportFrom, ast.FunctionDef, ast.ClassDef)
starter, tests = [], []
def stub(node):
    node.body = [ast.Pass()]
    return node
for node in tree.body:
    if isinstance(node, (ast.Import, ast.ImportFrom)):
        starter.append(ast.unparse(node))
    elif isinstance(node, ast.FunctionDef):
        starter.append(ast.unparse(stub(node)))
    elif isinstance(node, ast.ClassDef):
        node.body = [stub(m) if isinstance(m, ast.FunctionDef) else m for m in node.body]
        starter.append(ast.unparse(node))
    else:
        tests.append(ast.unparse(node))
json.dumps({"starter": "\\n\\n".join(starter) + "\\n", "tests": "\\n".join(tests)})
`;

self.onmessage = async ({ data }) => {
  let output = '';
  try {
    const py = await ready;
    py.setStdout({ batched: (line) => (output += line + '\n') });
    py.setStderr({ batched: (line) => (output += line + '\n') });
    const globals = py.toPy({});
    if (data.type === 'split') {
      globals.set('solution', data.solution);
      self.postMessage({ id: data.id, ok: true, ...JSON.parse(py.runPython(SPLIT, { globals })) });
    } else {
      await py.runPythonAsync(data.code, { globals });
      self.postMessage({ id: data.id, ok: true, output });
    }
    globals.destroy();
  } catch (error) {
    // Keep only the part of the traceback that refers to the learner's code
    const message = String(error.message || error);
    const start = message.indexOf('File "<exec>"');
    self.postMessage({ id: data.id, ok: false, output: output + (start >= 0 ? message.slice(start) : message) });
  }
};
