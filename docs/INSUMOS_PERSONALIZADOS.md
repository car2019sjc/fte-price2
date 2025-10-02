# Sistema de Insumos Personalizados - MSP-FTE Professional

## 📋 Visão Geral

O Sistema de Insumos Personalizados permite que os usuários configurem valores customizados para benefícios específicos, substituindo os valores globais do sistema quando necessário. O sistema inclui também um modal para configuração de insumos adicionais como kits de TI, EPIs e programas de segurança.

## 🎯 Funcionalidades Principais

### 1. Vale Transporte Personalizado

#### Como Funciona
- **Flag de Ativação**: Checkbox "Usar valor personalizado" para ativar/desativar
- **Valores Padrão**: Quando desativado, usa o valor da variável global
- **Valores Personalizados**: Quando ativado, permite inserir valores customizados
- **Cálculo Automático**: Valor mensal = Valor diário × Dias por mês

#### Interface
```
┌─────────────────────────────────────┐
│ Vale Transporte                     │
├─────────────────────────────────────┤
│ ☐ Usar valor personalizado          │
│                                     │
│ Valor por Dia: [____] (desabilitado)│
│ Dias por Mês:  [____] (desabilitado)│
│                                     │
│ [Padrão: R$ 220,00] (fundo amarelo) │
│ [Valor Mensal: R$ 0,00]             │
└─────────────────────────────────────┘
```

#### Comportamento
- **Flag Desativado**: 
  - Campos de entrada desabilitados
  - Exibe valor global com fundo amarelo
  - Valor mensal mostra o global
- **Flag Ativado**:
  - Campos de entrada habilitados
  - Dias por mês padrão: 22 (se vazio)
  - Cálculo em tempo real do valor mensal
  - Substitui o valor global nos cálculos

### 2. Assistência Médica Personalizada

#### Como Funciona
- **Flag de Ativação**: Checkbox "Usar valor personalizado" para ativar/desativar
- **Valores Padrão**: Quando desativado, usa o valor da variável global
- **Valores Personalizados**: Quando ativado, permite inserir valores individuais e familiares

#### Interface
```
┌─────────────────────────────────────┐
│ Assistência Médica Personalizada    │
├─────────────────────────────────────┤
│ [Padrão até 30 anos: R$ 500,00]     │
│ (fundo amarelo)                     │
│                                     │
│ ☐ Usar valor personalizado          │
│                                     │
│ Plano Individual: [____] (desabilitado)│
│ Plano Familiar:   [____] (desabilitado)│
└─────────────────────────────────────┘
```

#### Comportamento
- **Flag Desativado**:
  - Campos de entrada desabilitados
  - Exibe valor global com fundo amarelo
  - Usa valor global nos cálculos
- **Flag Ativado**:
  - Campos de entrada habilitados
  - Usa valores personalizados nos cálculos
  - Substitui apenas o valor de Assistência Médica

### 3. Insumos Adicionais

#### Modal de Configuração
O modal "Insumos Adicionais" permite configurar três categorias de insumos:

##### Kit de Tecnologia (TI)
- **Caderno/SW**: Valor e quantidade editáveis
- **Headset**: Valor e quantidade editáveis
- **Rato**: Valor e quantidade editáveis
- **SaaS/PaaS**: Valor e quantidade editáveis
- **Monitores/CFTV**: Valor e quantidade editáveis
- **Viagens Uberlândia**: Valor e quantidade editáveis

##### Kit de EPIs
- **Capacete**: Valor e quantidade editáveis
- **Óculos**: Valor e quantidade editáveis
- **Protetor Auricular**: Valor e quantidade editáveis
- **Botas**: Valor e quantidade editáveis
- **Colete Reflexivo**: Valor e quantidade editáveis
- **Perneira**: Valor e quantidade editáveis
- **Maleta de Ferramentas**: Valor e quantidade editáveis
- **Uniforme**: Valor e quantidade editáveis

