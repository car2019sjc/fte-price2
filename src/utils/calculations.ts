// MSP-FTE Professional Cost Calculation Engine
// Núcleo de cálculos seguindo as especificações técnicas

import { 
  Perfil, 
  PlanilhaInterna, 
  VariaveisGlobais, 
  CustoCalculado, 
  DetalhamentoCalculo,
  EncargosCalculados,
  BeneficiosCalculados,
  ComissoesCalculadas 
} from '../types';

const JORNADA_MENSAL = 220; // horas
const SEGURO_ACIDENTE_FIXO = 8.50; // R$
const INSS_PATRONAL_PERCENTUAL = 0.20; // 20%
const FATOR_SOBRE_AVISO = 0.30; // 30%

/**
 * Calcula o custo completo de um perfil
 */
export function calcularCustoPerfil(
  perfil: Perfil,
  planilhasInternas: Record<string, PlanilhaInterna>,
  variaveisGlobais: VariaveisGlobais
): CustoCalculado {
  console.log(`🔍 calcularCustoPerfil: Iniciando cálculo para perfil ${perfil.id} (${perfil.perfil})`);
  
  const planilha = planilhasInternas[perfil.planilhaInterna];
  if (!planilha) {
    console.error(`❌ Planilha não encontrada: ${perfil.planilhaInterna}`);
    return {
      custoUnitario: 0,
      custoTotal: 0,
      detalhes: criarDetalhamentoVazio()
    };
  }

  const detalhes = calcularDetalhamento(planilha, variaveisGlobais);
  const custoUnitario = detalhes.valorFinal;
  const custoTotal = custoUnitario * perfil.ftes;

  console.log(`📊 calcularCustoPerfil: Resultado - Unitário: R$ ${custoUnitario.toFixed(2)} | Total (${perfil.ftes} FTEs): R$ ${custoTotal.toFixed(2)}`);

  return {
    custoUnitario,
    custoTotal,
    detalhes
  };
}

/**
 * Calcula custo unitário apenas da planilha (para cards de planilhas)
 */
export function calcularCustoUnitarioPlanilha(
  planilha: PlanilhaInterna,
  variaveisGlobais: VariaveisGlobais
): number {
  const detalhes = calcularDetalhamento(planilha, variaveisGlobais);
  return detalhes.valorFinal;
}

/**
 * Exponibiliza o detalhamento completo do cálculo para outros componentes (read-only)
 */
export function calcularDetalhesPlanilha(
  planilha: PlanilhaInterna,
  variaveisGlobais: VariaveisGlobais
): DetalhamentoCalculo {
  return calcularDetalhamento(planilha, variaveisGlobais);
}

/**
 * Núcleo do cálculo - processa toda a planilha
 */
