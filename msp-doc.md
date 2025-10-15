# MSP Price Calculator - Documentação Técnica Completa
## Prompt para Desenvolvimento com Banco de Dados

---

## 1. VISÃO GERAL DO SISTEMA

### 1.1 Propósito
Sistema web para cálculo de custos de recursos humanos em projetos MSP (Managed Service Provider), incluindo encargos trabalhistas, benefícios, impostos e margens comerciais.

### 1.2 Arquitetura Principal
- **Frontend**: React 18 + TypeScript + Tailwind CSS
- **Componentes**: shadcn/ui + componentes customizados
- **Estado**: Context API + useState/useEffect
- **Storage**: IndexedDB + localStorage (será substituído por banco de dados)
- **Cálculos**: Engine próprio com fórmulas trabalhistas brasileiras

---

## 2. ESTRUTURA DE DADOS (SCHEMA DO BANCO)

### 2.1 Tabelas Principais

#### EMPRESAS
```sql
CREATE TABLE empresas (
  id VARCHAR(36) PRIMARY KEY,
  nome VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

#### PLANILHAS_INTERNAS
```sql
CREATE TABLE planilhas_internas (
  id VARCHAR(36) PRIMARY KEY,
  empresa_id VARCHAR(36) NOT NULL,
  nome VARCHAR(255) NOT NULL,
  titulo VARCHAR(255),
  localidade_padrao VARCHAR(100),
  
  -- Remuneração Base
  salario_base DECIMAL(10,2) NOT NULL DEFAULT 0,
  remuneracao_estrategica DECIMAL(10,2) DEFAULT 0,
  mobilidade DECIMAL(10,2) DEFAULT 0,
  vale_alimentacao DECIMAL(10,2) DEFAULT 0,
  cesta_beneficios DECIMAL(10,2) DEFAULT 0,
  
  -- Adicionais de Horário
  adicional_noturno_horas DECIMAL(5,2) DEFAULT 0,
  adicional_noturno_dias DECIMAL(5,2) DEFAULT 0,
  adicional_noturno_percentual DECIMAL(5,2) DEFAULT 0,
  horas_extras_horas DECIMAL(5,2) DEFAULT 0,
  horas_extras_fator DECIMAL(5,2) DEFAULT 0,
  sobre_aviso_horas DECIMAL(5,2) DEFAULT 0,
  
  -- Encargos
  encargos_percentual DECIMAL(5,2) DEFAULT 0,
  considerar_ferias BOOLEAN DEFAULT FALSE,
  
  -- Benefícios Individuais
  confraternizacao DECIMAL(10,2) DEFAULT 0,
  bonus DECIMAL(10,2) DEFAULT 0,
  demais_insumos DECIMAL(10,2) DEFAULT 0,
  km DECIMAL(10,2) DEFAULT 0,
  outros_celular DECIMAL(10,2) DEFAULT 0,
  assistencia_medica DECIMAL(10,2) DEFAULT 0,
  assistencia_familiar DECIMAL(10,2) DEFAULT 0,
  outros DECIMAL(10,2) DEFAULT 0,
  
  -- Despesas Administrativas
  despesas_adm_percentual DECIMAL(5,2) DEFAULT 0,
  despesas_adm_valor DECIMAL(10,2) DEFAULT 0,
  
  -- Margens e Lucros
  lucro_percentual DECIMAL(5,2) DEFAULT 0,
  lucro_valor DECIMAL(10,2) DEFAULT 0,
  gerente_percentual DECIMAL(5,2) DEFAULT 0,
  account_percentual DECIMAL(5,2) DEFAULT 0,
  
  -- Impostos
  impostos_percentual DECIMAL(5,2) DEFAULT 0,
  
  -- Ajustes Finais
  fator_venda_comercial DECIMAL(5,2) DEFAULT 0,
  fator_ajuste_total DECIMAL(5,2) DEFAULT 0,
  desconto_percentual DECIMAL(5,2) DEFAULT 0,
  dissidio_percentual DECIMAL(5,2) DEFAULT 0,
  valor_adicional DECIMAL(10,2) DEFAULT 0,
  
  -- Parâmetros do Projeto
  projeto_duracao_meses INT NOT NULL DEFAULT 12,
  projeto_inicio_mes INT NOT NULL DEFAULT 1,
  projeto_inicio_ano INT,
  
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  FOREIGN KEY (empresa_id) REFERENCES empresas(id) ON DELETE CASCADE
);
```

#### ENCARGOS_DETALHADOS
```sql
CREATE TABLE encargos_detalhados (
  id VARCHAR(36) PRIMARY KEY,
  planilha_id VARCHAR(36) NOT NULL,
  
  -- Encargos Básicos
  sesi_sesc_terceiros DECIMAL(5,2) DEFAULT 7.0,
  seguro_acidente DECIMAL(10,2) DEFAULT 8.50,
  fgts_salario DECIMAL(5,2) DEFAULT 8.0,
  
  -- Provisões
  ferias DECIMAL(10,2) DEFAULT 0,
  aviso_previo DECIMAL(10,2) DEFAULT 0,
  decimo_terceiro DECIMAL(10,2) DEFAULT 0,
  fgts_provisoes DECIMAL(10,2) DEFAULT 0,
  encargos_provisoes DECIMAL(10,2) DEFAULT 0,
  multa_fgts DECIMAL(10,2) DEFAULT 0,
  cobertura_ferias DECIMAL(10,2) DEFAULT 0,
  inss_patronal DECIMAL(10,2) DEFAULT 0,
  
  total_encargos DECIMAL(10,2) DEFAULT 0,
  
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  FOREIGN KEY (planilha_id) REFERENCES planilhas_internas(id) ON DELETE CASCADE
);
```

#### PERFIS
```sql
CREATE TABLE perfis (
  id VARCHAR(36) PRIMARY KEY,
  empresa_id VARCHAR(36) NOT NULL,
  planilha_id VARCHAR(36) NOT NULL,
  perfil VARCHAR(255) NOT NULL,
  localidade VARCHAR(100) NOT NULL,
  ftes INT NOT NULL DEFAULT 1,
  ativo BOOLEAN DEFAULT TRUE,
  
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  FOREIGN KEY (empresa_id) REFERENCES empresas(id) ON DELETE CASCADE,
  FOREIGN KEY (planilha_id) REFERENCES planilhas_internas(id) ON DELETE CASCADE
);
```

#### VARIAVEIS_GLOBAIS
```sql
CREATE TABLE variaveis_globais (
  id VARCHAR(36) PRIMARY KEY,
  empresa_id VARCHAR(36) NOT NULL,
  
  vale_refeicao DECIMAL(10,2) DEFAULT 0,
  vale_transporte DECIMAL(10,2) DEFAULT 0,
  ixer DECIMAL(10,2) DEFAULT 0,
  assistencia_medica DECIMAL(10,2) DEFAULT 0,
  valor_contrato DECIMAL(15,2) DEFAULT 0,
  ano_referencia INT NOT NULL DEFAULT 2024,
  mes_referencia INT NOT NULL DEFAULT 1,
  
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  FOREIGN KEY (empresa_id) REFERENCES empresas(id) ON DELETE CASCADE
);
```

#### TRIBUTOS_DETALHADOS
```sql
CREATE TABLE tributos_detalhados (
  id VARCHAR(36) PRIMARY KEY,
  variaveis_globais_id VARCHAR(36) NOT NULL,
  
  iss DECIMAL(5,2) DEFAULT 0,
  cofins DECIMAL(5,2) DEFAULT 0,
  pis DECIMAL(5,2) DEFAULT 0,
  contribuicao_social DECIMAL(5,2) DEFAULT 0,
  irpj DECIMAL(5,2) DEFAULT 0,
  adicional_irpj DECIMAL(5,2) DEFAULT 0,
  inss DECIMAL(5,2) DEFAULT 0,
  
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  FOREIGN KEY (variaveis_globais_id) REFERENCES variaveis_globais(id) ON DELETE CASCADE
);
```

#### INSUMOS_DETALHAMENTO
```sql
CREATE TABLE insumos_detalhamento (
  id VARCHAR(36) PRIMARY KEY,
  planilha_id VARCHAR(36) NOT NULL,
  
  -- Vale Refeição
  vale_refeicao_diario DECIMAL(10,2) DEFAULT 0,
  vale_refeicao_dias INT DEFAULT 0,
  
  -- Vale Transporte
  vale_transporte_diario DECIMAL(10,2) DEFAULT 0,
  vale_transporte_dias INT DEFAULT 0,
  usar_vale_transporte_personalizado BOOLEAN DEFAULT FALSE,
  
  -- Ixer
  ixer DECIMAL(10,2) DEFAULT 0,
  
  -- Assistência Médica
  assistencia_medica_individual DECIMAL(10,2) DEFAULT 0,
  assistencia_medica_familiar DECIMAL(10,2) DEFAULT 0,
  usar_assistencia_medica_personalizada BOOLEAN DEFAULT FALSE,
  
  -- Outros Insumos
  seguro_vida DECIMAL(10,2) DEFAULT 0,
  auxilio_educacao DECIMAL(10,2) DEFAULT 0,
  
  total DECIMAL(10,2) DEFAULT 0,
  
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  FOREIGN KEY (planilha_id) REFERENCES planilhas_internas(id) ON DELETE CASCADE
);
```

#### INSUMOS_ADICIONAIS
```sql
CREATE TABLE insumos_adicionais (
  id VARCHAR(36) PRIMARY KEY,
  insumos_detalhamento_id VARCHAR(36) NOT NULL,
  
  -- Kit de TI
  kit_ti_caderno_sw_valor DECIMAL(10,2) DEFAULT 0,
  kit_ti_caderno_sw_quantidade INT DEFAULT 0,
  kit_ti_caderno_sw_selecionado BOOLEAN DEFAULT FALSE,
  kit_ti_caderno_sw_comentarios TEXT,
  
  kit_ti_headset_valor DECIMAL(10,2) DEFAULT 0,
  kit_ti_headset_quantidade INT DEFAULT 0,
  kit_ti_headset_selecionado BOOLEAN DEFAULT FALSE,
  kit_ti_headset_comentarios TEXT,
  
  kit_ti_rato_valor DECIMAL(10,2) DEFAULT 0,
  kit_ti_rato_quantidade INT DEFAULT 0,
  kit_ti_rato_selecionado BOOLEAN DEFAULT FALSE,
  kit_ti_rato_comentarios TEXT,
  
  kit_ti_saas_paas_valor DECIMAL(10,2) DEFAULT 0,
  kit_ti_saas_paas_quantidade INT DEFAULT 0,
  kit_ti_saas_paas_selecionado BOOLEAN DEFAULT FALSE,
  kit_ti_saas_paas_comentarios TEXT,
  
  kit_ti_monitores_cftv_valor DECIMAL(10,2) DEFAULT 0,
  kit_ti_monitores_cftv_quantidade INT DEFAULT 0,
  kit_ti_monitores_cftv_selecionado BOOLEAN DEFAULT FALSE,
  kit_ti_monitores_cftv_comentarios TEXT,
  
  kit_ti_viagens_uberlandia_valor DECIMAL(10,2) DEFAULT 0,
  kit_ti_viagens_uberlandia_quantidade INT DEFAULT 0,
  kit_ti_viagens_uberlandia_selecionado BOOLEAN DEFAULT FALSE,
  kit_ti_viagens_uberlandia_comentarios TEXT,
  
  kit_ti_outros_valor DECIMAL(10,2) DEFAULT 0,
  kit_ti_outros_quantidade INT DEFAULT 0,
  kit_ti_outros_selecionado BOOLEAN DEFAULT FALSE,
  kit_ti_outros_comentarios TEXT,
  
  -- Kit de EPIs
  kit_epis_capacete_valor DECIMAL(10,2) DEFAULT 0,
  kit_epis_capacete_quantidade INT DEFAULT 0,
  kit_epis_capacete_selecionado BOOLEAN DEFAULT FALSE,
  
  kit_epis_oculos_valor DECIMAL(10,2) DEFAULT 0,
  kit_epis_oculos_quantidade INT DEFAULT 0,
  kit_epis_oculos_selecionado BOOLEAN DEFAULT FALSE,
  
  kit_epis_protetor_auricular_valor DECIMAL(10,2) DEFAULT 0,
  kit_epis_protetor_auricular_quantidade INT DEFAULT 0,
  kit_epis_protetor_auricular_selecionado BOOLEAN DEFAULT FALSE,
  
  kit_epis_botas_valor DECIMAL(10,2) DEFAULT 0,
  kit_epis_botas_quantidade INT DEFAULT 0,
  kit_epis_botas_selecionado BOOLEAN DEFAULT FALSE,
  
  kit_epis_colete_reflexivo_valor DECIMAL(10,2) DEFAULT 0,
  kit_epis_colete_reflexivo_quantidade INT DEFAULT 0,
  kit_epis_colete_reflexivo_selecionado BOOLEAN DEFAULT FALSE,
  
  kit_epis_perneira_valor DECIMAL(10,2) DEFAULT 0,
  kit_epis_perneira_quantidade INT DEFAULT 0,
  kit_epis_perneira_selecionado BOOLEAN DEFAULT FALSE,
  
  kit_epis_maleta_ferramentas_valor DECIMAL(10,2) DEFAULT 0,
  kit_epis_maleta_ferramentas_quantidade INT DEFAULT 0,
  kit_epis_maleta_ferramentas_selecionado BOOLEAN DEFAULT FALSE,
  
  kit_epis_uniforme_valor DECIMAL(10,2) DEFAULT 0,
  kit_epis_uniforme_quantidade INT DEFAULT 0,
  kit_epis_uniforme_selecionado BOOLEAN DEFAULT FALSE,
  
  -- Programas de Segurança
  programas_seguranca_aso_valor DECIMAL(10,2) DEFAULT 0,
  programas_seguranca_aso_quantidade INT DEFAULT 0,
  programas_seguranca_aso_selecionado BOOLEAN DEFAULT FALSE,
  
  programas_seguranca_pcmso_valor DECIMAL(10,2) DEFAULT 0,
  programas_seguranca_pcmso_quantidade INT DEFAULT 0,
  programas_seguranca_pcmso_selecionado BOOLEAN DEFAULT FALSE,
  
  programas_seguranca_pgr_valor DECIMAL(10,2) DEFAULT 0,
  programas_seguranca_pgr_quantidade INT DEFAULT 0,
  programas_seguranca_pgr_selecionado BOOLEAN DEFAULT FALSE,
  
  programas_seguranca_nrs_valor DECIMAL(10,2) DEFAULT 0,
  programas_seguranca_nrs_quantidade INT DEFAULT 0,
  programas_seguranca_nrs_selecionado BOOLEAN DEFAULT FALSE,
  
  total DECIMAL(10,2) DEFAULT 0,
  
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  FOREIGN KEY (insumos_detalhamento_id) REFERENCES insumos_detalhamento(id) ON DELETE CASCADE
);
```

#### DESPESAS_MENSAIS
```sql
CREATE TABLE despesas_mensais (
  id VARCHAR(36) PRIMARY KEY,
  empresa_id VARCHAR(36) NOT NULL,
  mes INT NOT NULL CHECK (mes >= 1 AND mes <= 12),
  nome VARCHAR(255) NOT NULL,
  valor DECIMAL(15,2) NOT NULL DEFAULT 0,
  
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  FOREIGN KEY (empresa_id) REFERENCES empresas(id) ON DELETE CASCADE,
  UNIQUE KEY unique_empresa_mes_nome (empresa_id, mes, nome)
);
```

#### FATURAMENTO_MENSAL
```sql
CREATE TABLE faturamento_mensal (
  id VARCHAR(36) PRIMARY KEY,
  empresa_id VARCHAR(36) NOT NULL,
  mes INT NOT NULL CHECK (mes >= 1 AND mes <= 12),
  valor_venda DECIMAL(15,2) NOT NULL DEFAULT 0,
  valor_custo DECIMAL(15,2) NOT NULL DEFAULT 0,
  lucro DECIMAL(15,2) NOT NULL DEFAULT 0,
  margem_percentual DECIMAL(5,2) NOT NULL DEFAULT 0,
  
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  FOREIGN KEY (empresa_id) REFERENCES empresas(id) ON DELETE CASCADE,
  UNIQUE KEY unique_empresa_mes (empresa_id, mes)
);
```

#### AUDIT_TRAIL
```sql
CREATE TABLE audit_trail (
  id VARCHAR(36) PRIMARY KEY,
  empresa_id VARCHAR(36),
  action VARCHAR(50) NOT NULL,
  entity_type VARCHAR(50) NOT NULL,
  entity_id VARCHAR(36),
  entity_name VARCHAR(255),
  changes JSON,
  user_id VARCHAR(36),
  timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  FOREIGN KEY (empresa_id) REFERENCES empresas(id) ON DELETE SET NULL
);
```

---

## 3. COMPONENTES PRINCIPAIS

### 3.1 MSPApp.tsx (Componente Raiz)
**Responsabilidades:**
- Gerenciamento do estado global da aplicação
- Controle de modais e navegação
- Handlers para operações CRUD
- Sistema de notificações
- Persistência de dados

**Estado Principal:**
```typescript
interface AppState {
  empresas: Empresa[];
  empresaAtualId: string;
  versaoCalculos: number;
  ultimaAtualizacao: string;
}

