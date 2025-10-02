// Sistema de Audit Trail - MSP-FTE Professional
// Rastreamento de alterações críticas no sistema

export interface AuditEntry {
  id: string;
  timestamp: number;
  action: AuditAction;
  entityType: 'planilha' | 'perfil' | 'empresa' | 'variaveis' | 'backup';
  entityId: string;
  entityName: string;
  changes?: AuditChange[];
  userId?: string;
  metadata?: Record<string, any>;
}

export type AuditAction =
  | 'create'
  | 'update'
  | 'delete'
  | 'activate'
  | 'deactivate'
  | 'clone'
  | 'export'
  | 'import'
  | 'calculate';

export interface AuditChange {
  field: string;
  oldValue: any;
  newValue: any;
}

const STORAGE_KEY = 'msp-audit-trail';
const MAX_ENTRIES = 1000; // Limitar histórico para evitar uso excessivo de memória

class AuditTrailManager {
  private entries: AuditEntry[] = [];

  constructor() {
    this.load();
  }

  /**
   * Registra uma nova entrada no audit trail
   */
  log(params: {
    action: AuditAction;
    entityType: AuditEntry['entityType'];
    entityId: string;
    entityName: string;
    changes?: AuditChange[];
    metadata?: Record<string, any>;
  }): void {
    const entry: AuditEntry = {
      id: `audit-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      timestamp: Date.now(),
      action: params.action,
      entityType: params.entityType,
      entityId: params.entityId,
      entityName: params.entityName,
      changes: params.changes,
      metadata: params.metadata
    };

    this.entries.unshift(entry); // Adiciona no início (mais recente primeiro)

    // Limitar número de entradas
    if (this.entries.length > MAX_ENTRIES) {
      this.entries = this.entries.slice(0, MAX_ENTRIES);
    }

    this.save();

    // Log no console para debugging
    console.log('📝 Audit Trail:', {
      action: params.action,
      entity: `${params.entityType}:${params.entityName}`,
      changes: params.changes?.length || 0
    });
  }

  /**
   * Busca entradas do audit trail com filtros
   */
  search(filters?: {
    entityType?: AuditEntry['entityType'];
    entityId?: string;
    action?: AuditAction;
    startDate?: Date;
    endDate?: Date;
    limit?: number;
  }): AuditEntry[] {
    let filtered = this.entries;

    if (filters) {
      if (filters.entityType) {
        filtered = filtered.filter(e => e.entityType === filters.entityType);
      }
      if (filters.entityId) {
        filtered = filtered.filter(e => e.entityId === filters.entityId);
      }
      if (filters.action) {
        filtered = filtered.filter(e => e.action === filters.action);
      }
      if (filters.startDate) {
        const startTime = filters.startDate.getTime();
        filtered = filtered.filter(e => e.timestamp >= startTime);
      }
      if (filters.endDate) {
        const endTime = filters.endDate.getTime();
        filtered = filtered.filter(e => e.timestamp <= endTime);
      }
      if (filters.limit && filters.limit > 0) {
        filtered = filtered.slice(0, filters.limit);
      }
    }

    return filtered;
  }

  /**
   * Obtém todas as entradas
   */
  getAll(): AuditEntry[] {
    return this.entries;
  }

  /**
   * Obtém estatísticas do audit trail
   */
  getStatistics(): {
    totalEntries: number;
    byAction: Record<string, number>;
    byEntityType: Record<string, number>;
    oldestEntry?: Date;
    newestEntry?: Date;
  } {
    const byAction: Record<string, number> = {};
    const byEntityType: Record<string, number> = {};

    this.entries.forEach(entry => {
      // Contar por ação
      byAction[entry.action] = (byAction[entry.action] || 0) + 1;
      
      // Contar por tipo de entidade
      byEntityType[entry.entityType] = (byEntityType[entry.entityType] || 0) + 1;
    });

    const timestamps = this.entries.map(e => e.timestamp);
    const oldestEntry = timestamps.length > 0 ? new Date(Math.min(...timestamps)) : undefined;
    const newestEntry = timestamps.length > 0 ? new Date(Math.max(...timestamps)) : undefined;

    return {
      totalEntries: this.entries.length,
      byAction,
      byEntityType,
      oldestEntry,
      newestEntry
    };
  }

  /**
   * Limpa todo o histórico
   */
  clear(): void {
    this.entries = [];
    this.save();
    console.log('🗑️ Audit Trail limpo');
  }

  /**
   * Limpa entradas antigas (mais velhas que X dias)
   */
  clearOldEntries(daysToKeep: number = 90): void {
    const cutoffTime = Date.now() - (daysToKeep * 24 * 60 * 60 * 1000);
    const before = this.entries.length;
    
    this.entries = this.entries.filter(e => e.timestamp >= cutoffTime);
    
    const removed = before - this.entries.length;
    this.save();
    
    console.log(`🗑️ Audit Trail: ${removed} entradas antigas removidas`);
  }

  /**
   * Exporta audit trail para JSON
   */
  export(): string {
    return JSON.stringify({
      version: '1.0',
      exportDate: new Date().toISOString(),
      entries: this.entries
    }, null, 2);
  }

  /**
   * Importa audit trail de JSON
   */
  import(jsonData: string): boolean {
    try {
      const data = JSON.parse(jsonData);
      
      if (data.entries && Array.isArray(data.entries)) {
        this.entries = data.entries;
        this.save();
        console.log(`📥 Audit Trail importado: ${this.entries.length} entradas`);
        return true;
      }
      
      return false;
    } catch (error) {
      console.error('❌ Erro ao importar audit trail:', error);
      return false;
    }
  }

  /**
   * Salva no localStorage
   */
  private save(): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.entries));
    } catch (error) {
      console.error('❌ Erro ao salvar audit trail:', error);
    }
  }

  /**
   * Carrega do localStorage
   */
  private load(): void {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      if (data) {
        this.entries = JSON.parse(data);
        console.log(`📂 Audit Trail carregado: ${this.entries.length} entradas`);
      }
    } catch (error) {
      console.error('❌ Erro ao carregar audit trail:', error);
      this.entries = [];
    }
  }
}

// Exportar instância singleton
export const auditTrail = new AuditTrailManager();

// Helpers para logging comum

export function logPlanilhaCreated(key: string, nome: string): void {
  auditTrail.log({
    action: 'create',
    entityType: 'planilha',
    entityId: key,
    entityName: nome
  });
}

export function logPlanilhaUpdated(
  key: string,
  nome: string,
  changes: AuditChange[]
): void {
  auditTrail.log({
    action: 'update',
    entityType: 'planilha',
    entityId: key,
    entityName: nome,
    changes
  });
}

export function logPlanilhaDeleted(key: string, nome: string): void {
  auditTrail.log({
    action: 'delete',
    entityType: 'planilha',
    entityId: key,
    entityName: nome
  });
}

export function logPerfilCreated(id: string, nome: string): void {
  auditTrail.log({
    action: 'create',
    entityType: 'perfil',
    entityId: id,
    entityName: nome
  });
}

export function logPerfilUpdated(
  id: string,
  nome: string,
  changes: AuditChange[]
): void {
  auditTrail.log({
    action: 'update',
    entityType: 'perfil',
    entityId: id,
    entityName: nome,
    changes
  });
}

export function logPerfilActivated(id: string, nome: string): void {
  auditTrail.log({
    action: 'activate',
    entityType: 'perfil',
    entityId: id,
    entityName: nome
  });
}

export function logPerfilDeactivated(id: string, nome: string): void {
  auditTrail.log({
    action: 'deactivate',
    entityType: 'perfil',
    entityId: id,
    entityName: nome
  });
}

export function logBackupCreated(type: 'global' | 'empresa', name: string): void {
  auditTrail.log({
    action: 'export',
    entityType: 'backup',
    entityId: `backup-${Date.now()}`,
    entityName: `Backup ${type}`,
    metadata: { type, name }
  });
}

export function logBackupRestored(type: 'global' | 'empresa', name: string): void {
  auditTrail.log({
    action: 'import',
    entityType: 'backup',
    entityId: `restore-${Date.now()}`,
    entityName: `Restore ${type}`,
    metadata: { type, name }
  });
}

export function logCalculationForced(): void {
  auditTrail.log({
    action: 'calculate',
    entityType: 'variaveis',
    entityId: 'global',
    entityName: 'Recálculo forçado'
  });
}

// Helper para detectar mudanças entre dois objetos
export function detectChanges<T extends Record<string, any>>(
  oldObj: T,
  newObj: T,
  fieldsToTrack?: (keyof T)[]
): AuditChange[] {
  const changes: AuditChange[] = [];
  
  const keys = fieldsToTrack || Object.keys(newObj) as (keyof T)[];
  
  keys.forEach(key => {
    const oldValue = oldObj[key];
    const newValue = newObj[key];
    
    // Comparação simples (para objetos complexos, considere deep comparison)
    if (JSON.stringify(oldValue) !== JSON.stringify(newValue)) {
      changes.push({
        field: String(key),
        oldValue,
        newValue
      });
    }
  });
  
  return changes;
}

// Formatadores para exibição

export function formatAuditAction(action: AuditAction): string {
  const labels: Record<AuditAction, string> = {
    create: 'Criado',
    update: 'Atualizado',
    delete: 'Excluído',
    activate: 'Ativado',
    deactivate: 'Desativado',
    clone: 'Clonado',
    export: 'Exportado',
    import: 'Importado',
    calculate: 'Recalculado'
  };
  
  return labels[action] || action;
}

export function formatEntityType(entityType: AuditEntry['entityType']): string {
  const labels: Record<AuditEntry['entityType'], string> = {
    planilha: 'Planilha',
    perfil: 'Perfil',
    empresa: 'Empresa',
    variaveis: 'Variáveis Globais',
    backup: 'Backup'
  };
  
  return labels[entityType] || entityType;
}

export function formatTimestamp(timestamp: number): string {
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  }).format(new Date(timestamp));
}

