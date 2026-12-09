import { createFileRoute, Link } from "@tanstack/react-router";
import { ChartBar, ChartFrame, ChartScale } from "@/components/editorial/ChartFrame";
import { ManchetesStrip } from "@/components/editorial/Manchetes";
import { M_FEMINICIDIO, M_VPG } from "@/data/manchetes";
import { FEMINICIDIO_2025, FEMINICIDIO_META, VPG, VPG_META } from "@/data/violencia-2026";
import { MONITOR_VIOLENCIA, JURISPRUDENCIA_VPG, LEGISLACAO_VPG } from "@/data/violencia-monitoramento-2026";
import { formatInt, formatPct } from "@/lib/format-br";
import { PageShell } from "@/components/PageShell";
import { PageHero } from "@/components/editorial/PageHero";
import { SectionBlock } from "@/components/editorial/SectionBlock";
import { InBrief } from "@/components/editorial/InBrief";
import { ContextBox } from "@/components/editorial/ContextBox";
import { StatusTag } from "@/components/editorial/StatusTag";
import { NextAxes } from "@/components/editorial/NextAxes";
import { GapNote } from "@/components/GapNote";

/**
 * ROTA PUBLICADA EM PARTE (28/10/2026): violência política de gênero com o
 * dado agregado do painel do TSE e MPF, e feminicídio com o Anuário do FBSP.
 * O caso a caso e a cor/raça das vítimas aguardam o pedido via LAI.
 */