interface ModalState {
  planilha: { aberto: boolean };
  encargos: { aberto: boolean };
  tributos: { aberto: boolean };
  insumos: { aberto: boolean };
  perfil: { aberto: boolean; modo: 'criar' | 'editar' };
  consolidado: { aberto: boolean };
  gerencial: { aberto: boolean };
  timeline: { aberto: boolean };
  faturamento: { aberto: boolean };
  outrasDespesas: { aberto: boolean };
}
```

**Handlers Principais:**
- `handleCriarPlanilha()`: Cria nova planilha interna
- `handleEditarPlanilha()`: Abre modal de edição
- `handleSalvarPlanilha()`: Salva alterações
- `handleExcluirPlanilha()`: Remove planilha
- `handleCriarPerfil()`: Cria novo perfil
- `handleEditarPerfil()`: Edita perfil existente
- `handleSalvarPerfil()`: Salva perfil
- `handleExcluirPerfil()`: Remove perfil
- `handleSalvarVariaveis()`: Salva variáveis globais
- `handleExportarPDF()`: Exporta relatório PDF

### 3.2 Navigation.tsx
**Responsabilidades:**
- Sistema de navegação por tabs
- Indicadores de status
- Controles de timeline
- Seletor de empresa

**Tabs Disponíveis:**
- `planilhas`: Gestão de planilhas internas
- `perfis`: Gestão de perfis
- `variaveis`: Variáveis globais
- `resumo`: Resumo executivo
- `global`: Visão global consolidada

**Componentes:**
- TabsList com TabsTrigger
- Card com indicadores
- ThemeToggle
- Controles de empresa

### 3.3 PlanilhaModal.tsx
**Responsabilidades:**
- Edição completa de planilhas internas
- Cálculos em tempo real
- Preview de valores
- Integração com modais filhos

**Estrutura de Tabs:**
1. **Básico**: Dados fundamentais
   - Nome, título, localidade
   - Salário base
   - Parâmetros do projeto
   
2. **Adicionais**: Horas extras e adicionais
   - Adicional noturno
   - Horas extras
   - Sobre aviso
   
3. **Benefícios**: Benefícios individuais
   - Confraternização, bônus
   - Demais insumos
   - Assistência médica
   
4. **Insumos**: Insumos detalhados
   - Vale refeição/transporte
   - Kit de TI e EPIs
   - Programas de segurança
   
5. **Margem**: Lucro e comissões
   - Margem de lucro
   - Comissões de gerente/account
   - Impostos
   
6. **Dissídio**: Configuração de dissídio
   - Percentual de dissídio
   - Ajustes finais

**Card de Cálculos:**
- Preview em tempo real
- Detalhamento por categoria
- Valores finais
- Integração com modal de encargos

### 3.4 EncargosModal.tsx
**Responsabilidades:**
- Configuração detalhada de encargos
- Cálculo automático de valores
- Base de cálculo em tempo real
- Preview de encargos

**Encargos Calculados:**
- SESI/SESC/Terceiros
- Seguro Acidente
- FGTS sobre salário
- Provisões (Férias, Aviso, 13º)
- FGTS sobre provisões
- Multa FGTS
- Cobertura de férias
- INSS Patronal

**Base de Cálculo:**
- Salário base + remuneração estratégica
- Adicionais de horário
- Atualização automática

### 3.5 ResumoTab.tsx
**Responsabilidades:**
- Visão consolidada dos custos
- Indicadores principais
- Gestão de despesas mensais
- Faturamento automático
- Exportação

**Seções:**
1. **Resumo Executivo**
   - Custos totais por mês
   - Margem de lucro
   - Indicadores de performance
   
2. **Despesas Mensais**
   - Gestão de despesas por mês
   - Valores e categorias
   
3. **Faturamento**
   - Valores de venda
   - Custos calculados
   - Margem resultante
   
4. **Timeline Executivo**
   - Gráficos de evolução
   - Comparação entre meses
   - Projeções

### 3.6 TimelineExecutivoNovo.tsx
**Responsabilidades:**
- Visualização temporal de custos
- Gráficos interativos
- Indicadores de performance
- Comparação entre períodos

**Componentes:**
- Gráfico de linha (custos por mês)
- Gráfico de barras (comparação)
- Indicadores de KPIs
- Controles de navegação

---

## 4. MODAIS E INTEGRAÇÕES

### 4.1 Modais Principais

#### PlanilhaModal
- **Abertura**: Via botão "Editar" nas planilhas
- **Integração**: Chama EncargosModal para configuração de encargos
- **Dados**: Recebe planilha existente ou cria nova
- **Salvamento**: Atualiza banco de dados

#### EncargosModal
- **Abertura**: Via botão "Configurar Encargos" no PlanilhaModal
- **Integração**: Recebe dados da planilha pai
- **Cálculos**: Atualiza valores em tempo real
- **Salvamento**: Retorna dados para PlanilhaModal

#### FaturamentoModal
- **Abertura**: Via botão "Faturamento" no ResumoTab
- **Funcionalidade**: Gestão de faturamento mensal
- **Cálculos**: Margem automática baseada em custos

#### OutrasDespesasModal
- **Abertura**: Via botão "Outras Despesas" no ResumoTab
- **Funcionalidade**: Gestão de despesas mensais
- **Integração**: Atualiza cálculos de margem

#### TimelineModal
- **Abertura**: Via botão "Timeline" no ResumoTab
- **Funcionalidade**: Visualização detalhada por mês
- **Dados**: Recebe dados consolidados

#### BackupModal
- **Abertura**: Via atalho Ctrl+B ou botão de backup
- **Funcionalidade**: Export/import de dados
- **Formato**: JSON completo do estado

#### HelpModal
- **Abertura**: Via F1 ou botão de ajuda
- **Conteúdo**: Documentação e atalhos
- **Navegação**: Índice de tópicos

#### GlobalSearchModal
- **Abertura**: Via Ctrl+K ou botão de busca
- **Funcionalidade**: Busca global em planilhas e perfis
- **Navegação**: Links diretos para edição

#### AuditTrailModal
- **Abertura**: Via botão de auditoria
- **Funcionalidade**: Histórico de alterações
- **Filtros**: Por data, usuário, entidade

### 4.2 Fluxo de Integração entre Modais

```
PlanilhaModal
    ↓ (Configurar Encargos)
