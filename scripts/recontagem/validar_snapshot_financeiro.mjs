import { createHash } from "node:crypto";
import { FINANCAS_NACIONAL_DEZ as D, FINANCAS_NACIONAL_DEZ_COLUNAS, FINANCAS_NACIONAL_DEZ_LINHAS } from "../../src/data/financas-nacional-dez-2026.ts";
import { BASE_PUBLICA } from "../../src/data/base-publica.ts";
/**
 * Valida o corte financeiro efetivamente publicado no site.
 * Fontes: TSE 25/11/2026; auditoria independente conciliada ao método original.
 * Os cortes históricos continuam disponíveis em docs/auditorias/.
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";

const raiz = path.join(process.cwd(), "docs/auditorias/financiamento-2026-25nov");
const ler = (arquivo) => JSON.parse(readFileSync(path.join(raiz, arquivo), "utf8"));
const receita = ler("receitas-agregadas.json");
const fefc = ler("fefc-proporcional.json");
const fefcTitulares = ler("fefc-titulares.json");
const despesas = ler("despesas-agregadas.json");
const manifest = ler("manifest.json");
const reconciliacao = ler("reconciliacao.json");

assert.equal(receita.baseGeneratedAt, "25/11/2026 04:05:30");
assert.equal(manifest.candidaturas.gerado_em, "25/11/2026 16:30:55");
assert.equal(receita.csvSha256, "7cbbb11fb8004591e42ebb1ec1432585740c5b2436cd5f3ff65765e921247f29");
assert.equal(receita.csvSha256, manifest.contas.receitas.csv_sha256);
assert.equal(despesas.sha256.contratadas, manifest.contas.despesas_contratadas.csv_sha256);
assert.equal(despesas.sha256.pagas, manifest.contas.despesas_pagas.csv_sha256);
assert.equal(despesas.sha256.receitas, receita.csvSha256);
assert.equal(receita.rawRows, receita.rowsProcessed + receita.duplicateRows);
assert.equal(receita.duplicateRows, 978);
assert.equal(receita.candidaciesWithRevenue, 19692);
assert.deepEqual(receita.tiposPrestacao, {
  FINAL: 19454,
  PARCIAL: 164,
  "RELATÓRIO FINANCEIRO": 74,
});
assert.equal(receita.unmatchedCandidacies, 0);
assert.equal(receita.genderMismatchRows, 0);

const prop = receita.universes.proporcional;
const maj = receita.universes.majoritario;
assert.equal(prop.registeredCandidacies, fefc.total.candidaturas);
assert.equal(prop.registeredCandidacies, 19531);
assert.equal(prop.registeredFeminineCandidacies, 6953);
assert.equal(
  prop.registeredCandidacies,
  despesas.proporcional.FEMININO.candidaturas + despesas.proporcional.MASCULINO.candidaturas,
);
const valores = Object.values(prop.feminineRevenueByRace);
assert.ok(Math.abs(valores.reduce((a, b) => a + b.value, 0) - prop.feminineRevenue) < 0.01);
assert.equal(valores.reduce((a, b) => a + b.candidacies, 0), prop.feminineCandidaciesWithRevenue);
assert.equal(Number((100 * prop.feminineRevenueByRace.BRANCA.value / prop.feminineRevenue).toFixed(1)), 56.1);
assert.ok(Math.abs(prop.totalRevenue + maj.totalRevenue - 7026864553.75) < 0.01);
assert.ok(Math.abs(prop.feminineRevenue + maj.feminineRevenue - 2039869234.05) < 0.01);
assert.equal(fefcTitulares.total.candidaturas, 20065);
assert.ok(Math.abs(fefcTitulares.total.fefc - 5035316334.04) < 0.01);
assert.ok(Math.abs(fefcTitulares.total.mulheres.fefc - 1672964894.43) < 0.01);
assert.equal(despesas.auditoria.pagoSemPrestador, 0);
assert.equal(despesas.auditoria.doadorSemReceita, 0);
assert.equal(reconciliacao.status, "CONFERIDO_POR_SCRIPT_ORIGINAL");
assert.equal(Object.keys(reconciliacao.comparacoes).length, 14);
assert.ok(Object.values(reconciliacao.comparacoes).every((v) => v.dif === 0));

assert.equal(manifest.status, "FINANCEIRO_POS_17_11_RESULTADO_ELEITORAL_INCOMPLETO");
assert.equal(manifest.divergencias_totalizacao["DEPUTADO FEDERAL"].encontrado, 505);
assert.equal(manifest.divergencias_totalizacao["DEPUTADO ESTADUAL"].encontrado, 1011);

const achados = readFileSync("src/data/achados.ts", "utf8");
const bloco = achados.split('id: "dinheiro-brancas-peso"')[1]?.split("\n  },")[0];
assert.ok(bloco && bloco.includes('valor: "56,1%"'), "Manchete divergente");
assert.ok(bloco.includes("25/11/2026"), "Achado precisa informar o novo corte");
assert.ok(bloco.includes("valor: 56.1"), "Gráfico divergente");

console.log("OK: receita, FEFC, despesas, gênero, raça, corte, achados e alerta de totalização.");
console.log("56,1% =", prop.feminineRevenueByRace.BRANCA.value, "/", prop.feminineRevenue, "na base de 25/11/2026");


/** Recorte adicional de 08/12. Não substitui as validações históricas de novembro. */
const cent = n => Math.round(n * 100);
const soma = xs => xs.reduce((a, b) => a + b, 0);
for (const d of [D.total, ...Object.values(D.universes)]) {
  assert.equal(d.titulares, d.noArquivo + d.ausentes);
  assert.equal(d.noArquivo, d.positivas + d.zeros);
  assert.equal(cent(d.receitaBruta), cent(d.repasses) + cent(d.semRepasses));
}
for (const k of ["titulares","noArquivo","positivas","zeros","ausentes"]) {
  assert.equal(D.total[k], soma(Object.values(D.universes).map(d => d[k])), k);
}
for (const k of ["receitaBruta","repasses","semRepasses","fefcBruto","fefcPartidos"]) {
  assert.equal(cent(D.total[k]), soma(Object.values(D.universes).map(d => cent(d[k]))), k);
}
for (const [u,d] of Object.entries(D.universes)) {
  const gs = [d.mulheres,d.homens];
  assert.equal(d.titulares - soma(gs.map(g => g.titulares)), u === "majoritario" ? 1 : 0);
  assert.equal(d.ausentes - soma(gs.map(g => g.ausentes)), u === "majoritario" ? 1 : 0);
  for (const k of ["noArquivo","positivas","zeros"]) assert.equal(d[k], soma(gs.map(g=>g[k])));
  for (const k of ["receitaBruta","fefcPartidos"]) assert.equal(cent(d[k]),soma(gs.map(g=>cent(g[k]))));
  for (const g of gs) {
    assert.equal(g.titulares,g.noArquivo+g.ausentes);
    assert.equal(g.noArquivo,g.positivas+g.zeros);
  }
}
const races=Object.values(D.race), female=D.universes.proporcional.mulheres;
assert.equal(races.length,5);
for (const k of ["titulares","noArquivo","positivas"]) assert.equal(soma(races.map(g=>g[k])),female[k]);
assert.equal(soma(races.map(g=>cent(g.receitaBruta))),cent(female.receitaBruta));
assert.equal(soma(Object.values(D.prestacoes)),D.total.noArquivo);
assert.equal(D.linhas-D.duplicatas,273315);
assert.equal(Number((D.race.BRANCA.receitaBruta/female.receitaBruta*100).toFixed(1)),56.1);
assert.equal(Number((D.race.BRANCA.noArquivo/female.noArquivo*100).toFixed(1)),46.9);
const filename="financiamento-nacional-2026-08dez.csv";
const newCsv=readFileSync("public/dados/"+filename,"utf8");
assert.equal(FINANCAS_NACIONAL_DEZ_LINHAS.length,104);
assert.equal(newCsv,"\ufeff"+[FINANCAS_NACIONAL_DEZ_COLUNAS,...FINANCAS_NACIONAL_DEZ_LINHAS].map(r=>r.join(",")).join("\n")+"\n");
const entry=BASE_PUBLICA.find(x=>x.arquivo===filename);
assert.ok(entry);
assert.equal(entry.sha256,createHash("sha256").update(newCsv).digest("hex"));
assert.equal(entry.bytes,Buffer.byteLength(newCsv));
assert.equal(entry.linhas,104);
assert.deepEqual(entry.colunas,FINANCAS_NACIONAL_DEZ_COLUNAS);
assert.ok(FINANCAS_NACIONAL_DEZ_LINHAS.every(r=>r[5]==="08/12/2026"&&(!r[1].startsWith("mulheres_")||r[0]==="proporcional")));
console.log("OK: recorte nacional de dezembro, somas, cobertura, gênero, raça, CSV e manifesto.");