function calcularDetalhamento(
  planilha: PlanilhaInterna,
  variaveisGlobais: VariaveisGlobais
): DetalhamentoCalculo {
  
  console.log(`🎯 calcularDetalhamento: Processando planilha ${planilha.nome}`);

  // 1. REMUNERAÇÃO BASE E ADICIONAIS
  const salarioBase = planilha.salarioBase || 0;
  const remuneracaoEstrategica = planilha.remuneracaoEstrategica || 0;
  
  const valorHora = salarioBase / JORNADA_MENSAL;
  
  // Adicional Noturno
  const adicionalNoturno = calcularAdicionalNoturno(planilha, valorHora);
  console.log(`🌙 Adicional Noturno: R$ ${adicionalNoturno.toFixed(2)}`);
  
  // Horas Extras
  const horasExtras = calcularHorasExtras(planilha, valorHora);
  console.log(`⏰ Horas Extras: R$ ${horasExtras.toFixed(2)}`);
  
  // Sobre Aviso
  const sobreAviso = calcularSobreAviso(planilha, valorHora);
  console.log(`📞 Sobre Aviso: R$ ${sobreAviso.toFixed(2)}`);

  const salarioComAdicionais = salarioBase + remuneracaoEstrategica + adicionalNoturno + horasExtras + sobreAviso;

  // 2. ENCARGOS (baseados apenas no salário base)
  const { encargos, detalhamentoEncargos } = calcularEncargos(planilha, salarioBase);
  console.log(`💼 Encargos Total: R$ ${encargos.toFixed(2)}`);

  // 3. BENEFÍCIOS
  const { beneficios, detalhamentoBeneficios } = calcularBeneficios(planilha, variaveisGlobais);
  console.log(`🎁 Benefícios Total: R$ ${beneficios.toFixed(2)}`);

  // 4. DESPESAS ADMINISTRATIVAS
  const despesasAdm = calcularDespesasAdm(planilha, salarioBase, encargos);
  console.log(`🏢 Despesas Adm: R$ ${despesasAdm.toFixed(2)}`);

  // 5. FORMAÇÃO DE PREÇO (Base de Custos) - alinhado com PlanilhaModal
  const baseCustos = salarioComAdicionais + encargos + beneficios + despesasAdm;
  console.log(`💰 Base de Custos: R$ ${baseCustos.toFixed(2)}`);

  // 6. LUCRO E COMISSÕES (incluindo dissídio no cálculo)
  const { lucro, precoSemImpostos, comissoes } = calcularLucroEComissoes(planilha, baseCustos, variaveisGlobais);
  console.log(`📈 Lucro: R$ ${lucro.toFixed(2)} | Preço sem impostos: R$ ${precoSemImpostos.toFixed(2)}`);

  // 7. IMPOSTOS
  const impostos = calcularImpostos(planilha, variaveisGlobais, precoSemImpostos);
  console.log(`🧾 Impostos: R$ ${impostos.toFixed(2)}`);

  // 8. DISSÍDIO (já incluído no cálculo das comissões)
  const dissidio = calcularDissidio(planilha, variaveisGlobais, baseCustos);
  console.log(`📅 Dissídio: R$ ${dissidio.toFixed(2)}`);

  // 9. AJUSTES FINAIS
  // Incluir comissões no preço sem impostos para consistência
  const precoSemImpostosComComissoes = precoSemImpostos + comissoes.total;
  const valorPreAjustes = precoSemImpostosComComissoes + impostos;
  const { valorFinal, valorAdicional, fatorAjuste, desconto } = aplicarAjustesFinais(planilha, valorPreAjustes);
  
  console.log(`✨ Valor Final: R$ ${valorFinal.toFixed(2)}`);

  return {
    salarioBase,
    remuneracaoEstrategica,
    adicionalNoturno,
    horasExtras,
    sobreAviso,
    salarioComAdicionais,
    encargos,
    detalhamentoEncargos,
    beneficios,
    detalhamentoBeneficios,
    despesasAdm,
    lucro,
    comissoes,
    precoSemImpostos: precoSemImpostosComComissoes,
    impostos,
    dissidio,
    valorAdicional,
    fatorAjuste,
    desconto,
    valorFinal
  };
}

// === FUNÇÕES DE CÁLCULO ESPECÍFICAS ===

function calcularAdicionalNoturno(planilha: PlanilhaInterna, valorHora: number): number {
  const horas = planilha.adicionalNoturnoHoras || 0;
  const dias = planilha.adicionalNoturnoDias || 0;
  const percentual = planilha.adicionalNoturnoPercentual || 0;

  if (!horas || !dias || !percentual) return 0;

  return valorHora * (percentual / 100) * (dias * horas);
}

function calcularHorasExtras(planilha: PlanilhaInterna, valorHora: number): number {
  const horas = planilha.horasExtrasHoras || 0;
  const fator = planilha.horasExtrasFator || 0;

  if (!horas || !fator) return 0;

  return valorHora * (1 + fator / 100) * horas;
}

function calcularSobreAviso(planilha: PlanilhaInterna, valorHora: number): number {
  const horas = planilha.sobreAvisoHoras || 0;
  
  if (!horas) return 0;

  return valorHora * FATOR_SOBRE_AVISO * horas;
}