##### Programas de Segurança
- **ASO**: Programa de Gerenciamento de Riscos
- **PCMSO**: Programa de Controle Médico de Saúde Ocupacional
- **PGR**: Atestado de Saúde Ocupacional
- **NRs**: Normas Regulamentadoras

#### Interface do Modal
```
┌─────────────────────────────────────────────────────────┐
│ Insumos Adicionais                                     │
├─────────────────────────────────────────────────────────┤
│ [Kit TI]        [Kit EPIs]        [Programas Segurança] │
│                                                         │
│ ☐ Caderno/SW    ☐ Capacete       ☐ ASO                │
│   R$ [____] x   R$ [____] x       R$ [____] x          │
│   Qtd [____]    Qtd [____]        Qtd [____]           │
│                                                         │
│ [Subtotal: R$ 0,00] (fundo laranja 50%)                │
│                                                         │
│ [Total Geral: R$ 0,00] (fundo laranja 50%)             │
│                                                         │
│ [Cancelar] [Salvar]                                     │
└─────────────────────────────────────────────────────────┘
```

## 🔧 Implementação Técnica

### Estrutura de Dados

#### Interface InsumosDetalhamento
```typescript
interface InsumosDetalhamento {
  // Vale Transporte Personalizado
  usarValeTransportePersonalizado?: boolean;
  valeTransporteDiario?: number;
  valeTransporteDias?: number;
  
  // Assistência Médica Personalizada
  usarAssistenciaMedicaPersonalizada?: boolean;
  assistenciaMedicaIndividual?: number;
  assistenciaMedicaFamiliar?: number;
  
  // Insumos Adicionais
  insumosAdicionais?: InsumosAdicionais;
}
```

#### Interface InsumosAdicionais
```typescript
interface InsumosAdicionais {
  kitTI?: {
    cadernoSW?: { valor: number; quantidade: number; selecionado: boolean };
    headset?: { valor: number; quantidade: number; selecionado: boolean };
    rato?: { valor: number; quantidade: number; selecionado: boolean };
    saasPaaS?: { valor: number; quantidade: number; selecionado: boolean };
    monitoresCFTV?: { valor: number; quantidade: number; selecionado: boolean };
    viagensUberlandia?: { valor: number; quantidade: number; selecionado: boolean };
  };
  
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
  
  programasSeguranca?: {
    aso?: { valor: number; quantidade: number; selecionado: boolean };
    pcmso?: { valor: number; quantidade: number; selecionado: boolean };
    pgr?: { valor: number; quantidade: number; selecionado: boolean };
    nrs?: { valor: number; quantidade: number; selecionado: boolean };
  };
  
  total: number;
}
```

### Funções de Cálculo

#### calcularInsumosDetalhados
```typescript
function calcularInsumosDetalhados(insumosDetalhamento?: any): number {
  if (!insumosDetalhamento) return 0;
  
  let total = 0;
  
  // Vale Transporte personalizado
  if (insumosDetalhamento.usarValeTransportePersonalizado) {
    const vtCustom = (insumosDetalhamento.valeTransporteDiario || 0) * 
                     (insumosDetalhamento.valeTransporteDias ?? 22);
    total += vtCustom;
  }
  
  // Assistência Médica personalizada
  if (insumosDetalhamento.usarAssistenciaMedicaPersonalizada) {
    total += (insumosDetalhamento.assistenciaMedicaIndividual || 0);
  }
  
  return total;
}
```

#### calcularInsumosAdicionais
```typescript
function calcularInsumosAdicionais(insumosAdicionais?: InsumosAdicionais): number {
  if (!insumosAdicionais) return 0;
  
  let total = 0;
  
  // Kit de TI
  if (insumosAdicionais.kitTI) {
    Object.values(insumosAdicionais.kitTI).forEach(item => {
      if (item?.selecionado) {
        total += item.valor * item.quantidade;
      }
    });
  }
  
  // Kit de EPIs
  if (insumosAdicionais.kitEPIs) {
    Object.values(insumosAdicionais.kitEPIs).forEach(item => {
      if (item?.selecionado) {
        total += item.valor * item.quantidade;
      }
    });
  }
  
  // Programas de Segurança
  if (insumosAdicionais.programasSeguranca) {
    Object.values(insumosAdicionais.programasSeguranca).forEach(item => {
      if (item?.selecionado) {
        total += item.valor * item.quantidade;
      }
    });
  }
  
  return total;
}
```

