// Sistema de Validações Robustas - MSP-FTE Professional
// Validações de entrada e regras de negócio

import { PlanilhaInterna, Perfil, VariaveisGlobais } from '../types';

export interface ValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

// ===== VALIDAÇÕES DE PLANILHA =====

export function validatePlanilha(planilha: PlanilhaInterna): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  // Campos obrigatórios
  if (!planilha.nome || planilha.nome.trim() === '') {
    errors.push('Nome da planilha é obrigatório');
  }

  if (planilha.nome && planilha.nome.length > 100) {
    errors.push('Nome da planilha não pode ter mais de 100 caracteres');
  }

  // Salário base
  if (planilha.salarioBase === undefined || planilha.salarioBase === null) {
    errors.push('Salário base é obrigatório');
  } else {
    if (planilha.salarioBase < 0) {
      errors.push('Salário base não pode ser negativo');
    }
    if (planilha.salarioBase > 1000000) {
      warnings.push('Salário base muito alto (> R$ 1.000.000,00). Verifique se está correto.');
    }
    if (planilha.salarioBase > 0 && planilha.salarioBase < 1000) {
      warnings.push('Salário base muito baixo (< R$ 1.000,00). Verifique se está correto.');
    }
  }

  // Remuneração estratégica
  if (planilha.remuneracaoEstrategica && planilha.remuneracaoEstrategica < 0) {
    errors.push('Remuneração estratégica não pode ser negativa');
  }

  // Adicional noturno
  if (planilha.adicionalNoturnoHoras && planilha.adicionalNoturnoHoras < 0) {
    errors.push('Horas de adicional noturno não podem ser negativas');
  }
  if (planilha.adicionalNoturnoHoras && planilha.adicionalNoturnoHoras > 220) {
    warnings.push('Horas de adicional noturno excedem jornada mensal padrão (220h)');
  }

  if (planilha.adicionalNoturnoDias && planilha.adicionalNoturnoDias < 0) {
    errors.push('Dias de adicional noturno não podem ser negativos');
  }
  if (planilha.adicionalNoturnoDias && planilha.adicionalNoturnoDias > 31) {
    errors.push('Dias de adicional noturno não podem exceder 31 dias');
  }

  if (planilha.adicionalNoturnoPercentual && planilha.adicionalNoturnoPercentual < 0) {
    errors.push('Percentual de adicional noturno não pode ser negativo');
  }
  if (planilha.adicionalNoturnoPercentual && planilha.adicionalNoturnoPercentual > 100) {
    warnings.push('Percentual de adicional noturno acima de 100%. Verifique se está correto.');
  }

  // Horas extras
  if (planilha.horasExtrasHoras && planilha.horasExtrasHoras < 0) {
    errors.push('Horas extras não podem ser negativas');
  }
  if (planilha.horasExtrasHoras && planilha.horasExtrasHoras > 220) {
    warnings.push('Horas extras excedem jornada mensal padrão (220h)');
  }

  if (planilha.horasExtrasFator && planilha.horasExtrasFator < 0) {
    errors.push('Fator de horas extras não pode ser negativo');
  }
  if (planilha.horasExtrasFator && planilha.horasExtrasFator > 200) {
    warnings.push('Fator de horas extras muito alto (> 200%). Verifique se está correto.');
  }

  // Sobre aviso
  if (planilha.sobreAvisoHoras && planilha.sobreAvisoHoras < 0) {
    errors.push('Horas de sobre aviso não podem ser negativas');
  }
  if (planilha.sobreAvisoHoras && planilha.sobreAvisoHoras > 720) {
    warnings.push('Horas de sobre aviso excedem 720h/mês. Verifique se está correto.');
  }

  // Despesas administrativas
  if (planilha.despesasAdmPercentual && planilha.despesasAdmPercentual < 0) {
    errors.push('Percentual de despesas administrativas não pode ser negativo');
  }
  if (planilha.despesasAdmPercentual && planilha.despesasAdmPercentual > 100) {
    warnings.push('Percentual de despesas administrativas muito alto (> 100%)');
  }

  if (planilha.despesasAdmValor && planilha.despesasAdmValor < 0) {
    errors.push('Valor de despesas administrativas não pode ser negativo');
  }

  // Lucro
  if (planilha.lucroPercentual && planilha.lucroPercentual < 0) {
    errors.push('Percentual de lucro não pode ser negativo');
  }
  if (planilha.lucroPercentual && planilha.lucroPercentual > 200) {
    warnings.push('Percentual de lucro muito alto (> 200%). Verifique se está correto.');
  }

  if (planilha.lucroValor && planilha.lucroValor < 0) {
    errors.push('Valor de lucro não pode ser negativo');
  }

  // Comissões
  if (planilha.gerentePercentual && planilha.gerentePercentual < 0) {
    errors.push('Percentual do gerente não pode ser negativo');
  }
  if (planilha.gerentePercentual && planilha.gerentePercentual > 100) {
    warnings.push('Percentual do gerente muito alto (> 100%)');
  }

  if (planilha.accountPercentual && planilha.accountPercentual < 0) {
    errors.push('Percentual do account não pode ser negativo');
  }
  if (planilha.accountPercentual && planilha.accountPercentual > 100) {
    warnings.push('Percentual do account muito alto (> 100%)');
  }

  // Verificar se comissões somadas não excedem 100%
  const totalComissoes = (planilha.gerentePercentual || 0) + (planilha.accountPercentual || 0);
  if (totalComissoes > 100) {
    warnings.push(`Comissões totais (${totalComissoes.toFixed(1)}%) excedem 100%`);
  }

  // Impostos
  if (planilha.impostosPercentual && planilha.impostosPercentual < 0) {
    errors.push('Percentual de impostos não pode ser negativo');
  }
  if (planilha.impostosPercentual && planilha.impostosPercentual > 100) {
    errors.push('Percentual de impostos não pode exceder 100%');
  }

  // Fatores de ajuste
  if (planilha.fatorVendaComercial && planilha.fatorVendaComercial < 0) {
    errors.push('Fator de venda comercial não pode ser negativo');
  }
  if (planilha.fatorVendaComercial && planilha.fatorVendaComercial > 10) {
    warnings.push('Fator de venda comercial muito alto (> 10x)');
  }

  if (planilha.fatorAjusteTotal && planilha.fatorAjusteTotal < 0) {
    errors.push('Fator de ajuste total não pode ser negativo');
  }
  if (planilha.fatorAjusteTotal && planilha.fatorAjusteTotal > 10) {
    warnings.push('Fator de ajuste total muito alto (> 10x)');
  }

  // Desconto
  if (planilha.descontoPercentual && planilha.descontoPercentual < 0) {
    errors.push('Percentual de desconto não pode ser negativo');
  }
  if (planilha.descontoPercentual && planilha.descontoPercentual > 1) {
    warnings.push('Percentual de desconto muito alto (> 100%)');
  }

  // Dissídio
  if (planilha.dissidioPercentual && planilha.dissidioPercentual < 0) {
    errors.push('Percentual de dissídio não pode ser negativo');
  }
  if (planilha.dissidioPercentual && planilha.dissidioPercentual > 100) {
    warnings.push('Percentual de dissídio muito alto (> 100%)');
  }

  // Parâmetros do projeto
  if (!planilha.projetoDuracaoMeses || planilha.projetoDuracaoMeses <= 0) {
    errors.push('Duração do projeto é obrigatória e deve ser maior que zero');
  }
  if (planilha.projetoDuracaoMeses && planilha.projetoDuracaoMeses > 120) {
    warnings.push('Duração do projeto muito longa (> 120 meses). Verifique se está correto.');
  }

  if (!planilha.projetoInicioMes || planilha.projetoInicioMes < 1 || planilha.projetoInicioMes > 12) {
    errors.push('Mês de início do projeto deve estar entre 1 e 12');
  }

  const anoAtual = new Date().getFullYear();
  if (planilha.projetoInicioAno && (planilha.projetoInicioAno < anoAtual - 10 || planilha.projetoInicioAno > anoAtual + 10)) {
    warnings.push(`Ano de início do projeto (${planilha.projetoInicioAno}) parece inválido`);
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings
  };
}

