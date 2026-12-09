/**
 * calendario — datas públicas da política que o observatório acompanha, e o
 * que publica em cada uma. Datas eleitorais conferidas em 04/11/2026 no
 * calendário do TSE resumido pela Agência Senado (12/03/2026) e na notícia do
 * TSE de março de 2026; datas de lei, no texto da lei.
 *
 * `pauta` é o compromisso editorial do Quem são elas? para aquela data. Uma
 * pauta que muda ou sai entra no registro de correções do Método.
 */
export type TipoData = "eleitoral" | "institucional" | "memória";
export type DataCalendario = {
  data: string; // AAAA-MM-DD
  ate?: string;
  tipo: TipoData;
  titulo: string;
  explica: string;
  fonte: { nome: string; url: string };
  pauta?: string;
};

const SENADO = {
  nome: "Agência Senado, calendário eleitoral de 2026",
  url: "https://www12.senado.leg.br/noticias/infomaterias/2026/03/confira-datas-e-prazos-do-calendario-eleitoral-de-2026",
};
const TSE = {
  nome: "TSE, principais datas do calendário eleitoral de 2026",
  url: "https://www.tse.jus.br/comunicacao/noticias/2026/Marco/eleicoes-2026-confira-as-principais-datas-do-calendario-eleitoral",
};
const TSE_PRORROGACAO = {
  nome: "TSE, prorrogação do prazo de prestação de contas do segundo turno (Portaria nº 741/2026)",
  url: "https://www.tse.jus.br/comunicacao/noticias/2026/Novembro/prazo-para-prestar-contas-relativas-ao-2-turno-e-adiado-para-16-de-novembro",
};
const CF = { nome: "Constituição Federal", url: "https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm" };

export const CALENDARIO_META = { conferidoEm: "09/12/2026" } as const;

export const CALENDARIO: readonly DataCalendario[] = [
  {
    data: "2026-11-03",
    tipo: "eleitoral",
    titulo: "Prestação de contas final do 1º turno",
    explica: "Último dia para candidaturas do 1º turno entregarem as contas finais de campanha.",
    fonte: SENADO,
    pauta: "Dinheiro refeito com a prestação final: receita, fundo por partido, gênero e cor/raça.",
  },
  {
    data: "2026-11-16",
    tipo: "eleitoral",
    titulo: "Prestação de contas final do 2º turno",
    explica: "Prazo prorrogado para 16/11/2026 pela Portaria TSE nº 741/2026. Substitui a data de 14/11 divulgada no calendário inicial; registro sujeito a atualizações ou retificações.",
    fonte: TSE_PRORROGACAO,
    pauta: "Receita das candidatas a governo que foram ao 2º turno, com a conta final.",
  },
  {
    data: "2026-11-20",
    tipo: "memória",
    titulo: "Dia Nacional de Zumbi e da Consciência Negra",
    explica: "Feriado nacional desde a Lei 14.759/2023.",
    fonte: { nome: "Lei 14.759/2023", url: "https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2023/lei/l14759.htm" },
    pauta: "Quem o partido lança e quem ele elege: a taxa de eleição de mulheres pretas e pardas, partido por partido.",
  },
  {
    data: "2026-11-25",
    tipo: "memória",
    titulo: "Dia Internacional pela Eliminação da Violência contra as Mulheres",
    explica: "Data da ONU; abre os 16 dias de ativismo, que vão até 10 de dezembro.",
    fonte: { nome: "ONU Mulheres", url: "https://www.onumulheres.org.br/" },
    pauta: "Barreiras: incorporar o monitoramento eleitoral da Terra de Direitos e Justiça Global e a jurisprudência da Nota Técnica nº 13; manter o corte processual de 23/10 até nova leitura verificável.",
  },
  {
    data: "2026-12-11",
    tipo: "eleitoral",
    titulo: "Diplomação prevista no Amapá",
    explica: "Cerimônia anunciada pelo TRE-AP para 11/12. A referência de três dias de antecedência para publicar as decisões das contas é 08/12. A realização da cerimônia e os diplomas individuais ainda serão conferidos.",
    fonte: { nome: "TRE-AP, anúncio da diplomação", url: "https://www.tre-ap.jus.br/comunicacao/noticias/2026/Novembro/tre-amapa-realiza-diplomacao-dos-eleitos-nas-eleicoes-2026" },
    pauta: "Verificar as decisões e os diplomas das mulheres eleitas, preservando a distinção entre as eleições de 2022 e 2026.",
  },
  {
    data: "2026-12-15",
    tipo: "eleitoral",
    titulo: "Julgamento das contas de quem se elegeu",
    explica: "Data-limite nacional do calendário para publicação das decisões que julgam as contas das candidaturas eleitas, observado o mínimo de três dias de antecedência em relação à respectiva diplomação. A data local pode ser anterior.",
    fonte: { nome: "Resolução TSE nº 23.760/2026, calendário eleitoral", url: "https://www.tse.jus.br/legislacao/compilada/res/2026/resolucao-no-23-760-de-2-de-marco-de-2026" },
    pauta: "Acompanhar, com documentação oficial, contas aprovadas, aprovadas com ressalvas, desaprovadas e julgadas não prestadas. Separar decisão, publicação, recurso e trânsito em julgado.",
  },
  {
    data: "2026-12-18",
    tipo: "eleitoral",
    titulo: "Diplomação de quem se elegeu",
    explica: "Prazo final nacional de diplomação. A cerimônia anunciada não confirma a diplomação individual; verificar o ato oficial de cada eleita.",
    fonte: TSE,
    pauta: "Conferir as eleitas com os atos oficiais de diplomação, sem confundir a emissão do diploma com a posse.",
  },
  {
    data: "2027-01-05",
    tipo: "institucional",
    titulo: "Posse da Presidência",
    explica: "Primeira posse presidencial em 5 de janeiro, regra da Emenda Constitucional 111/2021.",
    fonte: TSE,
  },
  {
    data: "2027-01-06",
    tipo: "institucional",
    titulo: "Posse das governadoras e governadores",
    explica: "Mesma emenda: governos estaduais tomam posse em 6 de janeiro.",
    fonte: TSE,
    pauta: "As três governadoras eleitas: quem são, quem as financiou e quem compõe o primeiro escalão.",
  },
  {
    data: "2027-02-01",
    tipo: "institucional",
    titulo: "Posse no Congresso e eleição das Mesas",
    explica:
      "Deputados federais e senadores tomam posse; a partir de 1º de fevereiro, cada Casa elege sua Mesa em sessões preparatórias (Constituição, art. 57, § 4º).",
    fonte: CF,
    pauta: "Começa o monitor de mandato 2027–2031, com os indicadores do pré-registro. Quem ocupa a Mesa da Câmara e a do Senado.",
  },
  {
    data: "2027-02-24",
    tipo: "memória",
    titulo: "Dia da Conquista do Voto Feminino",
    explica: "O Código Eleitoral de 24 de fevereiro de 1932 garantiu o voto às mulheres. A data é lei desde 2015 (Lei 13.086).",
    fonte: { nome: "Lei 13.086/2015", url: "https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2015/lei/l13086.htm" },
    pauta: "Pioneiras: 95 anos do voto feminino, com a série histórica de eleitas.",
  },
  {
    data: "2027-03-08",
    tipo: "memória",
    titulo: "Dia Internacional da Mulher",
    explica: "Data da ONU desde 1975.",
    fonte: { nome: "ONU Mulheres", url: "https://www.onumulheres.org.br/" },
    pauta: "Quem controla: mulheres em comissões, Mesas e lideranças no primeiro mês da legislatura.",
  },
] as const;
