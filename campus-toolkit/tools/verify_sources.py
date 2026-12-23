"""Rebuild both game datasets offline from the reviewed December 2026 inputs."""
import hashlib
from pathlib import Path
import runpy
import sys
import tempfile

import fetch_campus

root = Path(__file__).resolve().parents[1]
source = Path(sys.argv[1])
inputs = (root.parent/'research/MapInputs.sha256').read_text().splitlines()
if len(inputs) != 42:
    raise SystemExit('The source list has changed. Review it before release.')

with tempfile.TemporaryDirectory() as tmp:
    stage = Path(tmp)
    cache = stage/'input'
    cache.mkdir()
    for line in inputs:
        digest, name = line.split('  ')
        if Path(name).name != name:
            raise SystemExit('Expected an input filename.')
        content = (source/name).read_bytes()
        if hashlib.sha256(content).hexdigest() != digest:
            raise SystemExit(f'Unreviewed input: {name}')
        (cache/name).write_bytes(content)

    fetch_campus.OUT = str(stage)
    for tool, name in [('chapel_hill', 'unc.json'), ('canopy', 'canopy.json')]:
        path = root/'tools'/f'{tool}.py'
        sys.argv = [str(path), str(cache)]
        runpy.run_path(str(path), run_name='__main__')
        rebuilt = (stage/name).read_bytes()
        if rebuilt != (root/'data'/name).read_bytes():
            raise SystemExit(f'Distribution does not match rebuild: {name}')
        print(name, hashlib.sha256(rebuilt).hexdigest(), 'matches')