// ===== VALIDAÇÕES DE PERFIL =====

export function validatePerfil(perfil: Perfil, planilhasDisponiveis: string[]): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  // Campos obrigatórios
  if (!perfil.perfil || perfil.perfil.trim() === '') {
    errors.push('Nome do perfil é obrigatório');
  }

  if (perfil.perfil && perfil.perfil.length > 100) {
    errors.push('Nome do perfil não pode ter mais de 100 caracteres');
  }

  if (!perfil.localidade || perfil.localidade.trim() === '') {
    errors.push('Localidade é obrigatória');
  }

  if (!perfil.planilhaInterna || perfil.planilhaInterna.trim() === '') {
    errors.push('Planilha interna é obrigatória');
  } else if (!planilhasDisponiveis.includes(perfil.planilhaInterna)) {
    errors.push('Planilha interna selecionada não existe');
  }

  // FTEs
  if (perfil.ftes === undefined || perfil.ftes === null) {
    errors.push('Quantidade de FTEs é obrigatória');
  } else {
    if (perfil.ftes < 0) {
      errors.push('Quantidade de FTEs não pode ser negativa');
    }
    if (perfil.ftes === 0) {
      warnings.push('Perfil com 0 FTEs não terá custo calculado');
    }
    if (perfil.ftes > 100) {
      warnings.push('Quantidade de FTEs muito alta (> 100). Verifique se está correto.');
    }
    // Validar decimais
    if (perfil.ftes % 0.25 !== 0) {
      warnings.push('FTEs devem ser múltiplos de 0,25 (ex: 0,25 / 0,5 / 0,75 / 1,0)');
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings
  };
}

