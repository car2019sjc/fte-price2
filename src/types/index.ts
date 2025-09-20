// MSP-FTE System Types - Professional Cost Management System

export interface Empresa {
  id: string;
  nome: string;
  planilhasInternas: Record<string, PlanilhaInterna>;
  perfis: Perfil[];
  // Dados específicos da empresa
  despesasMensais?: DespesaMensal[];
  faturamentoMensal?: FaturamentoMensal[];
}

export interface Perfil {
  id: string;
  localidade: string;
  perfil: string; // Nome do perfil profissional
  planilhaInterna: string; // Chave da planilha no Record<string, PlanilhaInterna>
  ftes: number; // Quantidade de FTEs (Full Time Equivalents)
  ativo: boolean;
}

export interface PlanilhaInterna {
  // Identificação
  nome: string;
  titulo?: string;
  localidadePadrao?: string;
  ultimaAtualizacao?: string;

  // Remuneração Base
  salarioBase: number;
  remuneracaoEstrategica?: number;

  // Adicionais
  adicionalNoturnoHoras?: number;
  adicionalNoturnoDias?: number;
  adicionalNoturnoPercentual?: number;
  horasExtrasHoras?: number;
  horasExtrasFator?: number;
  sobreAvisoHoras?: number;

  // Encargos (com priorização)
  encargos?: EncargosDetalhados;
  encargosPercentual?: number; // Fallback

  // Benefícios e Insumos
  confraternizacao?: number;
  bonus?: number;
  demaisInsumos?: number;
  km?: number;
  outrosCelular?: number;
  assistenciaMedica?: number;
  assistenciaFamiliar?: number;
  insumosDetalhamento?: InsumosDetalhamento;

  // Despesas Administrativas
  despesasAdmPercentual?: number;
  despesasAdmValor?: number;

  // Margens e Lucros
  lucroPercentual?: number;
  lucroValor?: number;
  gerentePercentual?: number;
  accountPercentual?: number;

  // Impostos
  impostosPercentual?: number;

  // Ajustes Finais
  fatorVendaComercial?: number;
  fatorAjusteTotal?: number;
  descontoPercentual?: number;
  dissidioPercentual?: number;
  valorAdicional?: number;
}

export interface EncargosDetalhados {
  totalEncargos?: number; // Valor prioritário calculado pelo modal

  // Encargos Diretos (percentuais sobre salário base)
  fgts?: number;
  rat?: number; // RAT/SAT
  salarioEducacao?: number;
  incra?: number;
  sebrae?: number;
  sest?: number;
  senat?: number;
  terceiros?: number; // Sistema S

  // Provisões (valores absolutos calculados)
  ferias?: number;
  avisoPrevio?: number;
  decimoTerceiro?: number;
  feriasProvisionadas?: number;
  decimoTerceiroProvisionado?: number;
  multa40Fgts?: number;
  auxilioDoenca?: number;
  acidenteTrabalho?: number;

  // INSS Patronal (sempre 20% sobre salário base)
  inssPatronal?: number;

  // Seguro Acidente (valor fixo)
  seguroAcidente?: number; // R$ 8,50
}

export interface InsumosDetalhamento {
  // Vale Refeição
  valeRefeicaoDiario?: number;
  valeRefeicaoDias?: number;

  // Vale Transporte
  valeTransporteDiario?: number;
  valeTransporteDias?: number;

  // Ixer (Programa de Benefícios)
  ixer?: number;

  // Assistência Médica Detalhada
  assistenciaMedicaIndividual?: number;
  assistenciaMedicaFamiliar?: number;

  // Outros Insumos
  seguroVida?: number;
  auxilioEducacao?: number;

  // Total calculado
  total: number;

  // Estrutura legacy para compatibilidade
  items?: InsumoItem[];
}

export interface InsumoItem {
  id: string;
  nome: string;
  valor: number;
  selecionado: boolean;
  categoria?: 'alimentacao' | 'transporte' | 'saude' | 'outros';
}

export interface DespesaMensal {
  mes: number; // 1-12 (janeiro a dezembro)
  nome: string; // Nome do mês
  valor: number; // Valor da despesa
}

export interface FaturamentoMensal {
  mes: number; // 1-12 (janeiro a dezembro)
  nome: string; // Nome do mês
  valor: number; // Valor do faturamento
}

export interface VariaveisGlobais {
  // Parâmetros do Projeto
  projetoDuracaoMeses: number;
  projetoInicioMes: number; // 1=jan, 2=fev, ..., 12=dez
  valorContrato?: number; // Valor total do contrato

  // Benefícios Globais (quando não há detalhamento)
  valeRefeicao?: number;
  valeTransporte?: number;
  ixer?: number; // Isenção de IR
  assistenciaMedica?: number;

  // Tributos/Impostos
  tributos?: TributosGlobais;
}

export interface TributosGlobais {
  iss: number;
  cofins: number;
  pis: number;
  contribuicaoSocial: number;
  irpj: number;
  adicionalIrpj: number;
  inss: number;
}

export interface CustoCalculado {
  custoUnitario: number;
  custoTotal: number;
  detalhes: DetalhamentoCalculo;
}

export interface DetalhamentoCalculo {
  // Remuneração
  salarioBase: number;
  remuneracaoEstrategica: number;
  adicionalNoturno: number;
  horasExtras: number;
  sobreAviso: number;
  salarioComAdicionais: number;

  // Encargos
  encargos: number;
  detalhamentoEncargos?: EncargosCalculados;

  // Benefícios
  beneficios: number;
  detalhamentoBeneficios?: BeneficiosCalculados;

  // Custos
  despesasAdm: number;
  lucro: number;
  comissoes: ComissoesCalculadas;
  precoSemImpostos: number;
  impostos: number;
  dissidio: number;

  // Ajustes
  valorAdicional: number;
  fatorAjuste: number;
  desconto: number;

  // Final
  valorFinal: number;
}

export interface EncargosCalculados {
  inssPatronal: number;
  encargosDirectos: number;
  provisoes: number;
  seguroAcidente: number;
  total: number;
}

export interface BeneficiosCalculados {
  beneficiosIndividuais: number;
  beneficiosInsumos: number;
  beneficiosGlobais: number;
  assistenciaMedica: number;
  total: number;
}

export interface ComissoesCalculadas {
  account: number;
  gerenteOp: number;
  total: number;
}

// Estados da Aplicação
export interface AppState {
  empresas: Empresa[];
  empresaAtualId: string;
  variaveisGlobais: VariaveisGlobais;
  custosCalculados: Record<string, CustoCalculado>; // chave: perfil.id
  versaoCalculos: number; // Incrementa para forçar recálculo
}

// Modais
export interface ModalState {
  planilha: {
    aberto: boolean;
    planilhaKey?: string;
    planilha?: PlanilhaInterna;
  };
  encargos: {
    aberto: boolean;
    planilhaKey?: string;
  };
  tributos: {
    aberto: boolean;
  };
  insumos: {
    aberto: boolean;
    planilhaKey?: string;
  };
  perfil: {
    aberto: boolean;
    perfil?: Perfil;
    modo: 'criar' | 'editar' | 'detalhes';
  };
  consolidado: {
    aberto: boolean;
  };
  gerencial: {
    aberto: boolean;
  };
  timeline: {
    aberto: boolean;
  };
  outrasDespesas: {
    aberto: boolean;
  };
}