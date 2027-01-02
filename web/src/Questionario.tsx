/// <reference types="vite/client" />
import { useEffect, useState, type FormEvent } from 'react';
import { partes } from './perguntas';
import './questionario.css';
import Resultado, { type DadosResultado } from './Resultado';
 
const API = import.meta.env.VITE_API_URL ?? 'http://localhost:3000';
 
export default function Questionario() {
  const [etapa, setEtapa] = useState(0); // 0 dados, 1 e 2 perguntas, 3 resultado
  const [respostas, setRespostas] = useState<string[][]>([[], []]);
  const [erro, setErro] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [resultado, setResultado] = useState<DadosResultado | null>(null);
  const [falhas, setFalhas] = useState<Record<string, string>>({});
  const [conferir, setConferir] = useState(false);
  const [pessoa, setPessoa] = useState({ nome: '', email: '' });
 
  useEffect(() => window.scrollTo(0, 0), [etapa]);
 
  function identificar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const dados = new FormData(form);
    const nome = String(dados.get('nome')).trim().replace(/\s+/g, ' ');
    const email = String(dados.get('email')).trim();
    const novas: Record<string, string> = {};
    if (!/^\p{L}[\p{L}'’.-]*( [\p{L}'’.-]+)+$/u.test(nome))
      novas.nome = 'Informe nome e sobrenome, usando apenas letras.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@.]{2,}$/.test(email))
      novas.email = 'Informe um e-mail válido, como voce@email.com.';
    if (!dados.get('aceite')) novas.aceite = 'Marque a autorização para continuar.';
    setFalhas(novas);
    const primeiro = Object.keys(novas)[0];
    if (primeiro) {
      form.querySelector<HTMLInputElement>(`[name="${primeiro}"]`)?.focus();
      return;
    }
    setPessoa({ nome, email });
    setEtapa(1);
  }
 
  async function avancar(e: FormEvent) {
    e.preventDefault();
    const falta = partes[etapa - 1].perguntas.findIndex(
      (_, i) => !respostas[etapa - 1][i],
    );
    if (falta >= 0) {
      setConferir(true);
      document.querySelector<HTMLInputElement>(`input[name="q${falta}"]`)?.focus();
      return;
    }
    setConferir(false);
    if (etapa === 1) return setEtapa(2);
    setEnviando(true);
    setErro('');
    try {
      const res = await fetch(`${API}/questionarios`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...pessoa,
          form1: respostas[0],
          form2: respostas[1],
        }),
      });
      if (res.status === 400) {
        setErro((await res.json()).message);
        setEnviando(false);
        return;
      }
      if (!res.ok) throw new Error();
      setResultado(await res.json());
      setEtapa(3);
    } catch {
      setErro('Não foi possível salvar suas respostas. Tente enviar de novo.');
    }
    setEnviando(false);
  }
 
  function marcar(parte: number, i: number, letra: string) {
    setRespostas((atual) => {
      const copia = atual.map((p) => [...p]);
      copia[parte][i] = letra;
      return copia;
    });
  }
 
  const parte = partes[etapa - 1];
 
  return (
    <main className="quiz">
      <a href="#inicio">← Voltar ao site</a>
 
      {etapa === 0 && (
        <form className="lead-form" noValidate onSubmit={identificar}>
          <h2>Antes de começar</h2>
          <p className="form-intro">
            São 20 perguntas, em duas partes. Informe seus dados para vincularmos
            as respostas a você.
          </p>
          <label>
            Nome completo
            <input
              aria-invalid={!!falhas.nome}
              autoComplete="name"
              maxLength={120}
              name="nome"
            />
            {falhas.nome && <small className="quiz-erro">{falhas.nome}</small>}
          </label>
          <label>
            E-mail
            <input
              aria-invalid={!!falhas.email}
              autoComplete="email"
              name="email"
              type="email"
            />
            {falhas.email && <small className="quiz-erro">{falhas.email}</small>}
          </label>
          <label className="quiz-opcao">
            <input name="aceite" type="checkbox" />
            Autorizo o uso dos meus dados e respostas para calcular meu perfil.
          </label>
          {falhas.aceite && <small className="quiz-erro">{falhas.aceite}</small>}
          <button className="button button-primary">Começar</button>
        </form>
      )}
 
      {parte && (
        <form key={etapa} noValidate onSubmit={avancar}>
          <p>Parte {etapa} de 2</p>
          <h2>{parte.titulo}</h2>
          {parte.perguntas.map((p, i) => (
            <fieldset
              className={conferir && !respostas[etapa - 1][i] ? 'quiz-falta' : ''}
              key={p.texto}
            >
              <legend>
                {i + 1}. {p.texto}
              </legend>
              {p.opcoes.map((opcao, j) => {
                const letra = 'abcde'[j];
                return (
                  <label className="quiz-opcao" key={letra}>
                    <input
                      checked={respostas[etapa - 1][i] === letra}
                      name={`q${i}`}
                      onChange={() => marcar(etapa - 1, i, letra)}
                      type="radio"
                    />
                    {opcao}
                  </label>
                );
              })}
              {conferir && !respostas[etapa - 1][i] && (
                <small className="quiz-erro">Escolha uma alternativa.</small>
              )}
            </fieldset>
          ))}
          <p className="quiz-erro" role="alert">
            {conferir && parte.perguntas.some((_, i) => !respostas[etapa - 1][i])
              ? 'Responda todas as perguntas para continuar.'
              : erro}
          </p>
          {etapa === 2 && (
            <button className="button" onClick={() => {
              setConferir(false);
              setEtapa(1);
            }} type="button">
              Voltar
            </button>
          )}
          <button className="button button-primary" disabled={enviando}>
            {etapa === 1 ? 'Continuar' : enviando ? 'Enviando…' : 'Ver meu perfil'}
          </button>
        </form>
      )}
 
      {etapa === 3 && resultado && (
        <Resultado dados={resultado} nome={pessoa.nome} />
      )}
    </main>
  );
}