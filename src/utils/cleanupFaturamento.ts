/**
 * Utilitário para limpar dados residuais de faturamento
 * Execute uma vez para remover valores antigos salvos no navegador
 */

import { unifiedStorage } from '../data/storage';
import { STORAGE_KEY } from '../data/initialData';

export function cleanupFaturamentoResidual() {
  console.log('🧹 LIMPEZA: Removendo faturamento residual...');
  
  try {
    // 1. Limpar localStorage
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const data = JSON.parse(stored);
      
      // Limpar faturamento de todas as empresas
      if (data.empresas) {
        data.empresas.forEach((empresa: any) => {
          console.log(`🧹 Limpando faturamento da empresa: ${empresa.nome}`);
          console.log(`📊 Faturamento atual:`, empresa.faturamentoMensal);
          
          // Forçar faturamento vazio
          empresa.faturamentoMensal = [];
        });
      }
      
      // Remover das variáveis globais se existir
      if (data.variaveisGlobais && data.variaveisGlobais.faturamentoMensal) {
        console.log('🧹 Removendo faturamento das variáveis globais');
        delete data.variaveisGlobais.faturamentoMensal;
      }
      
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      console.log('✅ LIMPEZA: localStorage limpo');
    }
    
    // 2. Limpar IndexedDB (será limpo automaticamente na próxima gravação)
    unifiedStorage.clear();
    console.log('✅ LIMPEZA: IndexedDB limpo');
    
    console.log('🎉 LIMPEZA CONCLUÍDA! Recarregue a página para ver o resultado.');
    
    return true;
  } catch (error) {
    console.error('❌ ERRO na limpeza:', error);
    return false;
  }
}

// Para uso no console do navegador
(window as any).cleanupFaturamento = cleanupFaturamentoResidual;

console.log('💡 Para limpar faturamento residual, execute: cleanupFaturamento()');