EncargosModal
    ↓ (Salvar)
PlanilhaModal (atualiza dados)
    ↓ (Salvar)
Banco de Dados
    ↓ (Recalcular)
ResumoTab (atualiza valores)
```

---

## 5. ENGINE DE CÁLCULOS

### 5.1 Funções Principais

#### calcularCustoPerfil()
**Entrada**: Perfil, Planilhas, Variáveis Globais
**Saída**: CustoCalculado
**Processo**:
1. Busca planilha associada ao perfil
2. Calcula detalhamento completo
3. Aplica quantidade de FTEs
4. Retorna custo unitário e total

#### calcularDetalhamento()
**Entrada**: PlanilhaInterna, VariáveisGlobais
**Saída**: DetalhamentoCalculo
**Processo**:
1. **Remuneração Base**: Salário + remuneração estratégica
2. **Adicionais**: Noturno + horas extras + sobre aviso
3. **Encargos**: Cálculo completo de encargos trabalhistas
4. **Benefícios**: Individuais + globais + insumos
5. **Despesas Adm**: Percentual ou valor fixo
6. **Lucro**: Margem sobre base de custos
7. **Comissões**: Gerente + account
8. **Impostos**: Gross-up calculation
9. **Dissídio**: Fórmula oficial brasileira
10. **Ajustes**: Fatores finais e descontos

### 5.2 Fórmulas Específicas

#### Adicionais de Horário
```typescript
// Adicional Noturno
const adicionalNoturno = valorHora * (percentual/100) * (dias * horas);

