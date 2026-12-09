#!/usr/bin/env python3
"""Integra SOMENTE o artefato homologado da coleta parlamentar de 09/12/2026.
Não consulta dados pessoais, não altera resultados eleitorais, não publica o site.
Uso na raiz: python3 -I scripts/monitor/integrar_coleta_dez_2026.py PASTA_ARTEFATO
"""
from pathlib import Path
import hashlib
import json
import re
import sys

src=Path(sys.argv[1])
expected={
    "monitor-camara.ts":"12548bcff46e3856b7f9bcfc60204ac467bea30b18244998f72cdbf6963bdd32",
    "coautoria-camara.ts":"832ed6ae7af82ccf1a76f6e1273ec457f08551f3ddece51f6376a620e478d0e0",
}
manifest=json.loads((src/"manifesto.json").read_text())
assert manifest["sha256"]==expected
for name,digest in expected.items():
    assert hashlib.sha256((src/name).read_bytes()).hexdigest()==digest, name

def get(text,name):
    pat=r"export const "+name+r"[^=]*= ([\s\S]*?)(?: as const)?;\n"
    return json.loads(re.search(pat,text).group(1))

def change(path,old,new):
    p=Path(path)
    text=p.read_text(encoding="utf8")
    assert text.count(old)==1,(path,old)
    p.write_text(text.replace(old,new),encoding="utf8")

mp=Path("src/data/monitor-camara.ts")
cp=Path("src/data/coautoria-camara.ts")
old=mp.read_text(encoding="utf8")
oldrows=get(old,"MONITOR_CAMARA")
oldmeta=get(old,"MONITOR_META")
new=(src/mp.name).read_text(encoding="utf8")
co=(src/cp.name).read_text(encoding="utf8")
m=get(new,"MONITOR_META")
c=get(co,"COAUTORIA_META")
rows=get(new,"MONITOR_CAMARA")
nodes=get(co,"COAUTORIA_NOS")
edges=get(co,"COAUTORIA_LIGACOES")
assert oldmeta["periodo"]==["2026-01-01","2026-11-03"]
assert m==manifest["monitor"] and c==manifest["coautoria"]
assert m["periodo"]==c["periodo"]==["2026-01-01","2026-12-08"]
assert m["coletaEm"]==c["coletaEm"]=="09/12/2026"
previous={x["id"]:x for x in oldrows}
newids={x["id"] for x in rows}
nodeids={x["id"]:x for x in nodes}
assert newids==set(previous)==set(nodeids) and len(rows)==len(nodes)==99
assert all(x["uf"]==previous[x["id"]]["uf"] for x in rows)
keys=("votacoesEmExercicio","votosRegistrados","proposicoes","discursos")
for x in rows:
    assert 0<=x["votosRegistrados"]<=x["votacoesEmExercicio"]<=m["votacoesNominais"]
    assert all(x[k]>=previous[x["id"]][k] for k in keys)
    assert x["proposicoes"]==sum(x["proposicoesPorTipo"].values())==nodeids[x["id"]]["proposicoes"]
    for k in ("em2026","ficha"):
        assert k in previous[x["id"]]
        x[k]=previous[x["id"]][k]
