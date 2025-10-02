// Hook customizado para otimização de cálculos
// Implementa cache inteligente e debouncing para evitar recálculos desnecessários

import { useMemo, useRef, useCallback } from 'react';
import { Perfil, PlanilhaInterna, VariaveisGlobais, CustoCalculado } from '../types';
import { calcularCustoPerfil } from '../utils/calculations';

interface CacheEntry {
  key: string;
  value: CustoCalculado;
  timestamp: number;
}

const CACHE_DURATION = 5000; // 5 segundos de cache

export function useOptimizedCalculations(
  perfis: Perfil[],
  planilhas: Record<string, PlanilhaInterna>,
  variaveisGlobais: VariaveisGlobais,
  versaoCalculos: number,
  perfisAtivosMensais?: Record<number, Record<string, boolean>>,
  mesReferencia?: number
) {
  const cacheRef = useRef<Map<string, CacheEntry>>(new Map());
  const lastCalculationRef = useRef<number>(0);

  // Gerar chave única para o cache
  const generateCacheKey = useCallback((perfil: Perfil): string => {
    const planilha = planilhas[perfil.planilhaInterna];
    if (!planilha) return `${perfil.id}-invalid`;

    const ativoNoMes = mesReferencia 
      ? (perfisAtivosMensais?.[mesReferencia]?.[perfil.id] ?? perfil.ativo)
      : perfil.ativo;

    return `${perfil.id}-${perfil.ftes}-${planilha.salarioBase}-${planilha.ultimaAtualizacao}-${versaoCalculos}-${ativoNoMes}`;
  }, [planilhas, versaoCalculos, perfisAtivosMensais, mesReferencia]);

  // Limpar cache expirado
  const cleanExpiredCache = useCallback(() => {
    const now = Date.now();
    const entries = Array.from(cacheRef.current.entries());
    
    entries.forEach(([key, entry]) => {
      if (now - entry.timestamp > CACHE_DURATION) {
        cacheRef.current.delete(key);
      }
    });
  }, []);

  // Calcular custos com cache
  const custosCalculados = useMemo(() => {
    const now = Date.now();
    
    // Evitar recálculos muito frequentes (debouncing)
    if (now - lastCalculationRef.current < 100) {
      console.log('⚡ useOptimizedCalculations: Bloqueando recálculo frequente (debouncing)');
      return {};
    }

    lastCalculationRef.current = now;
    cleanExpiredCache();

    console.log(`⚡ useOptimizedCalculations: Calculando custos (versão ${versaoCalculos})`);
    
    const custos: Record<string, CustoCalculado> = {};
    let cacheHits = 0;
    let cacheMisses = 0;

    perfis.forEach(perfil => {
      const ativoNoMes = mesReferencia 
        ? (perfisAtivosMensais?.[mesReferencia]?.[perfil.id] ?? perfil.ativo)
        : perfil.ativo;

      if (!ativoNoMes) return;

      const cacheKey = generateCacheKey(perfil);
      const cached = cacheRef.current.get(cacheKey);

      if (cached && (now - cached.timestamp) < CACHE_DURATION) {
        custos[perfil.id] = cached.value;
        cacheHits++;
        return;
      }

      try {
        const custo = calcularCustoPerfil(perfil, planilhas, variaveisGlobais);
        
        // Armazenar no cache
        cacheRef.current.set(cacheKey, {
          key: cacheKey,
          value: custo,
          timestamp: now
        });

        custos[perfil.id] = custo;
        cacheMisses++;
      } catch (error) {
        console.error(`❌ Erro ao calcular perfil ${perfil.id}:`, error);
      }
    });

    console.log(`⚡ Cache Stats: ${cacheHits} hits, ${cacheMisses} misses (${((cacheHits / (cacheHits + cacheMisses || 1)) * 100).toFixed(1)}% hit rate)`);

    return custos;
  }, [perfis, planilhas, variaveisGlobais, versaoCalculos, perfisAtivosMensais, mesReferencia, generateCacheKey, cleanExpiredCache]);

  // Função para invalidar cache manualmente
  const invalidateCache = useCallback(() => {
    console.log('🗑️ useOptimizedCalculations: Invalidando cache manualmente');
    cacheRef.current.clear();
  }, []);

  return {
    custosCalculados,
    invalidateCache,
    cacheSize: cacheRef.current.size
  };
}

