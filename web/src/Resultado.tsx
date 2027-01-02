import './resultado.css';
 
export interface DadosResultado {
  perfil: 'conservador' | 'moderado' | 'arrojado';
  nivel: 'iniciante' | 'intermediario' | 'avancado';
  pontuacaoForm1: number;
  pontuacaoForm2: number;
}
 
const PERFIS = {
  conservador: {
    nome: 'Conservador', foco: 'Proteção', faixa: '10 a 22 pontos',
    texto: 'Você prioriza segurança e previsibilidade. Prefere renda fixa e aceita retornos mais contidos.',
  },
  moderado: {
    nome: 'Moderado', foco: 'Equilíbrio', faixa: '23 a 37 pontos',
    texto: 'Você busca equilíbrio entre proteção e crescimento, combinando renda fixa, FIIs e ações.',
  },
  arrojado: {
    nome: 'Arrojado', foco: 'Crescimento', faixa: '38 a 50 pontos',
    texto: 'Você aceita oscilações maiores em busca de retorno, com mais exposição a ações, ETFs e cripto.',
  },
};
const NIVEIS = { iniciante: 'Iniciante', intermediario: 'Intermediário', avancado: 'Avançado' };
 
function momento(pontos: number) {
  if (pontos <= 20)
    return 'Maior chance de precisar resgatar antes da hora. Priorize controle do orçamento, liquidez e reserva de emergência antes de assumir riscos.';
  if (pontos <= 33)
    return 'Estabilidade intermediária. Acompanhe seu aporte mensal e quando pode precisar do dinheiro para dimensionar o risco.';
  return 'Base financeira mais folgada e menor pressão para resgatar no curto prazo.';
}
 
export default function Resultado({ dados, nome }: { dados: DadosResultado; nome: string }) {
  const atual = PERFIS[dados.perfil];
  // posição na régua: de 10 a 50 pontos
  const posicao = ((dados.pontuacaoForm2 - 10) / 40) * 100;
 
  return (
    <section className="resultado">
      <div className="res-destaque">
        <p className="eyebrow eyebrow-light"><span /> {nome.split(' ')[0]}, seu perfil é</p>
        <h1>{atual.nome}</h1>
        <p>{atual.texto}</p>
        <div className="res-selos">
          <span>Foco: {atual.foco}</span>
          <span>Conhecimento: {NIVEIS[dados.nivel]}</span>
        </div>
      </div>
 
      <div className="res-bloco">
        <h2>Onde você está</h2>
        <p><strong>{dados.pontuacaoForm2}</strong> de 50 pontos</p>
        <div
          aria-label={`${dados.pontuacaoForm2} pontos, em uma escala de 10 a 50`}
          className="res-regua"
          role="img"
        >
          <i style={{ left: `${posicao}%` }} />
        </div>
        <div className="res-escala"><span>10</span><span>50</span></div>
      </div>
 
      <div className="res-perfis">
        {Object.entries(PERFIS).map(([chave, p]) => (
          <article className={chave === dados.perfil ? 'res-ativo' : ''} key={chave}>
            {chave === dados.perfil && <small>Seu perfil</small>}
            <h3>{p.nome}</h3>
            <p>{p.faixa}</p>
          </article>
        ))}
      </div>
 
      <div className="res-bloco">
        <h2>Seu momento financeiro</h2>
        <p>{momento(dados.pontuacaoForm1)}</p>
      </div>
 
      <a className="button button-primary" href="#inicio">Voltar à página inicial</a>
      <p className="res-aviso">Conteúdo educacional. Não constitui recomendação de investimento.</p>
    </section>
  );
};