// Horas Extras
const horasExtras = valorHora * (1 + fator/100) * horas;

// Sobre Aviso
const sobreAviso = valorHora * 0.30 * horas;
```

#### Encargos Trabalhistas
```typescript
// SESI/SESC/Terceiros
const sesiSescTerceiros = salarioBase * (percentual/100);

// FGTS sobre Salário
const fgtsSalario = salarioBase * 0.08;

// Provisões
const ferias = (salarioBase / 3) / 12;
const avisoPrevio = salarioBase / 12;
const decimoTerceiro = salarioBase / 12;

// INSS Patronal
const inssPatronal = salarioBase * 0.20;
```

#### Dissídio (Fórmula Oficial)
```typescript
const mesesAte13 = 13 - inicio;
const fatorMensal = percentual / 12;
const fracaoPeriodo = (duracao - mesesAte13) / duracao;
const dissidio = baseDissidio * (fatorMensal * mesesAte13) * fracaoPeriodo;
```

#### Impostos (Gross-up)
```typescript
const aliquotaTotal = (iss + cofins + pis + contribuicaoSocial + irpj + adicionalIrpj + inss) / 100;
const valorComImpostos = precoSemImpostos / (1 - aliquotaTotal);
const impostos = valorComImpostos - precoSemImpostos;
```

---

## 6. HOOKS CUSTOMIZADOS

### 6.1 useKeyboardShortcuts
**Funcionalidade**: Sistema de atalhos de teclado
**Atalhos Disponíveis**:
- `Ctrl+Shift+P`: Nova Planilha
- `Ctrl+Shift+N`: Novo Perfil
- `Ctrl+S`: Salvar
- `Ctrl+K`: Busca Global
- `Ctrl+B`: Backup
- `F1`: Ajuda
- `F5`: Atualizar
- `Ctrl+1-5`: Navegação entre tabs

### 6.2 useSmartNotifications
**Funcionalidade**: Notificações contextuais inteligentes
**Regras**:
- Planilhas sem encargos configurados
- Perfis inativos há muito tempo
- Valores muito baixos ou altos
- Dados não salvos

### 6.3 useOptimizedCalculations
**Funcionalidade**: Cache inteligente de cálculos
**Características**:
- Cache de 5 segundos
- Debouncing automático
- Invalidação por versão
- Memoização de resultados

### 6.4 useMobile
**Funcionalidade**: Detecção de dispositivos móveis
**Uso**: Adaptação de interface para mobile

---

## 7. SISTEMA DE VALIDAÇÕES

### 7.1 Validações de Planilha
```typescript
interface ValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

