import { AcervoCientifico } from "@/components/editorial/AcervoCientifico";
import { HIPOTESES } from "@/data/hipoteses";
import { useEffect, useRef } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Registro } from "@/components/editorial/Registro";
import { buildSnapshotCsv } from "@/lib/tse/snapshot-csv";
import { WhatChanged } from "@/components/home/WhatChanged";
import { formatDateBR, formatInt, formatPct } from "@/lib/format-br";
import { FINANCE_BASE_LABEL, financeSnapshot } from "@/data/tse-finance-snapshot";
import { INSPECTED_AT } from "@/lib/tse/data-dictionary";
import { CORRECOES, DICIONARIO, METODO_ATUACAO, METODO_FICHAS } from "@/data/metodo-publico";

import { PageShell } from "@/components/PageShell";
import {
  MetodoCapaRevista,
  MetodoIntroducaoRevista,
  MetodoFluxoEditorial,
  MetodoFotoContextualizada,
  MetodoContaRevista,
} from "@/components/editorial/MetodoRevista";
import { SectionBlock } from "@/components/editorial/SectionBlock";
import { ContextBox } from "@/components/editorial/ContextBox";
import { NextAxes } from "@/components/editorial/NextAxes";
import { GapNote } from "@/components/GapNote";
import { GlossaryTerm } from "@/components/editorial/GlossaryTerm";
import {
  CURRENT_INDICATORS,
  METHOD_NOTES,
  QUOTA_RULE,
  TSE_SOURCE,
  formatPercent,
  formatPoints,
  formatRatio,
} from "@/data/election-2026";
import {
  COMPETITION_DEFINITION,
  FINANCE_AVAILABILITY,
} from "@/data/competitividade";
import { VAGAS_SOURCE } from "@/data/vagas-2026";
import { applySnapshot } from "@/lib/tse/indicators";
import {
  getLatestTseSnapshot,
  listTseSnapshots,
} from "@/lib/tse/snapshot.functions";

import type { PublicSnapshot } from "@/lib/tse/snapshot.functions";


