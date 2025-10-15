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
  ComissoesCalculadas,
  InsumosAdicionais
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
  
  // Calcular remuneração estratégica: APENAS os novos campos (ignorar valor antigo)
  const mobilidade = planilha.mobilidade || 0;
  const valeAlimentacao = planilha.valeAlimentacao || 0;
  const cestaBeneficios = planilha.cestaBeneficios || 0;
  const remuneracaoEstrategica = mobilidade + valeAlimentacao + cestaBeneficios;
  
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
  // Base para despesas adm: salário base + adicionais (sem remuneração estratégica) + encargos
  const baseParaDespesasAdm = salarioBase + sobreAviso + horasExtras + adicionalNoturno;
  console.log(`🏢 [DEBUG] Base para Despesas Adm: salarioBase(${salarioBase}) + sobreAviso(${sobreAviso}) + horasExtras(${horasExtras}) + adicionalNoturno(${adicionalNoturno}) = ${baseParaDespesasAdm}`);
  console.log(`🏢 [DEBUG] Base + Encargos: ${baseParaDespesasAdm} + ${encargos} = ${baseParaDespesasAdm + encargos}`);
  console.log(`🏢 [DEBUG] Percentual: ${planilha.despesasAdmPercentual}%`);
  const despesasAdm = calcularDespesasAdm(planilha, baseParaDespesasAdm, encargos);
  console.log(`🏢 Despesas Adm: R$ ${despesasAdm.toFixed(2)}`);

  // 5. FORMAÇÃO DE PREÇO (Base de Custos) - alinhado com PlanilhaModal
  const baseCustos = salarioComAdicionais + encargos + beneficios + despesasAdm;
  console.log(`💰 Base de Custos: R$ ${baseCustos.toFixed(2)}`);

  // Base específica para dissídio (com remuneração estratégica, sem despesas adm):
  // salário base + remuneração estratégica + sobre aviso + adicional noturno + horas extras + encargos + total insumos (INCLUINDO benefícios globais)
  const baseParaDissidio = (salarioBase + remuneracaoEstrategica + sobreAviso + adicionalNoturno + horasExtras) + encargos + beneficios;
  console.log('🧮 [DISSÍDIO DEBUG] Base components:', {
    salarioBase,
    sobreAviso,
    adicionalNoturno,
    horasExtras,
    encargos,
    beneficios,
    baseParaDissidio
  });

  // 6. LUCRO E COMISSÕES (sem dissídio aqui)
  const { lucro, precoSemImpostos, comissoes } = calcularLucroEComissoes(planilha, baseCustos, variaveisGlobais);
  console.log(`📈 Lucro: R$ ${lucro.toFixed(2)} | Preço sem impostos: R$ ${precoSemImpostos.toFixed(2)}`);

  // 7. IMPOSTOS
  const impostos = calcularImpostos(planilha, variaveisGlobais, precoSemImpostos);
  console.log(`🧾 Impostos: R$ ${impostos.toFixed(2)}`);

  // 8. DISSÍDIO
  const dissidio = calcularDissidio(planilha, variaveisGlobais, baseParaDissidio);
  console.log(`📅 Dissídio: R$ ${dissidio.toFixed(2)}`);

  // 9. AJUSTES FINAIS
  // Incluir dissídio e comissões no preço sem impostos para consistência
  const precoSemImpostosComComissoes = precoSemImpostos + dissidio + comissoes.total;
  const valorPreAjustes = precoSemImpostosComComissoes + impostos;
  const { valorFinal, valorAdicional, fatorAjuste, desconto } = aplicarAjustesFinais(planilha, valorPreAjustes);
  
  console.log(`✨ Valor Final: R$ ${valorFinal.toFixed(2)}`);

  return {
    salarioBase,
    remuneracaoEstrategica,
    mobilidade,
    valeAlimentacao,
    cestaBeneficios,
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
  // Prioridade 1: Recalcular dinamicamente usando parâmetros do modal (se existirem)
  if (planilha.encargos) {
    const e: any = planilha.encargos as any;
    const percentualSesiSesc = e.terceiros || 7.0; // Usar || para incluir 0 como falsy
    const seguroAcidente = e.seguroAcidente || SEGURO_ACIDENTE_FIXO;
    const percentualFgts = e.fgts || 8.0; // Usar || para incluir 0 como falsy

    // CRÍTICO: Calcular base completa (salário + adicionais) como no EncargosModal e PlanilhaModal
    const valorHora = salarioBase / JORNADA_MENSAL;
    const sobreAviso = planilha.sobreAvisoHoras ? valorHora * FATOR_SOBRE_AVISO * (planilha.sobreAvisoHoras || 0) : 0;
    const horasExtras = planilha.horasExtrasHoras && planilha.horasExtrasFator ? 
      valorHora * (1 + (planilha.horasExtrasFator / 100)) * (planilha.horasExtrasHoras || 0) : 0;
    const adicionalNoturno = planilha.adicionalNoturnoHoras && planilha.adicionalNoturnoDias && planilha.adicionalNoturnoPercentual ?
      valorHora * (planilha.adicionalNoturnoPercentual / 100) * (planilha.adicionalNoturnoDias * planilha.adicionalNoturnoHoras) : 0;
    
    const baseEncargos = salarioBase + sobreAviso + horasExtras + adicionalNoturno;

    // Partes variáveis sobre a base completa
    const sesiSescTerceiros = baseEncargos * (percentualSesiSesc / 100);
    const fgtsSalario = baseEncargos * (percentualFgts / 100);

    // Provisões fixas sobre a base completa (mesmas do EncargosModal)
    const ferias = (baseEncargos / 3) / 12;
    const avisoPrevio = baseEncargos / 12;
    const adicionalAvisoPrevio = avisoPrevio / 10;
    const proporcFeriasAviso = avisoPrevio / 12;
    const decimoTerceiro = baseEncargos / 12;
    const proporcDecimoAviso = avisoPrevio / 12;
    const fgtsProvisoes = (ferias + avisoPrevio + adicionalAvisoPrevio + proporcFeriasAviso + decimoTerceiro) * 0.08;
    const encargosProvisoes = (ferias + avisoPrevio + adicionalAvisoPrevio + decimoTerceiro) * 0.07;
    const duracaoProjetoMeses = 12; // mesma suposição do modal
    const multaFgts = duracaoProjetoMeses > 3 ? (fgtsSalario + fgtsProvisoes) * 0.5 : 0;
    // Cobertura de férias opcional sobre a base completa
    let considerarFeriasAtivo = !!planilha.considerarFerias;
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const temp = window.localStorage.getItem('msp_temp_considerar_ferias');
        if (temp !== null) considerarFeriasAtivo = (temp === 'true');
      }
    } catch {}
    const coberturaFerias = considerarFeriasAtivo ? ((baseEncargos + (baseEncargos * 0.4489)) / 12) : 0;
    const inssPatronal = baseEncargos * INSS_PATRONAL_PERCENTUAL;

    const totalEncargos = sesiSescTerceiros + seguroAcidente + fgtsSalario + ferias + 
      avisoPrevio + adicionalAvisoPrevio + proporcFeriasAviso + decimoTerceiro + proporcDecimoAviso + 
      fgtsProvisoes + encargosProvisoes + multaFgts + coberturaFerias + inssPatronal;

    console.log('💼 Recalculando encargos dinamicamente (parâmetros do modal + base completa)');
    return { encargos: totalEncargos };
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
    
    // Cobertura de férias opcional também deve impactar este caminho simplificado
    let considerarFeriasAtivo = !!planilha.considerarFerias;
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const temp = window.localStorage.getItem('msp_temp_considerar_ferias');
        if (temp !== null) considerarFeriasAtivo = (temp === 'true');
      }
    } catch {}
    const coberturaFerias = considerarFeriasAtivo ? ((salarioBase + (salarioBase * 0.4489)) / 12) : 0;

    const encargos = inssPatronal + outrosEncargos + coberturaFerias;
    console.log('💼 Calculando encargos: INSS Patronal (20% salário base) + outros encargos (44,7% base total)');
    return { encargos };
  }

  // Prioridade 3: (legacy) detalhamento antigo
  // Mantido apenas para compatibilidade, caso precise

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

