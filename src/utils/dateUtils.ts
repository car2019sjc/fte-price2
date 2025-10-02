// MSP-FTE Date Utilities - Funções para manipulação de datas e anos de projeto

/**
 * Calcula o ano real baseado no ano de referência e o índice do mês no projeto
 * @param anoReferencia Ano base do projeto
 * @param mesAbsoluto Mês absoluto do projeto (pode ser > 12)
 * @returns Ano real calculado
 */
export function calcularAnoReal(anoReferencia: number, mesAbsoluto: number): number {
  const anosAdicionais = Math.floor((mesAbsoluto - 1) / 12);
  return anoReferencia + anosAdicionais;
}

/**
 * Gera sufixo para indicar o ano do projeto
 * @param mesAbsoluto Mês absoluto do projeto
 * @returns Sufixo do ano (ex: "", " (2º Ano)", " (3º Ano)")
 */
export function gerarSufixoAno(mesAbsoluto: number): string {
  const anoAtual = Math.floor((mesAbsoluto - 1) / 12);
  if (anoAtual === 0) return '';
  return ` (${anoAtual + 1}º Ano)`;
}

/**
 * Formata mês e ano para exibição
 * @param mes Mês (1-12)
 * @param anoReferencia Ano de referência
 * @param mesAbsoluto Mês absoluto do projeto
 * @returns String formatada (ex: "Janeiro 2024", "Março 2025 (2º Ano)")
 */
export function formatarMesAno(mes: number, anoReferencia: number, mesAbsoluto: number): string {
  const meses = [
    'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
  ];
  
  const nomeMes = meses[mes - 1];
  const anoReal = calcularAnoReal(anoReferencia, mesAbsoluto);
  const sufixoAno = gerarSufixoAno(mesAbsoluto);
  
  return `${nomeMes} ${anoReal}${sufixoAno}`;
}

/**
 * Verifica se um mês está no passado baseado no ano de referência
 * @param mes Mês (1-12)
 * @param anoReferencia Ano de referência do projeto
 * @param mesAbsoluto Mês absoluto do projeto
 * @returns true se o mês está no passado
 */
export function isMesPassado(mes: number, anoReferencia: number, mesAbsoluto: number): boolean {
  const hoje = new Date();
  const anoAtual = hoje.getFullYear();
  const mesAtual = hoje.getMonth() + 1;
  
  const anoReal = calcularAnoReal(anoReferencia, mesAbsoluto);
  
  if (anoReal < anoAtual) return true;
  if (anoReal === anoAtual && mes < mesAtual) return true;
  
  return false;
}

/**
 * Verifica se um mês do projeto é considerado realizado (já passou)
 * Considera tanto a data atual quanto a data de início do projeto
 * @param mes Mês (1-12)
 * @param anoReferencia Ano de referência do projeto
 * @param mesAbsoluto Mês absoluto do projeto
 * @param inicioProjetoMes Mês de início do projeto (1-12)
 * @param inicioProjetoAno Ano de início do projeto
 * @returns true se o mês é considerado realizado
 */
export function isMesRealizado(
  mes: number, 
  anoReferencia: number, 
  mesAbsoluto: number,
  inicioProjetoMes: number,
  inicioProjetoAno: number
): boolean {
  const hoje = new Date();
  const anoAtual = hoje.getFullYear();
  const mesAtual = hoje.getMonth() + 1;
  
  const anoReal = calcularAnoReal(anoReferencia, mesAbsoluto);
  
  // Primeiro, verificar se o mês está dentro do período do projeto que já passou
  // Um mês é realizado se:
  // 1. Está no passado (ano anterior ao atual)
  // 2. Está no ano atual mas em mês anterior ao atual
  // 3. E está após ou no mês de início do projeto
  
  const mesEstaNoPassado = (anoReal < anoAtual) || (anoReal === anoAtual && mes < mesAtual);
  
  // Verificar se o mês está após o início do projeto
  const mesEstaAposInicio = (anoReal > inicioProjetoAno) || 
    (anoReal === inicioProjetoAno && mes >= inicioProjetoMes);
  
  return mesEstaNoPassado && mesEstaAposInicio;
}

/**
 * Gera lista de meses para um período de projeto
 * @param inicioProjeto Mês de início (1-12)
 * @param duracaoProjeto Duração em meses
 * @param anoReferencia Ano de referência
 * @param inicioProjetoAno Ano de início do projeto (opcional, padrão: anoReferencia)
 * @returns Array de objetos com informações dos meses
 */
export function gerarMesesProjeto(
  inicioProjeto: number, 
  duracaoProjeto: number, 
  anoReferencia: number,
  inicioProjetoAno?: number
): Array<{
  mes: number;
  mesAbsoluto: number;
  nome: string;
  nomeCompleto: string;
  anoReal: number;
  isPassado: boolean;
  isRealizado: boolean;
}> {
  const meses = [];
  const anoInicioProjeto = inicioProjetoAno || anoReferencia;
  
  for (let i = 0; i < duracaoProjeto; i++) {
    const mesAbsoluto = inicioProjeto + i;
    const mes = ((mesAbsoluto - 1) % 12) + 1;
    const anoReal = calcularAnoReal(anoReferencia, mesAbsoluto);
    const sufixoAno = gerarSufixoAno(mesAbsoluto);
    
    const mesesNomes = [
      'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
      'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
    ];
    
    const nome = mesesNomes[mes - 1];
    const nomeCompleto = formatarMesAno(mes, anoReferencia, mesAbsoluto);
    const isPassado = isMesPassado(mes, anoReferencia, mesAbsoluto);
    const isRealizado = isMesRealizado(mes, anoReferencia, mesAbsoluto, inicioProjeto, anoInicioProjeto);
    
    meses.push({
      mes,
      mesAbsoluto,
      nome: `${nome}${sufixoAno}`,
      nomeCompleto,
      anoReal,
      isPassado,
      isRealizado
    });
  }
  
  return meses;
}

