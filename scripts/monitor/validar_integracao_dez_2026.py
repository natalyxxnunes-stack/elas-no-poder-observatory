"""Confere o recorte parlamentar integrado sem repetir consultas à API."""
from pathlib import Path
import hashlib
import json
import re

manifest = json.loads(Path("docs/auditorias/monitor-2026-08dez/manifesto.json").read_text())
def extract(path, name):
    return json.loads(re.search(r"export const " + name + r"[^=]*= ([\s\S]*?)(?: as const)?;\n", Path(path).read_text()).group(1))
mp = "src/data/monitor-camara.ts"
cp = "src/data/coautoria-camara.ts"
for path in (mp, cp):
    assert hashlib.sha256(Path(path).read_bytes()).hexdigest() == manifest["integracao"]["sha256_integrados"][Path(path).name]
rows = extract(mp, "MONITOR_CAMARA")
nodes = extract(cp, "COAUTORIA_NOS")
edges = extract(cp, "COAUTORIA_LIGACOES")
m = extract(mp, "MONITOR_META")
c = extract(cp, "COAUTORIA_META")
assert len(rows) == len(nodes) == 99
assert m["periodo"] == c["periodo"] == ["2026-01-01", "2026-12-08"]
assert m["coletaEm"] == c["coletaEm"] == "09/12/2026"
assert m["votacoesNominais"] == 147 and m["votacoesSemListaNaApi"] == 63
assert sum(r["emExercicioHoje"] for r in rows) == 89
assert all("em2026" in r and "ficha" in r for r in rows)
for k, v in manifest["integracao"]["totais"].items():
    assert sum(r[k] for r in rows) == v
assert all(0 <= r["votosRegistrados"] <= r["votacoesEmExercicio"] <= 147 for r in rows)
assert len(edges) == 2307
assert sum(bool(r["pesoAte20"]) for r in edges) == 184
assert sum(bool(r["pesoAte20"]) and r["entrePartidos"] for r in edges) == 111
assert sum(r["sozinha"] for r in nodes) == 1002
assert c["proposicoes"] == 1197
filtered = [r for r in rows if r["votacoesEmExercicio"] >= 20]
assert len(filtered) == 97
assert sum(r["votosRegistrados"] for r in filtered) == 10610
assert sum(r["votacoesEmExercicio"] for r in filtered) == 12916
print("OK: hashes, recorte, vínculos e denominadores do monitor de dezembro.")