function calcularInsumosAdicionais(insumosAdicionais?: InsumosAdicionais): number {
  if (!insumosAdicionais) return 0;
  
  let total = 0;
  
  // Kit de TI
  if (insumosAdicionais.kitTI) {
    const kitTI = insumosAdicionais.kitTI;
    total += (kitTI.cadernoSW?.selecionado ? (kitTI.cadernoSW.valor * kitTI.cadernoSW.quantidade) : 0);
    total += (kitTI.headset?.selecionado ? (kitTI.headset.valor * kitTI.headset.quantidade) : 0);
    total += (kitTI.rato?.selecionado ? (kitTI.rato.valor * kitTI.rato.quantidade) : 0);
    total += (kitTI.saasPaaS?.selecionado ? (kitTI.saasPaaS.valor * kitTI.saasPaaS.quantidade) : 0);
    total += (kitTI.monitoresCFTV?.selecionado ? (kitTI.monitoresCFTV.valor * kitTI.monitoresCFTV.quantidade) : 0);
    total += (kitTI.viagensUberlandia?.selecionado ? (kitTI.viagensUberlandia.valor * kitTI.viagensUberlandia.quantidade) : 0);
    total += (kitTI.outros?.selecionado ? (kitTI.outros.valor * kitTI.outros.quantidade) : 0);
  }
  
  // Kit de EPIs
  if (insumosAdicionais.kitEPIs) {
    const kitEPIs = insumosAdicionais.kitEPIs;
    total += (kitEPIs.capacete?.selecionado ? (kitEPIs.capacete.valor * kitEPIs.capacete.quantidade) : 0);
    total += (kitEPIs.oculos?.selecionado ? (kitEPIs.oculos.valor * kitEPIs.oculos.quantidade) : 0);
    total += (kitEPIs.protetorAuricular?.selecionado ? (kitEPIs.protetorAuricular.valor * kitEPIs.protetorAuricular.quantidade) : 0);
    total += (kitEPIs.botas?.selecionado ? (kitEPIs.botas.valor * kitEPIs.botas.quantidade) : 0);
    total += (kitEPIs.coleteReflexivo?.selecionado ? (kitEPIs.coleteReflexivo.valor * kitEPIs.coleteReflexivo.quantidade) : 0);
    total += (kitEPIs.perneira?.selecionado ? (kitEPIs.perneira.valor * kitEPIs.perneira.quantidade) : 0);
    total += (kitEPIs.maletaFerramentas?.selecionado ? (kitEPIs.maletaFerramentas.valor * kitEPIs.maletaFerramentas.quantidade) : 0);
    total += (kitEPIs.uniforme?.selecionado ? (kitEPIs.uniforme.valor * kitEPIs.uniforme.quantidade) : 0);
  }
  
  // Programas de Saúde Ocupacional e Segurança
  if (insumosAdicionais.programasSeguranca) {
    const programas = insumosAdicionais.programasSeguranca;
    total += (programas.aso?.selecionado ? (programas.aso.valor * programas.aso.quantidade) : 0);
    total += (programas.pcmso?.selecionado ? (programas.pcmso.valor * programas.pcmso.quantidade) : 0);
    total += (programas.pgr?.selecionado ? (programas.pgr.valor * programas.pgr.quantidade) : 0);
    total += (programas.nrs?.selecionado ? (programas.nrs.valor * programas.nrs.quantidade) : 0);
  }
  
  return total;
}