// ===== VALIDAÇÕES DE VARIÁVEIS GLOBAIS =====

export function validateVariaveisGlobais(variaveis: VariaveisGlobais): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  // Valor do contrato
  if (variaveis.valorContrato !== undefined && variaveis.valorContrato !== null) {
    if (variaveis.valorContrato < 0) {
      errors.push('Valor do contrato não pode ser negativo');
    }
    if (variaveis.valorContrato === 0) {
      warnings.push('Valor do contrato não informado. Algumas análises podem não estar disponíveis.');
    }
  }

  // Benefícios globais
  if (variaveis.valeRefeicao !== undefined && variaveis.valeRefeicao !== null && variaveis.valeRefeicao < 0) {
    errors.push('Vale refeição não pode ser negativo');
  }

  if (variaveis.valeTransporte !== undefined && variaveis.valeTransporte !== null && variaveis.valeTransporte < 0) {
    errors.push('Vale transporte não pode ser negativo');
  }

  if (variaveis.ixer !== undefined && variaveis.ixer !== null && variaveis.ixer < 0) {
    errors.push('Ixer não pode ser negativo');
  }

  if (variaveis.assistenciaMedica !== undefined && variaveis.assistenciaMedica !== null && variaveis.assistenciaMedica < 0) {
    errors.push('Assistência médica não pode ser negativa');
  }

  // Tributos
  if (variaveis.tributos) {
    const t = variaveis.tributos;
    
    if (t.iss < 0 || t.iss > 100) errors.push('ISS deve estar entre 0% e 100%');
    if (t.cofins < 0 || t.cofins > 100) errors.push('COFINS deve estar entre 0% e 100%');
    if (t.pis < 0 || t.pis > 100) errors.push('PIS deve estar entre 0% e 100%');
    if (t.contribuicaoSocial < 0 || t.contribuicaoSocial > 100) errors.push('Contribuição Social deve estar entre 0% e 100%');
    if (t.irpj < 0 || t.irpj > 100) errors.push('IRPJ deve estar entre 0% e 100%');
    if (t.adicionalIrpj < 0 || t.adicionalIrpj > 100) errors.push('Adicional IRPJ deve estar entre 0% e 100%');
    if (t.inss < 0 || t.inss > 100) errors.push('INSS deve estar entre 0% e 100%');

    const totalTributos = t.iss + t.cofins + t.pis + t.contribuicaoSocial + t.irpj + t.adicionalIrpj + t.inss;
    if (totalTributos > 100) {
      warnings.push(`Total de tributos (${totalTributos.toFixed(2)}%) muito alto. Verifique a configuração.`);
    }
  }

  // Ano de referência
  const anoAtual = new Date().getFullYear();
  if (variaveis.anoReferencia && (variaveis.anoReferencia < anoAtual - 10 || variaveis.anoReferencia > anoAtual + 10)) {
    warnings.push(`Ano de referência (${variaveis.anoReferencia}) parece inválido`);
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings
  };
}

// ===== VALIDAÇÃO DE VALOR NUMÉRICO =====

