// Modal de Busca Global - MSP-FTE Professional
// Busca rápida de planilhas, perfis e funcionalidades

import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Dialog, DialogContent } from './ui/dialog';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { ScrollArea } from './ui/scroll-area';
import { 
  Search, 
  FileText, 
  Users, 
  DollarSign,
  TrendingUp,
  MapPin,
  Calculator,
  ChevronRight
} from 'lucide-react';
import { PlanilhaInterna, Perfil } from '../types';

interface SearchResult {
  type: 'planilha' | 'perfil' | 'acao';
  id: string;
  title: string;
  subtitle?: string;
  icon: React.ReactNode;
  badge?: string;
  action: () => void;
}

interface GlobalSearchModalProps {
  open: boolean;
  onClose: () => void;
  planilhas: Record<string, PlanilhaInterna>;
  perfis: Perfil[];
  onSelectPlanilha?: (key: string, planilha: PlanilhaInterna) => void;
  onSelectPerfil?: (perfil: Perfil) => void;
  onNavigateTab?: (tab: string) => void;
}

export const GlobalSearchModal: React.FC<GlobalSearchModalProps> = ({
  open,
  onClose,
  planilhas,
  perfis,
  onSelectPlanilha,
  onSelectPerfil,
  onNavigateTab
}) => {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  // Resetar estado quando o modal abre
  useEffect(() => {
    if (open) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [open]);

  // Criar lista de resultados baseada na busca
  const results = useMemo<SearchResult[]>(() => {
    const searchTerm = query.toLowerCase().trim();
    
    if (!searchTerm) {
      // Mostrar ações rápidas quando não há busca
      return [
        {
          type: 'acao',
          id: 'nav-planilhas',
          title: 'Ver Planilhas',
          subtitle: 'Abrir aba de planilhas',
          icon: <FileText className="h-4 w-4" />,
          action: () => {
            onNavigateTab?.('planilhas');
            onClose();
          }
        },
        {
          type: 'acao',
          id: 'nav-perfis',
          title: 'Ver Perfis',
          subtitle: 'Abrir aba de perfis',
          icon: <Users className="h-4 w-4" />,
          action: () => {
            onNavigateTab?.('perfis');
            onClose();
          }
        },
        {
          type: 'acao',
          id: 'nav-resumo',
          title: 'Ver Resumo',
          subtitle: 'Abrir aba de resumo executivo',
          icon: <TrendingUp className="h-4 w-4" />,
          action: () => {
            onNavigateTab?.('resumo');
            onClose();
          }
        },
        {
          type: 'acao',
          id: 'nav-variaveis',
          title: 'Configurar Variáveis Globais',
          subtitle: 'Abrir aba de configurações',
          icon: <Calculator className="h-4 w-4" />,
          action: () => {
            onNavigateTab?.('variaveis');
            onClose();
          }
        }
      ];
    }

    const allResults: SearchResult[] = [];

    // Buscar planilhas
    Object.entries(planilhas).forEach(([key, planilha]) => {
      const nomeMatch = planilha.nome?.toLowerCase().includes(searchTerm);
      const tituloMatch = planilha.titulo?.toLowerCase().includes(searchTerm);
      const localidadeMatch = planilha.localidadePadrao?.toLowerCase().includes(searchTerm);
      const salarioMatch = planilha.salarioBase?.toString().includes(searchTerm);

      if (nomeMatch || tituloMatch || localidadeMatch || salarioMatch) {
        allResults.push({
          type: 'planilha',
          id: key,
          title: planilha.nome || 'Sem nome',
          subtitle: planilha.localidadePadrao || 'Sem localidade',
          icon: <FileText className="h-4 w-4 text-blue-600" />,
          badge: `R$ ${planilha.salarioBase?.toLocaleString('pt-BR', { minimumFractionDigits: 2 }) || '0,00'}`,
          action: () => {
            onSelectPlanilha?.(key, planilha);
            onClose();
          }
        });
      }
    });

    // Buscar perfis
    perfis.forEach(perfil => {
      const nomeMatch = perfil.perfil?.toLowerCase().includes(searchTerm);
      const localidadeMatch = perfil.localidade?.toLowerCase().includes(searchTerm);
      const planilhaMatch = perfil.planilhaInterna?.toLowerCase().includes(searchTerm);
      const ftesMatch = perfil.ftes?.toString().includes(searchTerm);

      if (nomeMatch || localidadeMatch || planilhaMatch || ftesMatch) {
        const planilhaNome = planilhas[perfil.planilhaInterna]?.nome || perfil.planilhaInterna;
        
        allResults.push({
          type: 'perfil',
          id: perfil.id,
          title: perfil.perfil || 'Sem nome',
          subtitle: `${perfil.localidade} • ${planilhaNome}`,
          icon: <Users className="h-4 w-4 text-green-600" />,
          badge: `${perfil.ftes} FTE${perfil.ftes !== 1 ? 's' : ''}`,
          action: () => {
            onSelectPerfil?.(perfil);
            onClose();
          }
        });
      }
    });

    // Ordenar resultados: planilhas primeiro, depois perfis
    allResults.sort((a, b) => {
      if (a.type === 'planilha' && b.type !== 'planilha') return -1;
      if (a.type !== 'planilha' && b.type === 'planilha') return 1;
      return 0;
    });

    return allResults;
  }, [query, planilhas, perfis, onSelectPlanilha, onSelectPerfil, onNavigateTab, onClose]);

  // Navegação por teclado
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!open) return;

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex(prev => Math.min(prev + 1, results.length - 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex(prev => Math.max(prev - 1, 0));
      } else if (e.key === 'Enter' && results[selectedIndex]) {
        e.preventDefault();
        results[selectedIndex].action();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, results, selectedIndex, onClose]);

  // Auto-scroll para resultado selecionado
  useEffect(() => {
    if (resultsRef.current) {
      const selectedElement = resultsRef.current.querySelector(`[data-index="${selectedIndex}"]`);
      selectedElement?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  }, [selectedIndex]);

  // Resetar índice selecionado quando query muda
  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  const getTypeLabel = (type: SearchResult['type']): string => {
    switch (type) {
      case 'planilha': return 'Planilha';
      case 'perfil': return 'Perfil';
      case 'acao': return 'Ação';
      default: return '';
    }
  };

  const getTypeColor = (type: SearchResult['type']): string => {
    switch (type) {
      case 'planilha': return 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300';
      case 'perfil': return 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300';
      case 'acao': return 'bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300';
      default: return 'bg-gray-100 text-gray-700 dark:bg-gray-900 dark:text-gray-300';
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl p-0 gap-0 overflow-hidden">
        {/* Campo de busca */}
        <div className="flex items-center gap-3 px-4 py-3 border-b">
          <Search className="h-5 w-5 text-muted-foreground flex-shrink-0" />
          <Input
            ref={inputRef}
            type="text"
            placeholder="Buscar planilhas, perfis ou ações..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="border-0 focus-visible:ring-0 focus-visible:ring-offset-0 p-0 h-auto text-base"
          />
          <Badge variant="outline" className="flex-shrink-0">
            {results.length}
          </Badge>
        </div>

        {/* Resultados */}
        <ScrollArea className="max-h-[500px]">
          <div ref={resultsRef} className="py-2">
            {results.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
                <Search className="h-12 w-12 text-muted-foreground/30 mb-3" />
                <p className="text-sm font-medium text-muted-foreground">
                  {query ? 'Nenhum resultado encontrado' : 'Digite para buscar'}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  {query ? 'Tente buscar por nome, localidade ou valor' : 'Planilhas, perfis ou ações'}
                </p>
              </div>
            ) : (
              results.map((result, index) => (
                <button
                  key={result.id}
                  data-index={index}
                  onClick={result.action}
                  className={`
                    w-full flex items-center gap-3 px-4 py-3 text-left transition-colors
                    ${index === selectedIndex ? 'bg-accent' : 'hover:bg-accent/50'}
                  `}
                >
                  {/* Ícone */}
                  <div className="flex-shrink-0">
                    {result.icon}
                  </div>

                  {/* Conteúdo */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="font-medium text-sm truncate">
                        {result.title}
                      </span>
                      <Badge variant="secondary" className={`text-xs ${getTypeColor(result.type)}`}>
                        {getTypeLabel(result.type)}
                      </Badge>
                    </div>
                    {result.subtitle && (
                      <p className="text-xs text-muted-foreground truncate">
                        {result.subtitle}
                      </p>
                    )}
                  </div>

                  {/* Badge ou seta */}
                  <div className="flex-shrink-0">
                    {result.badge ? (
                      <Badge variant="outline" className="font-mono text-xs">
                        {result.badge}
                      </Badge>
                    ) : (
                      <ChevronRight className="h-4 w-4 text-muted-foreground" />
                    )}
                  </div>
                </button>
              ))
            )}
          </div>
        </ScrollArea>

        {/* Footer com dicas */}
        <div className="flex items-center justify-between px-4 py-2 border-t bg-muted/30 text-xs text-muted-foreground">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              <Badge variant="outline" className="px-1.5 py-0.5">↑</Badge>
              <Badge variant="outline" className="px-1.5 py-0.5">↓</Badge>
              Navegar
            </span>
            <span className="flex items-center gap-1">
              <Badge variant="outline" className="px-1.5 py-0.5">Enter</Badge>
              Selecionar
            </span>
          </div>
          <span className="flex items-center gap-1">
            <Badge variant="outline" className="px-1.5 py-0.5">Esc</Badge>
            Fechar
          </span>
        </div>
      </DialogContent>
    </Dialog>
  );
};

