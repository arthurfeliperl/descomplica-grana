export type Letra = 'a' | 'b' | 'c' | 'd' | 'e';
 
const PADRAO = { a: 1, b: 2, c: 3, d: 4, e: 5 };
type Tabela = Partial<Record<Letra, number>>;
 
// Formulário 1 (v1.0): Q2 invertida, Q6 com 4 opções, Q9 não pontua
const FORM1: Tabela[] = [
  PADRAO,
  { a: 5, b: 4, c: 3, d: 2, e: 1 },
  PADRAO, PADRAO, PADRAO,
  { a: 1, b: 2, c: 4, d: 5 },
  PADRAO, PADRAO,
  { a: 0, b: 0, c: 0, d: 0, e: 0 },
  PADRAO,
];
const FORM2: Tabela[] = Array(10).fill(PADRAO);
 
function pontuar(tabelas: Tabela[], letras: Letra[]): number[] {
  if (!Array.isArray(letras) || letras.length !== tabelas.length) {
    throw new Error(`Esperadas ${tabelas.length} respostas`);
  }
  return letras.map((letra, i) => {
    if (!Object.hasOwn(tabelas[i], letra)) {
      throw new Error(`Alternativa inválida na questão ${i + 1}`);
    }
    return tabelas[i][letra]!;
  });
}
 
const somar = (v: number[]) => v.reduce((a, b) => a + b, 0);
 
export function classificar(total: number) {
  if (total <= 22) return { nivel: 'iniciante', perfil: 'conservador' } as const;
  if (total <= 37) return { nivel: 'intermediario', perfil: 'moderado' } as const;
  return { nivel: 'avancado', perfil: 'arrojado' } as const;
}
 
export function calcular(form1: Letra[], form2: Letra[]) {
  const total1 = somar(pontuar(FORM1, form1));
  const pontos2 = pontuar(FORM2, form2);
  const total2 = somar(pontos2);
  return { total1, pontos2, total2, ...classificar(total2) };
}