import { Secao } from "@/components/editorial/Secao";
/**
 * SectionBlock — ritmo editorial de scroll: pergunta → elemento gráfico →
 * dado → visualização → contexto → fonte. O componente cuida da moldura;
 * o conteúdo entra como children.
 *
 * `tone` dá fundo em largura total (como na home). Sistema da direção B
 * (02/11/2026): fundos claros próximos alternados (papel, creme e o cinza-lilás
 * quase neutro) e blocos fortes em roxo ou tinta. Manteiga e lavanda saturadas
 * ficam só em detalhes, nunca em área de seção: os tons "lilac" e "butter"
 * continuam aceitos por compatibilidade e caem nos claros próximos.
 * Só muda tratamento de fundo, nunca conteúdo.
 */
type Tone = "paper" | "plum" | "ink" | "lilac" | "butter" | "warm";

const TONE_WRAP: Record<Tone, string> = {
  paper: "",
  plum: "bg-plum text-cream",
  ink: "ink-panel",
  lilac: "bg-muted text-ink",
  butter: "bg-cream text-ink",
  warm: "bg-[var(--art-cream)] text-ink",
};

const TONE_KICKER: Record<Tone, string> = {
  paper: "kicker",
  plum: "text-[13px] text-cream/80 font-semibold",
  ink: "text-[13px] text-cream/80 font-semibold",
  lilac: "text-[13px] text-plum font-semibold",
  butter: "text-[13px] text-plum font-semibold",
  warm: "text-[13px] text-plum font-semibold",
};

const TONE_TITLE: Record<Tone, string> = {
  paper: "text-ink",
  plum: "text-cream",
  ink: "text-cream",
  lilac: "text-ink",
  butter: "text-ink",
  warm: "text-ink",
};

const TONE_LEAD: Record<Tone, string> = {
  paper: "text-muted-foreground",
  plum: "text-cream",
  ink: "text-cream/85",
  lilac: "text-ink/80",
  butter: "text-ink/80",
  warm: "text-ink/80",
};

export function SectionBlock({
  id,
  kicker,
  question,
  lead,
  align = "left",
  children,
  source,
  tone = "paper",
  collapsible,
  semFio = false,
}: {
  id?: string;
  kicker: string;
  question: string;
  lead?: React.ReactNode;
  align?: "left" | "wide";
  children?: React.ReactNode;
  source?: React.ReactNode;
  tone?: Tone;
  /** material de consulta: o conteúdo fica recolhido atrás de um botão, com o título e o lead à vista */
  collapsible?: string;
  /** título sem linha superior; padrão visual anterior preservado */
  semFio?: boolean;
}) {
  const colored = tone !== "paper";

  const body = (
    <>
      <Secao nome={kicker} claro={tone === "plum" || tone === "ink"} semFio={semFio} />
      <h2
        className={`mt-3 font-display text-2xl leading-snug md:text-4xl ${TONE_TITLE[tone]} ${
          align === "wide" ? "max-w-4xl" : "max-w-2xl"
        }`}
      >
        {question}
      </h2>
      {lead && !(children && collapsible) && (
        <div className={`mt-4 max-w-2xl leading-relaxed ${TONE_LEAD[tone]}`}>{lead}</div>
      )}
      {children && !collapsible && <div className="mt-8">{children}</div>}
      {children && collapsible && (
        <details className="group mt-6">
          <summary
            className={`inline-flex min-h-11 cursor-pointer list-none items-center gap-2 border px-4 py-2 text-[13px] [&::-webkit-details-marker]:hidden ${tone === "plum" || tone === "ink" ? "border-cream/70 text-cream" : "border-plum text-plum"} font-semibold`}
          >
            <span className="group-open:hidden">{collapsible}</span>
            <span className="hidden group-open:inline">Recolher</span>
            <span aria-hidden="true" className="transition-transform group-open:rotate-180">
              ▾
            </span>
          </summary>
          {lead && (
            <div className={`mt-6 max-w-2xl leading-relaxed ${TONE_LEAD[tone]}`}>{lead}</div>
          )}
          <div className="mt-6">{children}</div>
          {source && <p className={`mt-6 font-mono text-xs [overflow-wrap:anywhere] ${TONE_LEAD[tone]}`}>{source}</p>}
        </details>
      )}
      {source && !(children && collapsible) && (
        <p className={`mt-6 font-mono text-xs [overflow-wrap:anywhere] ${TONE_LEAD[tone]}`}>{source}</p>
      )}
    </>
  );

  if (!colored) {
    return (
      <section id={id} className="scroll-mt-20 py-12 md:py-14">
        {body}
      </section>
    );
  }

  return (
    <section
      id={id}
      className={`${TONE_WRAP[tone]} relative left-1/2 -ml-[50vw] w-screen scroll-mt-20`}
    >
      <div className="mx-auto max-w-7xl px-5 py-12 md:px-8 md:py-16">{body}</div>
    </section>
  );
}
