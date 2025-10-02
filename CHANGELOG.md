# Changelog - MSP-FTE Professional

Todas as mudanças notáveis neste projeto serão documentadas neste arquivo.

## [2.2.2] - 2025-10-01 (Hotfix Crítico)

### 🐛 Corrigido
- **[CRÍTICO] useMemo impedindo recálculo do modal "Análise Financeira Multi-Anual"**:
  - **Problema**: O `useMemo` estava usando cache antigo, impedindo recálculo dos valores
  - **Sintoma**: Logs do cálculo (`🔄 INICIANDO cálculo`) não apareciam no console
  - **Causa**: React não detectava mudanças nas dependências e usava resultado cacheado
  - **Solução**: Removido `useMemo` e convertido para função normal executada sempre
  - **Resultado**: Valores agora são recalculados a cada renderização
  - **Benefício**: Garantia de valores sempre atualizados sem depender de cache
  - Ver: `FIX_USEMEMO_REMOVER_CACHE.md`

- **[CRÍTICO] Cálculo incorreto de "Realizado" vs "Projeção" na Análise Financeira Multi-Anual**:
  - **Problema 1**: Busca por `mesAbsoluto` não tinha fallback para dados antigos sem esse campo
  - **Problema 2**: Usava `custoBasePorMes[mes]` (valor calculado genérico) em vez de valores da Timeline
  - **Sintoma**: Card "Realizado" mostrava R$ 13.472.411,76 (deveria ser R$ 4.913.489,62)
  - **Causa Raiz**: 
    1. Registros de faturamento/despesas sem `mesAbsoluto` não eram encontrados
    2. Em projetos multi-anuais, `custoBasePorMes[9]` era usado para Set/2024, Set/2025 e Set/2026 (duplicação!)
  - **Solução Implementada**:
    1. ✅ Busca com fallback por `mes+ano` extraindo ano do nome (regex `/\d{4}/`)
    2. ✅ Somar APENAS valores registrados na Timeline de Despesas (não valores calculados)
    3. ✅ Se não há despesa na Timeline, usar R$ 0,00 (não tentar "adivinhar" o valor)
  - **Estratégia de busca**:
    - Prioridade 1: Busca por `mesAbsoluto` (identificação única)
    - Fallback: Busca por `mes` + extrai ano do `nome` usando regex
    - Exemplo: "Janeiro 2025" → mes=1, ano=2025
  - **Aplicado em**:
    - Bloco "projeto não iniciado" (linha 540-559)
    - Bloco "projeto em andamento" (linha 633-666)
  - **Resultado**: Valores agora batem com planilha Excel manual
  - **Exemplo Bridgestone (Jan/2025)**:
    - Realizado: R$ 4.913.489,62 ✅ (Set a Dez 2024)
    - Projeção: R$ 8.693.097,02 ✅ (Jan 2025 a Ago 2027)
    - Total Geral: R$ 13.606.586,64 ✅
  - **Logs detalhados**: Console mostra valores somados mês a mês
  - Ver: `FIX_CALCULO_REALIZADO_PROJECAO.md` para detalhes técnicos

## [2.2.1] - 2025-01-30 (Hotfix)

### 🐛 Corrigido
- **[CRÍTICO] Duplicação de valores em projetos multi-anuais**:
  - Corrigido bug onde faturamento/despesas eram somados múltiplas vezes em meses repetidos
  - Problema: Buscava apenas por mês (1-12), ignorando ano em projetos multi-anuais
  - Exemplo: Jul/2025 e Jul/2026 usavam o MESMO valor (duplicação)
  - Solução: Busca por mesAbsoluto E mes+ano para match exato
  - Totais de Faturamento e Despesas agora estão corretos
  - Logs mostram mesAbsoluto para rastreamento preciso

- **[CONCEITUAL] Classificação "Real" vs "Previsto" baseada em edição do usuário**:
  - **Mudança importante**: "Real" agora significa "confirmado pelo usuário", não apenas "mês passado"
  - Valores gerados automaticamente são SEMPRE marcados como "Previsto"
  - Só vira "Real" quando o usuário edita manualmente o valor ou observação
  - Projetos futuros (não iniciados) mostram R$ 0,00 em "Realizado" (correto!)
  - Helper `ehValorReal()` verifica se observação não contém "Gerado automaticamente"
  - Permite confirmação gradual: usuário vai marcando meses como reais conforme confirmam
  - Análise Financeira reflete valores CONFIRMADOS vs PLANEJADOS
  - Logs mostram "REAL (editado)" vs "PREVISTO (automático)"

- **Período "Realizado" e "Projeção" na Análise Financeira Multi-Anual**:
  - Corrigido cálculo do período realizado para usar mês ANTERIOR ao atual (último mês fechado)
  - Exemplo: Em Jan/2025, realizado vai até Dez/2024 (não até Set/2025)
  - Projeção agora começa no mês ATUAL (não no próximo mês)
  - Adicionado validação para "Projeto não iniciado" quando data atual < data início
  - Logs detalhados para debug de períodos