function calcularInsumosDetalhados(insumosDetalhamento?: any): number {
  if (!insumosDetalhamento) return 0;
  
  // Apenas VT e AM personalizados são considerados "insumos detalhados"
  // que podem substituir os benefícios globais
  let total = 0;
  
  // Vale Transporte personalizado
  if (insumosDetalhamento.usarValeTransportePersonalizado) {
    const vtCustom = (insumosDetalhamento.valeTransporteDiario || 0) * (insumosDetalhamento.valeTransporteDias ?? 22);
    total += vtCustom;
  }
  
  // Assistência Médica personalizada
  if (insumosDetalhamento.usarAssistenciaMedicaPersonalizada) {
    total += (insumosDetalhamento.assistenciaMedicaIndividual || 0);
  }
  
  return total;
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
                               (planilha.outrosCelular || 0) +
                               (planilha.outros || 0);

  console.log(`💼 Benefícios individuais: R$ ${beneficiosIndividuais.toFixed(2)}`);

  // Assistência Médica (individual + familiar)
  const assistenciaMedicaPlanilha = (planilha.assistenciaMedica || 0) +
                                   (planilha.assistenciaFamiliar || 0);

  console.log(`🏥 Assistência médica da planilha: R$ ${assistenciaMedicaPlanilha.toFixed(2)}`);

  // Insumos Detalhados (quando existe detalhamento) - apenas VT e AM personalizados
  const insumosDetalhados = calcularInsumosDetalhados(planilha.insumosDetalhamento);
  const temInsumosDetalhados = insumosDetalhados > 0;

  console.log(`📋 Insumos detalhados (VT/AM personalizados): R$ ${insumosDetalhados.toFixed(2)} (configurado: ${temInsumosDetalhados})`);

  // Insumos Adicionais (Kit de TI e EPIs) - sempre somados
  const insumosAdicionais = calcularInsumosAdicionais(planilha.insumosDetalhamento?.insumosAdicionais);
  console.log(`🔧 Insumos adicionais: R$ ${insumosAdicionais.toFixed(2)}`);
  
  // Debug específico para "outros"
  if (planilha.insumosDetalhamento?.insumosAdicionais?.kitTI?.outros?.selecionado) {
    const valorOutros = planilha.insumosDetalhamento.insumosAdicionais.kitTI.outros.valor * planilha.insumosDetalhamento.insumosAdicionais.kitTI.outros.quantidade;
    console.log(`🔧 Debug "Outros": R$ ${valorOutros.toFixed(2)} (valor: ${planilha.insumosDetalhamento.insumosAdicionais.kitTI.outros.valor}, qtd: ${planilha.insumosDetalhamento.insumosAdicionais.kitTI.outros.quantidade})`);
  }

  // Variáveis Globais (aplicar quando não há detalhamento específico)
  // Combinações: VT personalizado e/ou Assistência Médica personalizada substituem os globais correspondentes
  let beneficiosGlobais = 0;
  if (!temInsumosDetalhados) {
    beneficiosGlobais = (variaveisGlobais.valeRefeicao || 0) + (variaveisGlobais.ixer || 0);
    
    // Vale Transporte: considerar flag usarValeTransporte
    const usarVTCustom = planilha.insumosDetalhamento?.usarValeTransportePersonalizado;
    const usarVTFlag = planilha.usarValeTransporte !== false; // Default: true (Sim)
    
    if (usarVTFlag) {
      const dias = (planilha.insumosDetalhamento?.valeTransporteDias ?? 22);
      const vtCustom = (planilha.insumosDetalhamento?.valeTransporteDiario || 0) * dias;
      const vtGlobal = variaveisGlobais.valeTransporte || 0;
      beneficiosGlobais += usarVTCustom ? vtCustom : vtGlobal;
    }
    // Se usarVTFlag = false, não adiciona nada ao VT

    const usarAMCustom = planilha.insumosDetalhamento?.usarAssistenciaMedicaPersonalizada;
    const amCustom = (planilha.insumosDetalhamento?.assistenciaMedicaIndividual || 0);
    const amGlobal = variaveisGlobais.assistenciaMedica || 0;
    beneficiosGlobais += usarAMCustom ? amCustom : amGlobal;
  }

  console.log(`🌍 Benefícios globais aplicados: R$ ${beneficiosGlobais.toFixed(2)} (usar globais: ${!temInsumosDetalhados})`);

  const total = beneficiosIndividuais + insumosDetalhados + beneficiosGlobais + assistenciaMedicaPlanilha + insumosAdicionais;

  console.log(`✅ Total benefícios: R$ ${total.toFixed(2)} = Individuais(${beneficiosIndividuais}) + InsumosDetalhados(${insumosDetalhados}) + Globais(${beneficiosGlobais}) + Assist.Médica(${assistenciaMedicaPlanilha}) + Adicionais(${insumosAdicionais})`);

  return {
    beneficios: total,
    detalhamentoBeneficios: {
      beneficiosIndividuais,
      beneficiosInsumos: insumosDetalhados,
      beneficiosGlobais,
      assistenciaMedica: assistenciaMedicaPlanilha,
      total
    }
  };
}

