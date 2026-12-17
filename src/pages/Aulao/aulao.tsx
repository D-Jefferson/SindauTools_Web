import { useState, type FormEvent } from "react";
import { buscarAuloes, dataAulao, TURNOS, type Aulao as AgendamentoAulao } from "../../api/Renova/aulao";
import { useDemo } from "../../context/demo";
import { fmtCpf, rawCpf } from "../../utils/formatos";
import "./aulao.css";

const turnos = Object.keys(TURNOS) as (keyof typeof TURNOS)[];

export default function Aulao() {
  const { isDemo } = useDemo();
  const [cpfInput, setCpfInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState("");
  const [resultado, setResultado] = useState<AgendamentoAulao[] | null>(null);

  async function buscar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading) return;

    const cpf = rawCpf(cpfInput);
    setResultado(null);
    if (cpf.length !== 11) {
      setErro("Informe os 11 dígitos do CPF do instrutor.");
      return;
    }

    setErro("");
    setLoading(true);
    try {
      const auloes = isDemo
        ? turnos.map((turno, index) => ({
            id: index + 1,
            turno,
            instrutorNome: "Instrutor de demonstração",
            reuniaoOnlineUrl: null,
          }))
        : await buscarAuloes(cpf, dataAulao());
      setResultado(auloes);
    } catch (error) {
      setErro(error instanceof Error && error.message !== "Failed to fetch"
        ? error.message
        : "Não foi possível consultar o Aulão. Tente novamente.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="st-page-wrapper aulao-page">
      <div className="st-main-content">
        <form className={`st-search-wrapper ${resultado ? "is-results-mode" : ""}`} onSubmit={buscar}>
          <div className="st-search-titles">
            <h1><label htmlFor="aulao-cpf">CPF do instrutor</label></h1>
            <p>Consulte os agendamentos de hoje.</p>
          </div>
          <div className="st-input-group">
            <input
              id="aulao-cpf"
              type="text"
              inputMode="numeric"
              placeholder="000.000.000-00"
              value={cpfInput}
              onChange={(event) => setCpfInput(fmtCpf(event.target.value))}
              disabled={loading}
              autoFocus
            />
            <button type="submit" disabled={loading}>
              {loading ? "BUSCANDO..." : "BUSCAR"}
            </button>
          </div>
          {erro && <div className="st-erro-msg" role="alert">{erro}</div>}
        </form>

        {resultado && (
          <div className="ds-wrapper aulao-resultados fade-in-up" aria-label="Agendamentos de hoje" aria-live="polite">
            {turnos.map((turno) => {
              const auloes = resultado.filter((aulao) => aulao.turno === turno);
              return (
                <section className="aulao-turno" key={turno}>
                  <h2>{TURNOS[turno]}</h2>
                  {auloes.length === 0 && <p>Sem agendamento.</p>}
                  {auloes.map(({ id, instrutorNome, reuniaoOnlineUrl, falhaDetalhe }) => (
                    <div className="aulao-agendamento" key={id}>
                      <strong>{instrutorNome || "Instrutor sem nome informado"}</strong>
                      {reuniaoOnlineUrl ? (
                        <a href={reuniaoOnlineUrl} target="_blank" rel="noopener noreferrer">
                          Abrir reunião no Zoom
                        </a>
                      ) : (
                        <p>{falhaDetalhe ? "Não foi possível carregar o link." : "Link do Zoom indisponível."}</p>
                      )}
                    </div>
                  ))}
                </section>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
