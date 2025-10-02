// MSP-FTE Initial Data - Professional Cost Management System

import { Empresa, VariaveisGlobais, AppState } from '../types';
import { unifiedStorage } from './storage';

export const initialVariaveisGlobais: VariaveisGlobais = {
  anoReferencia: new Date().getFullYear(), // Ano atual por padrão
  valeRefeicao: 560.00,
  valeTransporte: 220.00,
  ixer: 80.00,
  assistenciaMedica: 174.50,
  tributos: {
    iss: 2.00,
    cofins: 5.40,
    pis: 0.00,
    contribuicaoSocial: 0.00,
    irpj: 3.45,
    adicionalIrpj: 0.00,
    inss: 15.75
  }
};

export const initialEmpresa: Empresa = {
  id: 'empresa-demo',
  nome: 'Empresa Demonstração MSP-FTE',
  // ✅ CORRIGIDO: Arrays vazios - faturamento só deve existir quando informado pelo usuário
  despesasMensais: [],
  faturamentoMensal: [], // ⚠️ IMPORTANTE: Faturamento sempre vazio por padrão
  planilhasInternas: {
    'planilha-analista': {
      nome: 'Analista Sênior TI',
      titulo: 'Perfil Analista de Sistemas Sênior',
      localidadePadrao: 'São Paulo - SP',
      ultimaAtualizacao: new Date().toISOString(),
      salarioBase: 8500.00,
      remuneracaoEstrategica: 1500.00,
      
      // Adicionais demonstrativos
      adicionalNoturnoHoras: 4,
      adicionalNoturnoDias: 5,
      adicionalNoturnoPercentual: 20,
      horasExtrasHoras: 10,
      horasExtrasFator: 50,
      sobreAvisoHoras: 8,

      // Benefícios
      confraternizacao: 200.00,
      bonus: 500.00,
      assistenciaMedica: 180.00,
      assistenciaFamiliar: 120.00,

      // Despesas e Margens
      despesasAdmPercentual: 15,
      lucroPercentual: 25,
      gerentePercentual: 8,
      accountPercentual: 12,

      // Fatores (padrão 1x)
      fatorVendaComercial: 1,
      fatorAjusteTotal: 1,

      // Ajustes
      dissidioPercentual: 5.5,
      descontoPercentual: 0.95,

      // Parâmetros do Projeto (obrigatórios)
      projetoDuracaoMeses: 12,
      projetoInicioMes: 1,
      projetoInicioAno: new Date().getFullYear()
    },
    'planilha-desenvolvedor': {
      nome: 'Desenvolvedor Pleno',
      titulo: 'Perfil Desenvolvedor Full Stack Pleno',
      localidadePadrao: 'Rio de Janeiro - RJ',
      ultimaAtualizacao: new Date().toISOString(),
      salarioBase: 7000.00,
      remuneracaoEstrategica: 800.00,
      
      // Benefícios básicos
      assistenciaMedica: 150.00,
      bonus: 300.00,

      // Despesas e Margens
      despesasAdmPercentual: 12,
      lucroPercentual: 22,
      gerentePercentual: 6,
      accountPercentual: 10,

      // Fatores (padrão 1x)
      fatorVendaComercial: 1,
      fatorAjusteTotal: 1,

      // Ajustes
      dissidioPercentual: 4.8,

      // Parâmetros do Projeto (obrigatórios)
      projetoDuracaoMeses: 12,
      projetoInicioMes: 1,
      projetoInicioAno: new Date().getFullYear()
    },
    'planilha-consultor': {
      nome: 'Consultor Especialista',
      titulo: 'Perfil Consultor Especialista em Tecnologia',
      localidadePadrao: 'São Paulo - SP',
      ultimaAtualizacao: new Date().toISOString(),
      salarioBase: 12000.00,
      remuneracaoEstrategica: 2500.00,
      
      // Benefícios premium
      assistenciaMedica: 250.00,
      assistenciaFamiliar: 200.00,
      bonus: 1000.00,
      confraternizacao: 300.00,
      km: 800.00,

      // Despesas e Margens
      despesasAdmPercentual: 18,
      lucroPercentual: 30,
      gerentePercentual: 10,
      accountPercentual: 15,

      // Fatores (padrão 1x)
      fatorVendaComercial: 1,
      fatorAjusteTotal: 1,

      // Ajustes
      dissidioPercentual: 6.0,
      descontoPercentual: 0.92,

      // Parâmetros do Projeto (obrigatórios)
      projetoDuracaoMeses: 12,
      projetoInicioMes: 1,
      projetoInicioAno: new Date().getFullYear()
    }
  },
  // Estrutura mensal vazia; será populada conforme o usuário salva por mês
  planilhasMensais: {},
  perfis: [
    {
      id: 'perfil-analista-sp',
      localidade: 'São Paulo - SP',
      perfil: 'Analista Sênior TI',
      planilhaInterna: 'planilha-analista',
      ftes: 2.5,
      ativo: true
    },
    {
      id: 'perfil-dev-rj',
      localidade: 'Rio de Janeiro - RJ',
      perfil: 'Desenvolvedor Pleno',
      planilhaInterna: 'planilha-desenvolvedor',
      ftes: 3.0,
      ativo: true
    },
    {
      id: 'perfil-consultor-sp',
      localidade: 'São Paulo - SP',
      perfil: 'Consultor Especialista',
      planilhaInterna: 'planilha-consultor',
      ftes: 1.0,
      ativo: true
    },
    {
      id: 'perfil-dev-mg',
      localidade: 'Belo Horizonte - MG',
      perfil: 'Desenvolvedor Pleno',
      planilhaInterna: 'planilha-desenvolvedor',
      ftes: 2.0,
      ativo: false
    }
  ]
};

