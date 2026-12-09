/** Recorte nacional de 08/12/2026. Seleção de agregados da recontagem revisada em 09/12.
 * Sem cruzamentos de partido, UF ou cargo e sem cor/raça majoritária.
 * Valores declarados em reais. Titulares únicos; ausências não imputadas.
 * Os agregados detalhados de 25/11 permanecem identificados pelo corte original.
 */
export const FINANCAS_NACIONAL_DEZ = {
  "corte": "08/12/2026",
  "receitasGeradas": "08/12/2026 04:05:44",
  "cadastroGerado": "08/12/2026 16:30:21",
  "sha256Receitas": "1c0e79ca4fc6941699212ceec0d567a8b187b85b41e5807da8cbf91e437aedbf",
  "total": {
    "titulares": 20065,
    "noArquivo": 19757,
    "positivas": 17925,
    "zeros": 1832,
    "ausentes": 308,
    "receitaBruta": 7031092852.74,
    "repasses": 153665143.62,
    "semRepasses": 6877427709.12,
    "fefcBruto": 5036286062.62,
    "fefcPartidos": 4918823939.26
  },
  "universes": {
    "proporcional": {
      "titulares": 19531,
      "noArquivo": 19230,
      "positivas": 17423,
      "zeros": 1807,
      "ausentes": 301,
      "receitaBruta": 5547116755.08,
      "repasses": 142917025.56,
      "semRepasses": 5404199729.52,
      "fefcBruto": 3992162253.08,
      "fefcPartidos": 3883084721.15,
      "mulheres": {
        "titulares": 6953,
        "noArquivo": 6869,
        "positivas": 6315,
        "zeros": 554,
        "ausentes": 84,
        "medianaArquivo": 63744.62,
        "medianaPositivas": 78744.13,
        "receitaBruta": 1822108396.1,
        "fefcPartidos": 1459195914.79
      },
      "homens": {
        "titulares": 12578,
        "noArquivo": 12361,
        "positivas": 11108,
        "zeros": 1253,
        "ausentes": 217,
        "medianaArquivo": 56693.78,
        "medianaPositivas": 82064.41,
        "receitaBruta": 3725008358.98,
        "fefcPartidos": 2423888806.36
      }
    },
    "majoritario": {
      "titulares": 534,
      "noArquivo": 527,
      "positivas": 502,
      "zeros": 25,
      "ausentes": 7,
      "receitaBruta": 1483976097.66,
      "repasses": 10748118.06,
      "semRepasses": 1473227979.6,
      "fefcBruto": 1044123809.54,
      "fefcPartidos": 1035739218.11,
      "mulheres": {
        "titulares": 107,
        "noArquivo": 107,
        "positivas": 104,
        "zeros": 3,
        "ausentes": 0,
        "medianaArquivo": 208550,
        "medianaPositivas": 312829.57,
        "receitaBruta": 218853457.79,
        "fefcPartidos": 182030538.47
      },
      "homens": {
        "titulares": 426,
        "noArquivo": 420,
        "positivas": 398,
        "zeros": 22,
        "ausentes": 6,
        "medianaArquivo": 418301.3,
        "medianaPositivas": 669431.16,
        "receitaBruta": 1265122639.87,
        "fefcPartidos": 853708679.64
      }
    }
  },
  "race": {
    "AMARELA": {
      "titulares": 41,
      "noArquivo": 40,
      "positivas": 36,
      "medianaArquivo": 32755.74,
      "medianaPositivas": 36340,
      "receitaBruta": 7948046.52
    },
    "BRANCA": {
      "titulares": 3254,
      "noArquivo": 3224,
      "positivas": 2984,
      "medianaArquivo": 82608.99,
      "medianaPositivas": 101751.97,
      "receitaBruta": 1022102491.8
    },
    "INDÍGENA": {
      "titulares": 82,
      "noArquivo": 82,
      "positivas": 78,
      "medianaArquivo": 110351.25,
      "medianaPositivas": 120364.53,
      "receitaBruta": 27568190.61
    },
    "PARDA": {
      "titulares": 2380,
      "noArquivo": 2339,
      "positivas": 2137,
      "medianaArquivo": 52000,
      "medianaPositivas": 63316.91,
      "receitaBruta": 505466027.46
    },
    "PRETA": {
      "titulares": 1196,
      "noArquivo": 1184,
      "positivas": 1080,
      "medianaArquivo": 52787.55,
      "medianaPositivas": 64256.08,
      "receitaBruta": 259023639.71
    }
  },
  "despesas": {
    "proporcional": {
      "FEMININO": {
        "contratadas": 1686051341.05,
        "pagas": 1672967433.44
      },
      "MASCULINO": {
        "contratadas": 3531472507.3,
        "pagas": 3456894139.91
      }
    },
    "majoritario": {
      "FEMININO": {
        "contratadas": 216852455.03,
        "pagas": 208245261.87
      },
      "MASCULINO": {
        "contratadas": 1238416231.38,
        "pagas": 1193470639.98
      }
    }
  },
  "prestacoes": {
    "FINAL": 19567,
    "PARCIAL": 144,
    "RELATÓRIO FINANCEIRO": 46
  },
  "linhas": 274300,
  "duplicatas": 985
} as const;

export const FINANCAS_NACIONAL_DEZ_COLUNAS = ["universo", "grupo", "indicador", "valor", "unidade", "data_corte"];
export const FINANCAS_NACIONAL_DEZ_DESCRICAO = "Agregados nacionais de 08/12: cobertura, receitas, FEFC e despesas por universo e gênero; receitas das candidatas proporcionais por cor/raça. Sem microdados e sem cruzamentos partidários. Ausência não é zero; valores declarados, não contas julgadas.";
export const FINANCAS_NACIONAL_DEZ_FONTE = `TSE, Prestação de Contas Eleitorais 2026: receitas ${FINANCAS_NACIONAL_DEZ.receitasGeradas}; Candidaturas ${FINANCAS_NACIONAL_DEZ.cadastroGerado}; SHA-256 do CSV de receitas ${FINANCAS_NACIONAL_DEZ.sha256Receitas}`;
const countKeys = new Set(["titulares", "noArquivo", "positivas", "zeros", "ausentes"]);
function linhas(universo: string, grupo: string, valores: Record<string, number>) {
  return Object.entries(valores).map(([indicador, valor]) => [
    universo, grupo, indicador,
    countKeys.has(indicador) ? String(valor) : valor.toFixed(2),
    countKeys.has(indicador) ? "candidaturas" : "BRL", FINANCAS_NACIONAL_DEZ.corte,
  ]);
}
export const FINANCAS_NACIONAL_DEZ_LINHAS = [
  ...linhas("titulares", "todas", FINANCAS_NACIONAL_DEZ.total),
  ...Object.entries(FINANCAS_NACIONAL_DEZ.universes).flatMap(([universo, {mulheres, homens, ...totais}]) => {
    const despesas = FINANCAS_NACIONAL_DEZ.despesas[universo as keyof typeof FINANCAS_NACIONAL_DEZ.despesas];
    return [
      ...linhas(universo, "todas", totais),
      ...linhas(universo, "mulheres", {...mulheres, despesasContratadas: despesas.FEMININO.contratadas, despesasPagas: despesas.FEMININO.pagas}),
      ...linhas(universo, "homens", {...homens, despesasContratadas: despesas.MASCULINO.contratadas, despesasPagas: despesas.MASCULINO.pagas}),
    ];
  }),
  ...Object.entries(FINANCAS_NACIONAL_DEZ.race).flatMap(([raca, valores]) => linhas("proporcional", "mulheres_" + raca.toLowerCase(), valores)),
];