import { RECORTES_DEZ, RECORTES_DEZ_COLUNAS, RECORTES_DEZ_LINHAS } from "../../src/data/financas-recortes-dez-2026.ts";
assert.equal(RECORTES_DEZ.length,43);
for (const [tipo,chave,n,f,pf,pm,total,mulheres] of RECORTES_DEZ) {
  assert.ok(pf>=20&&pm>=20&&pf<=f&&pm<=n-f);
  assert.ok(total>=mulheres&&mulheres>0);
}
for (const [tipo,n] of [["UF",27],["cargo",3],["partido_receita",5],["partido_fefc",8]]) {
  const rows=RECORTES_DEZ.filter(r=>r[0]===tipo);
  assert.equal(rows.length,n);assert.equal(new Set(rows.map(r=>r[1])).size,n);
  if(tipo==="UF"||tipo==="cargo"){
    assert.equal(soma(rows.map(r=>r[2])),D.universes.proporcional.titulares);
    assert.equal(soma(rows.map(r=>r[3])),D.universes.proporcional.mulheres.titulares);
    assert.equal(soma(rows.map(r=>r[6])),cent(D.universes.proporcional.receitaBruta));
    assert.equal(soma(rows.map(r=>r[7])),cent(D.universes.proporcional.mulheres.receitaBruta));
  }
}
const selectedName="financiamento-recortes-2026-08dez.csv";
const selectedCsv=readFileSync("public/dados/"+selectedName,"utf8");
assert.equal(selectedCsv,"\ufeff"+[RECORTES_DEZ_COLUNAS,...RECORTES_DEZ_LINHAS].map(r=>r.join(",")).join("\n")+"\n");
const selectedEntry=BASE_PUBLICA.find(x=>x.arquivo===selectedName);
assert.ok(selectedEntry);
assert.equal(selectedEntry.sha256,createHash("sha256").update(selectedCsv).digest("hex"));
assert.equal(selectedEntry.bytes,Buffer.byteLength(selectedCsv));
assert.equal(selectedEntry.linhas,43);
console.log("OK: recortes proporcionais, controles de granularidade e CSV.");