export const initialAppState: AppState = {
  empresas: [initialEmpresa],
  empresaAtualId: 'empresa-demo',
  variaveisGlobais: initialVariaveisGlobais,
  custosCalculados: {},
  versaoCalculos: 1,
  mesReferencia: new Date().getMonth() + 1,
  anoReferencia: new Date().getFullYear(),
  mesAbsoluto: 1 // Primeiro mês do projeto por padrão
};

// Utility functions for localStorage
export const STORAGE_KEY = 'msp-fte-data';

export function saveToStorage(state: AppState): void {
  unifiedStorage.save<AppState>(STORAGE_KEY, state);
  console.log('💾 MSP-FTE: Estado salvo (IndexedDB + localStorage)');
}

export function loadFromStorage(): AppState | null {
  // Versão síncrona para bootstrap: tentamos localStorage rápido;
  // o MSPApp fará persistências assíncronas após mounted.
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (data) {
      const parsed = JSON.parse(data);
      console.log('📂 MSP-FTE: Estado carregado (localStorage)');
      return parsed;
    }
  } catch {}
  return null;
}

export function getInitialState(): AppState {
  const stored = loadFromStorage();
  
  // Se não há dados armazenados, retornar estado inicial
  if (!stored) {
    return initialAppState;
  }
  
  // Validar se o estado armazenado é válido
  if (!stored.empresas || !Array.isArray(stored.empresas) || stored.empresas.length === 0) {
    console.log('🔄 Estado armazenado inválido (sem empresas), usando estado inicial');
    return initialAppState;
  }
  
  // Validar se a empresa atual existe
  const empresaAtualExiste = stored.empresas.some(e => e.id === stored.empresaAtualId);
  if (!empresaAtualExiste) {
    console.log(`🔄 Empresa atual inválida (${stored.empresaAtualId}), corrigindo para primeira disponível`);
    return {
      ...stored,
      empresaAtualId: stored.empresas[0].id
    };
  }
  
  // Migrar dados de faturamento e despesas das variáveis globais para a empresa atual
  const empresaAtual = stored.empresas.find(e => e.id === stored.empresaAtualId);
  if (empresaAtual) {
    // Migrar despesas mensais se existirem nas variáveis globais
    if (stored.variaveisGlobais.despesasMensais && stored.variaveisGlobais.despesasMensais.length > 0) {
      console.log('🔄 Migrando: Movendo despesasMensais das variáveis globais para a empresa atual');
      empresaAtual.despesasMensais = stored.variaveisGlobais.despesasMensais;
      // Remover das variáveis globais
      delete stored.variaveisGlobais.despesasMensais;
    } else if (!empresaAtual.despesasMensais) {
      empresaAtual.despesasMensais = [];
    }

    // Migrar faturamento mensal se existir nas variáveis globais
    if (stored.variaveisGlobais.faturamentoMensal && stored.variaveisGlobais.faturamentoMensal.length > 0) {
      console.log('🔄 Migrando: Movendo faturamentoMensal das variáveis globais para a empresa atual');
      empresaAtual.faturamentoMensal = stored.variaveisGlobais.faturamentoMensal;
      // Remover das variáveis globais
      delete stored.variaveisGlobais.faturamentoMensal;
    } else if (!empresaAtual.faturamentoMensal) {
      empresaAtual.faturamentoMensal = [];
    }
  }
  
  return stored;
}

