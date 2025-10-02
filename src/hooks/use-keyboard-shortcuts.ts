// Hook para atalhos de teclado - MSP-FTE Professional
// Melhora a produtividade com comandos rápidos

import { useEffect, useCallback } from 'react';

export interface KeyboardShortcut {
  key: string;
  ctrl?: boolean;
  alt?: boolean;
  shift?: boolean;
  description: string;
  action: () => void;
  preventDefault?: boolean;
}

export function useKeyboardShortcuts(
  shortcuts: KeyboardShortcut[],
  enabled: boolean = true
) {
  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (!enabled) return;

      // Ignorar se estiver em um input/textarea (exceto alguns atalhos específicos)
      const target = event.target as HTMLElement;
      const isInput = target.tagName === 'INPUT' || 
                     target.tagName === 'TEXTAREA' || 
                     target.contentEditable === 'true';

      for (const shortcut of shortcuts) {
        const keyMatch = event.key.toLowerCase() === shortcut.key.toLowerCase();
        const ctrlMatch = shortcut.ctrl ? (event.ctrlKey || event.metaKey) : !event.ctrlKey && !event.metaKey;
        const altMatch = shortcut.alt ? event.altKey : !event.altKey;
        const shiftMatch = shortcut.shift ? event.shiftKey : !event.shiftKey;

        if (keyMatch && ctrlMatch && altMatch && shiftMatch) {
          // Alguns atalhos funcionam mesmo em inputs
          const allowInInput = shortcut.ctrl || shortcut.alt;
          
          if (!isInput || allowInInput) {
            if (shortcut.preventDefault) {
              event.preventDefault();
            }
            shortcut.action();
            return;
          }
        }
      }
    },
    [shortcuts, enabled]
  );

  useEffect(() => {
    if (enabled) {
      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    }
  }, [handleKeyDown, enabled]);
}

// Hook específico para atalhos globais da aplicação
export function useGlobalShortcuts(handlers: {
  onNewPlanilha?: () => void;
  onNewPerfil?: () => void;
  onSave?: () => void;
  onSearch?: () => void;
  onBackup?: () => void;
  onHelp?: () => void;
  onRefresh?: () => void;
  onToggleSidebar?: () => void;
  onNavigateTab?: (tab: number) => void;
}) {
  const shortcuts: KeyboardShortcut[] = [
    // Criar nova planilha: Ctrl+Shift+P
    {
      key: 'p',
      ctrl: true,
      shift: true,
      description: 'Nova Planilha',
      action: () => handlers.onNewPlanilha?.(),
      preventDefault: true
    },
    // Criar novo perfil: Ctrl+Shift+N
    {
      key: 'n',
      ctrl: true,
      shift: true,
      description: 'Novo Perfil',
      action: () => handlers.onNewPerfil?.(),
      preventDefault: true
    },
    // Salvar: Ctrl+S
    {
      key: 's',
      ctrl: true,
      description: 'Salvar',
      action: () => handlers.onSave?.(),
      preventDefault: true
    },
    // Busca global: Ctrl+K
    {
      key: 'k',
      ctrl: true,
      description: 'Busca Global',
      action: () => handlers.onSearch?.(),
      preventDefault: true
    },
    // Backup: Ctrl+B
    {
      key: 'b',
      ctrl: true,
      description: 'Abrir Backup',
      action: () => handlers.onBackup?.(),
      preventDefault: true
    },
    // Ajuda: F1
    {
      key: 'F1',
      description: 'Ajuda',
      action: () => handlers.onHelp?.(),
      preventDefault: true
    },
    // Atualizar: F5 (não prevenir default para permitir reload normal se necessário)
    {
      key: 'F5',
      description: 'Atualizar',
      action: () => handlers.onRefresh?.(),
      preventDefault: false
    },
    // Toggle Sidebar: Ctrl+\
    {
      key: '\\',
      ctrl: true,
      description: 'Toggle Sidebar',
      action: () => handlers.onToggleSidebar?.(),
      preventDefault: true
    },
    // Navegação entre abas: Ctrl+1 a Ctrl+5
    ...Array.from({ length: 5 }, (_, i) => ({
      key: String(i + 1),
      ctrl: true,
      description: `Ir para Aba ${i + 1}`,
      action: () => handlers.onNavigateTab?.(i),
      preventDefault: true
    }))
  ];

  useKeyboardShortcuts(shortcuts, true);

  return shortcuts;
}

// Helper para exibir atalhos formatados
export function formatShortcut(shortcut: KeyboardShortcut): string {
  const parts: string[] = [];
  
  if (shortcut.ctrl) parts.push('Ctrl');
  if (shortcut.alt) parts.push('Alt');
  if (shortcut.shift) parts.push('Shift');
  parts.push(shortcut.key.toUpperCase());
  
  return parts.join('+');
}
