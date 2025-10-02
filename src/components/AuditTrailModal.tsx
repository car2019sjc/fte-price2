// Modal de Audit Trail - MSP-FTE Professional
// Visualização de histórico de alterações

import React, { useState, useMemo } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './ui/dialog';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { ScrollArea } from './ui/scroll-area';
import { Separator } from './ui/separator';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { 
  History, 
  FileText, 
  Users, 
  Settings,
  Download,
  Trash2,
  Search,
  Calendar,
  TrendingUp,
  Building
} from 'lucide-react';
import {
  auditTrail,
  formatAuditAction,
  formatEntityType,
  formatTimestamp,
  AuditEntry
} from '../utils/auditTrail';

interface AuditTrailModalProps {
  open: boolean;
  onClose: () => void;
}

export const AuditTrailModal: React.FC<AuditTrailModalProps> = ({ open, onClose }) => {
  console.log('🚀 AuditTrailModal: Componente renderizado, open:', open);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [filterEntityType, setFilterEntityType] = useState<string>('all');
  const [filterAction, setFilterAction] = useState<string>('all');
  const [filterDays, setFilterDays] = useState<string>('30');

  // Obter estatísticas
  const stats = useMemo(() => {
    console.log('🔍 AuditTrailModal: Obtendo estatísticas...');
    const statsResult = auditTrail.getStatistics();
    console.log('📊 AuditTrailModal: Estatísticas obtidas:', statsResult);
    return statsResult;
  }, []);

  // Filtrar entradas
  const filteredEntries = useMemo(() => {
    console.log('🔍 AuditTrailModal: Filtrando entradas...');
    let entries = auditTrail.getAll();
    console.log('📋 AuditTrailModal: Total de entradas:', entries.length);

    // Filtro por período
    if (filterDays !== 'all') {
      const days = parseInt(filterDays);
      const cutoff = Date.now() - (days * 24 * 60 * 60 * 1000);
      entries = entries.filter(e => e.timestamp >= cutoff);
    }

    // Filtro por tipo de entidade
    if (filterEntityType !== 'all') {
      entries = entries.filter(e => e.entityType === filterEntityType);
    }

    // Filtro por ação
    if (filterAction !== 'all') {
      entries = entries.filter(e => e.action === filterAction);
    }

    // Busca por texto
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      entries = entries.filter(e =>
        e.entityName.toLowerCase().includes(query) ||
        e.entityId.toLowerCase().includes(query) ||
        formatAuditAction(e.action).toLowerCase().includes(query) ||
        formatEntityType(e.entityType).toLowerCase().includes(query)
      );
    }

    console.log('✅ AuditTrailModal: Entradas filtradas:', entries.length);
    return entries;
  }, [filterEntityType, filterAction, filterDays, searchQuery]);

  // Ícone por tipo de entidade
  const getEntityIcon = (entityType: AuditEntry['entityType']) => {
    switch (entityType) {
      case 'planilha': return <FileText className="h-4 w-4" />;
      case 'perfil': return <Users className="h-4 w-4" />;
      case 'empresa': return <Building className="h-4 w-4" />;
      case 'variaveis': return <Settings className="h-4 w-4" />;
      case 'backup': return <Download className="h-4 w-4" />;
      default: return <History className="h-4 w-4" />;
    }
  };

  // Cor por ação
  const getActionColor = (action: string): string => {
    switch (action) {
      case 'create': return 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300';
      case 'update': return 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300';
      case 'delete': return 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300';
      case 'activate': return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300';
      case 'deactivate': return 'bg-orange-100 text-orange-700 dark:bg-orange-900 dark:text-orange-300';
      case 'clone': return 'bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300';
      case 'export': return 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900 dark:text-indigo-300';
      case 'import': return 'bg-pink-100 text-pink-700 dark:bg-pink-900 dark:text-pink-300';
      default: return 'bg-gray-100 text-gray-700 dark:bg-gray-900 dark:text-gray-300';
    }
  };

  // Exportar histórico
  const handleExport = () => {
    const data = auditTrail.export();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `audit-trail-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Limpar histórico
  const handleClear = () => {
    if (window.confirm('Deseja realmente limpar todo o histórico? Esta ação não pode ser desfeita.')) {
      auditTrail.clear();
      onClose();
    }
  };

  // Limpar entradas antigas
  const handleClearOld = () => {
    if (window.confirm('Deseja limpar entradas com mais de 90 dias?')) {
      auditTrail.clearOldEntries(90);
      // Forçar atualização
      setFilterDays(filterDays === '30' ? '31' : '30');
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-2xl">
            <History className="h-6 w-6" />
            Histórico de Alterações (Audit Trail)
          </DialogTitle>
          <DialogDescription>
            Rastreamento completo de todas as alterações no sistema
          </DialogDescription>
        </DialogHeader>

        {/* Estatísticas */}
        <div className="grid grid-cols-4 gap-4 mb-4">
          <Card>
            <CardContent className="pt-6">
              <div className="text-2xl font-bold">{stats.totalEntries}</div>
              <p className="text-xs text-muted-foreground">Total de Registros</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-2xl font-bold text-green-600">
                {stats.byAction['create'] || 0}
              </div>
              <p className="text-xs text-muted-foreground">Criações</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-2xl font-bold text-blue-600">
                {stats.byAction['update'] || 0}
              </div>
              <p className="text-xs text-muted-foreground">Atualizações</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-2xl font-bold text-red-600">
                {stats.byAction['delete'] || 0}
              </div>
              <p className="text-xs text-muted-foreground">Exclusões</p>
            </CardContent>
          </Card>
        </div>

        {/* Filtros */}
        <div className="grid grid-cols-12 gap-3 mb-4">
          <div className="col-span-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Buscar..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
          </div>

          <div className="col-span-3">
            <Select value={filterEntityType} onValueChange={setFilterEntityType}>
              <SelectTrigger>
                <SelectValue placeholder="Tipo de entidade" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas as entidades</SelectItem>
                <SelectItem value="planilha">Planilhas</SelectItem>
                <SelectItem value="perfil">Perfis</SelectItem>
                <SelectItem value="empresa">Empresas</SelectItem>
                <SelectItem value="variaveis">Variáveis</SelectItem>
                <SelectItem value="backup">Backups</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="col-span-2">
            <Select value={filterAction} onValueChange={setFilterAction}>
              <SelectTrigger>
                <SelectValue placeholder="Ação" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas as ações</SelectItem>
                <SelectItem value="create">Criar</SelectItem>
                <SelectItem value="update">Atualizar</SelectItem>
                <SelectItem value="delete">Excluir</SelectItem>
                <SelectItem value="activate">Ativar</SelectItem>
                <SelectItem value="deactivate">Desativar</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="col-span-2">
            <Select value={filterDays} onValueChange={setFilterDays}>
              <SelectTrigger>
                <SelectValue placeholder="Período" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7">Últimos 7 dias</SelectItem>
                <SelectItem value="30">Últimos 30 dias</SelectItem>
                <SelectItem value="90">Últimos 90 dias</SelectItem>
                <SelectItem value="all">Todo o período</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="col-span-1">
            <Button variant="outline" size="icon" onClick={handleExport} title="Exportar">
              <Download className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Lista de entradas */}
        <ScrollArea className="flex-1">
          <div className="space-y-2 pr-4">
            {filteredEntries.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <History className="h-12 w-12 text-muted-foreground/30 mb-3" />
                <p className="text-sm font-medium text-muted-foreground">
                  Nenhum registro encontrado
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Tente ajustar os filtros de busca
                </p>
              </div>
            ) : (
              filteredEntries.map((entry, index) => (
                <Card key={entry.id} className="hover:bg-accent/50 transition-colors">
                  <CardContent className="p-4">
                    <div className="flex items-start gap-4">
                      {/* Ícone */}
                      <div className="flex-shrink-0 mt-1">
                        <div className="p-2 rounded-lg bg-muted">
                          {getEntityIcon(entry.entityType)}
                        </div>
                      </div>

                      {/* Conteúdo */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <Badge variant="secondary" className={getActionColor(entry.action)}>
                            {formatAuditAction(entry.action)}
                          </Badge>
                          <Badge variant="outline">
                            {formatEntityType(entry.entityType)}
                          </Badge>
                          <span className="text-xs text-muted-foreground ml-auto">
                            {formatTimestamp(entry.timestamp)}
                          </span>
                        </div>

                        <h4 className="font-semibold text-sm mb-1">{entry.entityName}</h4>

                        {entry.changes && entry.changes.length > 0 && (
                          <div className="mt-2 space-y-1">
                            {entry.changes.slice(0, 3).map((change, idx) => (
                              <div key={idx} className="text-xs bg-muted/30 rounded px-2 py-1">
                                <span className="font-medium">{change.field}:</span>{' '}
                                <span className="text-muted-foreground line-through">
                                  {JSON.stringify(change.oldValue)}
                                </span>
                                {' → '}
                                <span className="text-green-600 dark:text-green-400">
                                  {JSON.stringify(change.newValue)}
                                </span>
                              </div>
                            ))}
                            {entry.changes.length > 3 && (
                              <div className="text-xs text-muted-foreground">
                                +{entry.changes.length - 3} alterações
                              </div>
                            )}
                          </div>
                        )}

                        {entry.metadata && Object.keys(entry.metadata).length > 0 && (
                          <div className="mt-2 text-xs text-muted-foreground">
                            {Object.entries(entry.metadata).map(([key, value]) => (
                              <span key={key} className="mr-3">
                                <strong>{key}:</strong> {JSON.stringify(value)}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </ScrollArea>

        {/* Ações */}
        <Separator className="my-4" />
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={handleClearOld}>
              <Trash2 className="h-4 w-4 mr-2" />
              Limpar Antigas (90d+)
            </Button>
            <Button variant="destructive" size="sm" onClick={handleClear}>
              <Trash2 className="h-4 w-4 mr-2" />
              Limpar Tudo
            </Button>
          </div>
          <div className="text-sm text-muted-foreground">
            {filteredEntries.length} de {stats.totalEntries} registros exibidos
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};