## 🎨 Interface e UX

### Cores e Estilos
- **Fundo Amarelo**: Valores padrão (Vale Transporte e Assistência Médica)
- **Fundo Laranja 50%**: Totais e subtotais dos insumos adicionais
- **Campos Desabilitados**: Visual diferenciado quando personalização está desativada
- **Cálculo em Tempo Real**: Atualização instantânea de todos os valores

### Comportamento dos Flags
1. **Ativação**: Habilita campos de entrada e cálculos personalizados
2. **Desativação**: Desabilita campos e volta aos valores globais
3. **Sanitização**: Remove dados não utilizados ao salvar
4. **Persistência**: Mantém estado dos flags entre sessões

## 🔄 Fluxo de Dados

### 1. Configuração Inicial
```
Usuário acessa aba "Insumos" → Visualiza cards com valores globais
```

### 2. Personalização
```
Usuário ativa flag → Campos habilitados → Insere valores → Cálculo automático
```

### 3. Salvamento
```
Usuário clica "Salvar" → Sanitização de dados → Persistência no localStorage
```

### 4. Recálculo
```
Dados salvos → Recalcula benefícios → Atualiza interface → Sincroniza componentes
```

## 🐛 Troubleshooting

### Problemas Comuns

#### Flag não persiste após salvar
- **Causa**: Dados não sendo sanitizados corretamente
- **Solução**: Verificar função `handleSalvar` e sanitização de dados

#### Valores personalizados não aparecem nos cálculos
- **Causa**: Lógica de cálculo não considerando flags
- **Solução**: Verificar funções `calcularInsumosDetalhados` e `calcularBeneficios`

#### Insumos adicionais não somam corretamente
- **Causa**: Função de cálculo não incluindo insumos adicionais
- **Solução**: Verificar `calcularInsumosAdicionais` e integração no cálculo total

#### Interface não atualiza em tempo real
- **Causa**: Dependências do `useMemo` não configuradas corretamente
- **Solução**: Verificar dependências do hook `detalhesCalculados`

## 📊 Fórmulas de Cálculo

### Vale Transporte Personalizado
```
Valor Mensal = Valor Diário × Dias por Mês
Dias por Mês = 22 (padrão se não informado)
```

### Assistência Médica Personalizada
```
Total = Plano Individual + Plano Familiar
```

### Insumos Adicionais
```
Total por Item = Valor × Quantidade (se selecionado)
Total por Categoria = Σ(Total por Item)
Total Geral = Σ(Total por Categoria)
```

### Integração no Cálculo Total
```
Benefícios Totais = Benefícios Individuais + Benefícios Globais + Insumos Detalhados + Insumos Adicionais
```

## 🔮 Próximas Melhorias

### Funcionalidades Planejadas
- **Validação de Valores**: Limites mínimos e máximos para valores
- **Histórico de Alterações**: Log de mudanças nos valores personalizados
- **Templates de Insumos**: Salvar configurações de insumos adicionais como templates
- **Importação/Exportação**: Backup específico de configurações de insumos
- **Relatórios Detalhados**: Inclusão de insumos personalizados nos relatórios Excel

### Melhorias de Interface
- **Drag & Drop**: Reordenação de itens no modal de insumos adicionais
- **Busca e Filtros**: Filtros por categoria nos insumos adicionais
- **Validação Visual**: Indicadores visuais para valores inválidos
- **Tooltips**: Explicações detalhadas para cada campo

---

**Documentação atualizada em**: 2024-12-19  
**Versão do Sistema**: 2.1.0  
**Autor**: MSP-FTE Professional Team