function calcularEncargos(planilha: PlanilhaInterna, salarioBase: number): { 
  encargos: number; 
  detalhamentoEncargos?: EncargosCalculados 
} {
  // Prioridade 1: Total de encargos já calculado no modal detalhado
  if (planilha.encargos?.totalEncargos && planilha.encargos.totalEncargos > 0) {
    console.log('💼 Usando totalEncargos do modal detalhado');
    return { encargos: planilha.encargos.totalEncargos };
  }

  // Prioridade 2: Cálculo baseado na estrutura da planilha (salário base + adicionais)
  // Base de cálculo: salário base + sobre aviso + horas extras + adicional noturno
  const valorHora = salarioBase / JORNADA_MENSAL;
  
  const sobreAviso = planilha.sobreAvisoHoras ? valorHora * FATOR_SOBRE_AVISO * (planilha.sobreAvisoHoras || 0) : 0;
  const horasExtras = planilha.horasExtrasHoras && planilha.horasExtrasFator ? 
    valorHora * (1 + (planilha.horasExtrasFator / 100)) * (planilha.horasExtrasHoras || 0) : 0;
  const adicionalNoturno = planilha.adicionalNoturnoHoras && planilha.adicionalNoturnoDias && planilha.adicionalNoturnoPercentual ?
    valorHora * (planilha.adicionalNoturnoPercentual / 100) * (planilha.adicionalNoturnoDias * planilha.adicionalNoturnoHoras) : 0;
  
  const baseCalculo = salarioBase + sobreAviso + horasExtras + adicionalNoturno;

  if (baseCalculo > 0) {
    // INSS Patronal sempre 20% do salário base
    const inssPatronal = salarioBase * INSS_PATRONAL_PERCENTUAL;
    
    // Outros encargos sobre a base de cálculo (44,70% para manter total de 64,70%)
    const outrosEncargos = baseCalculo * 0.447; // 44,70% para completar os 64,70%
    
    const encargos = inssPatronal + outrosEncargos;
    console.log('💼 Calculando encargos: INSS Patronal (20% salário base) + outros encargos (44,7% base total)');
    return { encargos };
  }

  // Prioridade 3: Detalhamento de encargos (método anterior)
  if (planilha.encargos) {
    const detalhamento = calcularEncargosDetalhados(planilha.encargos, salarioBase);
    console.log('💼 Calculando encargos detalhados (método anterior)');
    return { 
      encargos: detalhamento.total, 
      detalhamentoEncargos: detalhamento 
    };
  }

  // Fallback: Percentual simples
  if (planilha.encargosPercentual) {
    const encargos = salarioBase * (planilha.encargosPercentual / 100);
    console.log('💼 Usando encargosPercentual como fallback');
    return { encargos };
  }

  return { encargos: 0 };
}

function calcularEncargosDetalhados(encargosObj: any, salarioBase: number): EncargosCalculados {
  // INSS Patronal - sempre 20% sobre salário base
  const inssPatronal = salarioBase * INSS_PATRONAL_PERCENTUAL;

  // Encargos Diretos (percentuais sobre salário base)
  const encargosDirectos = [
    'fgts', 'rat', 'salarioEducacao', 'incra', 'sebrae', 'sest', 'senat', 'terceiros'
  ].reduce((total, campo) => {
    const percentual = encargosObj[campo] || 0;
    return total + (salarioBase * (percentual / 100));
  }, 0);

  // Provisões (valores absolutos já calculados)
  const provisoes = [
    'ferias', 'avisoPrevio', 'decimoTerceiro', 'feriasProvisionadas', 
    'decimoTerceiroProvisionado', 'multa40Fgts', 'auxilioDoenca', 'acidenteTrabalho'
  ].reduce((total, campo) => {
    return total + (encargosObj[campo] || 0);
  }, 0);

  const seguroAcidente = SEGURO_ACIDENTE_FIXO;
  const total = inssPatronal + encargosDirectos + provisoes + seguroAcidente;

  return {
    inssPatronal,
    encargosDirectos,
    provisoes,
    seguroAcidente,
    total
  };
}