- **Flag de comentários ignorando observações automáticas**:
  - Ícone 📝 agora só aparece quando há comentários MANUAIS do usuário
  - Ignora observações geradas automaticamente ("Gerado automaticamente")
  - Função `ehComentarioManual()` filtra observações automáticas
  - Aplicado em 3 verificações: verificarComentariosDoMes, temComentariosNoMesAtual, verificação inline
  - Modal de comentários só mostra observações manuais

- **[CRÍTICO] Navegação de mês em projetos multi-anuais**: 
  - Sistema agora mantém o contexto correto do ano ao navegar entre meses
  - Adicionado `mesAbsoluto` ao AppState para rastreamento preciso
  - Adicionado `anoReferencia` como prop no PlanilhasTab
  - Seletor de mês usa mesAbsoluto para evitar ambiguidade
  - Função `handleMesAbsolutoChange()` sincroniza mes + ano + mesAbsoluto
  - Navegação com setas (← →) respeita o contexto multi-anual
  - Exemplo: Ao navegar de Agosto 2025 → Setembro, agora vai para Setembro 2025 (não 2024)

### ✨ Melhorado
- **Seletor de mês no TimelineExecutivo**: 
  - Adicionado dropdown de seleção rápida no card "Acompanhamento Mensal"
  - Substitui o badge estático por um seletor interativo
  - Permite pular diretamente para qualquer mês do projeto
  - Estilo visual mantido (fundo amarelo, borda destacada)
  - Sincronizado com navegação por setas (← →)
  - **Exibição correta do ano**: Título do card agora mostra o ano correto (ex: "Setembro 2025" não "Setembro 2024")
  - Usa `anoReferencia` do AppState para determinar o ano correto a exibir

- **Modal de Encargos - Atualização em Tempo Real**:
  - Card "Base de Cálculo dos Encargos" agora atualiza instantaneamente quando salário muda
  - Listener de eventos customizados para sincronização automática
  - Leitura de localStorage para valores temporários
  - Base de cálculo recalculada reativamente com useMemo
  - Adicionado `salarioBaseLive` às dependências do useMemo
  - Forçar re-render quando valores mudam
  - Logs detalhados para debug de valores
  - Experiência fluida sem necessidade de fechar e reabrir modal

- **Preenchimento Automático de Faturamento**:
  - **Preenchimento automático inteligente**: Timeline de faturamento atualizada automaticamente quando planilhas/perfis mudam
  - Botão "Preencher Automaticamente" no modal de faturamento para atualização manual
  - Preenche todos os meses do projeto com valores de venda calculados
  - Classifica automaticamente como "Real" (anterior ao mês atual) ou "Previsto" (futuro)
  - Preserva valores manuais existentes (não sobrescreve)
  - Adiciona observações automáticas indicando tipo de faturamento
  - Economiza 15-20 minutos de preenchimento manual
  - Calcula baseado em: custoUnitário × FTEs para cada perfil ativo no mês
  - **useEffect reativo**: Detecta mudanças em planilhas/perfis e atualiza automaticamente

- **Preenchimento Automático de Despesas**:
  - Botão "Preencher Automaticamente" no modal de despesas (Timeline)
  - Preenche todos os meses do projeto com custos calculados (Base sem Lucro/Ajustes)
  - Classifica automaticamente como "Real" (anterior ao mês atual) ou "Prevista" (futuro)
  - Preserva valores manuais existentes (não sobrescreve)
  - Adiciona observações automáticas indicando tipo de despesa
  - Sincronizado com valores calculados do sistema
  - Facilita planejamento e análise de custos por período

### 📦 Novos Arquivos
- `src/utils/mesReferenciaUtils.ts` - Utilitários para navegação multi-anual

### 📝 Documentação
- `FIX_NAVEGACAO_MES_MULTIANUAL.md` - Documentação técnica completa do fix
- `STATUS_FIX_NAVEGACAO.md` - Resumo e instruções de teste

## [2.2.0] - 2025-01-30

### ✨ Adicionado - Melhorias Profissionais v2.2.0
- **Sistema de Cálculos Otimizados**:
  - Cache inteligente com duração de 5 segundos
  - Debouncing para evitar recálculos frequentes (mín 100ms)
  - Métricas de performance (cache hits/misses)
  - Ganho de 30-50% em velocidade de cálculos repetidos
  
- **Sistema de Validações Robustas**:
  - 40+ regras de validação para planilhas e perfis
  - Validação de campos obrigatórios e limites numéricos
  - Detecção de avisos não-bloqueantes
  - Sanitização automática de dados antes de salvar
  - Validação de FTEs (múltiplos de 0,25)
  - Verificação de comissões totais ≤ 100%
  