function calcularDespesasAdm(planilha: PlanilhaInterna, baseParaDespesas: number, encargos: number): number {
  // Prioridade: Valor absoluto
  if (planilha.despesasAdmValor) {
    return planilha.despesasAdmValor;
  }

  // Percentual sobre (Base + Encargos)
  // Base = Salário Base + Sobre Aviso + Horas Extras + Adicional Noturno
  if (planilha.despesasAdmPercentual) {
    return (baseParaDespesas + encargos) * (planilha.despesasAdmPercentual / 100);
  }

  return 0;
}

function calcularLucroEComissoes(planilha: PlanilhaInterna, baseCustos: number, variaveisGlobais: VariaveisGlobais): {
  lucro: number;
  precoSemImpostos: number;
  comissoes: ComissoesCalculadas;
} {
  const lucroPercentual = (planilha.lucroPercentual || 0) / 100;

  let lucro: number;
  let precoSemImpostos: number;

  // Cenário 1: Lucro absoluto
  if (planilha.lucroValor && planilha.lucroValor > 0) {
    lucro = planilha.lucroValor;
    precoSemImpostos = baseCustos + lucro;
  }
  // Cenário 2: Lucro percentual
  else {
    // Calcular lucro baseado na base de custos (sem dissídio)
    lucro = baseCustos * lucroPercentual;
    precoSemImpostos = baseCustos + lucro;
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
  // Normaliza percentual: aceitar 5 (5%) ou 0.05
  const bruto = planilha.dissidioPercentual || 0;
  const percentual = bruto > 1 ? bruto / 100 : bruto; // 0..1
  if (percentual <= 0) return 0;

  // Parâmetros do projeto (específicos da planilha)
  const duracao = planilha.projetoDuracaoMeses || 12;
  const inicio = planilha.projetoInicioMes || 1; // 1-12

  // Regra: só aplica se cruzar janeiro seguinte E não começar em janeiro
  // Janeiro é o mês base - o valor já foi orçado, não aplica reajuste
  if ((duracao + inicio) <= 13 || inicio === 1) {
    console.log('🧮 [DISSÍDIO DEBUG] Não cruza janeiro seguinte ou começa em janeiro (mês base). Resultado = 0', { duracao, inicio });
    return 0;
  }

  // Fórmula oficial (fornecida):
  // valor = base * ((percentual/12) * (13 - inicio)) * (duracao - (13 - inicio)) / duracao
  const mesesAte13 = 13 - inicio;
  const fatorMensal = percentual / 12;
  const fracaoPeriodo = (duracao - mesesAte13) / duracao;
  const resultado = baseDissidio * (fatorMensal * mesesAte13) * fracaoPeriodo;

  const arredondado = Math.round(Math.max(0, resultado) * 100) / 100;
  console.log(`🧮 [DISSÍDIO DEBUG] Detalhes → base=${baseDissidio.toFixed(2)} | perc=${percentual} | duracao=${duracao} | inicio=${inicio} | mesesAte13=${mesesAte13} | fatorMensal=${fatorMensal.toFixed(6)} | fracaoPeriodo=${fracaoPeriodo.toFixed(6)} | resultado=${arredondado.toFixed(2)}`);
  return arredondado;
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
  const descontoPercentual = planilha.descontoPercentual || 0;
  const valorDesconto = valor * descontoPercentual;
  const valorComDesconto = valor - valorDesconto;

  return {
    valorFinal: valorComDesconto,
    valorAdicional,
    fatorAjuste,
    desconto: valorDesconto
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