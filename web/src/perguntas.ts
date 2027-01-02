// Pergunta | opções a, b, c... (os pontos ficam só no servidor)
const ler = (linhas: string[]) =>
  linhas.map((l) => {
    const [texto, ...opcoes] = l.split('|');
    return { texto, opcoes };
  });
 
export const partes = [
  {
    titulo: 'Vida pessoal e capacidade financeira',
    perguntas: ler([
      'Com quem você mora atualmente?|Moro com os pais ou familiares e não arco com as despesas principais da casa|Moro com os pais ou familiares, mas ajudo regularmente nas despesas da casa|Divido as despesas da casa com outras pessoas (cônjuge, colegas ou familiares)|Moro sozinho(a) e arco com todas as minhas despesas|Sou o(a) principal responsável financeiro pelo sustento da família/casa',
      'Você tem filhos ou outras pessoas que dependem financeiramente de você?|Não tenho filhos nem dependentes financeiros|Não tenho filhos, mas ajudo financeiramente familiares (pais, irmãos, etc.)|Tenho 1 filho ou dependente financeiro|Tenho 2 filhos ou dependentes financeiros|Tenho 3 ou mais filhos/dependentes financeiros',
      'Qual é a sua situação profissional e estabilidade de renda hoje?|Sem renda própria no momento (apenas estudante ou em busca de recolocação)|Estagiário(a), jovem aprendiz ou bolsista com bolsa/auxílio temporário|Empregado(a) CLT ou servidor(a) público(a) com renda mensal fixa|Autônomo(a), freelancer ou prestador(a) de serviços com renda variável|Empresário(a), sócio(a) ou investidor(a) com múltiplas fontes de renda',
      'Em qual faixa está a sua renda mensal líquida atual?|Sem renda própria ou até R$ 1.500|De R$ 1.501 a R$ 3.000|De R$ 3.001 a R$ 5.000|De R$ 5.001 a R$ 8.000|Acima de R$ 8.000',
      'Quanto você pretende aportar (investir) por mês?|De R$ 0 a R$ 100|De R$ 101 a R$ 200|De R$ 201 a R$ 500|De R$ 501 a R$ 1.500|Acima de R$ 1.500',
      'Você possui alguma dívida ativa ou parcelamentos comprometendo seu orçamento?|Sim, tenho dívidas em atraso/negativadas no momento|Sim, tenho dívidas ou empréstimos em dia, mas que consomem boa parte da renda|Tenho apenas parcelamentos rotineiros do cartão, todos sob controle e em dia|Não tenho dívidas nem parcelamentos ativos',
      'Você já possui uma reserva de emergência separada para imprevistos?|Não tenho nenhuma reserva guardada ainda|Estou começando agora (cobre menos de 1 mês dos meus gastos)|Tenho o suficiente para cobrir de 1 a 3 meses dos meus gastos|Tenho o suficiente para cobrir de 4 a 6 meses dos meus gastos|Tenho o suficiente para cobrir mais de 6 meses dos meus gastos',
      'Qual é a chance de você precisar sacar esse dinheiro investido nos próximos 12 meses para pagar contas ou emergências?|Muito alta — qualquer imprevisto no mês me faria resgatar o valor|Alta — tenho despesas próximas previstas que podem exigir esse dinheiro|Média — só sacaria em caso de uma emergência médica ou familiar grave|Baixa — tenho reserva separada e não pretendo mexer nesse dinheiro|Muito baixa — esse dinheiro é exclusivamente para objetivos de médio/longo prazo',
      'Qual dispositivo você mais utiliza para estudar, acessar sites e acompanhar suas finanças?|Apenas celular com acesso limitado à internet (dados móveis)|Apenas celular com acesso constante a Wi-Fi|Celular e computador/notebook compartilhado com outras pessoas|Computador/notebook próprio e celular|Setup completo (computador/múltiplas telas) com facilidade para planilhas e análises',
      'Quanto tempo por semana você tem disponível para acompanhar conteúdos e cuidar dos seus investimentos?|Quase nenhum tempo (menos de 30 minutos por semana; preciso de algo automático)|De 30 minutos a 1 hora por semana (conteúdos curtos e diretos)|De 1 a 3 horas por semana|De 3 a 5 horas por semana|Mais de 5 horas por semana (gosto de estudar e acompanhar de perto)',
    ]),
  },
  {
    titulo: 'Conhecimento de mercado e perfil de investidor',
    perguntas: ler([
      'Você já investe o seu dinheiro hoje?|Ainda não, só deixo o dinheiro parado na conta corrente|Guardo apenas na poupança ou em caixinhas/contas remuneradas simples|Já invisto em opções básicas de renda fixa (CDB, Tesouro Direto)|Invisto regularmente combinando renda fixa e alguns fundos (como FIIs)|Invisto com frequência em várias classes de ativos (renda fixa, FIIs, ações, exterior)',
      'Quais destes investimentos você conhece e sabe explicar como funcionam na prática?|Nenhum ou apenas a Poupança|Poupança, CDB de liquidez diária e Tesouro Selic|Tesouro Direto (IPCA+/Prefixado), LCI/LCA e Fundos de Investimento|Fundos Imobiliários (FIIs), Ações e ETFs|Ações, ETFs, BDRs, derivativos, debêntures e análise de balanços',
      'Você sabe o que é a Taxa Selic e como ela afeta os seus investimentos?|Não sei o que é|Já ouvi falar nos jornais, mas não sei como afeta o meu dinheiro|Sei que é a taxa básica de juros e que influencia o rendimento da renda fixa|Entendo que a alta ou queda da Selic muda a atratividade entre renda fixa e bolsa|Domino como os ciclos de juros e inflação impactam preços de títulos, FIIs e ações',
      'Você sabe a diferença entre Renda Fixa e Renda Variável?|Não sei diferenciar|Tenho uma noção vaga, mas ainda confundo os exemplos|Sei o básico: uma tem regra de rendimento mais previsível e a outra oscila|Entendo bem os riscos, a liquidez e o papel de cada uma na carteira|Domino as características, tributação (IR/IOF) e estratégias de alocação entre ambas',
      'O que você mais prioriza ao escolher onde colocar seu dinheiro?|Segurança total, sem risco algum de ver o saldo oscilar|Preservar o poder de compra com o mínimo de risco possível|Equilíbrio entre segurança e um rendimento acima da poupança/CDI|Crescimento do patrimônio no médio/longo prazo aceitando oscilações moderadas|Maximizar a rentabilidade no longo prazo mesmo assumindo alta volatilidade',
      'Se você investisse R$ 1.000 hoje e, após 30 dias, o valor estivesse em R$ 850 por causa de uma queda no mercado, o que você faria?|Resgataria tudo na hora para não perder mais dinheiro|Ficaria muito ansioso(a) e tiraria o dinheiro assim que empatasse|Ficaria desconfortável, mas manteria o investimento aguardando recuperação|Entenderia que faz parte do mercado e seguiria com o plano normalmente|Encararia como oportunidade para aportar mais a preços mais baixos',
      'Por quanto tempo você pretende deixar a maior parte dos seus investimentos aplicados?|Menos de 6 meses|De 6 meses a 1 ano|De 1 a 3 anos|De 3 a 5 anos|Acima de 5 anos',
      'Qual porcentagem do seu dinheiro você aceitaria colocar em ativos que sobem e descem todos os dias (como ações e FIIs)?|0% — não aceito nenhuma oscilação|Até 10% apenas para testar e aprender|De 11% a 30%|De 31% a 50%|Acima de 50%',
      'Você sabe avaliar indicadores antes de investir (como Dividend Yield, P/VP, liquidez ou risco de crédito)?|Nunca ouvi falar desses indicadores|Já vi esses nomes em vídeos ou sites, mas não sei interpretar|Conheço alguns básicos e olho por cima antes de investir|Analiso os principais indicadores e comparo ativos antes de escolher|Uso análise fundamentalista/técnica, relatórios gerenciais e valuation nas decisões',
      'Qual frase melhor resume seu momento atual como investidor(a)?|Estou começando do absoluto zero e preciso entender os primeiros passos|Já guardo um pouco, mas quero sair da poupança com segurança|Já conheço o básico e quero montar uma carteira diversificada e equilibrada|Já invisto com consistência e quero aprimorar minhas escolhas de ativos|Tenho experiência sólida e busco estratégias avançadas para multiplicar patrimônio',
    ]),
  },
];