const validatePlanilha = (planilha: PlanilhaInterna): ValidationResult => {
  const errors: string[] = [];
  const warnings: string[] = [];
  
  // Validações obrigatórias
  if (!planilha.nome.trim()) {
    errors.push('Nome da planilha é obrigatório');
  }
  
  if (planilha.salarioBase <= 0) {
    errors.push('Salário base deve ser maior que zero');
  }
  
  if (planilha.projetoDuracaoMeses <= 0) {
    errors.push('Duração do projeto deve ser maior que zero');
  }
  
  // Avisos
  if (planilha.salarioBase < 1000) {
    warnings.push('Salário base muito baixo');
  }
  
  return { valid: errors.length === 0, errors, warnings };
};
```

### 7.2 Sanitização de Dados
```typescript
const sanitizePlanilha = (planilha: PlanilhaInterna): PlanilhaInterna => {
  return {
    ...planilha,
    nome: planilha.nome.trim(),
    titulo: planilha.titulo.trim(),
    salarioBase: Math.max(0, planilha.salarioBase),
    // ... outras sanitizações
  };
};
```

---

## 8. SISTEMA DE AUDITORIA

### 8.1 Estrutura de Auditoria
```typescript
interface AuditEntry {
  id: string;
  timestamp: string;
  action: 'CREATE' | 'UPDATE' | 'DELETE';
  entity: 'PLANILHA' | 'PERFIL' | 'EMPRESA';
  entityId: string;
  entityName: string;
  changes?: ChangeDetail[];
  user?: string;
}