export function validateNumericInput(
  value: any,
  fieldName: string,
  options: {
    min?: number;
    max?: number;
    required?: boolean;
    integer?: boolean;
  } = {}
): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  const num = typeof value === 'string' ? parseFloat(value) : value;

  if (options.required && (num === undefined || num === null || isNaN(num))) {
    errors.push(`${fieldName} é obrigatório`);
    return { valid: false, errors, warnings };
  }

  if (num !== undefined && num !== null && !isNaN(num)) {
    if (options.min !== undefined && num < options.min) {
      errors.push(`${fieldName} deve ser maior ou igual a ${options.min}`);
    }

    if (options.max !== undefined && num > options.max) {
      errors.push(`${fieldName} deve ser menor ou igual a ${options.max}`);
    }

    if (options.integer && !Number.isInteger(num)) {
      errors.push(`${fieldName} deve ser um número inteiro`);
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings
  };
}

// ===== SANITIZAÇÃO DE DADOS =====

export function sanitizePlanilha(planilha: PlanilhaInterna): PlanilhaInterna {
  return {
    ...planilha,
    nome: planilha.nome?.trim() || '',
    titulo: planilha.titulo?.trim(),
    localidadePadrao: planilha.localidadePadrao?.trim(),
    salarioBase: Math.max(0, planilha.salarioBase || 0),
    remuneracaoEstrategica: planilha.remuneracaoEstrategica ? Math.max(0, planilha.remuneracaoEstrategica) : undefined,
    adicionalNoturnoHoras: planilha.adicionalNoturnoHoras ? Math.max(0, planilha.adicionalNoturnoHoras) : undefined,
    adicionalNoturnoDias: planilha.adicionalNoturnoDias ? Math.max(0, Math.min(31, planilha.adicionalNoturnoDias)) : undefined,
    adicionalNoturnoPercentual: planilha.adicionalNoturnoPercentual ? Math.max(0, planilha.adicionalNoturnoPercentual) : undefined,
    horasExtrasHoras: planilha.horasExtrasHoras ? Math.max(0, planilha.horasExtrasHoras) : undefined,
    horasExtrasFator: planilha.horasExtrasFator ? Math.max(0, planilha.horasExtrasFator) : undefined,
    sobreAvisoHoras: planilha.sobreAvisoHoras ? Math.max(0, planilha.sobreAvisoHoras) : undefined,
    despesasAdmPercentual: planilha.despesasAdmPercentual ? Math.max(0, planilha.despesasAdmPercentual) : undefined,
    despesasAdmValor: planilha.despesasAdmValor ? Math.max(0, planilha.despesasAdmValor) : undefined,
    lucroPercentual: planilha.lucroPercentual ? Math.max(0, planilha.lucroPercentual) : undefined,
    lucroValor: planilha.lucroValor ? Math.max(0, planilha.lucroValor) : undefined,
    gerentePercentual: planilha.gerentePercentual ? Math.max(0, Math.min(100, planilha.gerentePercentual)) : undefined,
    accountPercentual: planilha.accountPercentual ? Math.max(0, Math.min(100, planilha.accountPercentual)) : undefined,
    fatorVendaComercial: planilha.fatorVendaComercial ? Math.max(0, planilha.fatorVendaComercial) : undefined,
    fatorAjusteTotal: planilha.fatorAjusteTotal ? Math.max(0, planilha.fatorAjusteTotal) : undefined,
    descontoPercentual: planilha.descontoPercentual ? Math.max(0, Math.min(1, planilha.descontoPercentual)) : undefined,
    dissidioPercentual: planilha.dissidioPercentual ? Math.max(0, planilha.dissidioPercentual) : undefined,
    projetoDuracaoMeses: Math.max(1, planilha.projetoDuracaoMeses || 1),
    projetoInicioMes: Math.max(1, Math.min(12, planilha.projetoInicioMes || 1)),
    ultimaAtualizacao: new Date().toISOString()
  };
}

export function sanitizePerfil(perfil: Perfil): Perfil {
  return {
    ...perfil,
    perfil: perfil.perfil?.trim() || '',
    localidade: perfil.localidade?.trim() || '',
    planilhaInterna: perfil.planilhaInterna?.trim() || '',
    ftes: Math.max(0, perfil.ftes || 0)
  };
}

