// Utilitário para exportação de relatórios em PDF
// MSP-FTE Professional

import { Perfil, PlanilhaInterna, CustoCalculado, VariaveisGlobais, Empresa } from '../types';

interface PDFExportData {
  empresa: Empresa;
  perfis: Perfil[];
  planilhas: Record<string, PlanilhaInterna>;
  custosCalculados: Record<string, CustoCalculado>;
  variaveisGlobais: VariaveisGlobais;
  mesReferencia: number;
}

// Helper para formatar moeda
const formatCurrency = (value: number): string => {
  return new Intl.NumberFormat('pt-BR', { 
    style: 'currency', 
    currency: 'BRL' 
  }).format(value);
};

// Helper para formatar data
const formatDate = (): string => {
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(new Date());
};

/**
 * Gera HTML estruturado para PDF
 */
export function generatePDFHTML(data: PDFExportData): string {
  const { empresa, perfis, planilhas, custosCalculados, variaveisGlobais } = data;
  
  // Filtrar apenas perfis ativos
  const perfisAtivos = perfis.filter(p => p.ativo);
  
  // Calcular totais
  const totalFTEs = perfisAtivos.reduce((acc, p) => acc + p.ftes, 0);
  const custoTotal = Object.values(custosCalculados).reduce((acc, c) => acc + c.custoTotal, 0);
  const custoMedioPorFTE = totalFTEs > 0 ? custoTotal / totalFTEs : 0;
  
  // Agrupar perfis por localidade
  const perfisPorLocalidade: Record<string, Perfil[]> = {};
  perfisAtivos.forEach(perfil => {
    if (!perfisPorLocalidade[perfil.localidade]) {
      perfisPorLocalidade[perfil.localidade] = [];
    }
    perfisPorLocalidade[perfil.localidade].push(perfil);
  });

  const html = `
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Relatório MSP-FTE - ${empresa.nome}</title>
  <style>
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
      font-size: 11pt;
      line-height: 1.6;
      color: #1a1a1a;
      padding: 20mm;
      background: white;
    }
    
    .header {
      text-align: center;
      margin-bottom: 30px;
      padding-bottom: 20px;
      border-bottom: 3px solid #2563eb;
    }
    
    .header h1 {
      font-size: 24pt;
      color: #2563eb;
      margin-bottom: 8px;
    }
    
    .header h2 {
      font-size: 16pt;
      color: #64748b;
      font-weight: normal;
    }
    
    .meta-info {
      display: flex;
      justify-content: space-between;
      margin-bottom: 30px;
      font-size: 10pt;
      color: #64748b;
    }
    
    .section {
      margin-bottom: 30px;
      page-break-inside: avoid;
    }
    
    .section-title {
      font-size: 14pt;
      font-weight: bold;
      color: #1e40af;
      margin-bottom: 15px;
      padding-bottom: 5px;
      border-bottom: 2px solid #e2e8f0;
    }
    
    .metrics-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 15px;
      margin-bottom: 20px;
    }
    
    .metric-card {
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      padding: 15px;
    }
    
    .metric-label {
      font-size: 9pt;
      color: #64748b;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      margin-bottom: 5px;
    }
    
    .metric-value {
      font-size: 20pt;
      font-weight: bold;
      color: #1e293b;
    }
    
    .metric-subtitle {
      font-size: 9pt;
      color: #64748b;
      margin-top: 3px;
    }
    
    table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 15px;
      font-size: 10pt;
    }
    
    thead {
      background: #f1f5f9;
    }
    
    th {
      padding: 10px;
      text-align: left;
      font-weight: 600;
      color: #475569;
      border-bottom: 2px solid #cbd5e1;
    }
    
    td {
      padding: 10px;
      border-bottom: 1px solid #e2e8f0;
    }
    
    tr:hover {
      background: #f8fafc;
    }
    
    .text-right {
      text-align: right;
    }
    
    .text-center {
      text-align: center;
    }
    
    .badge {
      display: inline-block;
      padding: 3px 8px;
      border-radius: 4px;
      font-size: 8pt;
      font-weight: 600;
      text-transform: uppercase;
    }
    
    .badge-blue {
      background: #dbeafe;
      color: #1e40af;
    }
    
    .badge-green {
      background: #dcfce7;
      color: #166534;
    }
    
    .badge-orange {
      background: #ffedd5;
      color: #9a3412;
    }
    
    .total-row {
      background: #f1f5f9;
      font-weight: 600;
    }
    
    .subtotal-row {
      background: #f8fafc;
      font-weight: 500;
    }
    
    .footer {
      margin-top: 50px;
      padding-top: 20px;
      border-top: 2px solid #e2e8f0;
      text-align: center;
      font-size: 9pt;
      color: #94a3b8;
    }
    
    @media print {
      body {
        padding: 15mm;
      }
      
      .section {
        page-break-inside: avoid;
      }
      
      .no-print {
        display: none;
      }
    }
  </style>
</head>
<body>
  <!-- Cabeçalho -->
  <div class="header">
    <h1>MSP-FTE Professional</h1>
    <h2>Relatório de Precificação e Custos</h2>
  </div>
  
  <!-- Informações Meta -->
  <div class="meta-info">
    <div>
      <strong>Empresa:</strong> ${empresa.nome}<br>
      <strong>Data de Geração:</strong> ${formatDate()}
    </div>
    <div style="text-align: right;">
      <strong>Perfis Ativos:</strong> ${perfisAtivos.length}<br>
      <strong>Total de FTEs:</strong> ${totalFTEs.toFixed(2)}
    </div>
  </div>
  
  <!-- Métricas Principais -->
  <div class="section">
    <h3 class="section-title">📊 Resumo Executivo</h3>
    <div class="metrics-grid">
      <div class="metric-card">
        <div class="metric-label">Total de FTEs</div>
        <div class="metric-value">${totalFTEs.toFixed(1)}</div>
        <div class="metric-subtitle">${perfisAtivos.length} perfis ativos</div>
      </div>
      <div class="metric-card">
        <div class="metric-label">Custo Total</div>
        <div class="metric-value">${formatCurrency(custoTotal)}</div>
        <div class="metric-subtitle">Custo mensal consolidado</div>
      </div>
      <div class="metric-card">
        <div class="metric-label">Custo Médio por FTE</div>
        <div class="metric-value">${formatCurrency(custoMedioPorFTE)}</div>
        <div class="metric-subtitle">Média ponderada</div>
      </div>
    </div>
  </div>
  
  <!-- Perfis por Localidade -->
  <div class="section">
    <h3 class="section-title">📍 Distribuição por Localidade</h3>
    ${Object.entries(perfisPorLocalidade).map(([localidade, perfisLocal]) => {
      const ftesLocal = perfisLocal.reduce((acc, p) => acc + p.ftes, 0);
      const custoLocal = perfisLocal.reduce((acc, p) => {
        const custo = custosCalculados[p.id];
        return acc + (custo?.custoTotal || 0);
      }, 0);
      
      return `
        <div style="margin-bottom: 25px;">
          <h4 style="font-size: 12pt; color: #1e293b; margin-bottom: 10px;">
            ${localidade}
            <span class="badge badge-blue">${perfisLocal.length} perfis</span>
            <span class="badge badge-green">${ftesLocal.toFixed(1)} FTEs</span>
            <span class="badge badge-orange">${formatCurrency(custoLocal)}</span>
          </h4>
          <table>
            <thead>
              <tr>
                <th>Perfil</th>
                <th class="text-center">FTEs</th>
                <th class="text-right">Custo Unitário</th>
                <th class="text-right">Custo Total</th>
                <th>Planilha Base</th>
              </tr>
            </thead>
            <tbody>
              ${perfisLocal.map(perfil => {
                const custo = custosCalculados[perfil.id];
                const planilha = planilhas[perfil.planilhaInterna];
                
                return `
                  <tr>
                    <td><strong>${perfil.perfil}</strong></td>
                    <td class="text-center">${perfil.ftes.toFixed(2)}</td>
                    <td class="text-right">${formatCurrency(custo?.custoUnitario || 0)}</td>
                    <td class="text-right">${formatCurrency(custo?.custoTotal || 0)}</td>
                    <td>${planilha?.nome || perfil.planilhaInterna}</td>
                  </tr>
                `;
              }).join('')}
              <tr class="subtotal-row">
                <td><strong>Subtotal ${localidade}</strong></td>
                <td class="text-center"><strong>${ftesLocal.toFixed(2)}</strong></td>
                <td class="text-right">-</td>
                <td class="text-right"><strong>${formatCurrency(custoLocal)}</strong></td>
                <td>-</td>
              </tr>
            </tbody>
          </table>
        </div>
      `;
    }).join('')}
  </div>
  
  <!-- Planilhas Utilizadas -->
  <div class="section">
    <h3 class="section-title">📋 Planilhas Configuradas</h3>
    <table>
      <thead>
        <tr>
          <th>Nome da Planilha</th>
          <th class="text-right">Salário Base</th>
          <th class="text-right">Remuneração Estratégica</th>
          <th class="text-center">Perfis Vinculados</th>
          <th>Localidade Padrão</th>
        </tr>
      </thead>
      <tbody>
        ${Object.entries(planilhas).map(([key, planilha]) => {
          const perfisVinculados = perfisAtivos.filter(p => p.planilhaInterna === key).length;
          
          return `
            <tr>
              <td><strong>${planilha.nome}</strong></td>
              <td class="text-right">${formatCurrency(planilha.salarioBase || 0)}</td>
              <td class="text-right">${formatCurrency(planilha.remuneracaoEstrategica || 0)}</td>
              <td class="text-center">${perfisVinculados}</td>
              <td>${planilha.localidadePadrao || '-'}</td>
            </tr>
          `;
        }).join('')}
      </tbody>
    </table>
  </div>
  
  <!-- Configurações Globais -->
  <div class="section">
    <h3 class="section-title">⚙️ Configurações Globais</h3>
    <table>
      <tbody>
        <tr>
          <td><strong>Vale Refeição</strong></td>
          <td class="text-right">${formatCurrency(variaveisGlobais.valeRefeicao || 0)}</td>
          <td><strong>Vale Transporte</strong></td>
          <td class="text-right">${formatCurrency(variaveisGlobais.valeTransporte || 0)}</td>
        </tr>
        <tr>
          <td><strong>Ixer</strong></td>
          <td class="text-right">${formatCurrency(variaveisGlobais.ixer || 0)}</td>
          <td><strong>Assistência Médica</strong></td>
          <td class="text-right">${formatCurrency(variaveisGlobais.assistenciaMedica || 0)}</td>
        </tr>
        ${variaveisGlobais.tributos ? `
        <tr>
          <td colspan="4" style="padding-top: 15px;"><strong>Tributos Configurados</strong></td>
        </tr>
        <tr>
          <td>ISS: ${variaveisGlobais.tributos.iss.toFixed(2)}%</td>
          <td>COFINS: ${variaveisGlobais.tributos.cofins.toFixed(2)}%</td>
          <td>PIS: ${variaveisGlobais.tributos.pis.toFixed(2)}%</td>
          <td>IRPJ: ${variaveisGlobais.tributos.irpj.toFixed(2)}%</td>
        </tr>
        ` : ''}
      </tbody>
    </table>
  </div>
  
  <!-- Rodapé -->
  <div class="footer">
    <p><strong>MSP-FTE Professional v2.1.0</strong></p>
    <p>Sistema profissional de precificação de recursos em projetos de tecnologia</p>
    <p>Relatório gerado em ${formatDate()}</p>
  </div>
</body>
</html>
  `;
  
  return html;
}

/**
 * Exporta o relatório como PDF usando a janela de impressão do navegador
 */
export function exportToPDF(data: PDFExportData): void {
  const html = generatePDFHTML(data);
  
  // Criar iframe oculto para impressão
  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  
  document.body.appendChild(iframe);
  
  const doc = iframe.contentWindow?.document;
  if (!doc) {
    console.error('Não foi possível criar documento para impressão');
    return;
  }
  
  doc.open();
  doc.write(html);
  doc.close();
  
  // Aguardar carregamento e iniciar impressão
  iframe.contentWindow?.focus();
  setTimeout(() => {
    iframe.contentWindow?.print();
    
    // Remover iframe após impressão
    setTimeout(() => {
      document.body.removeChild(iframe);
    }, 1000);
  }, 500);
}

/**
 * Gera HTML e abre em nova janela para visualização
 */
export function previewPDF(data: PDFExportData): void {
  const html = generatePDFHTML(data);
  const newWindow = window.open('', '_blank');
  
  if (newWindow) {
    newWindow.document.write(html);
    newWindow.document.close();
  } else {
    console.error('Não foi possível abrir janela de visualização');
  }
}