interface ChangeDetail {
  field: string;
  oldValue: any;
  newValue: any;
}
```

### 8.2 Funções de Log
- `logPlanilhaCreated()`: Log de criação
- `logPlanilhaUpdated()`: Log de atualização
- `logPlanilhaDeleted()`: Log de exclusão
- `logPerfilCreated()`: Log de criação de perfil
- `logPerfilUpdated()`: Log de atualização de perfil
- `logPerfilActivated()`: Log de ativação
- `logPerfilDeactivated()`: Log de desativação
- `logCalculationForced()`: Log de recálculo forçado

### 8.3 Detecção de Mudanças
```typescript
const detectChanges = (old: any, new_: any): ChangeDetail[] => {
  const changes: ChangeDetail[] = [];
  
  for (const key in new_) {
    if (old[key] !== new_[key]) {
      changes.push({
        field: key,
        oldValue: old[key],
        newValue: new_[key]
      });
    }
  }
  
  return changes;
};
```

---

## 9. INTERFACE DO USUÁRIO

### 9.1 Design System
- **Cores**: Sistema baseado em Tailwind CSS
- **Tipografia**: Inter font family
- **Espaçamento**: Sistema consistente
- **Componentes**: shadcn/ui + customizações
- **Ícones**: Lucide React
- **Responsividade**: Mobile-first

### 9.2 Componentes UI
- **Cards**: Diferentes estilos por contexto
- **Badges**: Indicadores de status
- **Modals**: Sistema padronizado
- **Forms**: Componentes consistentes
- **Tables**: Responsivas e interativas
- **Charts**: Gráficos com Recharts

### 9.3 Estados da Interface
- **Loading**: Estados de carregamento
- **Empty**: Estados vazios
- **Error**: Estados de erro
- **Success**: Estados de sucesso
- **Warning**: Estados de aviso

---

## 10. EXPORTAÇÃO E RELATÓRIOS

### 10.1 Exportação PDF
**Funcionalidade**: Relatórios profissionais em PDF
**Conteúdo**:
- Resumo executivo
- Detalhamento por perfil
- Timeline de custos
- Gráficos e indicadores

### 10.2 Exportação Excel
**Funcionalidade**: Planilhas para análise
**Conteúdo**:
- Dados brutos
- Cálculos detalhados
- Comparações mensais

---

## 11. CONFIGURAÇÃO E DEPLOY

### 11.1 Variáveis de Ambiente
```bash
# Desenvolvimento
VITE_APP_VERSION=2.2.0
VITE_APP_ENV=development
VITE_API_URL=http://localhost:3000/api