export function clearAllData(): void {
  unifiedStorage.clear();
  console.log('🗑️ MSP-FTE: Todos os dados foram limpos');
}

export function resetToInitialState(): AppState {
  clearAllData();
  return initialAppState;
}

/**
 * Migra dados de backup para garantir compatibilidade com versões anteriores
 */
export function migrateBackupData(data: any): any {
  if (!data) return data;
  
  // Migrar AppState
  if (data.appState) {
    // Garantir que o AppState tenha todos os campos obrigatórios
    if (!data.appState.empresas) {
      data.appState.empresas = [];
    }
    if (!data.appState.variaveisGlobais) {
      data.appState.variaveisGlobais = getInitialState().variaveisGlobais;
    }
    if (!data.appState.custosCalculados) {
      data.appState.custosCalculados = {};
    }
    if (typeof data.appState.versaoCalculos !== 'number') {
      data.appState.versaoCalculos = 1;
    }
    if (!data.appState.anoReferencia) {
      data.appState.anoReferencia = data.appState.variaveisGlobais.anoReferencia || new Date().getFullYear();
    }

    // Garantir que cada empresa tenha os arrays de dados e campos obrigatórios
    if (Array.isArray(data.appState.empresas)) {
      data.appState.empresas.forEach((empresa: any) => {
        if (!empresa.id) {
          empresa.id = `empresa_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        }
        if (!empresa.nome) {
          empresa.nome = 'Empresa Sem Nome';
        }
        if (!empresa.planilhasInternas) {
          empresa.planilhasInternas = {};
        }
        if (!empresa.perfis) {
          empresa.perfis = [];
        }
        if (!empresa.despesasMensais) {
          empresa.despesasMensais = [];
        }
        if (!empresa.faturamentoMensal) {
          empresa.faturamentoMensal = [];
        }
        if (!empresa.planilhasMensais) {
          empresa.planilhasMensais = {};
        }
        if (!empresa.perfisAtivosMensais) {
          empresa.perfisAtivosMensais = {};
        }
      });
    }

    // Migrar dados das variáveis globais para a empresa atual (se existirem)
    if (data.appState.variaveisGlobais) {
      const empresaAtual = data.appState.empresas?.find((e: any) => e.id === data.appState.empresaAtualId);
      if (empresaAtual) {
        if (data.appState.variaveisGlobais.despesasMensais && data.appState.variaveisGlobais.despesasMensais.length > 0) {
          empresaAtual.despesasMensais = data.appState.variaveisGlobais.despesasMensais;
          delete data.appState.variaveisGlobais.despesasMensais;
        }
        if (data.appState.variaveisGlobais.faturamentoMensal && data.appState.variaveisGlobais.faturamentoMensal.length > 0) {
          empresaAtual.faturamentoMensal = data.appState.variaveisGlobais.faturamentoMensal;
          delete data.appState.variaveisGlobais.faturamentoMensal;
        }
      }
    }
  }
  
  // Migrar dados de empresa individual (formato antigo)
  if (data.variaveisGlobais) {
    if (!data.variaveisGlobais.despesasMensais) {
      data.variaveisGlobais.despesasMensais = [];
    }
    if (!data.variaveisGlobais.faturamentoMensal) {
      data.variaveisGlobais.faturamentoMensal = [];
    }
  }
  
  return data;
}