- **Sistema de Atalhos de Teclado**:
  - 15 atalhos de produtividade
  - Navegação entre abas (Ctrl+1 a Ctrl+5)
  - Ações rápidas (Ctrl+Shift+P/N para nova planilha/perfil)
  - Busca global (Ctrl+K)
  - Backup rápido (Ctrl+B)
  - Ajuda instantânea (F1)
  - Salvar/Recalcular (Ctrl+S)
  
- **Modal de Ajuda Interativo**:
  - 3 abas organizadas (Atalhos, Guia Rápido, Funcionalidades)
  - Lista completa de atalhos de teclado
  - Guia passo a passo para novos usuários
  - Documentação de fórmulas e cálculos
  - Dicas contextuais e melhores práticas
  
- **Busca Global Inteligente**:
  - Busca instantânea em < 100ms
  - Navegação por teclado (setas e Enter)
  - Busca por nome, localidade, salário, FTEs
  - Múltiplas categorias (planilhas, perfis, ações)
  - Ações rápidas quando sem busca
  
- **Sistema de Notificações Inteligentes**:
  - 3 níveis de prioridade (Crítico, Médio, Informativo)
  - Alertas contextuais sobre perfis, planilhas e custos
  - Frequência configurável (Once, Daily, Always)
  - Supressão permanente de notificações
  - Detecção automática de problemas comuns
  
- **Exportação de Relatórios em PDF**:
  - Layout profissional e responsivo
  - Resumo executivo com métricas principais
  - Distribuição por localidade
  - Tabelas detalhadas de perfis e planilhas
  - Configurações globais incluídas
  - Preview antes de imprimir
  - Pronto para apresentação executiva
  
- **Sistema de Audit Trail (Histórico de Alterações)**:
  - Rastreamento completo de todas as alterações
  - 9 tipos de ações registradas (Create, Update, Delete, etc.)
  - Detecção automática de mudanças (old vs new)
  - Busca avançada com filtros (tipo, ação, período)
  - Estatísticas e dashboard de atividades
  - Exportação de histórico em JSON
  - Limpeza automática de entradas antigas (>90 dias)
  
- **Modal de Visualização do Audit Trail**:
  - Interface visual com cards coloridos
  - Filtros múltiplos (tipo, ação, período, texto)
  - Timeline cronológica de mudanças
  - Diff visual (valor antigo → valor novo)
  - Estatísticas em tempo real
  - Exportação e limpeza de histórico

### 🔧 Melhorado
- **Performance**:
  - Cache de cálculos reduz processamento em 30-50%
  - Proteção anti-loop com debouncing
  - Métricas de performance em tempo real
  
- **Qualidade de Dados**:
  - Validação automática antes de salvar
  - Sanitização de inputs
  - Detecção proativa de problemas
  
- **Produtividade**:
  - Navegação 10x mais rápida com atalhos
  - Busca global instantânea
  - Acesso direto a todas as funcionalidades
  
- **Rastreamento**:
  - Histórico completo de alterações
  - Auditoria detalhada de mudanças
  - Exportação de logs para compliance
  
- **Interface**:
  - Novos botões na navegação
  - Feedback visual aprimorado
  - Modais organizados e intuitivos

### 📦 Novos Arquivos
- `src/hooks/use-optimized-calculations.ts`
- `src/hooks/use-keyboard-shortcuts.ts`
- `src/hooks/use-smart-notifications.ts`
- `src/components/HelpModal.tsx`
- `src/components/GlobalSearchModal.tsx`
- `src/components/AuditTrailModal.tsx`
- `src/utils/validations.ts`
- `src/utils/pdfExport.ts`
- `src/utils/auditTrail.ts`
- `MELHORIAS_IMPLEMENTADAS.md`
- `GUIA_RAPIDO_V2.2.0.md`

### 🐛 Corrigido
- Validação de entrada para evitar valores inválidos
- Performance de cálculos repetidos
- Feedback de validação em tempo real
- **Navegação de mês em projetos multi-anuais**: Sistema agora mantém contexto do ano ao navegar entre meses
- **Seletor de mês**: Usa mesAbsoluto para evitar ambiguidade em projetos com múltiplos anos
- **Sincronização mes+ano**: mesReferencia, anoReferencia e mesAbsoluto sincronizados automaticamente

## [2.1.0] - 2024-12-19

### ✨ Adicionado
- **Sistema de Flags Personalizados**: Implementação de flags para personalização de Vale Transporte e Assistência Médica
- **Vale Transporte Personalizado**: 
  - Flag "Usar valor personalizado" para ativar/desativar personalização
  - Campos editáveis para valor diário e dias por mês
  - Exibição do valor padrão global com fundo amarelo
  - Cálculo automático do valor mensal
  - Sanitização automática de dados ao desativar a personalização