# Produção
VITE_APP_VERSION=2.2.0
VITE_APP_ENV=production
VITE_API_URL=https://api.msp-calculator.com
```

### 11.2 Build e Deploy
```bash
# Instalação
npm install

# Desenvolvimento
npm run dev

# Build para produção
npm run build

# Preview da build
npm run preview
```

---

## 12. IMPLEMENTAÇÃO COM BANCO DE DADOS

### 12.1 API Endpoints Necessários

#### Empresas
- `GET /api/empresas` - Listar empresas
- `POST /api/empresas` - Criar empresa
- `PUT /api/empresas/:id` - Atualizar empresa
- `DELETE /api/empresas/:id` - Excluir empresa

#### Planilhas
- `GET /api/empresas/:id/planilhas` - Listar planilhas
- `POST /api/empresas/:id/planilhas` - Criar planilha
- `PUT /api/planilhas/:id` - Atualizar planilha
- `DELETE /api/planilhas/:id` - Excluir planilha

#### Perfis
- `GET /api/empresas/:id/perfis` - Listar perfis
- `POST /api/empresas/:id/perfis` - Criar perfil
- `PUT /api/perfis/:id` - Atualizar perfil
- `DELETE /api/perfis/:id` - Excluir perfil

#### Cálculos
- `POST /api/calculos/perfil` - Calcular custo de perfil
- `POST /api/calculos/planilha` - Calcular custo de planilha
- `GET /api/calculos/timeline/:empresaId` - Timeline executivo

### 12.2 Migração de Dados
1. **Análise**: Identificar dados existentes no localStorage
2. **Mapeamento**: Converter para schema do banco
3. **Migração**: Script de importação
4. **Validação**: Verificar integridade dos dados

### 12.3 Autenticação e Autorização
- **JWT**: Tokens para autenticação
- **Roles**: Admin, User, Viewer
- **Empresas**: Isolamento por empresa
- **Auditoria**: Log de todas as operações

---

## 13. TESTES E QUALIDADE

### 13.1 Testes Unitários
- Funções de cálculo
- Validações
- Hooks customizados
- Utilitários

### 13.2 Testes de Integração
- Fluxo completo de criação
- Cálculos end-to-end
- Persistência de dados
- Exportação

### 13.3 Testes E2E
- Cenários de usuário
- Navegação entre modais
- Cálculos em tempo real
- Exportação de relatórios

---

## 14. MONITORAMENTO E LOGS

### 14.1 Logs de Aplicação
- Erros e exceções
- Performance de cálculos
- Uso de funcionalidades
- Tempo de resposta

### 14.2 Métricas de Negócio
- Planilhas criadas
- Cálculos realizados
- Relatórios exportados
- Usuários ativos

---

## 15. ROADMAP E MELHORIAS

### 15.1 Versão Atual (2.2.0)
- ✅ Sistema de encargos detalhado
- ✅ Timeline executivo
- ✅ Exportação PDF/Excel
- ✅ Sistema de auditoria
- ✅ Validações completas
- ✅ Interface responsiva

### 15.2 Próximas Versões

#### v2.3.0 - Backend e API
- 🔄 API REST completa
- 🔄 Banco de dados PostgreSQL
- 🔄 Autenticação JWT
- 🔄 Cache Redis
- 🔄 Logs estruturados

#### v2.4.0 - Multi-tenant
- 🏢 Multi-tenancy
- 🏢 Roles e permissões
- 🏢 Workspaces
- 🏢 Colaboração em equipe

#### v2.5.0 - Integrações
- 🔗 Integração com ERPs
- 🔗 Webhooks
- 🔗 API pública
- 🔗 SDK para terceiros

#### v3.0.0 - IA e Automação
- 🤖 Sugestões inteligentes
- 🤖 Análise preditiva
- 🤖 Otimização automática
- 🤖 Relatórios automáticos

---

## 16. CONCLUSÃO

Esta documentação serve como um prompt completo para recriar o MSP Price Calculator com banco de dados. O sistema é robusto, bem estruturado e segue as melhores práticas de desenvolvimento.

### Principais Diferenciais
- ✅ Cálculos precisos e atualizados
- ✅ Interface moderna e responsiva
- ✅ Sistema de auditoria completo
- ✅ Exportação profissional
- ✅ Arquitetura escalável
- ✅ Código bem documentado

### Próximos Passos
1. Implementar API REST
2. Configurar banco de dados PostgreSQL
3. Implementar autenticação
4. Migrar dados existentes
5. Implementar testes automatizados
6. Configurar monitoramento

---

**Versão da Documentação**: 2.2.0  
**Última Atualização**: Dezembro 2024  
**Autor**: Equipe de Desenvolvimento MSP Price Calculator