export const Route = createFileRoute("/metodo")({
  head: () => ({
    meta: [
      { title: "Método · Quem são elas? | Como sabemos" },
      {
        name: "description",
        content:
          "Duas camadas: explicação simples de como calculamos e ficha técnica auditável com fonte, universo, filtros, fórmulas, fotografias da base e limitações.",
      },
      { property: "og:title", content: "Método: como sabemos?" },
      {
        property: "og:description",
        content:
          "Fonte, universo, denominador, fórmula, data da base e limitações de cada indicador do observatório.",
      },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: async () => ({
    snapshot: await getLatestTseSnapshot(),
    history: await listTseSnapshots(),
  }),
  component: MetodoPage,
});

function br(iso: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("pt-BR", { timeZone: "UTC" });
}

/**
 * Situação de cada fotografia. A conferência manual (`conferido = true`) é a
 * única coisa que libera uma fotografia para uso público: `status = ok` sozinho
 * não basta. Fotografias coletadas e ainda não conferidas ficam retidas.
 */
function statusLabel(s: PublicSnapshot): string {
  if (s.status === "falha_coleta") return "falha na coleta";
  if (s.status === "invalido") return "não publicada";
  return s.conferido ? "conferida" : "retida para conferência";
}




const PLAIN_STEPS: { step: string; body: React.ReactNode }[] = [
  {
    step: "1. Pegamos a base oficial",
    body: "Usamos o arquivo de candidaturas publicado pelo TSE em Dados Abertos. Guardamos a data em que o TSE gerou o arquivo e a data em que o observatório o processou.",
  },
  {
    step: "2. Separamos dois universos",
    body: (
      <>
        Eleições{" "}
        <GlossaryTerm term="proporcional" method={false}>
          proporcionais
        </GlossaryTerm>{" "}
        (Câmara dos Deputados, assembleias legislativas e Câmara Legislativa do
        Distrito Federal) e eleições{" "}
        <GlossaryTerm term="majoritaria" method={false}>
          majoritárias
        </GlossaryTerm>{" "}
        (Presidência, governos e Senado). Cada universo é contado na sua própria
        conta, sempre separado do outro.
      </>
    ),
  },
  {
    step: "3. Contamos candidaturas, não pessoas",
    body: "A unidade de análise é a candidatura registrada. Gênero e cor/raça vêm da autodeclaração feita no registro.",
  },
  {
    step: "4. Dividimos pelo total do próprio universo",
    body: "Candidaturas de mulheres divididas pelo total de candidaturas daquele mesmo universo. Todo percentual aparece com esse total visível ao lado.",
  },
  {
    step: "5. Diferenças em pontos percentuais",
    body: (
      <>
        Quando comparamos dois percentuais, a diferença aparece em{" "}
        <GlossaryTerm term="pontos-percentuais" method={false}>
          p.p.
        </GlossaryTerm>
        : uma leitura descritiva do contraste, sem atribuir efeito causal a
        nenhuma regra.
      </>
    ),
  },
  {
    step: "6. O que falta fica declarado",
    body: "Onde falta dado, aparece a lacuna, com o motivo e a fonte que ainda falta, sem número provisório.",
  },
];

const STATUS_HIPOTESE: Record<string, string> = {
  aberta: "ainda não testada",
  confirmada: "confirmada",
  "nao-confirmada": "não confirmada",
  inconclusiva: "inconclusiva",
};

function MetodoPage() {
  const { snapshot, history } = Route.useLoaderData() as {
    snapshot: PublicSnapshot | null;
    history: PublicSnapshot[];
  };
  const indicators = applySnapshot(CURRENT_INDICATORS, snapshot);
  const cadernoRef = useRef<HTMLDetailsElement>(null);

  // Um endereço direto para qualquer seção técnica deve abrir seu documento,
  // sem obrigar o visitante a procurar um botão antes de acessar a informação.
  useEffect(() => {
    const abrirSecaoVinculada = () => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      if (!id) return;
      const alvo = document.getElementById(id);
      const caderno = cadernoRef.current;
      if (!alvo || !caderno || !caderno.contains(alvo)) return;
      if (!caderno.open) caderno.open = true;
      window.requestAnimationFrame(() => alvo.scrollIntoView({ block: "start" }));
    };
    abrirSecaoVinculada();
    window.addEventListener("hashchange", abrirSecaoVinculada);
    return () => window.removeEventListener("hashchange", abrirSecaoVinculada);
  }, []);
  const receitaBrancas = financeSnapshot.universes.proporcional.feminineRevenueByRace["BRANCA"]?.value;
  if (receitaBrancas === undefined) {
    throw new Error("Base financeira sem a categoria BRANCA: a visualização não pode ser calculada");
  }

  // O CSV é montado no navegador a partir da mesma fotografia já carregada
  // nesta página: nenhum número novo, nenhum cálculo adicional.
  const handleDownload = () => {
    if (!snapshot) return;
    const result = buildSnapshotCsv(snapshot);
    const blob = new Blob([result.content], {
      type: "text/csv;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = result.fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };





  return (
    <PageShell breadcrumb={[{ label: "Projeto" }, { label: "Método" }]}>
      <MetodoCapaRevista candidaturaGeradaEm={br(snapshot?.baseGeneratedAt ?? TSE_SOURCE.baseGeneratedAt)} />
      <MetodoIntroducaoRevista />
      <MetodoFluxoEditorial />
      <MetodoFotoContextualizada />
      <MetodoContaRevista receitaBrancas={receitaBrancas} />

      <nav
        aria-label="Percursos do Método"
        className="relative left-1/2 -ml-[50vw] w-screen bg-[var(--art-gold)] text-ink"
      >
        <div className="mx-auto grid max-w-7xl gap-4 px-5 py-7 md:grid-cols-[13rem_1fr] md:items-start md:gap-8 md:px-8">
          <div>
            <p className="text-[13px] font-semibold text-plum">Guia de leitura</p>
            <p className="mt-2 font-display text-xl leading-snug">O que você quer conferir?</p>
          </div>
          <ul className="grid gap-x-7 gap-y-1 sm:grid-cols-2">
            {[
              { href: "#calculo", label: "Entender a conta" },
              { href: "#ficha", label: "Ver as bases" },
              { href: "#dicionario", label: "Consultar os campos" },
              { href: "#correcoes", label: "Histórico de correções" },
            ].map((item) => (
              <li key={item.href} className="border-b border-ink/20">
                <a href={item.href} className="flex min-h-14 items-center justify-between gap-4 text-sm sm:min-h-12 font-semibold text-plum hover:underline hover:underline-offset-4 focus-visible:outline-2">
                  <span>{item.label}</span>
                  <span aria-hidden="true">↗</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </nav>

      {/* Segunda camada: documentação completa em caderno de consulta, sem apagar
          a cronologia, os arquivos nem as correções do texto original. */}
      <details
        id="metodo-arquivo-tecnico"
        ref={cadernoRef}
        className="group relative left-1/2 -ml-[50vw] w-screen"
      >
        <summary className="cursor-pointer list-none bg-plum-deep text-paper focus-visible:outline-2 [&::-webkit-details-marker]:hidden">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-6 px-5 py-8 md:px-8 md:py-10">
            <div>
              <p className="text-[13px] font-semibold text-[var(--art-gold)]">Camada documental · Consulta detalhada</p>
              <h2 className="mt-2 font-display text-[clamp(1.65rem,3vw,2.6rem)] leading-tight">
                Abrir o caderno técnico completo
              </h2>
              <p className="mt-3 max-w-3xl text-sm leading-relaxed text-paper/80">
                Os 16 capítulos originais, com fórmulas, bases, dicionário,
                histórico de correções e limites da apuração.
              </p>
            </div>
            <span aria-hidden="true" className="shrink-0 border border-paper/50 px-5 py-3 font-semibold text-paper">
              <span className="group-open:hidden">Abrir +</span>
              <span className="hidden group-open:inline">Recolher −</span>
            </span>
          </div>
        </summary>
        <section aria-label="Documentação técnica do observatório" className="w-full bg-paper">
          <div className="mx-auto grid max-w-7xl lg:grid-cols-[15rem_minmax(0,1fr)]">
          <aside className="min-w-0 bg-plum-deep px-5 py-8 text-paper md:px-8 lg:px-6 lg:py-12">
            <div className="lg:sticky lg:top-24">
              <p className="text-[13px] font-semibold text-[var(--art-gold)]">Arquivo de consulta</p>
              <h2 className="mt-3 max-w-xs font-display text-2xl leading-tight lg:text-3xl">
                O método completo, à disposição.
              </h2>
              <p className="mt-4 max-w-sm text-sm leading-relaxed text-paper/80">
                Procedimentos de recontagem, dicionário dos dados, histórico de alterações
                e limites da apuração, com os registros disponíveis para conferência.
              </p>
              <nav aria-label="Índice do arquivo técnico" className="mt-6">
                <ul className="grid grid-cols-2 gap-x-5 gap-y-1 sm:grid-cols-3 lg:grid-cols-1">
                  {[
                    { to: "#calculo", label: "Contas e fórmulas" },
                    { to: "#ficha", label: "Fontes e filtros" },
                    { to: "#fotografias", label: "Histórico das bases" },
                    { to: "#nota-tecnica", label: "Como reproduzir" },
                    { to: "#dicionario", label: "Dicionário de campos" },
                    { to: "#correcoes", label: "Correções" },
                    { to: "#limitacoes", label: "Limitações" },
                  ].map((item) => (
                    <li key={item.to} className="border-b border-paper/25">
                      <a href={item.to} className="inline-flex min-h-11 items-center text-sm font-semibold text-paper hover:underline hover:underline-offset-4">
                        {item.label} <span className="ml-1" aria-hidden="true">↗</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            </div>
          </aside>
          <div className="min-w-0 px-5 py-3 md:px-8 lg:pl-10 lg:pr-8">
      {/* RESUMO DE ENTRADA — três pontos, no padrão dos blocos "Em poucas linhas" */}
      <div className="pb-4">
        <section
          aria-label="Em três pontos"
          className="editorial-card overflow-hidden"
        >
          <h2 className="border-b border-rule bg-secondary px-5 py-3 font-sans text-[13px] text-plum font-semibold">
            Em três pontos
          </h2>
          <dl className="divide-y divide-rule">
            {[
              {
                label: "Como calculamos",
                body: "pegamos a base oficial do TSE, separamos os universos proporcional e majoritário, e dividimos cada número pelo próprio universo. Os dois nunca se misturam.",
              },
              {
                label: "O que é fato, o que é leitura",
                body: "todo número vem com fonte e data; a interpretação é separada do dado, e hipóteses em investigação são marcadas como tal.",
              },
              {
                label: "O que ainda falta",
                body: "quando um cruzamento não existe na base oficial, a página mostra isso declarado, sem número estimado.",
              },
            ].map((r) => (
              <div key={r.label} className="px-5 py-4 sm:flex sm:gap-6">
                <dt className="shrink-0 text-[13px] text-muted-foreground sm:w-48 font-semibold">
                  {r.label}
                </dt>
                <dd className="mt-1 text-sm leading-relaxed text-ink sm:mt-0">
                  {r.body}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      </div>

      {/* CAMADA 1 — linguagem simples */}
      <SectionBlock semFio collapsible="Ver as contas, passo a passo" id="calculo"
        kicker="Camada 1 · linguagem simples"
        question="Como calculamos?"
        align="wide"
      >
        <ol className="grid gap-4 md:grid-cols-2">
          {PLAIN_STEPS.map((s) => (
            <li key={s.step} className="poster-frame p-5">
              <h3 className="font-display text-lg text-ink">{s.step}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {s.body}
              </p>
            </li>
          ))}
        </ol>
        <div className="mt-6">
          <ContextBox variant="significa" title="Como uma cadeira proporcional é preenchida">
            <p>
              Na eleição proporcional, os votos válidos são usados para calcular o{" "}
              <GlossaryTerm term="quociente-eleitoral" method={false}>
                quociente eleitoral
              </GlossaryTerm>. A votação de cada partido ou federação define a distribuição inicial das cadeiras, e as vagas restantes são distribuídas pelas regras previstas na legislação. Só depois, dentro de cada partido ou federação, a ordem dos mais votados define quem ocupa essas cadeiras.
            </p>
            <p className="mt-2">
              Por isso a ordem dos mais votados dentro do partido decide quem
              ocupa cada cadeira: uma candidata com muitos votos pode ficar de
              fora, e outra com menos votos, entrar.
            </p>
          </ContextBox>
        </div>

        <div className="mt-6">
          <ContextBox variant="significa" title="Como este site usa a palavra “mulheres”">
            <p>
              Nos indicadores eleitorais, “mulheres” corresponde às candidaturas
              registradas como FEMININO no campo DS_GENERO da base pública do
              TSE. É a classificação do dataset, uma categoria administrativa,
              distinta de uma definição sociológica de identidade de gênero.
            </p>
            <p className="mt-2">
              O mesmo vale para cor/raça: os grupos vêm da autodeclaração no
              registro, com as categorias que o TSE publica.
            </p>
          </ContextBox>
        </div>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <ContextBox variant="significa">
            <p>
              “Fotografia” é o estado da base num momento específico. O registro de
              candidaturas muda enquanto a Justiça Eleitoral analisa pedidos, então
              cada número tem data.
            </p>
          </ContextBox>
          <ContextBox variant="importa">
            <p>
              Sem a data, um número antigo circula como se fosse atual. Com a data,
              qualquer pessoa pode conferir e reproduzir a conta.
            </p>
          </ContextBox>
        </div>
      </SectionBlock>

      {/* Representação descritiva × substantiva */}
      <SectionBlock semFio id="medidas"
        kicker="O que estes números medem"
        question="Presença e poder de decidir são medidas diferentes"
        lead={
          <p>
            Duas perguntas diferentes costumam aparecer misturadas quando se fala
            de mulheres na política. Este projeto começa pela primeira, e isso
            delimita o que ele pode afirmar.
          </p>
        }
      >
        <div className="grid gap-4 md:grid-cols-2">
          <ContextBox variant="significa" title="Representação descritiva">
            <p>
              É a presença numérica: quantas mulheres se candidatam, quantas são
              eleitas, quem elas são por cor/raça, em que cargos e partidos.
              Todos os indicadores publicados aqui são deste tipo.
            </p>
          </ContextBox>
          <ContextBox variant="importa" title="Representação substantiva">
            <p>
              É a atuação: que agendas são defendidas, quem relata projetos,
              quem preside comissões, quem ocupa ministérios, mesas diretoras e
              lideranças: os espaços onde a decisão acontece. Isso depende de
              outras fontes, que o projeto ainda não integrou.
            </p>
          </ContextBox>
        </div>
        <p className="mt-4 max-w-3xl text-sm leading-relaxed text-muted-foreground">
          Por isso um número maior de candidaturas femininas não autoriza dizer
          que houve mais poder para mulheres, nem o contrário. São perguntas
          encadeadas, e esta edição responde a primeira.
        </p>
      </SectionBlock>
      {/* CAMADA 2 — ficha técnica */}
      <SectionBlock semFio collapsible="Ver a ficha técnica" id="ficha"
        kicker="Camada 2 · ficha técnica"
        question="Fonte e processamento"
      >
        <div className="editorial-card p-5 md:p-6">
          <dl className="grid gap-3 break-words text-sm leading-relaxed text-muted-foreground md:grid-cols-2">
            <div>
              <dt className="uppercase tracking-wider">Fonte</dt>
              <dd className="text-ink">{TSE_SOURCE.name}</dd>
            </div>
            <div>
              <dt className="uppercase tracking-wider">Dataset</dt>
              <dd>
                <a
                  href={TSE_SOURCE.datasetUrl}
                  className="break-all underline"
                  target="_blank"
                  rel="noreferrer"
                >
                  {TSE_SOURCE.datasetUrl}
                </a>
              </dd>
            </div>
            <div>
              <dt className="uppercase tracking-wider">Recurso processado</dt>
              <dd>{snapshot?.fileName ?? TSE_SOURCE.resourceName}</dd>
            </div>
            <div>
              <dt className="uppercase tracking-wider">Geração da base (TSE)</dt>
              <dd>
                {br(snapshot?.baseGeneratedAt ?? TSE_SOURCE.baseGeneratedAt)}
              </dd>
            </div>
            <div>
              <dt className="uppercase tracking-wider">
                Coleta pelo observatório
              </dt>
              <dd>{br(snapshot?.collectedAt ?? null)}</dd>
            </div>
            <div>
              <dt className="uppercase tracking-wider">Candidaturas nos dois universos</dt>
              <dd>{snapshot ? formatInt(snapshot.recordCount) : "—"}</dd>
            </div>
            <div className="md:col-span-2">
              <dt className="uppercase tracking-wider">Unidade de análise</dt>
              <dd>Candidatura registrada (não pessoa)</dd>
            </div>
            {snapshot && snapshot.filters.length > 0 && (
              <div className="md:col-span-2">
                <dt className="uppercase tracking-wider">Filtros aplicados</dt>
                <dd>{snapshot.filters.join(" · ")}</dd>
              </div>
            )}
          </dl>
          {snapshot && (
            <div className="mt-5 border-t border-rule pt-4">
              <p className="kicker">Procedência do arquivo</p>
              {snapshot.zipSha256 || snapshot.brasilCsvSha256 ? (
                <>
                  <dl className="mt-3 space-y-2 font-mono text-[13px] text-muted-foreground">
                    {snapshot.zipSha256 && (
                      <div>
                        <dt className="uppercase tracking-wider">
                          SHA-256 do pacote baixado do TSE
                        </dt>
                        <dd className="break-all text-ink">
                          {snapshot.zipSha256}
                        </dd>
                      </div>
                    )}
                    {snapshot.brasilCsvSha256 && (
                      <div>
                        <dt className="uppercase tracking-wider">
                          SHA-256 do arquivo de onde os números saem
                        </dt>
                        <dd className="break-all text-ink">
                          {snapshot.brasilCsvSha256}
                        </dd>
                      </div>
                    )}
                    <div>
                      <dt className="uppercase tracking-wider">Conferência</dt>
                      <dd>recontagem independente em 28/10/2026 (base de 27/10/2026)</dd>
                    </div>
                  </dl>
                  <p className="mt-2 font-mono text-[13px] text-muted-foreground">
                    O código identifica o arquivo processado: quem baixar o mesmo
                    arquivo do TSE chega ao mesmo código. Ele comprova a
                    procedência do arquivo, não a correção dos cálculos feitos
                    sobre ele.
                  </p>
                </>
              ) : (
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                  Esta fotografia foi coletada antes de o registro de SHA-256
                  entrar no pipeline, então não tem código de procedência
                  gravado. A partir da versão {snapshot.processingVersion} em
                  diante, cada coleta guarda o código do pacote baixado e do
                  arquivo de onde os números saem.
                </p>
              )}

              <div className="mt-4 border-t border-rule pt-4">
                <p className="kicker">Baixar os dados</p>
                <h3 className="mt-2 font-display text-xl text-ink">
                  Planilha da fotografia vigente (CSV)
                </h3>
                <dl className="mt-3 grid gap-2 text-sm leading-relaxed text-muted-foreground md:grid-cols-2">
                  <div>
                    <dt className="inline uppercase tracking-wider">
                      O que é:{" "}
                    </dt>
                    <dd className="inline">
                      exportação dos números já processados pelo observatório:
                      contagens de candidaturas por universo, gênero e cor/raça,
                      não o arquivo bruto do TSE
                    </dd>
                  </div>
                  <div>
                    <dt className="inline uppercase tracking-wider">
                      Fotografia:{" "}
                    </dt>
                    <dd className="inline">
                      base do TSE gerada em{" "}
                      {br(snapshot.baseGeneratedAt)}, processada em{" "}
                      {br(snapshot.collectedAt)}
                    </dd>
                  </div>
                  <div>
                    <dt className="inline uppercase tracking-wider">
                      Universos:{" "}
                    </dt>
                    <dd className="inline">
                      proporcional e majoritário, sempre separados, com o total
                      de cada um na própria linha
                    </dd>
                  </div>
                  <div>
                    <dt className="inline uppercase tracking-wider">
                      Filtros:{" "}
                    </dt>
                    <dd className="inline">
                      {snapshot.filters.length
                        ? snapshot.filters.join(" · ")
                        : "os mesmos filtros descritos na ficha técnica acima"}
                    </dd>
                  </div>
                  <div className="md:col-span-2">
                    <dt className="inline uppercase tracking-wider">
                      Cabeçalho do arquivo:{" "}
                    </dt>
                    <dd className="inline">
                      traz fonte, datas, filtros, versão de processamento e o
                      SHA-256 quando disponível, para o arquivo continuar
                      identificável fora do site
                    </dd>
                  </div>
                </dl>
                <button
                  type="button"
                  onClick={handleDownload}
                  className="mt-4 inline-flex rounded-md bg-plum px-4 py-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-plum-soft"
                >
                  Baixar a planilha (CSV)
                </button>
                <p className="mt-2 font-mono text-[13px] text-muted-foreground">
                  O arquivo bruto original continua disponível direto no TSE, no
                  endereço citado na ficha técnica.
                </p>
              </div>
            </div>
          )}

          {!snapshot && (
            <div className="mt-4">
              <GapNote label="Fotografia indisponível">
                Nenhuma fotografia publicável da base está disponível neste
                momento. Enquanto isso, o site não exibe percentuais: exibe a
                lacuna.
              </GapNote>
            </div>
          )}

        </div>
      </SectionBlock>

      {/* Situação de candidatura */}
      {snapshot && Object.keys(snapshot.situationValues).length > 0 && (
        <SectionBlock semFio collapsible="Ver os estágios" id="situacao"
          kicker="Situação de candidatura"
          question="Que estágios a base contém"
          lead={
            <p>
              As situações presentes na fotografia vigente, contadas. O critério
              de não filtrar por situação está no passo 4 da ficha técnica.
            </p>
          }

        >
          <dl className="grid gap-3 sm:grid-cols-2 md:grid-cols-3">
            {Object.entries(snapshot.situationValues)
              .sort((a, b) => b[1] - a[1])
              .map(([k, v]) => (
                <div key={k} className="poster-frame p-4">
                  <dt className="text-[13px] text-muted-foreground font-semibold">
                    {k}
                  </dt>
                  <dd className="poster-figure mt-2 text-3xl text-plum md:text-4xl">
                    {formatInt(v)}
                  </dd>
                </div>
              ))}
          </dl>
        </SectionBlock>
      )}

      {/* O que mudou entre as fotografias (saiu da página inicial em 30/10/2026) */}
      <WhatChanged />

      {/* Histórico de fotografias */}
      <SectionBlock semFio collapsible="Ver as fotografias" id="fotografias"
        kicker="Histórico"
        question="Fotografias já processadas"
        lead={
          <p>
            A fotografia no ar foi conferida manualmente contra o arquivo oficial do TSE. As coletas anteriores (como a de 17/08/2026 e a retenção de 13/08/2026, descrita abaixo) ficam registradas neste texto; a tabela mostra a fotografia vigente.
          </p>
        }

      >
        {history.length > 0 ? (
          <div tabIndex={0} className="overflow-x-auto focus-visible:outline focus-visible:outline-2 focus-visible:outline-plum">
            <table className="w-full min-w-[560px] border-collapse text-left">
                <caption className="sr-only">
                  Fotografias da base do TSE já processadas, com data de coleta,
                  data de geração da base, número de registros e situação.
                </caption>
              <thead>
                <tr className="border-b border-rule">
                  {["Coleta", "Geração da base", "Registros", "Situação"].map(
                    (h) => (
                      <th
                        key={h}
                        scope="col"
                        className="py-3 pr-4 text-[13px] text-muted-foreground font-semibold"
                      >
                        {h}
                      </th>
                    ),
                  )}
                </tr>
              </thead>
              <tbody>
                {history.map((s) => (
                  <tr key={s.id} className="border-b border-rule align-top">
                    <td className="py-3 pr-4 font-mono text-xs text-ink">
                      {br(s.collectedAt)}
                    </td>
                    <td className="py-3 pr-4 font-mono text-xs text-muted-foreground">
                      {br(s.baseGeneratedAt)}
                    </td>
                    <td className="py-3 pr-4 font-mono text-xs text-muted-foreground">
                      {formatInt(s.recordCount)}
                    </td>
                    <td className="py-3 font-mono text-xs text-muted-foreground">
                      {statusLabel(s)}
                      {snapshot && s.id === snapshot.id ? (
                        <span className="text-ink"> · no ar</span>
                      ) : null}
                    </td>


                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <GapNote label="Histórico">
            Nenhuma fotografia registrada até o momento.
          </GapNote>
        )}
        <div className="mt-4">
          <ContextBox variant="importa" title="Por que uma fotografia pode ficar retida">
            <p>
              {METHOD_NOTES.find((n) => n.title === "Conferência de atualizações")?.body}
            </p>
          </ContextBox>
        </div>
      </SectionBlock>

      {/* Fato, interpretação e hipótese */}
      <SectionBlock semFio id="como-ler"
        kicker="Como ler o site"
        question="Três registros diferentes, sempre marcados"
        lead={
          <p>
            Nada aqui mistura o que o dado mostra com o que nós achamos que ele
            significa. Os três registros aparecem separados em cada página, e o
            bloco racial em{" "}
            <Link
              to="/quem-sao-elas"
              className="text-plum underline underline-offset-4"
            >
              Quem são elas?
            </Link>{" "}
            é o exemplo mais completo.
          </p>
        }
      >
        <div className="grid gap-x-8 gap-y-6 md:grid-cols-3">
          <Registro tipo="fato">
            <p className="text-sm">
              Contagem que sai direto da base, com numerador, denominador e data.
              É verificável: recalcule e confira. É o padrão do site: a fonte e a
              data ficam na ficha do gráfico.
            </p>
          </Registro>
          <Registro tipo="interpretacao">
            <p className="text-sm">
              Nossa leitura do fato: qual comparação importa, o que um total
              esconde, por que um recorte fica separado. Diz em que se apoia,
              é discutível e nunca aparece como resultado do cálculo.
            </p>
          </Registro>
          <Registro tipo="hipotese">
            <p className="text-sm">
              Explicação possível que os dados atuais ainda não testam. Leva a
              data em que foi registrada e, quando testada, o desfecho:
              confirmada, não confirmada ou inconclusiva. Nenhuma é publicada
              como causa.
            </p>
          </Registro>
        </div>
        <div className="mt-6 editorial-card p-5">
          <p className="kicker">Regra do site (desde 27/10/2026, revista em 02/11/2026)</p>
          <p className="mt-2 font-display text-lg leading-snug text-ink">
            Todo gráfico tem ficha. Toda leitura que passa do dado vem marcada.
          </p>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Cada gráfico de dados das páginas traz, logo abaixo, a “Ficha do
            gráfico”: o que estou vendo, quem é contado, denominador, data,
            fonte e limitação. Os cartões de interpretação e hipótese aparecem
            onde a página tira uma conclusão: recortes de cor/raça, comparações
            entre etapas e investigações assinadas. Os achados são fato por
            padrão; ganham interpretação ou hipótese quando o texto propõe uma
            leitura. Opinião fica fora das páginas de dados, em texto assinado
            na seção de reportagens.
          </p>
        </div>
      </SectionBlock>

      {/* Metadados por indicador */}
      <SectionBlock semFio collapsible="Ver os metadados" id="metadados"
        kicker="Metadados por indicador"
        question="Cada número, com sua conta aberta"
        align="wide"
        lead={
          <p>
            Valor, unidade, numerador, denominador, universo, cargos, filtros,
            fonte, datas, fórmula, status e limitação. A lista é gerada a partir da
            camada de dados.
          </p>
        }
      >
        <div className="space-y-4">
          {indicators.map((i) => (
            <article key={i.id} className="editorial-card p-5">
              <div className="flex flex-wrap items-baseline justify-between gap-3">
                <h3 className="font-display text-lg text-ink">{i.label}</h3>
              </div>
              <dl className="mt-4 grid gap-2 text-sm leading-relaxed text-muted-foreground md:grid-cols-2">
                <div>
                  <dt className="inline uppercase tracking-wider">Valor: </dt>
                  <dd className="inline">
                    {i.unit === "p.p."
                      ? formatPoints(i.value)
                      : i.unit === "%"
                        ? formatPercent(i.value)
                        : (i.value ?? "—")}
                  </dd>
                </div>
                <div>
                  <dt className="inline uppercase tracking-wider">Unidade: </dt>
                  <dd className="inline">{i.unit}</dd>
                </div>
                <div>
                  <dt className="inline uppercase tracking-wider">Status: </dt>
                  <dd className="inline">{i.status.toLowerCase()}</dd>
                </div>
                <div>
                  <dt className="inline uppercase tracking-wider">
                    Numerador / denominador:{" "}
                  </dt>
                  <dd className="inline">{formatRatio(i) ?? "—"}</dd>
                </div>
                <div>
                  <dt className="inline uppercase tracking-wider">Cargos: </dt>
                  <dd className="inline">{i.positions.join(", ")}</dd>
                </div>
                <div className="md:col-span-2">
                  <dt className="inline uppercase tracking-wider">Universo: </dt>
                  <dd className="inline">{i.universe}</dd>
                </div>
                <div className="md:col-span-2">
                  <dt className="inline uppercase tracking-wider">Filtros: </dt>
                  <dd className="inline">{i.filters.join(" · ")}</dd>
                </div>
                <div className="md:col-span-2">
                  <dt className="inline uppercase tracking-wider">Fórmula: </dt>
                  <dd className="inline">{i.formula}</dd>
                </div>
                <div>
                  <dt className="inline uppercase tracking-wider">Fonte: </dt>
                  <dd className="inline">
                    {i.sourceUrl ? (
                      <a
                        href={i.sourceUrl}
                        className="underline"
                        target="_blank"
                        rel="noreferrer"
                      >
                        {i.source}
                      </a>
                    ) : (
                      i.source
                    )}
                  </dd>
                </div>
                <div>
                  <dt className="inline uppercase tracking-wider">
                    Geração da base / coleta:{" "}
                  </dt>
                  <dd className="inline">
                    {br(i.baseGeneratedAt)} / {br(i.processedAt)}
                  </dd>
                </div>
                <div className="md:col-span-2">
                  <dt className="inline uppercase tracking-wider">
                    Observação:{" "}
                  </dt>
                  <dd className="inline">{i.caveat}</dd>
                </div>
              </dl>
            </article>
          ))}
        </div>
      </SectionBlock>

      {/* Competitividade */}
      <SectionBlock semFio collapsible="Ler a definição" id="competitividade"
        kicker="Competitividade"
        question="O que chamamos de competitividade, e o que fica de fora"
        align="wide"
        lead={
          <p>
            Com uma fotografia de registro de candidaturas, sem voto e sem resultado, a leitura possível e reproduzível é uma só:{" "}
            <strong className="text-ink">
              {COMPETITION_DEFINITION.label.toLowerCase()}
            </strong>
            . Ela está publicada em{" "}
            <Link to="/funil" className="text-plum underline underline-offset-4">
              O funil
            </Link>
            . Depois do resultado, decidimos não criar um índice de “chance real” de vitória: ele não foi
            definido antes da apuração, e um índice montado agora seria ajustado ao que já se sabe. As
            condições de disputa (dinheiro, mandato, voto) aparecem separadas, cada uma com a própria ficha.
          </p>
        }
      >
        <div className="space-y-4">
          <div className="poster-frame p-5 md:p-6">
            <h3 className="font-display text-xl text-ink">
              {COMPETITION_DEFINITION.question}
            </h3>
            <dl className="mt-3 space-y-2 break-words text-sm leading-relaxed text-ink/80">
              <div>
                <dt className="inline text-muted-foreground">Fórmula: </dt>
                <dd className="inline">{COMPETITION_DEFINITION.formula}</dd>
              </div>
              <div>
                <dt className="inline text-muted-foreground">Unidade: </dt>
                <dd className="inline">
                  {COMPETITION_DEFINITION.unit} · unidade de análise:{" "}
                  {COMPETITION_DEFINITION.unitOfAnalysis}
                </dd>
              </div>
              <div>
                <dt className="inline text-muted-foreground">Numerador: </dt>
                <dd className="inline">
                  {COMPETITION_DEFINITION.numeratorSource}
                </dd>
              </div>
              <div>
                <dt className="inline text-muted-foreground">Denominador: </dt>
                <dd className="inline">
                  {COMPETITION_DEFINITION.denominatorSource} · Fonte: TSE · arquivo de vagas gerado em 15/08/2026 · SHA-256 do pacote{" "}
                  <span className="break-all">{VAGAS_SOURCE.zipSha256}</span>
                </dd>
              </div>
            </dl>

          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <ContextBox variant="significa" title="O que este número mede">
              <ul className="list-disc space-y-1 pl-5">
                {COMPETITION_DEFINITION.measures.map((m) => (
                  <li key={m}>{m}</li>
                ))}
              </ul>
            </ContextBox>
            <ContextBox variant="importa" title="O que ele não mede">
              <ul className="list-disc space-y-1 pl-5">
                {COMPETITION_DEFINITION.doesNotMeasure.map((m) => (
                  <li key={m}>{m}</li>
                ))}
              </ul>
            </ContextBox>
          </div>

          <div className="space-y-3">
            {COMPETITION_DEFINITION.limitations.map((l) => (
              <GapNote key={l} label="Limite declarado">
                {l}
              </GapNote>
            ))}
          </div>
        </div>
      </SectionBlock>

      {/* Nota técnica reproduzível */}
      <SectionBlock semFio collapsible="Ver o passo a passo" id="nota-tecnica"
        kicker="Nota técnica"
        question="Como refazer estas contas do zero"
        align="wide"
        lead={
          <p>
            Roteiro completo do que o observatório faz com o arquivo do TSE, na
            ordem em que faz. Quem baixar o mesmo arquivo e seguir estes passos
            deve chegar aos mesmos números da fotografia vigente.
          </p>
        }
      >
        <ol className="space-y-4">
          <li className="poster-frame p-5">
            <h3 className="font-display text-lg text-ink">
              1. Arquivo e origem
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Recurso “Candidatos” do dataset{" "}
              <a
                href={TSE_SOURCE.datasetUrl}
                className="break-all text-plum underline underline-offset-4"
                target="_blank"
                rel="noreferrer"
              >
                Candidatos 2026 · TSE Dados Abertos
              </a>
              . Pacote:{" "}
              <span className="break-all font-mono text-[13px]">
                {TSE_SOURCE.resourceUrl}
              </span>
              . Dentro dele, o arquivo processado é{" "}
              <span className="break-all font-mono text-[13px]">
                {snapshot?.fileName ?? TSE_SOURCE.resourceName}
              </span>
              , com codificação ISO-8859-1 e separador “;”. A fotografia vigente
              usa a base gerada pelo TSE em{" "}
              {br(snapshot?.baseGeneratedAt ?? TSE_SOURCE.baseGeneratedAt)} e
              processada em {br(snapshot?.collectedAt ?? null)}.
            </p>
          </li>

          <li className="poster-frame p-5">
            <h3 className="font-display text-lg text-ink">
              2. Unidade de análise e deduplicação
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Cada linha lida é uma candidatura registrada. A chave é
              SQ_CANDIDATO: linhas repetidas com a mesma chave entram uma única
              vez, e linhas sem chave são descartadas e contadas à parte na
              auditoria da coleta. A contagem é de candidaturas, não de pessoas:
              a mesma pessoa em ciclos diferentes são registros diferentes.
            </p>
          </li>

          <li className="poster-frame p-5">
            <h3 className="font-display text-lg text-ink">
              3. Universos (critério de inclusão e exclusão)
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              A classificação usa o cargo (DS_CARGO / CD_CARGO). Entram no
              universo proporcional: deputado federal, deputado estadual e
              deputado distrital. Entram no majoritário: presidente, governador e
              senador. Fica fora do cálculo todo cargo que não seja um desses,
              inclusive vice-presidente, vice-governador e suplente de senador.
              Nada é somado entre os dois universos.
            </p>
          </li>

          <li className="poster-frame p-5">
            <h3 className="font-display text-lg text-ink">
              4. Situação do registro
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              O projeto <strong>não</strong> filtra por situação: candidaturas
              aptas, inaptas, com registro indeferido, sub judice ou renunciadas
              entram todas na contagem, porque a situação muda até a decisão final
              da Justiça Eleitoral e um filtro tornaria as fotografias
              incomparáveis. O detalhe do estágio processual está em outro
               recurso do TSE, ainda não integrado. No arquivo de 2026, o TSE
               não preenche a situação da candidatura (valor #NE em todas as
               linhas).
            </p>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              A base pública também não permite identificar candidaturas
              fictícias (as chamadas “laranjas”): isso depende de investigação e
              de decisão judicial caso a caso. Nenhum registro é excluído por
              suspeita, e o projeto não estima quantas seriam.
            </p>
          </li>

          <li className="poster-frame p-5">
            <h3 className="font-display text-lg text-ink">
              5. Fórmulas e denominadores
            </h3>
            <ul className="mt-2 space-y-2 text-sm leading-relaxed text-muted-foreground">
              <li>
                participação feminina = candidaturas com DS_GENERO = FEMININO no
                universo ÷ total de candidaturas do mesmo universo × 100
              </li>
              <li>
                distância entre universos = participação proporcional −
                participação majoritária, expressa em p.p.
              </li>
              <li>
                composição por cor/raça = candidaturas de mulheres de uma
                categoria de DS_COR_RACA ÷ total de candidaturas de mulheres do
                mesmo universo × 100
              </li>
              <li>
                por partido = candidaturas femininas do partido ÷ total de
                candidaturas do mesmo partido e universo × 100 (não exibido
                abaixo de 20 candidaturas)
              </li>
              <li>
                por UF = candidaturas femininas na UF ÷ total de candidaturas da
                mesma UF e universo × 100
              </li>
              <li>
                taxa de eleição (anos encerrados) = eleitas de um gênero ÷
                candidaturas do mesmo gênero, ano e universo × 100, com resultado
                de 1º turno lido em DS_SIT_TOT_TURNO
              </li>
              <li>
                fatia de cadeiras em 2026 = eleitas (DS_SIT_TOT_TURNO começando com
                ELEITO) ÷ cadeiras do mesmo cargo × 100; cada casa com o próprio
                denominador. Base pequena (menos de 20) aparece só como “X de Y”.
                Script: scripts/recontagem/resultado_2026.py
              </li>
              <li>
                taxa de eleição do grupo (2026) = eleitas e eleitos de um grupo de
                gênero e cor/raça ÷ candidaturas do mesmo grupo e cargo × 100.
                Descreve o grupo, não a chance de uma pessoa
              </li>
              <li>
                fatia de votos = votos nominais válidos (QT_VOTOS_NOMINAIS_VALIDOS)
                dados a candidaturas de um grupo ÷ total de votos nominais válidos
                do mesmo cargo × 100. Voto de legenda e votos anulados ficam fora.
                Script: scripts/recontagem/votos_2026.py
              </li>
              <li>
                resultado final de 2026 = base do TSE de 27/10/2026, a primeira
                depois do 2º turno. Governos e Presidência decididos em 2º turno
                valem pela linha do 2º turno (NR_TURNO = 2), a mesma regra de
                2014, 2018 e 2022. Recontagem com --turno 1 e --turno 2
              </li>
              <li>
                Rondônia: os arquivos do TSE de 14/10/2026 traziam os registros de
                deputado do estado sem situação de totalização e sem votação, e
                votos e partidos saíram sem o estado entre 14/10 e 27/10. Na base
                de 27/10 Rondônia voltou: todos os gráficos somam os 27 estados, e
                o resultado de deputadas e deputados ficou igual ao da base de
                05/10. Na extração de 25/11, Rondônia está completa, mas o Amapá apresenta situação de totalização #NULO nos registros proporcionais (91 federais e 194 estaduais). A contagem nacional perde as 32 cadeiras dessa UF; por isso, o resultado eleitoral permanece no corte íntegro de 27/10. A conferência de 09/12 do Anexo XII do relatório oficial do TRE-AP, cruzado com o cadastro de 08/12, confirmou as nove fichas de deputadas do estado (três federais e seis estaduais), sem sanar a lacuna do arquivo nacional.
              </li>
            </ul>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              O valor bruto é preservado na camada de dados; o arredondamento
              acontece só na apresentação, e toda diferença entre percentuais
              aparece em pontos percentuais (p.p.), nunca em pontos absolutos.
            </p>
          </li>

          <li className="poster-frame p-5">
            <h3 className="font-display text-lg text-ink">
              Votações na Câmara (Como votaram)
            </h3>
            <ul className="mt-2 list-disc space-y-1 pl-4 text-sm leading-relaxed text-muted-foreground">
              <li>
                critério de seleção, fixado antes do cruzamento com 2026:
                votações nominais de plenário sobre o texto (mérito), 2023 a
                2026, nos blocos mulheres, povos indígenas e democracia;
                urgências e votações simbólicas ficam fora
              </li>
              <li>
                voto lido do registro nominal da Câmara (Dados Abertos);
                ausente = em exercício na data e sem voto, contado à parte;
                quem presidia a sessão (Artigo 17) fica fora
              </li>
              <li>
                maioria da bancada = lado com mais votos do partido do
                deputado naquela votação; a orientação oficial vem por bloco,
                sem composição histórica na API
              </li>
              <li>
                cor/raça = autodeclaração ao TSE em 2022; resultado de 2026 =
                arquivo do TSE de 27/10/2026; junção por CPF. Placar recontado
                igual ao oficial nas seis votações. Scripts em
                scripts/investigacao
              </li>
            </ul>
          </li>

          <li className="poster-frame p-5">
            <h3 className="font-display text-lg text-ink">
              6. Fotografias e verificação
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Cada coleta gera uma fotografia datada, listada no histórico ao fim
              desta página com o respectivo SHA-256 quando disponível. Para
              conferir: recalcule as contagens do passo 5 sobre o arquivo
              indicado no passo 1 e compare com a planilha exportada.
            </p>

          </li>
        </ol>
      </SectionBlock>

      <AcervoCientifico />

      {/* Inventário editorial de cortes: não confundir as fotografias. */}
      <SectionBlock semFio id="cortes-das-bases" kicker="Rastreabilidade" question="Qual é a data de cada recorte" align="wide">
        <p className="max-w-3xl text-[15px] leading-relaxed text-ink/85">
          O site cruza fotografias distintas do TSE e da Câmara. Atualizar a prestação de contas não
          significa atualizar automaticamente o resultado eleitoral, as fichas ou as análises de mandato.
          Os cortes abaixo são os dos indicadores publicados, e não a data de acesso ao site.
        </p>
        <dl className="mt-5 grid gap-4 sm:grid-cols-2">
          {[
            ["Resultados nacionais e votos", "Cadastro de 27/10/2026 às 19h30min36s; votação de 27/10 às 19h32min16s. Governadores: recorte de 12/11/2026."],
            ["Fichas das eleitas", "02/11/2026 às 08h30min34s; trajetória de 2022 com base de 01/11/2026."],
            ["Partido × UF e cor/raça", "04/11/2026 às 12h30min19s."],
            ["Reeleição e receita de campanha histórica", "Prestação final do 1º turno, base de 04/11/2026."],
            ["Monitor de mandato e coautoria", "Câmara, coleta de 09/12/2026; período de 01/01 a 08/12/2026. Classificação eleitoral preservada do monitor de 04/11."],
            ["Seis votações nominais", "Câmara, coleta de 27 e 28/10/2026."],
            ["Receitas, FEFC e despesas — análises detalhadas", "25/11/2026; receitas às 04h05min30s, despesas às 04h05min12s, cadastro às 16h30min55s."],
            ["Financiamento — recorte nacional atualizado", "08/12/2026; receitas às 04h05min44s, cadastro às 16h30min21s. Cobertura, receitas, FEFC e despesas por universo e gênero; receitas das proporcionais por cor/raça."],
            ["Painel de violência política", "Extração de 23/10/2026, leitura em 28/10; atualização documental e legislativa de 25/11."],
          ].map(([titulo, corte]) => (
            <div key={titulo} className="min-w-0 border-t border-rule pt-3">
              <dt className="font-semibold text-plum">{titulo}</dt>
              <dd className="mt-1 text-sm leading-relaxed text-ink/85">{corte}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-6">
          <GapNote label="Diferenças entre fotografias">
            Entre os cortes de 27/10 e 25/11, as contagens de candidatas proporcionais pretas e pardas
            passaram de 1.197 e 2.379 para
            1.196 e 2.380, respectivamente. Não se trata de agregar as duas categorias.
            Os recortes de 25/11 e 08/12 para financiamento não substituem os resultados eleitorais anteriores,
            devido à lacuna de totalização do Amapá. Outros recortes específicos conservam a data indicada
            junto à própria análise.
          </GapNote>
        </div>
      </SectionBlock>

      {/* Financiamento de campanha */}
      <SectionBlock semFio collapsible="Ver o que publicamos" id="financiamento"
        kicker="Financiamento de campanha"
        question="O que este site já publica sobre dinheiro de campanha"
        align="wide"
        lead={
          <p>
            Verificamos os Dados Abertos do TSE em{" "}
            {br(FINANCE_AVAILABILITY.checkedAt)}, conjunto por conjunto.{" "}
            {FINANCE_AVAILABILITY.verdict} Receita, despesas e vaquinhas estão em{" "}
            <Link to="/dinheiro" className="text-plum underline underline-offset-4">
              Dinheiro
            </Link>
            .
          </p>
        }
      >
        <div className="space-y-4">
          <ContextBox variant="calculamos" title="Recorte nacional de 08/12 e limites de divulgação">
            <p>A atualização nacional de dezembro mantém a unidade de análise, os conceitos de recebimento e de FEFC de origem partidária e a separação de registros zero e ausências. As medianas usam duas casas decimais, com arredondamento de meio centavo para cima. A recontagem elimina 985 linhas integralmente duplicadas entre 274.300 linhas originais de receita.</p>
            <p>As análises detalhadas de novembro permanecem no corte de 25/11. A atualização de dezembro inclui também receitas proporcionais por UF e cargo, os cinco maiores partidos por receita e os oito maiores por FEFC de origem partidária, com pelo menos 20 candidaturas de soma positiva em cada gênero em todas as linhas. Não divulga cruzamentos de raça com partido, UF ou cargo, nem raça majoritária. A decisão é editorial: reduzir a exposição de células pequenas e o risco de inferência por diferença. Não equivale a garantia de anonimato.</p>
            <p>O vínculo entre doadores originários e receitas foi revisto para a chave composta (SQ_PRESTADOR_CONTAS, SQ_RECEITA), excluindo o identificador sentinela -1. Os indicadores de doadores de novembro não foram substituídos por estimativas.</p>
            <p><a className="underline underline-offset-4" href="/dados/financiamento-nacional-2026-08dez.csv" download>Recorte nacional atualizado (CSV)</a>.</p>
          </ContextBox>
          <ContextBox variant="calculamos" title="Recebimentos, repasses e cobertura — corte de 25/11">
            <p>Para cada candidatura titular, somamos VR_RECEITA após excluir 978 linhas integralmente duplicadas. Receita declarada abrange recursos financeiros e bens ou serviços estimáveis. O arquivo de 25/11 contém 19.692 das 20.065 candidaturas titulares, das quais 17.887 com soma positiva, 1.805 com registro zero e 373 ausentes. Ausência não é zero. Medianas com e sem zeros têm denominadores próprios.</p>
            <p>Os recebimentos somam R$ 7.026.864.553,75; R$ 154.258.397,80 são classificados como Recursos de outros candidatos. Excluídos esses repasses, a soma é R$ 6.872.606.155,95, sem conciliação individual de entradas e saídas. O FEFC bruto soma R$ 5.035.316.334,04, dos quais R$ 4.918.335.856,45 têm origem declarada Recursos de partido político. O recorte por sigla usa a candidatura receptora, não identifica o partido doador nem comprova cumprimento legal de cotas.</p>
            <p>Fonte: TSE, receitas geradas em 25/11/2026 às 04h05min30s e cadastro às 16h30min55s. Recontagem em centavos inteiros, por SQ_CANDIDATO, incluindo os registros de todos os turnos, mantendo proporcional e majoritário separados. Script e agregados em <a className="underline underline-offset-4" href="https://github.com/natalyxxnunes-stack/elas-no-poder-observatory/blob/main/scripts/auditoria/recontagem_pos_claude.py">repositório do observatório</a> (disponíveis após integração da versão).</p>
          </ContextBox>
          {FINANCE_AVAILABILITY.checked.map((c) => (
            <article key={c.id} className="editorial-card p-5">
              <div className="flex flex-wrap items-baseline justify-between gap-3">
                <h3 className="font-display text-lg text-ink">{c.label}</h3>
              </div>
              <p className="mt-1 font-mono text-[13px] text-muted-foreground">Situação: {c.status}</p>
              <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted-foreground">
                {c.note}
              </p>
              <p className="mt-2 font-mono text-[13px] break-words text-ink/60">
                {c.url}
              </p>
            </article>
          ))}

          <ContextBox variant="calculamos" title="O que ainda falta publicar">
            <ul className="list-disc space-y-1 pl-5">
              {FINANCE_AVAILABILITY.plannedWhenAvailable.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </ContextBox>

          <GapNote label="Lacuna declarada">
            Despesas pagas são ligadas à candidatura pelo identificador da
            prestação de contas; o doador originário, pela receita de
            financiamento coletivo. Titularidade e suplência ainda não têm
            número neste site. {QUOTA_RULE.financingNote}
          </GapNote>
        </div>
      </SectionBlock>


      {/* Fichas das eleitas */}
      <SectionBlock semFio
        id="fichas"
        kicker="Quem entrou"
        question="Como as fichas das eleitas são feitas"
        lead={<p>Uma página por eleita, com endereço permanente e a data de cada base usada.</p>}
      >
        <ol className="min-w-0 max-w-3xl list-decimal space-y-3 pl-5 text-[15px] leading-relaxed text-ink/85">
          {METODO_FICHAS.map((item) => (
            <li key={item} className="[overflow-wrap:anywhere]">{item}</li>
          ))}
        </ol>
      </SectionBlock>

      {/* Atuação parlamentar */}
      <SectionBlock semFio
        id="atuacao"
        kicker="Atuação no poder"
        question="Como lemos votos, projetos e falas"
        lead={<p>{METODO_ATUACAO.principio}</p>}
      >
        <dl className="max-w-3xl divide-y divide-rule border-y border-rule">
          {METODO_ATUACAO.oQueConta.map((item) => (
            <div key={item.tipo} className="grid gap-1 py-4 sm:grid-cols-[12rem_1fr] sm:gap-6">
              <dt className="font-display text-lg leading-snug text-ink">{item.tipo}</dt>
              <dd className="text-[15px] leading-relaxed text-ink/80">{item.regra}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-6 grid max-w-4xl gap-5 md:grid-cols-2">
          {[
            ["Que votações entram", METODO_ATUACAO.selecao],
            ["Sem rótulo resumido", METODO_ATUACAO.rotulos],
            ["Direito de resposta", METODO_ATUACAO.respostas],
            ["O que o voto não mostra", METODO_ATUACAO.limites],
          ].map(([titulo, texto]) => (
            <div key={titulo} className="border-t border-rule pt-4">
              <h3 className="font-display text-lg text-ink">{titulo}</h3>
              <p className="mt-1 text-[15px] leading-relaxed text-ink/80">{texto}</p>
            </div>
          ))}
        </div>
      </SectionBlock>

      {/* Hipóteses */}
      <SectionBlock semFio
        id="hipoteses"
        kicker="Hipóteses"
        question="O que ainda não sabemos, com data"
        lead={
          <p>
            Toda hipótese do site, num lugar só. Cada uma aparece também na página onde nasceu. Quando for testada, o status
            muda aqui e lá, com o desfecho e a data, e a mudança entra no registro de correções.
          </p>
        }
      >
        <ol className="max-w-4xl divide-y divide-rule border-y border-rule">
          {HIPOTESES.map((h) => (
            <li key={h.id} id={`h-${h.id}`} className="grid gap-2 py-4 sm:grid-cols-[9rem_1fr] sm:gap-6">
              <p className="text-[13px] leading-snug text-ink/70">
                <span className="block font-semibold text-ink">registrada em {h.registradaEm}</span>
                {STATUS_HIPOTESE[h.status]}
              </p>
              <div>
                <p className="font-display text-lg leading-snug text-ink">{h.texto}</p>
                <p className="mt-1 text-[14px] leading-relaxed text-ink/80">
                  <span className="font-semibold text-ink">Para testar:</span> {h.teste}
                  {h.testavel ? ` ${h.testavel}` : ""}
                </p>
                {h.desfecho && <p className="mt-1 text-[14px] text-ink">Desfecho: {h.desfecho}</p>}
                <a href={h.onde.to} className="mt-1 inline-flex min-h-11 items-center text-[14px] font-semibold text-plum underline underline-offset-4">
                  Na página {h.onde.pagina}
                </a>
              </div>
            </li>
          ))}
        </ol>
      </SectionBlock>

      {/* Dicionário */}
      <SectionBlock semFio
        id="dicionario"
        kicker="Dicionário"
        question="Os campos de cada base, e o que fazemos com eles"
        lead={
          <p>
            Só os campos que entram nos números publicados hoje, conferidos nos scripts de recontagem. Os que aparecem
            como “não publicado” servem para contar ou ligar bases, e o valor não sai do processamento.
          </p>
        }
        collapsible="Abrir o dicionário"
      >
        <div tabIndex={0} className="overflow-x-auto border-y border-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-plum">
          <table className="w-full min-w-[46rem] border-collapse text-left text-[14px] leading-relaxed">
            <caption className="sr-only">Dicionário dos campos usados pelo observatório</caption>
            <thead className="border-b border-ink bg-ink text-cream">
              <tr className="text-[13px] font-semibold">
                <th scope="col" className="px-3 py-3">Campo</th>
                <th scope="col" className="px-3 py-3">Base</th>
                <th scope="col" className="px-3 py-3">O que é</th>
                <th scope="col" className="px-3 py-3">Como usamos</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-rule">
              {DICIONARIO.map((c) => (
                <tr key={c.campo} className="align-top">
                  <th scope="row" className="px-3 py-3 font-mono text-[13px] font-medium text-ink">
                    {c.campo}
                    {!c.publicado && <span className="mt-1 block font-sans text-[13px] font-normal text-coral-ink">não publicado</span>}
                  </th>
                  <td className="px-3 py-3 text-ink/75">{c.arquivo}</td>
                  <td className="px-3 py-3 text-ink/85">{c.oQueE}</td>
                  <td className="px-3 py-3 text-ink/85">{c.comoUsamos}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionBlock>

      {/* Correções */}
      <SectionBlock semFio
        id="correcoes"
        kicker="Correções"
        question="Tudo o que já corrigimos"
        lead={
          <p>
            Cada correção fica anotada no ponto em que o erro apareceu e também aqui, com data. Atualização de base não é
            correção: ela aparece pela data da fotografia. Para avisar de um erro, veja{" "}
            <Link to="/sobre" hash="correcoes" className="text-plum underline underline-offset-4">
              como comunicar
            </Link>
            .
          </p>
        }
      >
        <ol className="min-w-0 max-w-4xl divide-y divide-rule border-y border-rule">
          {CORRECOES.map((c) => (
            <li key={`${c.data}-${c.pagina}`} className="grid min-w-0 gap-2 py-4 sm:grid-cols-[8rem_minmax(0,1fr)] sm:gap-6">
              <p className="font-mono text-[13px] text-ink/70">
                {c.data}
                <span className="mt-1 block font-sans text-[13px] text-ink/60">{c.tipo}</span>
              </p>
              <div className="min-w-0">
                <a href={c.to} className="font-display text-lg leading-snug text-plum underline-offset-4 hover:underline [overflow-wrap:anywhere]">
                  {c.pagina}
                </a>
                <p className="mt-1 text-[15px] leading-relaxed text-ink/85 [overflow-wrap:anywhere]">{c.oQueMudou}</p>
              </div>
            </li>
          ))}
        </ol>
      </SectionBlock>

      {/* Limitações */}
      <SectionBlock semFio id="limitacoes"
        kicker="Limitações"
        question="Os limites declarados deste método"
      >
        <div className="space-y-3">
          <GapNote label="Dois princípios que valem pro site inteiro">
            Onde não há fonte, não há número, nunca uma estimativa no lugar.
            Hoje é o caso das posições de poder (mesas, comissões e lideranças,
            que só existem depois da posse, em 2027) e das barreiras à
            permanência no mandato. E contraste
            não é causa: diferenças entre universos, partidos, territórios ou
            grupos são descritivas, este método não isola o efeito de nenhuma
            regra sobre a presença de mulheres.
          </GapNote>
          <GapNote label="Deficiência, povos indígenas e quilombolas">
            O requerimento de registro de 2026 coleta a condição de pessoa com deficiência e o tipo de deficiência (Res. TSE 23.754/2026, art. 24). Esses campos não aparecem nos arquivos públicos que processamos, Candidatos e Informações complementares, com cabeçalhos lidos em {formatDateBR(INSPECTED_AT)}. Por isso não publicamos esse recorte nem o inferimos. Pertencimento quilombola (ST_QUILOMBOLA) e etnia
            indígena (DS_ETNIA_INDIGENA) existem, mas apenas no recurso
            complementar, que o observatório ainda não processa; enquanto ele não
            for processado e auditado como a base principal, nenhum percentual
            desses dois grupos é publicado. Atenção a uma confusão comum: a
            categoria “indígena” de cor/raça é cor declarada, não pertencimento a
            um povo, e uma não substitui a outra.
          </GapNote>
          <GapNote label="Identidade de gênero">
            O registro de 2026 também coleta identidade de gênero, mas o campo não aparece nos arquivos públicos que processamos: eles trazem um único campo de gênero, com valores masculino e feminino. Por isso este site não afirma nada sobre candidaturas trans ou travestis, nem por nome social, nem por qualquer outra inferência.
          </GapNote>
          <GapNote label="Campo político: eixo em apuração">
            A base do TSE traz partido e forma de agremiação, não campo
            ideológico. Agrupar partidos por campo é classificação editorial, e
            só entra no ar com três passos cumpridos: dicionário fechado de
            partidos e federações de 2026; critério de classificação publicado
            com fonte externa citável; e só então o cruzamento por campo, com o
            denominador de cada universo eleitoral. Até lá, nenhum percentual por
            campo político é publicado.
          </GapNote>
          <GapNote label="Dois universos que não se misturam">
            O TSE divulgou em 21/08/2026 os percentuais de candidaturas de mulheres (34,85%), pessoas negras (49,64%) e indígenas (0,93%) usados para distribuir o Fundo Partidário e o FEFC. Esse cálculo usa um universo próprio: 20.560 candidaturas com pedido aceito até 23h59 de 18/08/2026, fixado para esse fim. Este site acompanha o registro atualizado e separa os universos proporcional e majoritário, sem vices e suplentes. Os dois números podem diferir sem que nenhum esteja errado: são fotografias com critérios diferentes.{" "}
            <a
              href="https://www.tse.jus.br/comunicacao/noticias/2026/Agosto/tse-divulga-percentuais-de-candidaturas-de-mulheres-pessoas-negras-e-indigenas-por-partido"
              target="_blank"
              rel="noreferrer"
              className="text-plum underline underline-offset-4"
            >
              Fonte: TSE
            </a>
          </GapNote>
          <GapNote label="Cruzamentos por partido e por estado">
            Os limites específicos de cada cruzamento (o que a tabela mede, o
            que não mede, quando o percentual não é exibido) estão junto da
            própria visualização, em{" "}
            <Link to="/quem-sao-elas" className="text-plum underline underline-offset-4">
              Quem são elas?
            </Link>
            .
          </GapNote>
        </div>

        <p className="mt-6 text-sm leading-relaxed text-muted-foreground">
          O que já está publicado, o que é parcial e o que ainda aguarda dado está no{" "}
          <Link to="/investigacoes" className="text-plum underline underline-offset-4">
            Índice da investigação
          </Link>.
        </p>

        <p className="mt-6 font-mono text-[13px] text-muted-foreground">
          Como citar e política de correções em{" "}
          <Link to="/sobre" className="text-plum underline underline-offset-4">
            Sobre
          </Link>
        </p>
      </SectionBlock>

          </div>
        </div>
        </section>
      </details>

      <NextAxes ids={["dados-2026", "sobre", "funil"]} />
    </PageShell>
  );
}