function calcularBeneficios(planilha: PlanilhaInterna, variaveisGlobais: VariaveisGlobais): {
  beneficios: number;
  detalhamentoBeneficios?: BeneficiosCalculados;
} {
  console.log(`🎁 calcularBeneficios: Iniciando cálculo para planilha ${planilha.nome}`);
  console.log(`🔍 Variáveis globais:`, {
    valeRefeicao: variaveisGlobais.valeRefeicao,
    valeTransporte: variaveisGlobais.valeTransporte,
    ixer: variaveisGlobais.ixer,
    assistenciaMedica: variaveisGlobais.assistenciaMedica
  });

  // Benefícios Individuais (campos da planilha)
  const beneficiosIndividuais = (planilha.confraternizacao || 0) +
                               (planilha.bonus || 0) +
                               (planilha.demaisInsumos || 0) +
                               (planilha.km || 0) +
                               (planilha.outrosCelular || 0);

  console.log(`💼 Benefícios individuais: R$ ${beneficiosIndividuais.toFixed(2)}`);

  // Assistência Médica (individual + familiar)
  const assistenciaMedicaPlanilha = (planilha.assistenciaMedica || 0) +
                                   (planilha.assistenciaFamiliar || 0);

  console.log(`🏥 Assistência médica da planilha: R$ ${assistenciaMedicaPlanilha.toFixed(2)}`);

  // Insumos Detalhados (quando existe detalhamento)
  const beneficiosInsumos = planilha.insumosDetalhamento?.total || 0;
  const temInsumosDetalhados = beneficiosInsumos > 0;

  console.log(`📋 Insumos detalhados: R$ ${beneficiosInsumos.toFixed(2)} (configurado: ${temInsumosDetalhados})`);

  // Variáveis Globais (SEMPRE aplicar quando não há detalhamento específico)
  const beneficiosGlobais = !temInsumosDetalhados ? (
    (variaveisGlobais.valeRefeicao || 0) +
    (variaveisGlobais.valeTransporte || 0) +
    (variaveisGlobais.ixer || 0) +
    (variaveisGlobais.assistenciaMedica || 0)
  ) : 0;

  console.log(`🌍 Benefícios globais aplicados: R$ ${beneficiosGlobais.toFixed(2)} (usar globais: ${!temInsumosDetalhados})`);

  const total = beneficiosIndividuais + beneficiosInsumos + beneficiosGlobais + assistenciaMedicaPlanilha;

  console.log(`✅ Total benefícios: R$ ${total.toFixed(2)} = Individuais(${beneficiosIndividuais}) + Insumos(${beneficiosInsumos}) + Globais(${beneficiosGlobais}) + Assist.Médica(${assistenciaMedicaPlanilha})`);

  return {
    beneficios: total,
    detalhamentoBeneficios: {
      beneficiosIndividuais,
      beneficiosInsumos,
      beneficiosGlobais,
      assistenciaMedica: assistenciaMedicaPlanilha,
      total
    }
  };
}

function calcularDespesasAdm(planilha: PlanilhaInterna, salarioBase: number, encargos: number): number {
  // Prioridade: Valor absoluto
  if (planilha.despesasAdmValor) {
    return planilha.despesasAdmValor;
  }

  // Percentual sobre (Salário Base + Encargos)
  if (planilha.despesasAdmPercentual) {
    return (salarioBase + encargos) * (planilha.despesasAdmPercentual / 100);
  }

  return 0;
}

function calcularLucroEComissoes(planilha: PlanilhaInterna, baseCustos: number, variaveisGlobais: VariaveisGlobais): {
  lucro: number;
  precoSemImpostos: number;
  comissoes: ComissoesCalculadas;
} {
  const lucroPercentual = (planilha.lucroPercentual || 0) / 100;

  // Calcular dissídio para incluir no preço sem impostos
  const dissidio = calcularDissidio(planilha, variaveisGlobais, baseCustos);

  let lucro: number;
  let precoSemImpostos: number;

  // Cenário 1: Lucro absoluto
  if (planilha.lucroValor && planilha.lucroValor > 0) {
    lucro = planilha.lucroValor;
    precoSemImpostos = baseCustos + lucro + dissidio;
  }
  // Cenário 2: Lucro percentual
  else {
    // Calcular lucro baseado na base de custos (sem dissídio)
    lucro = baseCustos * lucroPercentual;
    precoSemImpostos = baseCustos + lucro + dissidio;
  }

  // Comissões baseadas no preço sem impostos (mesma lógica do PlanilhaModal)
  const account = precoSemImpostos * ((planilha.accountPercentual || 0) / 100);
  const gerenteOp = precoSemImpostos * ((planilha.gerentePercentual || 0) / 100);

  return {
    lucro,
    precoSemImpostos,
    comissoes: {
      account,
      gerenteOp,
      total: account + gerenteOp
    }
  };
}