export const Route = createFileRoute("/barreiras")({
  head: () => ({
    meta: [
      {
        title: "Barreiras à permanência — Quem são elas? | Violência política e exclusão",
      },
      {
        name: "description",
        content:
          "Eixo transversal sobre violência política de gênero, racismo, transfobia, ameaças, assédio e ataques digitais — com critérios explícitos antes de qualquer indicador.",
      },
      { property: "og:title", content: M_VPG.texto },
      {
        property: "og:description",
        content:
          "Entrar na disputa é uma barreira. Permanecer é outra. O que é possível medir com fontes comparáveis.",
      },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: BarreirasPage,
});

const n = formatInt;

const BARRIER_FORMS = [
  {
    form: "Violência política de gênero",
    note: "Condutas que restringem o exercício de direitos políticos em razão do gênero, incluindo tipificação penal e eleitoral específica.",
    sourceNeed:
      "Registros processuais e administrativos comparáveis, com critério de contagem declarado",
  },
  {
    form: "Racismo na disputa política",
    note: "Ataques e barreiras dirigidos a candidatas e eleitas negras e indígenas.",
    sourceNeed: "Fonte que registre simultaneamente o caso e a cor/raça da pessoa atingida",
  },
  {
    form: "Transfobia",
    note: "Exclusão e violência contra candidaturas trans e travestis.",
    sourceNeed:
      "Fonte própria: o registro eleitoral não capta identidade trans ou travesti de forma confiável",
  },
  {
    form: "Ameaças e assédio",
    note: "Ameaças diretas, perseguição e assédio no exercício do mandato ou da campanha.",
    sourceNeed: "Denúncias com metodologia estável e universo conhecido",
  },
  {
    form: "Ataques digitais",
    note: "Campanhas coordenadas de desinformação e agressão em plataformas.",
    sourceNeed:
      "Coleta com metodologia auditável e recorte temporal declarado; amostras não representativas não geram percentual",
  },
] as const;

function BarreirasPage() {
  return (
    <PageShell>
      <PageHero
        kicker="Barreiras à permanência"
        question={M_VPG.texto}
        lead={
          <p>
            Desde 2021, o art. 326-B do Código Eleitoral tipifica o crime de violência política contra a mulher: assédio, constrangimento, humilhação, perseguição ou ameaça, por qualquer meio, contra candidata a cargo eletivo ou detentora de mandato eletivo, mediante menosprezo ou discriminação por ser mulher ou por sua cor, raça ou etnia, com a finalidade de impedir ou dificultar a campanha eleitoral ou o exercício do mandato. O painel público do TSE e do MPF mostra quantos processos chegaram à Justiça
            Eleitoral. Quem são as vítimas, por cargo e cor/raça, o painel não mostra; pedimos esses
            dados pela Lei de Acesso à Informação.
          </p>
        }
        aside={
          <div className="editorial-card p-5">
            <p className="kicker">Compromisso</p>
            <p className="mt-2 font-display text-lg leading-snug text-ink">
              Processo não é caso, e caso não é vítima.
            </p>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Publicamos o que o registro oficial conta, com o nome certo: processos autuados.
              A subnotificação limita a interpretação dos registros.
            </p>
          </div>
        }
      />

      <section
        aria-labelledby="barreiras-documentos"
        className="relative left-1/2 -ml-[50vw] w-screen bg-[#c53f22] text-paper"
      >
        <div className="mx-auto max-w-7xl px-5 py-11 md:px-8 md:py-14">
          <p className="text-[13px] font-semibold text-paper">
            Documentos originais · Proteção e apuração
          </p>
          <h2 id="barreiras-documentos" className="mt-4 max-w-4xl font-display text-[clamp(2.15rem,4vw,4rem)] leading-[1.1] text-paper">
            Uma lei, um painel e registros processuais.
          </h2>
          <p className="mt-4 max-w-3xl text-base leading-relaxed text-paper">
            Os três documentos tratam de etapas diferentes. A lei define a
            conduta criminosa; o painel TSE/MPF informa processos agregados;
            as representações listadas pelo MPF documentam atuações específicas.
            Nenhum desses conjuntos é, isoladamente, uma contagem de vítimas.
          </p>
          <ul className="mt-8 grid gap-4 md:grid-cols-3">
            <li className="min-w-0 border-t-2 border-paper/80 pt-4">
              <p className="font-mono text-[13px] text-paper">01 · LEGISLAÇÃO</p>
              <h3 className="mt-2 font-display text-2xl leading-tight text-paper">
                Lei nº 14.192/2021
              </h3>
              <p className="mt-3 text-[14px] leading-relaxed text-paper">
                Norma que introduziu o crime de violência política contra a mulher
                no Código Eleitoral. Texto normativo, não registro de ocorrência.
              </p>
              <a
                href="https://www.planalto.gov.br/ccivil_03/_ato2019-2022/2021/lei/l14192.htm"
                target="_blank" rel="noreferrer"
                className="mt-4 inline-flex min-h-11 items-center font-semibold text-paper underline underline-offset-4 focus-visible:outline-2"
              >
                Consultar texto legal ↗
              </a>
            </li>
            <li className="min-w-0 border-t-2 border-paper/80 pt-4">
              <p className="font-mono text-[13px] text-paper">02 · PAINEL PÚBLICO</p>
              <h3 className="mt-2 font-display text-2xl leading-tight text-paper">
                Processos autuados
              </h3>
              <p className="mt-3 text-[14px] leading-relaxed text-paper">
                Fonte da série agregada usada abaixo: extração registrada pelo
                TSE em {VPG_META.extraidoEm}; consulta pelo observatório em
                {VPG_META.lidoEm}. A soma por ano não confere com o total do acervo.
              </p>
              <a href={VPG_META.url} target="_blank" rel="noreferrer"
                className="mt-4 inline-flex min-h-11 items-center font-semibold text-paper underline underline-offset-4 focus-visible:outline-2">
                Abrir painel original ↗
              </a>
            </li>
            <li className="min-w-0 border-t-2 border-paper/80 pt-4">
              <p className="font-mono text-[13px] text-paper">03 · ATUAÇÃO INSTITUCIONAL</p>
              <h3 className="mt-2 font-display text-2xl leading-tight text-paper">
                Representações do MPF
              </h3>
              <p className="mt-3 text-[14px] leading-relaxed text-paper">
                Página com representações e dados estatísticos. A existência
                de uma representação não comprova a prática do crime nem o
                resultado do julgamento.
              </p>
              <a
                href="https://www.mpf.mp.br/atuacao/fiscalizacao-do-processo-eleitoral/atuacao/gt-violencia-de-genero/representacoes-editadas"
                target="_blank" rel="noreferrer"
                className="mt-4 inline-flex min-h-11 items-center font-semibold text-paper underline underline-offset-4 focus-visible:outline-2"
              >
                Consultar arquivo do MPF ↗
              </a>
            </li>
          </ul>
          <p className="mt-7 max-w-4xl border-t border-paper/40 pt-4 text-[13px] leading-relaxed text-paper">
            Este é um índice de fontes oficiais, não uma reprodução das telas
            nem uma colagem de documentos. As bases permanecem com seus
            recortes e limitações declarados.
          </p>
        </div>
      </section>


      <section aria-label="Fotografia documental sobre a discussão da proteção à pré-candidatura" className="relative left-1/2 -ml-[50vw] w-screen bg-[var(--art-ink)] text-paper">
        <div className="mx-auto grid max-w-7xl gap-8 px-5 py-12 md:grid-cols-[1.12fr_.88fr] md:items-center md:gap-12 md:px-8 md:py-16">
          <figure className="min-w-0">
            <img src="/fotos/renilce-nicodemos-pl1446-camara.jpg"
              alt="A deputada Renilce Nicodemos fala ao microfone em fotografia de arquivo da Câmara dos Deputados."
              className="block aspect-[3/2] w-full object-cover"
              loading="lazy" />
            <figcaption className="mt-3 text-[13px] leading-relaxed text-paper">
              Renilce Nicodemos em imagem de arquivo usada pela Agência Câmara na reportagem de 01/07/2026 sobre o PL 1446/25. Foto: Kayo Magalhães/Câmara dos Deputados. A fotografia não documenta episódio de violência nem votação do projeto.{" "}
              <a href="https://www.camara.leg.br/noticias/1286346-PROJETO-AMPLIA-PROTECAO-CONTRA-VIOLENCIA-POLITICA-DE-GENERO-NA-PRE-CANDIDATURA"
                target="_blank" rel="noreferrer" className="font-semibold underline underline-offset-2">Ver reportagem original</a>.
            </figcaption>
          </figure>
          <div>
            <p className="text-[13px] font-semibold uppercase tracking-wide text-[var(--art-gold)]">Debate legislativo · Julho de 2026</p>
            <h2 className="mt-4 max-w-xl font-display text-[clamp(2.2rem,4vw,4rem)] leading-tight text-paper">
              A proteção também está em discussão antes da candidatura.
            </h2>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-paper">
              Em reportagem de julho de 2026, a Câmara apresentou a proposta de ampliar a proteção contra violência política de gênero à fase de pré-candidatura, prevista no PL 1446/2025. O projeto é uma proposta legislativa, não uma norma em vigor por força de sua apresentação.
            </p>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-paper">
              A existência da proposta e dessa fotografia não informa quantas mulheres sofreram violência. Os registros do TSE e do MPF, apresentados a seguir, usam outros critérios e universos.
            </p>
          </div>
        </div>
      </section>

      <SectionBlock
        id="violencia-eleicoes-2026"
        tone="plum"
        kicker="Eleições 2026 · monitoramento independente"
        question="Mulheres foram alvo de 60 dos 102 episódios contra candidaturas no primeiro turno"
        align="wide"
        lead={<p>O levantamento da Terra de Direitos e da Justiça Global acompanha episódios de violência política e eleitoral. É uma pesquisa com metodologia própria, distinta dos registros de processos da Justiça Eleitoral.</p>}
      >
        <div className="grid gap-6 lg:grid-cols-2">
          <ChartFrame
            eyebrow="16 de agosto a 4 de outubro de 2026"
            title="58,8% dos episódios contra candidaturas atingiram mulheres"
            source={MONITOR_VIOLENCIA.fonte}
            ficha={{
              vendo: "Participação dos episódios contra candidaturas que atingiram mulheres cis, trans e travestis.",
              contados: "Episódios registrados pelo monitoramento, não pessoas distintas.",
              denominador: "102 episódios contra candidaturas.",
              data: "16/08 a 04/10/2026; publicação de 07/10/2026.",
              fonte: MONITOR_VIOLENCIA.fonte,
              limitacao: "A pesquisa não mede a incidência nacional de violência nem o risco individual de sofrer um ataque.",
            }}
          >
            <ChartBar label="Episódios que atingiram mulheres" base="60 de 102" value={100 * MONITOR_VIOLENCIA.primeiro.episodiosMulheresCandidatas / MONITOR_VIOLENCIA.primeiro.episodiosCandidaturas} display="58,8%" barClass="bg-plum" />
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">No conjunto mais amplo do primeiro turno, 70 dos 134 episódios atingiram mulheres. Os dois denominadores correspondem a recortes diferentes.</p>
            <a className="mt-4 inline-flex min-h-11 items-center font-semibold text-ink underline underline-offset-4" href={MONITOR_VIOLENCIA.primeiro.url} target="_blank" rel="noreferrer">Consultar publicação de 7 de outubro ↗</a>
          </ChartFrame>
          <ChartFrame
            eyebrow="5 a 31 de outubro de 2026"
            title="14 de 29 episódios da série principal atingiram mulheres"
            source={MONITOR_VIOLENCIA.fonte}
            ficha={{
              vendo: "Episódios envolvendo candidaturas, mandatos e partidos.",
              contados: "29 episódios da série principal; 14 envolveram mulheres e sete apresentaram componentes de gênero.",
              denominador: "29 episódios; universo diferente do recorte de candidaturas no primeiro turno.",
              data: "05/10 a 31/10/2026; publicação de 11/11/2026.",
              fonte: MONITOR_VIOLENCIA.fonte,
              limitacao: "Não inclui o conjunto adicional de episódios contra eleitorado, militantes e equipes. Não comparar diretamente com a proporção do primeiro turno.",
            }}
          >
            <ChartBar label="Episódios que atingiram mulheres" base="14 de 29" value={100 * MONITOR_VIOLENCIA.segundo.episodiosMulheres / MONITOR_VIOLENCIA.segundo.episodiosSeriePrincipal} display="14 de 29" barClass="bg-plum" />
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">Em sete desses episódios foram identificados elementos de violência política de gênero. O monitoramento inclui o período posterior à votação.</p>
            <a className="mt-4 inline-flex min-h-11 items-center font-semibold text-ink underline underline-offset-4" href={MONITOR_VIOLENCIA.segundo.url} target="_blank" rel="noreferrer">Consultar publicação de 11 de novembro ↗</a>
          </ChartFrame>
        </div>
      </SectionBlock>

      <SectionBlock
        id="responsabilizacao"
        tone="ink"
        kicker="Arquivo judicial · novembro de 2026"
        question="O que a Justiça Eleitoral tem decidido sobre a violência política de gênero?"
        align="wide"
      >
        <div className="grid gap-8 bg-paper p-5 text-ink md:grid-cols-[1fr_2fr] md:p-8">
          <div className="border-t-2 border-ink pt-4">
            <p className="font-display text-6xl">{JURISPRUDENCIA_VPG.casos}</p>
            <p className="mt-2 text-sm">casos examinados pela Nota Técnica nº 13, com registros disponíveis até {JURISPRUDENCIA_VPG.corte}.</p>
          </div>
          <div>
            <p className="leading-relaxed">O levantamento da Câmara dos Deputados reúne controvérsias sobre a aplicação da Lei nº 14.192/2021. Inclui decisões que reconheceram a violência política de gênero, decisões que não a reconheceram e questões conexas de inelegibilidade por violência doméstica. Não constitui uma contagem nacional de condenações.</p>
            <p className="mt-4 text-sm text-muted-foreground">Fonte: {JURISPRUDENCIA_VPG.fonte}. Autoria: {JURISPRUDENCIA_VPG.autores}.</p>
            <a href={JURISPRUDENCIA_VPG.url} target="_blank" rel="noreferrer" className="mt-4 inline-flex min-h-11 items-center font-semibold underline underline-offset-4">Ler a nota técnica original (PDF) ↗</a>
            <p className="mt-4 border-t border-rule pt-4 text-sm">O Quem são elas? acompanha esses documentos para investigar a responsabilização e o exercício dos mandatos. O estado atual de cada processo será verificado nos autos antes de publicação individualizada.</p>
          </div>
        </div>
      </SectionBlock>

      <SectionBlock
        id="protecao-legislativa"
        kicker="A proteção em disputa"
        question="Quais mudanças estão em discussão no Congresso?"
        align="wide"
      >
        <div className="bg-paper p-5 text-ink md:p-8">
          <p className="text-sm">Consulta em {LEGISLACAO_VPG.consulta}. Proposições em tramitação, não normas vigentes.</p>
          <div className="mt-4 border-t-2 border-ink py-4">
            <h3 className="font-display text-2xl">{LEGISLACAO_VPG.principal.projeto} · {LEGISLACAO_VPG.principal.autoria}</h3>
            <p className="mt-2">{LEGISLACAO_VPG.principal.objeto} {LEGISLACAO_VPG.principal.situacao}</p>
            <a href={LEGISLACAO_VPG.principal.url} target="_blank" rel="noreferrer" className="mt-3 inline-flex min-h-11 items-center font-semibold underline underline-offset-4">Consultar tramitação e documentos ↗</a>
          </div>
          <ul className="divide-y divide-rule border-y border-rule">
            {LEGISLACAO_VPG.apensados.map((p) => (
              <li key={p.projeto} className="py-4">
                <h3 className="font-semibold">{p.projeto} · {p.autoria}</h3>
                <p className="mt-1 text-sm">{p.objeto}</p>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm text-muted-foreground">Os três projetos acima tramitam apensados ao PL 68/2025.</p>
          <div className="mt-6 border-t-2 border-ink pt-4">
            <h3 className="font-display text-xl">PL 2218/2026 · Alice Portugal (PCdoB-BA)</h3>
            <p className="mt-2 text-sm">Propõe mudanças nas normas de enfrentamento à violência política, desinformação eleitoral e participação de mulheres em debates. Recebido pela Comissão de Defesa dos Direitos da Mulher em 13/11/2026; Erika Hilton (PSOL-SP) foi designada relatora em 27/11. Aguardava parecer na consulta de 09/12/2026.</p>
            <a href="https://www.camara.leg.br/proposicoesWeb/fichadetramitacao?idProposicao=2622246" target="_blank" rel="noreferrer" className="mt-3 inline-flex min-h-11 items-center font-semibold underline underline-offset-4">Consultar tramitação ↗</a>
          </div>
        </div>
      </SectionBlock>

      <SectionBlock id="atualizacao-institucional-dezembro" kicker="Atualização documental · 09/12/2026" question="Proteção das mulheres e responsabilidade institucional" align="wide">
        <div className="divide-y divide-rule border-y border-rule">
          <article className="py-5">
            <p className="text-xs font-semibold text-plum">04/11/2026 · Câmara</p>
            <h3 className="mt-2 font-display text-xl">PL 690/2025 · Fernanda Pessoa (União-CE)</h3>
            <p className="mt-2 text-sm leading-relaxed">Prevê a violência política de gênero como justa causa para desfiliação partidária sem perda de mandato. O parecer de Sâmia Bomfim foi aprovado na Comissão de Defesa dos Direitos da Mulher em 04/11; a CCJC recebeu o projeto em 13/11 e aguardava designação de relatoria na consulta de 09/12.</p>
            <a href="https://www.camara.leg.br/proposicoesWeb/fichadetramitacao?idProposicao=2485485" className="mt-3 inline-flex min-h-11 items-center font-semibold underline underline-offset-4">Tramitação oficial</a>
          </article>
          <article className="py-5">
            <p className="text-xs font-semibold text-plum">26/11/2026 · TSE</p>
            <h3 className="mt-2 font-display text-xl">Portaria 739/2026 · prevenção de fraudes à reserva de candidaturas</h3>
            <p className="mt-2 text-sm leading-relaxed">A portaria, assinada em 12/11 e publicada em 26/11, institui um grupo de trabalho de caráter propositivo, consultivo e articulador. Prevê orientação aos partidos e federações, capacitação e aperfeiçoamento da identificação de candidaturas fictícias, inclusive masculinas. O grupo tem 100 dias para apresentar plano de trabalho. A criação do grupo não comprova fraude em candidaturas específicas.</p>
            <a href="https://www.tse.jus.br/legislacao/compilada/prt/2026/portaria-no-739-de-12-de-novembro-de-2026" className="mt-3 inline-flex min-h-11 items-center font-semibold underline underline-offset-4">Ler a portaria</a>
          </article>
          <article className="py-5">
            <p className="text-xs font-semibold text-plum">02/12/2026 · Câmara</p>
            <h3 className="mt-2 font-display text-xl">PL 6195/2025 · Duda Salabert</h3>
            <p className="mt-2 text-sm leading-relaxed">A Comissão de Defesa dos Direitos da Mulher aprovou o parecer favorável de Fernanda Melchionna sobre o projeto que prevê tratamento penal específico do feminicídio motivado pela atuação política. Segundo a Agência Câmara de 04/12, a proposta prevê pena de 25 a 40 anos e ainda depende da análise da CCJC, do Plenário e da aprovação pelo Senado.</p>
            <a href="https://www.camara.leg.br/noticias/1326181-comissao-aprova-projeto-que-preve-pena-de-25-a-40-anos-para-feminicidio-politico" className="mt-3 inline-flex min-h-11 items-center font-semibold underline underline-offset-4">Agência Câmara, 04/12</a>
          </article>
          <article className="py-5">
            <p className="text-xs font-semibold text-plum">02/12/2026 · Senado</p>
            <h3 className="mt-2 font-display text-xl">PRS 59/2026 · Leany Lemos (PSB-DF)</h3>
            <p className="mt-2 text-sm leading-relaxed">A CCJ aprovou parecer favorável de Eliziane Gama, com emendas, à inclusão da violência política de gênero ou raça no Código de Ética e Decoro Parlamentar. A ficha oficial registra encaminhamento à Comissão Diretora em 02/12, aguardando designação de relator na consulta de 09/12. A aprovação na CCJ não altera por si só o Código de Ética vigente.</p>
            <a href="https://www25.senado.leg.br/web/atividade/materias/-/materia/176442" className="mt-3 inline-flex min-h-11 items-center font-semibold underline underline-offset-4">Tramitação oficial</a>
          </article>
          <article className="py-5">
            <p className="text-xs font-semibold text-plum">30/11/2026 · Senado</p>
            <h3 className="mt-2 font-display text-xl">PEC 21/2026 · Daniella Ribeiro (PP-PB) e outros</h3>
            <p className="mt-2 text-sm leading-relaxed">Autuada em 04/11, propõe restringir a investidura em cargos, empregos e funções públicas de pessoas condenadas por determinados crimes contra mulheres e disciplinar promoções em carreiras especificadas no texto. Encaminhada à CCJ em 30/11, aguardava designação de relator na consulta de 09/12. A notícia da Agência Senado é de 04/12; não é a data de apresentação.</p>
            <a href="https://www25.senado.leg.br/web/atividade/materias/-/materia/176190" className="mt-3 inline-flex min-h-11 items-center font-semibold underline underline-offset-4">Tramitação oficial</a>
          </article>
        </div>
        <p className="mt-4 text-sm text-muted-foreground">A portaria do TSE é um ato normativo institucional; os projetos de lei, de resolução e de emenda constitucional acima permanecem em tramitação. Registro documental em 09/12/2026, sem atribuição de votos individuais.</p>
      </SectionBlock>

      <ManchetesStrip items={[M_FEMINICIDIO]} label="Violência contra mulheres" />

      <SectionBlock
        id="violencia-politica"
        tone="ink"
        kicker="Violência política de gênero"
        question="Quantos processos chegaram à Justiça Eleitoral, ano a ano"
        align="wide"
      >
        <div className="mb-6 border border-current/25 p-5">
          <p className="font-semibold">Atualização documental: 25 e 27/11/2026</p>
          <p className="mt-3 text-sm leading-relaxed">O TSE informou que o acervo do painel passou de 392 processos em 21/09 para 476 em 25/11, aumento de 21,4% em relação aos 392 iniciais. Dos 476, 264 estavam em tramitação. Em 27/11, o Tribunal reiterou o total de 476 processos, em 249 municípios de 23 unidades da Federação.</p>
          <p className="mt-3 text-sm leading-relaxed">São números do acervo do painel, não apenas de autuações em 2026. A série anual e regional abaixo permanece na extração de 23/10, até que uma nova extração comparável esteja disponível. Não somamos os totais nem substituímos as 224 autuações de 2026 pelo acervo de 476.</p>
          <p className="mt-3 text-sm"><a className="underline underline-offset-4" href="https://www.tse.jus.br/comunicacao/noticias/2026/Novembro/combate-a-violencia-contra-as-mulheres-data-reforca-importancia-da-prevencao-e-da-protecao">TSE, 25/11</a>{" · "}<a className="underline underline-offset-4" href="https://www.tse.jus.br/comunicacao/noticias/2026/Novembro/tse-intensifica-combate-a-violencia-politica-de-genero">TSE, 27/11</a></p>
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          <ChartFrame
            eyebrow="Processos autuados por ano · todas as instâncias"
            title="15 processos em 2022 e 224 até 23/10/2026"
            note={`Acervo total: ${n(VPG.acervo)} processos, ${n(VPG.tramitando)} ainda tramitando (${formatPct((VPG.tramitando / VPG.acervo) * 100)}), de ${n(VPG.ufs)} estados e ${n(VPG.municipios)} municípios. O painel registra 2 processos em 2019, sem explicar a origem, e não mostra 2020 e 2021. A Lei 14.192 é de agosto de 2021; a classificação dos registros anteriores à lei não está esclarecida. O período de 2026 termina em 23/10, enquanto 2022 corresponde ao ano completo. Os números não permitem medir isoladamente a incidência da violência. Os levantamentos de casos noticiados da Justiça Global e da Terra de Direitos (2016 a 2020 e 2020 a 2022) têm método próprio, sem comparação direta com este gráfico. Régua de 0 a 250.`}
            source={`Fonte: ${VPG_META.fonte}; dados extraídos em ${VPG_META.extraidoEm}, lidos em ${VPG_META.lidoEm}.`}
            ficha={{
              vendo:
                "Quantos processos de violência política de gênero foram autuados na Justiça Eleitoral em cada ano.",
              contados:
                "Processos de todas as classes (inquérito, representação, ação penal, recurso e outras), em todas as instâncias.",
              denominador:
                "Nenhum: contagem absoluta. Não há universo conhecido de casos para calcular taxa.",
              data: `Dados extraídos pelo TSE em ${VPG_META.extraidoEm}`,
              fonte: VPG_META.fonte,
              limitacao:
                "Um mesmo episódio pode gerar mais de um processo. A soma por ano (460) difere do acervo total (436) no próprio painel, sem explicação; a pergunta está no pedido via LAI. O aumento acompanha também a lei nova e mais denúncias, e o painel não permite separar uma coisa da outra.",
            }}
          >
            <div className="space-y-3">
              {VPG.porAno.map((a) => (
                <ChartBar
                  key={a.ano}
                  label={a.ano}
                  base={`${n(a.processos)} processos`}
                  value={(a.processos / 250) * 100}
                  display={n(a.processos)}
                  barClass="bg-coral"
                />
              ))}
            </div>
            <ChartScale max={250} unit="processos" />
          </ChartFrame>
          <ChartFrame
            eyebrow="Acervo por região de origem"
            title="Sudeste concentra 160 dos 436 processos"
            note="Régua de 0 a 200. A soma das regiões confere com o acervo total."
            source={`Fonte: ${VPG_META.fonte}; dados extraídos em ${VPG_META.extraidoEm}.`}
            ficha={{
              vendo: "Quantos processos do acervo vieram de cada região.",
              contados: "Todos os processos do acervo, pela UF de origem.",
              denominador:
                "Nenhum: contagem absoluta. Regiões têm populações e números de candidatas diferentes.",
              data: `Dados extraídos pelo TSE em ${VPG_META.extraidoEm}`,
              fonte: VPG_META.fonte,
              limitacao:
                "Mais processos numa região pode indicar mais violência ou mais denúncia e estrutura de apuração.",
            }}
          >
            <div className="space-y-3">
              {VPG.porRegiao.map((r) => (
                <ChartBar
                  key={r.regiao}
                  label={r.regiao}
                  base={`${n(r.processos)} processos`}
                  value={(r.processos / 200) * 100}
                  display={n(r.processos)}
                  barClass="bg-plum"
                />
              ))}
            </div>
            <ChartScale max={200} unit="processos" />
          </ChartFrame>
        </div>
        <p className="mt-6 border-t border-paper/30 pt-4 text-sm leading-relaxed text-paper">
          Classes mais comuns no acervo:{" "}
          {VPG.porClasse.map((c) => `${c.classe.toLowerCase()} (${n(c.processos)})`).join(", ")}.{" "}
          <a
            href={VPG_META.url}
            target="_blank"
            rel="noopener noreferrer"
            className="underline decoration-paper underline-offset-4"
          >
            Abrir o painel do TSE
          </a>
          .
        </p>
      </SectionBlock>

      <SectionBlock
        id="feminicidio"
        tone="plum"
        kicker="Feminicídio"
        question="O que o Anuário de 2026 registra"
        align="wide"
      >
        <div className="bg-paper p-5 text-ink md:p-8">
        <div className="grid gap-4 md:grid-cols-3">
          <div className="border-t-2 border-ink pt-3">
            <p className="font-display text-4xl text-ink">{n(FEMINICIDIO_2025.vitimas)}</p>
            <p className="mt-1 text-sm leading-relaxed text-ink/80">
              vítimas de feminicídio em 2025, {FEMINICIDIO_2025.variacao}. Taxa de{" "}
              {FEMINICIDIO_2025.taxa}.
            </p>
          </div>
          <div className="border-t-2 border-ink pt-3">
            <p className="font-display text-4xl text-ink">
              {formatPct(FEMINICIDIO_2025.razoesDeGeneroPct)}
            </p>
            <p className="mt-1 text-sm leading-relaxed text-ink/80">
              das mulheres assassinadas em 2025 foram mortas por razões de gênero, o maior
              percentual desde 2015, quando o crime entrou no Código Penal.
            </p>
          </div>
          <div className="border-t-2 border-ink pt-3">
            <p className="font-display text-4xl text-ink">
              {formatPct(FEMINICIDIO_2025.negrasPct)}
            </p>
            <p className="mt-1 text-sm leading-relaxed text-ink/80">
              das vítimas de feminicídio eram negras (pretas e pardas, somadas pelo próprio
              Anuário).
            </p>
          </div>
        </div>
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
          Fonte: {FEMINICIDIO_META.fonte}, publicado em {FEMINICIDIO_META.publicadoEm}, pp. 16, 32 e
          160.{" "}
          <a
            href={FEMINICIDIO_META.url}
            target="_blank"
            rel="noopener noreferrer"
            className="underline decoration-plum underline-offset-4"
          >
            Abrir o Anuário
          </a>
          . O que eleitas dizem sobre o tema, com fonte, está em{" "}
          <Link to="/na-voz-delas" className="underline decoration-plum underline-offset-4">
            Na voz delas
          </Link>
          .
        </p>
        </div>
      </SectionBlock>

      <SectionBlock
        tone="plum"
        kicker="Formas documentadas"
        question="O que investigamos — e o que cada coisa exigiria"
        align="wide"
      >
        <div className="bg-paper p-5 text-ink md:p-8">
        <ul className="divide-y divide-rule border-y border-rule">
          {BARRIER_FORMS.map((b) => (
            <li key={b.form} className="py-5">
              <div className="flex flex-wrap items-baseline justify-between gap-3">
                <h3 className="font-display text-xl text-ink">{b.form}</h3>
                <StatusTag tone="pending">
                  {b.form === "Violência política de gênero"
                    ? "processos e monitoramento de episódios; universos distintos"
                    : "sem série própria comparável"}
                </StatusTag>
              </div>
              <p className="mt-2 max-w-3xl leading-relaxed text-muted-foreground">{b.note}</p>
              <p className="mt-2 font-mono text-[13px] text-muted-foreground">
                Exige: {b.sourceNeed}
              </p>
            </li>
          ))}
        </ul>
        </div>
      </SectionBlock>

      <SectionBlock
        tone="ink"
        kicker="Critérios"
        question="Quando um caso vira dado"
        lead={
          <p>
            Antes de publicar qualquer contagem, precisamos poder responder: qual é o universo, quem
            registrou, em que período e sob qual definição.
          </p>
        }
      >
        <div className="bg-paper p-5 text-ink md:p-8">
        <div className="grid gap-4 md:grid-cols-3">
          <ContextBox variant="significa">
            <p>
              Caso relatado, caso denunciado e caso julgado são coisas diferentes. Somá-los cria um
              número que não corresponde a nenhuma realidade.
            </p>
          </ContextBox>
          <ContextBox variant="importa">
            <p>
              Subnotificação é a regra neste tema. Um número baixo pode significar ausência de
              registro, não ausência de violência.
            </p>
          </ContextBox>
          <ContextBox variant="calculamos">
            <p>
              Quando houver base, apresentaremos contagens absolutas com fonte, definição e período
              — e só usaremos percentual se o universo for conhecido.
            </p>
          </ContextBox>
        </div>
        <div className="mt-6">
          <GapNote label="Lacuna declarada">
            O painel processual mantém a extração de 23/10/2026 até nova leitura verificável. Os levantamentos de episódios e a nota técnica são apresentados separadamente, com seus próprios recortes. Ainda não há série própria comparável por raça, cargo ou identidade de gênero.
          </GapNote>
        </div>
        </div>
      </SectionBlock>

      <NextAxes ids={["quem-chega", "direitos", "metodo"]} />
    </PageShell>
  );
}
