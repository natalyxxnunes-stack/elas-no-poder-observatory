import { RECORTES_DEZ } from "@/data/financas-recortes-dez-2026";
import { SectionBlock } from "@/components/editorial/SectionBlock";
import { FINANCAS_NACIONAL_DEZ as D, FINANCAS_NACIONAL_DEZ_FONTE } from "@/data/financas-nacional-dez-2026";
import { formatBRL, formatInt, formatPct } from "@/lib/format-br";

const UNIVERSES = [
  ["Titulares (todos os cargos)", D.total],
  ["Proporcional", D.universes.proporcional],
  ["Majoritário", D.universes.majoritario],
] as const;
const RACES = ["BRANCA", "PARDA", "PRETA", "INDÍGENA", "AMARELA"] as const;
const GROUPS = [
  ["Proporcional · mulheres", D.universes.proporcional.mulheres, D.despesas.proporcional.FEMININO],
  ["Proporcional · homens", D.universes.proporcional.homens, D.despesas.proporcional.MASCULINO],
  ["Majoritário · mulheres", D.universes.majoritario.mulheres, D.despesas.majoritario.FEMININO],
  ["Majoritário · homens", D.universes.majoritario.homens, D.despesas.majoritario.MASCULINO],
] as const;
const th = "border-b border-rule px-3 py-3 text-right text-xs font-semibold";
const td = "border-b border-rule px-3 py-3 text-right font-mono text-xs whitespace-nowrap";
const row = "border-b border-rule px-3 py-3 text-left text-sm font-normal";