function calcularImpostos(planilha: PlanilhaInterna, variaveisGlobais: VariaveisGlobais, precoComComissao: number): number {
  console.log(`🧾 calcularImpostos: Iniciando cálculo de tributos`);
  console.log(`💰 Preço com comissões: R$ ${precoComComissao.toFixed(2)}`);
  
  let aliquotaTotal = 0;

  // Prioridade: Tributos globais detalhados
  if (variaveisGlobais.tributos) {
    const t = variaveisGlobais.tributos;
    console.log(`📋 Tributos configurados:`, {
      iss: `${t.iss}%`,
      cofins: `${t.cofins}%`,
      pis: `${t.pis}%`,
      contribuicaoSocial: `${t.contribuicaoSocial}%`,
      irpj: `${t.irpj}%`,
      adicionalIrpj: `${t.adicionalIrpj}%`,
      inss: `${t.inss}%`
    });
    aliquotaTotal = (t.iss + t.cofins + t.pis + t.contribuicaoSocial + t.irpj + t.adicionalIrpj + t.inss) / 100;
    console.log(`📊 Alíquota total dos tributos: ${(aliquotaTotal * 100).toFixed(2)}%`);
  }
  // Fallback: Percentual da planilha
  else if (planilha.impostosPercentual) {
    aliquotaTotal = planilha.impostosPercentual / 100;
    console.log(`📝 Usando percentual da planilha: ${planilha.impostosPercentual}%`);
  }

  if (aliquotaTotal === 0) {
    console.log(`⚠️ Nenhum tributo configurado - R$ 0.00`);
    return 0;
  }

  // Gross-up calculation
  const valorComImpostos = precoComComissao / (1 - aliquotaTotal);
  const impostos = valorComImpostos - precoComComissao;
  
  console.log(`✅ Impostos calculados: R$ ${impostos.toFixed(2)} (${(aliquotaTotal * 100).toFixed(2)}% sobre R$ ${precoComComissao.toFixed(2)})`);
  
  return impostos;
}

function calcularDissidio(planilha: PlanilhaInterna, variaveisGlobais: VariaveisGlobais, baseDissidio: number): number {
  const dissidioPercentual = planilha.dissidioPercentual || 0;
  if (dissidioPercentual === 0) return 0;

  const duracaoMeses = variaveisGlobais.projetoDuracaoMeses || 12;
  const inicioMes = variaveisGlobais.projetoInicioMes || 1;

  // Calcular meses com dissídio
  let mesesComDissidio: number;
  if (inicioMes === 1) {
    mesesComDissidio = duracaoMeses;
  } else {
    mesesComDissidio = Math.max(0, duracaoMeses - (13 - inicioMes));
  }

  // Aplicar proporcionalidade
  return baseDissidio * (dissidioPercentual / 100) * (mesesComDissidio / duracaoMeses);
}

function aplicarAjustesFinais(planilha: PlanilhaInterna, valorBase: number): {
  valorFinal: number;
  valorAdicional: number;
  fatorAjuste: number;
  desconto: number;
} {
  let valor = valorBase;
  
  // 1. Valor adicional
  const valorAdicional = planilha.valorAdicional || 0;
  valor += valorAdicional;

  // 2. Fator de ajuste total
  const fatorAjuste = planilha.fatorAjusteTotal || 1;
  valor *= fatorAjuste;

  // 3. Desconto percentual
  const descontoPercentual = planilha.descontoPercentual || 1;
  const valorComDesconto = valor * descontoPercentual;
  const desconto = valor - valorComDesconto;

  return {
    valorFinal: valorComDesconto,
    valorAdicional,
    fatorAjuste,
    desconto
  };
}

function criarDetalhamentoVazio(): DetalhamentoCalculo {
  return {
    salarioBase: 0,
    remuneracaoEstrategica: 0,
    adicionalNoturno: 0,
    horasExtras: 0,
    sobreAviso: 0,
    salarioComAdicionais: 0,
    encargos: 0,
    beneficios: 0,
    despesasAdm: 0,
    lucro: 0,
    comissoes: { account: 0, gerenteOp: 0, total: 0 },
    precoSemImpostos: 0,
    impostos: 0,
    dissidio: 0,
    valorAdicional: 0,
    fatorAjuste: 1,
    desconto: 0,
    valorFinal: 0
  };
}