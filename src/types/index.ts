// MSP-FTE System Types - Professional Cost Management System

export interface Empresa {
  id: string;
  nome: string;
  planilhasInternas: Record<string, PlanilhaInterna>;
  // Planilhas por mês (1-12). Cada mês possui seu próprio conjunto independente de planilhas
  planilhasMensais?: Record<number, Record<string, PlanilhaInterna>>;
  perfis: Perfil[];
  // Ativação mensal por perfil: chave = mês (1-12) -> { perfilId: ativo }
  perfisAtivosMensais?: Record<number, Record<string, boolean>>;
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
  remuneracaoEstrategica?: number; // Campo antigo - manter para compatibilidade
  
  // Remuneração Estratégica Detalhada
  mobilidade?: number;
  valeAlimentacao?: number;
  cestaBeneficios?: number;
  
  // Flags de controle de variáveis globais
  usarValeTransporte?: boolean;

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
  outros?: number;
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

  // Cobertura de Férias (opcional na precificação)
  considerarFerias?: boolean;

  // Parâmetros do Projeto (obrigatórios para cada planilha)
  projetoDuracaoMeses: number; // Duração em meses (obrigatório)
  projetoInicioMes: number; // 1-12 (obrigatório)
  projetoInicioAno?: number; // Ano de início do projeto (opcional, usa ano de referência se não informado)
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

  // Propriedades calculadas para exibição no modal
  sesiSescTerceiros?: number;
  fgtsSalario?: number;
}

export interface InsumosDetalhamento {
  // Vale Refeição
  valeRefeicaoDiario?: number;
  valeRefeicaoDias?: number;

  // Vale Transporte
  valeTransporteDiario?: number;
  valeTransporteDias?: number;
  usarValeTransportePersonalizado?: boolean;

  // Ixer (Programa de Benefícios)
  ixer?: number;

  // Assistência Médica Detalhada
  assistenciaMedicaIndividual?: number;
  assistenciaMedicaFamiliar?: number;
  usarAssistenciaMedicaPersonalizada?: boolean;

  // Outros Insumos
  seguroVida?: number;
  auxilioEducacao?: number;

  // Insumos Adicionais
  insumosAdicionais?: InsumosAdicionais;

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

export interface InsumosAdicionais {
  // Kit de Tecnologia (TI)
  kitTI?: {
    cadernoSW?: { valor: number; quantidade: number; selecionado: boolean; comentarios?: string };
    headset?: { valor: number; quantidade: number; selecionado: boolean; comentarios?: string };
    rato?: { valor: number; quantidade: number; selecionado: boolean; comentarios?: string };
    saasPaaS?: { valor: number; quantidade: number; selecionado: boolean; comentarios?: string };
    monitoresCFTV?: { valor: number; quantidade: number; selecionado: boolean; comentarios?: string };
    viagensUberlandia?: { valor: number; quantidade: number; selecionado: boolean; comentarios?: string };
    outros?: { valor: number; quantidade: number; selecionado: boolean; comentarios?: string };
  };
  
  // Kit de EPIs
  kitEPIs?: {
    capacete?: { valor: number; quantidade: number; selecionado: boolean };
    oculos?: { valor: number; quantidade: number; selecionado: boolean };
    protetorAuricular?: { valor: number; quantidade: number; selecionado: boolean };
    botas?: { valor: number; quantidade: number; selecionado: boolean };
    coleteReflexivo?: { valor: number; quantidade: number; selecionado: boolean };
    perneira?: { valor: number; quantidade: number; selecionado: boolean };
    maletaFerramentas?: { valor: number; quantidade: number; selecionado: boolean };
    uniforme?: { valor: number; quantidade: number; selecionado: boolean };
  };
  
  // Programas de Saúde Ocupacional e Segurança
  programasSeguranca?: {
    aso?: { valor: number; quantidade: number; selecionado: boolean };
    pcmso?: { valor: number; quantidade: number; selecionado: boolean };
    pgr?: { valor: number; quantidade: number; selecionado: boolean };
    nrs?: { valor: number; quantidade: number; selecionado: boolean };
  };
  
  // Total calculado
  total: number;
}

export interface DespesaMensal {
  mes: number; // 1-12 (janeiro a dezembro)
  nome: string; // Nome do mês
  valor: number; // Valor da despesa
  observacoes?: string; // Observações opcionais para justificar variações
  ano?: number; // Ano da despesa (para distinguir entre anos em projetos multi-anuais)
  mesAbsoluto?: number; // Mês absoluto do projeto (1, 2, 3... para identificação única)
}

export interface FaturamentoMensal {
  mes: number; // 1-12 (janeiro a dezembro)
  nome: string; // Nome do mês
  valor: number; // Valor do faturamento
  observacoes?: string; // Observações opcionais sobre o faturamento
  ano?: number; // Ano do faturamento (para distinguir entre anos em projetos multi-anuais)
  mesAbsoluto?: number; // Mês absoluto do projeto (1, 2, 3... para identificação única)
}

export interface VariaveisGlobais {
  // Parâmetros do Projeto (removidos - agora específicos por planilha)
  valorContrato?: number; // Valor total do contrato
  anoReferencia?: number; // Ano de referência do projeto (ex: 2024)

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
  mobilidade?: number;
  valeAlimentacao?: number;
  cestaBeneficios?: number;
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
  // Mês de referência ativo para edição/visualização de planilhas mensais (1-12)
  mesReferencia?: number;
  // Ano de referência ativo para projetos multi-anuais
  anoReferencia?: number;
  // Mês absoluto no contexto do projeto (1, 2, 3... para projetos multi-anuais)
  mesAbsoluto?: number;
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
  faturamento: {
    aberto: boolean;
  };
  outrasDespesas: {
    aberto: boolean;
  };
}