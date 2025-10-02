// Utilitários para gerenciar mês de referência em projetos multi-anuais
// MSP-FTE Professional

import { PlanilhaInterna } from '../types';

export interface MesReferenciaCompleto {
  mes: number; // 1-12
  ano: number; // ex: 2024, 2025
  mesAbsoluto: number; // Posição no projeto (1, 2, 3, ...)
  nome: string; // ex: "Setembro 2024"
}

/**
 * Converte mesAbsoluto para mês e ano
 */
export function mesAbsolutoParaMesAno(
  mesAbsoluto: number,
  inicioProjetoMes: number,
  inicioProjetoAno: number
): { mes: number; ano: number } {
  const mes = ((mesAbsoluto - 1) % 12) + 1;
  const ano = inicioProjetoAno + Math.floor((mesAbsoluto - 1) / 12);
  return { mes, ano };
}

/**
 * Converte mês e ano para mesAbsoluto
 */
export function mesAnoParaMesAbsoluto(
  mes: number,
  ano: number,
  inicioProjetoMes: number,
  inicioProjetoAno: number,
  duracaoProjeto: number
): number | null {
  // Calcular todas as ocorrências deste mês no projeto
  for (let i = 0; i < duracaoProjeto; i++) {
    const mesAbsoluto = inicioProjetoMes + i;
    const mesCalc = ((mesAbsoluto - 1) % 12) + 1;
    const anoCalc = inicioProjetoAno + Math.floor((mesAbsoluto - 1) / 12);
    
    if (mesCalc === mes && anoCalc === ano) {
      return mesAbsoluto;
    }
  }
  
  return null; // Mês não encontrado no projeto
}

/**
 * Gera lista completa de meses do projeto
 */
export function gerarMesesDoProjeto(
  inicioProjetoMes: number,
  inicioProjetoAno: number,
  duracaoProjeto: number
): MesReferenciaCompleto[] {
  const MESES = [
    'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
  ];
  
  const meses: MesReferenciaCompleto[] = [];
  
  for (let i = 0; i < duracaoProjeto; i++) {
    const mesAbsoluto = inicioProjetoMes + i;
    const mes = ((mesAbsoluto - 1) % 12) + 1;
    const ano = inicioProjetoAno + Math.floor((mesAbsoluto - 1) / 12);
    const nome = `${MESES[mes - 1]} ${ano}`;
    
    meses.push({
      mes,
      ano,
      mesAbsoluto,
      nome
    });
  }
  
  return meses;
}

/**
 * Obtém configuração do projeto da primeira planilha ativa
 */
export function obterConfiguracaoProjeto(
  planilhas: Record<string, PlanilhaInterna>
): {
  inicioProjetoMes: number;
  inicioProjetoAno: number;
  duracaoProjeto: number;
} | null {
  const planilhasAtivas = Object.values(planilhas).filter(p => 
    p.projetoDuracaoMeses && p.projetoDuracaoMeses > 0 && 
    p.projetoInicioMes && p.projetoInicioMes > 0
  );
  
  if (planilhasAtivas.length === 0) {
    return null;
  }
  
  const planilha = planilhasAtivas[0];
  
  return {
    inicioProjetoMes: planilha.projetoInicioMes!,
    inicioProjetoAno: planilha.projetoInicioAno || new Date().getFullYear(),
    duracaoProjeto: planilha.projetoDuracaoMeses!
  };
}

/**
 * Navega para o próximo mês no projeto
 */
export function proximoMes(
  mesAbsolutoAtual: number,
  duracaoProjeto: number,
  inicioProjetoMes: number
): number {
  const proximoMesAbsoluto = mesAbsolutoAtual + 1;
  const ultimoMesAbsoluto = inicioProjetoMes + duracaoProjeto - 1;
  
  // Se ultrapassar o final do projeto, voltar para o início
  if (proximoMesAbsoluto > ultimoMesAbsoluto) {
    return inicioProjetoMes;
  }
  
  return proximoMesAbsoluto;
}

/**
 * Navega para o mês anterior no projeto
 */
export function mesAnterior(
  mesAbsolutoAtual: number,
  duracaoProjeto: number,
  inicioProjetoMes: number
): number {
  const anteriorMesAbsoluto = mesAbsolutoAtual - 1;
  const ultimoMesAbsoluto = inicioProjetoMes + duracaoProjeto - 1;
  
  // Se ficar antes do início, ir para o final
  if (anteriorMesAbsoluto < inicioProjetoMes) {
    return ultimoMesAbsoluto;
  }
  
  return anteriorMesAbsoluto;
}

/**
 * Verifica se um mês está dentro do período do projeto
 */
export function mesDentroDoProjeto(
  mes: number,
  ano: number,
  inicioProjetoMes: number,
  inicioProjetoAno: number,
  duracaoProjeto: number
): boolean {
  for (let i = 0; i < duracaoProjeto; i++) {
    const mesAbsoluto = inicioProjetoMes + i;
    const mesCalc = ((mesAbsoluto - 1) % 12) + 1;
    const anoCalc = inicioProjetoAno + Math.floor((mesAbsoluto - 1) / 12);
    
    if (mesCalc === mes && anoCalc === ano) {
      return true;
    }
  }
  
  return false;
}