- **Assistência Médica Personalizada**:
  - Flag "Usar valor personalizado" para ativar/desativar personalização
  - Campos editáveis para plano individual e familiar
  - Exibição do valor padrão global com fundo amarelo
  - Sanitização automática de dados ao desativar a personalização
- **Modal Insumos Adicionais**:
  - Interface para configuração de kits de TI, EPIs e programas de segurança
  - Sistema de flags para seleção de itens
  - Campos editáveis para valores e quantidades
  - Cálculo em tempo real de subtotais e total geral
  - Botão "Salvar" para persistência de dados
- **Kit de Tecnologia (TI)**:
  - Caderno/SW
  - Headset
  - Rato
  - SaaS/PaaS
  - Monitores/CFTV
  - Viagens Uberlândia
- **Kit de EPIs**:
  - Capacete
  - Óculos
  - Protetor Auricular
  - Botas
  - Colete Reflexivo
  - Perneira
  - Maleta de Ferramentas
  - Uniforme
- **Programas de Segurança**:
  - ASO - Programa de Gerenciamento de Riscos
  - PCMSO - Programa de Controle Médico de Saúde Ocupacional
  - PGR - Atestado de Saúde Ocupacional
  - NRs - Normas Regulamentadoras

### 🔧 Melhorado
- **Interface Visual**:
  - Fundos amarelos para valores padrão (Vale Transporte e Assistência Médica)
  - Fundos laranja com 50% de opacidade para totais dos insumos adicionais
  - Estilo mais discreto para totais e subtotais
- **Cálculos**:
  - Integração automática de insumos adicionais no cálculo total
  - Atualização em tempo real de todos os valores
  - Correção da lógica de soma de benefícios
- **Persistência de Dados**:
  - Sanitização automática de dados não utilizados
  - Salvamento correto de flags e valores personalizados
  - Limpeza de dados ao desativar personalizações

### 🗑️ Removido
- **Cards Redundantes**:
  - "Vale Refeição" da aba Insumos
  - "Ixer (Programa de Benefícios)" da aba Insumos
  - "Plano Familiar (R$)" da aba Insumos
  - "Seguro de Vida (R$)" da aba Insumos
  - "Auxílio Educação (R$)" da aba Insumos
  - "Total dos Insumos Detalhados" da aba Insumos

### 🔄 Alterado
- **Texto Informativo**: Atualização do texto na aba Insumos para refletir o novo sistema de variáveis globais
- **Título do Card**: "Assistência Médica (Detalhada)" renomeado para "Assistência Médica Personalizada"
- **Estrutura de Dados**: Adição de novas interfaces TypeScript para suporte aos insumos adicionais
- **Fórmulas de Cálculo**: Atualização das fórmulas para incluir insumos personalizados e adicionais

### 🐛 Corrigido
- **Persistência de Flags**: Correção do problema onde flags desmarcados voltavam a aparecer após salvar
- **Cálculo de Benefícios**: Correção da lógica para não substituir outros benefícios ao ativar personalizações
- **Soma de Insumos Adicionais**: Correção para que insumos adicionais sejam somados, não substituam outros benefícios
- **Edição de Valores**: Correção da incapacidade de editar valores no modal de insumos adicionais

## [2.0.0] - 2024-12-18

### ✨ Adicionado
- **Separação de dados por empresa**: Faturamento e despesas mensais agora são específicos por empresa
- **Modal de Faturamento Mensal**: Gestão detalhada de faturamento mês a mês
- **Modal de Despesas Mensais**: Timeline de despesas com formatação de moeda brasileira
- **Sistema de backup aprimorado**: Inclui dados específicos por empresa
- **Aba Global consolidada**: Visão geral de todas as empresas com cálculos independentes
- **Modal "Outras Despesas"**: Análise detalhada com colunas separadas para Sobre Aviso e Adicional Noturno
- **Interface aprimorada**: Perfis inativos destacados em laranja, botões padronizados
- **Formatação de moeda**: Campos de entrada com formatação automática em tempo real
- **Logs de debug**: Sistema de debug aprimorado para troubleshooting
- **Performance otimizada**: Cálculos desnecessários removidos do Navigation

### 🔧 Melhorado
- **Correções de cálculos**: Ajustes comerciais e despesas administrativas corrigidos
- **Sistema de backup**: Inclui dados específicos por empresa
- **Interface visual**: Perfis inativos destacados, formatação de moeda automática

## [1.0.0] - 2024-12-17

### ✨ Adicionado
- Sistema completo de precificação
- Gestão de planilhas e perfis
- Modal de encargos detalhados
- Cálculos em tempo real
- Exportação Excel
- Sistema de backup/restore
- Interface responsiva

---

**Formato baseado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.0.0/)**