import { renovaLogin } from "./autenticacao";

const RENOVA_BASE = (import.meta.env.VITE_RENOVA_BASE || "https://api.renova.app.br").replace(/\/+$/, "");
const AGENDAMENTOS = `${RENOVA_BASE}/agendamentoonline/api/v1/agendamentos`;

export const TURNOS = { MANHA: "Manhã", TARDE: "Tarde", NOITE: "Noite" } as const;
type Turno = keyof typeof TURNOS;

type Agendamento = {
  id: number;
  agenda: string;
  turno: string;
  instrutorNome?: string;
  situacao: string;
  tipoAgendamento?: string;
};

type DetalheAgendamento = {
  reuniaoOnlineUrl?: string | null;
  instrutorNome?: string;
};

export type Aulao = {
  id: number;
  turno: Turno;
  instrutorNome?: string;
  reuniaoOnlineUrl: string | null;
  falhaDetalhe?: boolean;
};

export function dataAulao(agora = new Date()): string {
  return new Intl.DateTimeFormat("sv-SE", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(agora);
}

function linkZoom(valor: DetalheAgendamento["reuniaoOnlineUrl"]): string | null {
  if (!valor) return null;

  try {
    const link = new URL(valor);
    const hostZoom = link.hostname === "zoom.us" || link.hostname.endsWith(".zoom.us");
    if (link.protocol === "https:" && hostZoom && !link.username && !link.password) {
      return link.href;
    }
  } catch {
    return null;
  }
  return null;
}

export async function buscarAuloes(cpf: string, data: string): Promise<Aulao[]> {
  const { access_token } = await renovaLogin(cpf, RENOVA_BASE);
  if (!access_token) throw new Error("A Renova não retornou o token de acesso.");

  const headers = { Authorization: `Bearer ${access_token}` };
  const situacoes = ["INICIADA", "AGENDADA"];
  const parametros = new URLSearchParams({
    cpfInstrutor: cpf,
    orderbyField: "agenda",
    orderByType: "asc",
    dataInicio: data,
  });
  for (const situacao of situacoes) {
    parametros.append("situacaoAgendamento", situacao);
  }

  const resposta = await fetch(`${AGENDAMENTOS}?${parametros}`, { headers });
  if (!resposta.ok) throw new Error("Não foi possível consultar os agendamentos na Renova.");

  const agendamentos: Agendamento[] = await resposta.json();
  if (!Array.isArray(agendamentos)) throw new Error("Formato inesperado na lista de agendamentos.");

  const agendamentosDoDia = agendamentos.filter(
    (agendamento): agendamento is Agendamento & { turno: Turno } =>
      agendamento?.agenda?.startsWith(`${data}T`) &&
      Object.hasOwn(TURNOS, agendamento.turno) &&
      situacoes.includes(agendamento.situacao) &&
      (!agendamento.tipoAgendamento || agendamento.tipoAgendamento === "ONLINE") &&
      Number.isSafeInteger(agendamento.id)
  );

  return Promise.all(agendamentosDoDia.map(async ({ id, turno, instrutorNome }) => {
    try {
      const respostaDetalhe = await fetch(`${AGENDAMENTOS}/${id}/detail`, { headers });
      if (!respostaDetalhe.ok) throw new Error("Falha no detalhe.");

      const detalhe: DetalheAgendamento = await respostaDetalhe.json();
      return {
        id,
        turno,
        instrutorNome: detalhe.instrutorNome || instrutorNome,
        reuniaoOnlineUrl: linkZoom(detalhe.reuniaoOnlineUrl),
      };
    } catch {
      return { id, turno, instrutorNome, reuniaoOnlineUrl: null, falhaDetalhe: true };
    }
  }));
}