export function FinanceNacionalDez() {
  return (
    <SectionBlock id="financeiro-dezembro" kicker="Atualização nacional · 08/12/2026" question="A nova fotografia das contas de campanha" align="wide"
      lead={<p>Receitas e despesas declaradas à Justiça Eleitoral, sujeitas a retificação e julgamento. Este recorte nacional atualizado é separado das análises detalhadas de 25/11, preservadas abaixo com sua data original.</p>}
      source={FINANCAS_NACIONAL_DEZ_FONTE}>
      <div className="space-y-8">
        <div className="grid gap-4 md:grid-cols-3">
          {([
            ["Recebimentos declarados", D.total.receitaBruta],
            ["Recebimentos sem repasses de outras candidaturas", D.total.semRepasses],
            ["Recebimentos declarados de FEFC", D.total.fefcBruto],
          ] as const).map(([label, value]) => (
            <article key={label} className="poster-frame min-w-0 p-5">
              <p className="text-sm text-muted-foreground">{label}</p>
              <p className="mt-3 break-words font-display text-xl text-ink">{formatBRL(value)}</p>
            </article>
          ))}
        </div>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Os recebimentos somam recursos financeiros e estimáveis. Há {formatBRL(D.total.repasses)} em repasses de outras candidaturas: a circulação de recursos impede interpretar a soma como ingresso líquido no sistema. O recorte declarado de FEFC de origem partidária totaliza {formatBRL(D.total.fefcPartidos)}.
        </p>
        <div>
          <h3 className="font-display text-xl text-ink">Cobertura das declarações</h3>
          <div className="mt-3 overflow-x-auto" tabIndex={0} role="region" aria-label="Cobertura das declarações de dezembro">
            <table className="w-full text-sm">
              <caption className="sr-only">Candidaturas titulares, registros no arquivo de receitas e valores declarados por universo</caption>
              <thead><tr><th scope="col" className={row}>Universo</th>{["Titulares", "No arquivo", "Soma positiva", "Registro zero", "Ausentes", "Recebimentos", "FEFC de origem partidária"].map(x => <th key={x} scope="col" className={th}>{x}</th>)}</tr></thead>
              <tbody>{UNIVERSES.map(([label, d]) => <tr key={label}><th scope="row" className={row}>{label}</th>{[d.titulares, d.noArquivo, d.positivas, d.zeros, d.ausentes].map((v, i) => <td key={i} className={td}>{formatInt(v)}</td>)}<td className={td}>{formatBRL(d.receitaBruta)}</td><td className={td}>{formatBRL(d.fefcPartidos)}</td></tr>)}</tbody>
            </table>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">Das {formatInt(D.total.noArquivo)} candidaturas presentes no arquivo, {formatInt(D.prestacoes.FINAL)} constam com prestação final, {formatInt(D.prestacoes.PARCIAL)} com prestação parcial e {formatInt(D.prestacoes["RELATÓRIO FINANCEIRO"])} com relatório financeiro. Ausência de registro não equivale a receita zero; tipo de prestação não equivale a aprovação das contas. O universo majoritário contém também um registro de gênero não incluído nas categorias feminina e masculina.</p>
        </div>
        <div>
          <h3 className="font-display text-xl text-ink">Receitas e despesas por gênero</h3>
          <div className="mt-3 overflow-x-auto" tabIndex={0} role="region" aria-label="Receitas e despesas por gênero e universo">
            <table className="w-full text-sm">
              <caption className="sr-only">Recebimentos declarados, medianas e despesas nacionais por gênero</caption>
              <thead><tr><th scope="col" className={row}>Grupo</th>{["Titulares", "No arquivo", "Soma positiva", "Recebimentos", "Mediana no arquivo", "Mediana só positivas", "FEFC de origem partidária", "Despesas contratadas", "Despesas pagas"].map(x => <th key={x} scope="col" className={th}>{x}</th>)}</tr></thead>
              <tbody>{GROUPS.map(([label, d, e]) => <tr key={label}><th scope="row" className={row}>{label}</th>{[d.titulares, d.noArquivo, d.positivas].map((v, i) => <td key={i} className={td}>{formatInt(v)}</td>)}{[d.receitaBruta, d.medianaArquivo, d.medianaPositivas, d.fefcPartidos, e.contratadas, e.pagas].map((v, i) => <td key={i} className={td}>{formatBRL(v)}</td>)}</tr>)}</tbody>
            </table>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">A mediana no arquivo inclui registros com soma zero; a mediana das positivas exclui zeros. Nenhuma das duas imputa valores a candidaturas ausentes. Despesas contratadas e pagas são indicadores distintos.</p>
        </div>
        <div>
          <h3 className="font-display text-xl text-ink">Cor/raça das candidatas proporcionais</h3>
          <div className="mt-3 overflow-x-auto" tabIndex={0} role="region" aria-label="Receita de candidatas proporcionais por cor e raça">
            <table className="w-full text-sm">
              <caption className="sr-only">Receita e medianas de candidatas a deputada por cor/raça declarada</caption>
              <thead><tr><th scope="col" className={row}>Cor/raça</th>{["Titulares", "No arquivo", "Soma positiva", "Recebimentos", "% da receita feminina", "Mediana no arquivo", "Mediana só positivas"].map(x => <th key={x} scope="col" className={th}>{x}</th>)}</tr></thead>
              <tbody>{RACES.map(r => { const d = D.race[r]; return <tr key={r}><th scope="row" className={row}>{r.charAt(0) + r.slice(1).toLocaleLowerCase("pt-BR")}</th>{[d.titulares, d.noArquivo, d.positivas].map((v, i) => <td key={i} className={td}>{formatInt(v)}</td>)}<td className={td}>{formatBRL(d.receitaBruta)}</td><td className={td}>{formatPct(d.receitaBruta / D.universes.proporcional.mulheres.receitaBruta * 100)}</td><td className={td}>{formatBRL(d.medianaArquivo)}</td><td className={td}>{formatBRL(d.medianaPositivas)}</td></tr>; })}</tbody>
            </table>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">Denominador das participações: {formatBRL(D.universes.proporcional.mulheres.receitaBruta)} declarados pelas {formatInt(D.universes.proporcional.mulheres.noArquivo)} candidatas proporcionais presentes no arquivo. Pretas e pardas são categorias distintas. A tabela racial é exclusivamente nacional e proporcional; não há cruzamento com partido, UF ou cargo, nem recorte racial majoritário.</p>
        </div>
        <details className="border-y border-rule py-4">
          <summary className="cursor-pointer font-semibold text-plum">Consultar os recortes proporcionais atualizados por UF, cargo e partido</summary>
          <p className="mt-3 text-sm text-muted-foreground">Corte de 08/12. Receitas de todas as fontes, exceto quando indicado FEFC de origem partidária; partido do registro da candidatura receptora. Cada linha tem pelo menos 20 candidaturas com soma positiva em cada gênero. Os quatro recortes são alternativos: não somar suas linhas entre si.</p>
          <div className="mt-4 space-y-6">
            {([["cargo","Receitas por cargo proporcional"],["UF","Receitas nas 27 UFs"],["partido_receita","Cinco maiores partidos por receita"],["partido_fefc","Oito maiores partidos por FEFC de origem partidária"]] as const).map(([tipo,titulo])=><div key={tipo}>
              <h3 className="font-display text-lg text-ink">{titulo}</h3>
              <div className="mt-2 overflow-x-auto" tabIndex={0} role="region" aria-label={titulo}>
                <table className="w-full text-sm"><caption className="sr-only">{titulo} · 08/12/2026</caption>
                  <thead><tr><th scope="col" className={row}>Grupo</th>{["Candidaturas","Candidatas","Mulheres com soma positiva","Homens com soma positiva","Total declarado","Declarado por mulheres","% das mulheres"].map(x=><th key={x} scope="col" className={th}>{x}</th>)}</tr></thead>
                  <tbody>{RECORTES_DEZ.filter(r=>r[0]===tipo).map(([,chave,n,f,pf,pm,total,mulheres])=><tr key={chave}><th scope="row" className={row}>{tipo==="cargo" ? (chave==="6"?"Deputado federal":chave==="7"?"Deputado estadual":"Deputado distrital") : chave}</th>{[n,f,pf,pm].map((x,i)=><td key={i} className={td}>{formatInt(x)}</td>)}<td className={td}>{formatBRL(total/100)}</td><td className={td}>{formatBRL(mulheres/100)}</td><td className={td}>{formatPct(100*mulheres/total)}</td></tr>)}</tbody>
                </table>
              </div>
            </div>)}
          </div>
          <a href="/dados/financiamento-recortes-2026-08dez.csv" download className="mt-4 inline-flex min-h-11 items-center font-semibold text-plum underline underline-offset-4">Baixar recortes selecionados (CSV)</a>
          <p className="mt-3 text-xs text-muted-foreground">A seleção evita cruzamentos financeiros por raça e partido com células pequenas. Os indicadores não medem transferência líquida nem demonstram cumprimento legal de cotas. Candidaturas incluem pedidos sem receitas; contagens positivas referem-se à medida financeira de cada tabela.</p>
        </details>
        <div className="border-t border-rule pt-4">
          <p className="text-sm text-muted-foreground">Unidade de análise: candidatura titular única. Foram excluídas {formatInt(D.duplicatas)} linhas de receita integralmente duplicadas, de {formatInt(D.linhas)} linhas originais. Recontagem em centavos; medianas arredondadas a duas casas decimais. O FEFC de origem partidária corresponde à classificação declarada da origem do recurso, incluindo estimáveis. Não mede exclusivamente repasses financeiros do próprio partido da candidatura.</p>
          <a className="mt-3 inline-flex min-h-11 items-center font-semibold text-plum underline underline-offset-4" href="/dados/financiamento-nacional-2026-08dez.csv" download>Baixar recorte nacional de 08/12 (CSV)</a>
        </div>
      </div>
    </SectionBlock>
  );
}