assert [sum(x[k] for x in rows) for k in keys]==[12935,10624,2090,1817]
assert sum(x["emExercicioHoje"] for x in rows)==89
assert m["votacoesNominais"]==147 and m["votacoesSemListaNaApi"]==63
assert len(edges)==c["ligacoes"]==2307
assert len({tuple(sorted((x["a"],x["b"]))) for x in edges})==len(edges)
assert all(x["a"] in newids and x["b"] in newids and x["a"]!=x["b"] and 0<=x["pesoAte20"]<=x["peso"] for x in edges)
assert sum(x["peso"] for x in edges)==8909 and sum(x["pesoAte20"] for x in edges)==337
assert sum(bool(x["pesoAte20"]) for x in edges)==184
assert sum(x["entrePartidos"] for x in edges)==1920
assert sum(bool(x["pesoAte20"]) and x["entrePartidos"] for x in edges)==111
assert sum(x["sozinha"] for x in nodes)==1002
assert c["proposicoes"]==1197
# Usar o tipo anterior, que contém os campos eleitorais já publicados.
header=old[:old.index("export const MONITOR_META")]
header=header.replace(" * não editar à mão."," * Integração do corte de 08/12/2026 por integrar_coleta_dez_2026.py.\n * Resultado eleitoral preservado da versão anterior de 04/11/2026; não editar à mão.")
m["resultadoEleitoralReferencia"]="classificação eleitoral preservada da versão de 04/11/2026"
m["exercicioReferencia"]="2026-12-08"
mp.write_text(header+"export const MONITOR_META = "+json.dumps(m,ensure_ascii=False)+" as const;\n"+"export const MONITOR_CAMARA: readonly LinhaMonitor[] = "+json.dumps(rows,ensure_ascii=False,indent=0)+";\n",encoding="utf8")
cp.write_text(co,encoding="utf8")
change("src/routes/metodo.tsx",'["Monitor de mandato e coautoria", "Câmara, coleta de 04/11/2026; período de 01/01 a 03/11/2026."],','["Monitor de mandato e coautoria", "Câmara, coleta de 09/12/2026; período de 01/01 a 08/12/2026. Classificação eleitoral preservada do monitor de 04/11."],')
change("src/routes/monitor.tsx","A classificação descreve o resultado eleitoral, não a atuação parlamentar.","A classificação eleitoral foi preservada da versão de 04/11, pois a totalização nacional de dezembro contém lacunas. Ela descreve o resultado eleitoral, não a atuação parlamentar, a diplomação ou a posse.")
change("src/routes/monitor.tsx",'fora do exercício na coleta de ${MONITOR_META.coletaEm}','fora do exercício em ${data(MONITOR_META.periodo[1])}')
change("src/routes/monitor.tsx","Resultado de 2026 ligado pelo CPF, que não é gravado. Scripts:","Resultado de 2026 preservado do cruzamento de novembro, anteriormente ligado pelo CPF, que não é publicado. O exercício atual tem como referência 08/12. Scripts:")
change("src/routes/coautoria.tsx","partido no cadastro da Câmara em {COAUTORIA_META.coletaEm}.","partido no cadastro da Câmara com referência em 08/12/2026 (coleta em {COAUTORIA_META.coletaEm}).")
change("src/routes/coautoria.tsx","projetos em 2023 para 83,7% em 2026, na direção da hipótese.","projetos em 2023 para 83,7% no recorte de 2026 encerrado em 03/11, na direção da hipótese. Esta comparação histórica não foi recalculada com o recorte de dezembro.")
change("scripts/base-publica/gerar.ts","Uma linha por deputada federal que passou pela Câmara no período: votos registrados nas votações nominais do plenário, proposições assinadas (autora ou coautora) e discursos.","Uma linha por deputada federal que passou pela Câmara no período: votos registrados, proposições assinadas e discursos. O exercício tem como referência o último dia do período (08/12); a classificação eleitoral é a da versão de 04/11.")
change("scripts/base-publica/gerar.ts",'"em_exercicio_na_coleta"','"em_exercicio_no_corte"')
doc=Path("docs/auditorias/monitor-2026-08dez/manifesto.json")
doc.parent.mkdir(parents=True,exist_ok=True)
manifest["integracao"]={"run_origem":48358936700,"artifact_id":16312772668,"resultado_eleitoral":"preservado de 04/11/2026; 99 vínculos por ID da Câmara","periodo":["2026-01-01","2026-12-08"],"totais":{k:sum(x[k] for x in rows) for k in keys},"sha256_integrados":{p.name:hashlib.sha256(p.read_bytes()).hexdigest() for p in (mp,cp)}}
doc.write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+"\n",encoding="utf8")
print("OK: 99 registros, 2307 ligações, classificação eleitoral preservada, hashes e totais conferidos.")
