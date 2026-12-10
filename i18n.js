(() => {
  'use strict';

  // Translations apply to interface copy only. Source records remain unchanged.
  const copy = {
    'Ver detalhes':['View details','查看详情'],
    'Informações da planilha':['Spreadsheet information','表格信息'],
    'Registros de cobertura':['Coverage records','覆盖记录'],
    'Sem informações adicionais na planilha.':['No additional information in the spreadsheet.','表格中没有其他信息。'],
    'Os dados abaixo são registros das fontes e não confirmam cobertura integral.':['The entries below are source records and do not confirm complete coverage.','以下内容来自原始记录，并不代表完全覆盖。'],
    'Nenhum parceiro encontrado para esta seleção.':['No partners found for this selection.','所选范围内没有找到合作伙伴。'],
    'Legenda':['Legend','图例'],
    '● Dados de 04/12/2026':['● Data from 04/12/2026','● 数据截至 2026 年 12 月 4 日'],
    'Posições aproximadas. Localidades sem coordenadas compatíveis não aparecem no mapa.':['Approximate positions. Locations without matching coordinates are not shown on the map.','位置为近似值。缺少匹配坐标的地区不会显示在地图上。'],
    'Localidades sem posição:':['Locations without a position:','没有位置的地区：'],
    'Tema escuro':['Dark theme','深色主题'],
    'Fechar menu':['Close menu','关闭菜单'],
    'Tema claro':['Light theme','浅色主题'],
    'Alternar para tema escuro':['Switch to dark theme','切换为深色主题'],
    'Alternar para tema claro':['Switch to light theme','切换为浅色主题'],
    'Alvo':['Target','目标'],
    'Cobertura':['Coverage','覆盖'],
    'Alvo + cobertura':['Target + coverage','目标 + 覆盖'],
    'Selecionado':['Selected','已选择'],
    'Sem registros':['No records','无记录'],
    'Parceiros e localidades':['Partners and locations','合作伙伴和地区'],
    'Todos os parceiros com registro na seleção atual.':['All partners with records in the current selection.','当前筛选条件下有记录的所有合作伙伴。'],
    'Verde: cidade-alvo sem parceiro. Amarelo: cidade atendida por algum parceiro. Verde e amarelo: cidade-alvo já atendida.':['Green: target city without a partner. Yellow: city with a partner record. Green and yellow: target city with a partner record.','绿色：没有合作伙伴记录的目标城市。黄色：有合作伙伴记录的城市。绿黄：有合作伙伴记录的目标城市。'],
    'Navegação':['Navigation','导航'],
    'Explorar':['Explore','探索'],
    'Mapa de cobertura':['Coverage map','覆盖地图'],
    'Localidades-alvo':['Target locations','目标地区'],
    'Dados da cobertura':['Coverage data','覆盖数据'],
    'Uma visão da presença dos parceiros no Brasil, a partir da planilha fornecida.':['A view of partner presence in Brazil based on the supplied spreadsheet.','根据所提供的电子表格展示合作伙伴在巴西的业务分布。'],
    'Inteligência de cobertura   /   Brasil':['Coverage intelligence   /   Brazil','覆盖洞察   /   巴西'],
    '● Base da planilha':['● Spreadsheet data','● 电子表格数据'],
    'Visão geral':['Overview','概览'],
    'Presença dos parceiros de delivery por região, estado e cidade. Filtre, clique em um estado e compare com as localidades-alvo.':['Partner presence by region, state and city. Filter, click a state and compare with target locations.','按地区、州和城市查看合作伙伴的配送覆盖。筛选、点击州，并与目标地区进行比较。'],
    'Distribuição na seleção':['Distribution in the selection','所选范围内的分布'],
    'Comparação entre as cinco regiões e o avanço nas localidades-alvo.':['Comparison across the five regions and progress on target locations.','五个地区之间的对比以及目标地区的推进情况。'],
    'Registros':['Records','记录'],
    'Localidades':['Locations','地区'],
    'Parceiros':['Partners','合作伙伴'],
    'Localidades-alvo com registro':['Target locations with records','有记录的目标地区'],
    'com registro':['with records','有记录'],
    'em aberto':['open','未覆盖'],
    'Ver localidades-alvo →':['View target locations →','查看目标地区 →'],
    'Remover filtro':['Remove filter','移除筛选'],
    'Fechar detalhes':['Close details','关闭详情'],
    'Explore a presença dos parceiros por região, estado e cidade. Use os filtros para encontrar oportunidades e entender a distribuição da operação.':['Explore partner presence by region, state and city. Use the filters to find opportunities and understand the distribution of operations.','按地区、州和城市探索合作伙伴的业务分布。使用筛选条件寻找机会并了解运营分布。'],
    'Ver dados detalhados ↓':['View detailed data ↓','查看详细数据 ↓'],
    'Ver dados detalhados →':['View detailed data →','查看详细数据 →'],
    'Localidades-alvo':['Target locations','目标地区'],
    'Cobertura das cidades-alvo comparada aos registros dos parceiros por nome e UF.':['Coverage of target cities compared with partner records by name and state.','目标城市覆盖情况，按名称和州与合作伙伴记录进行对比。'],
    'Base de dados':['Data source','数据来源'],
    'Dados da cobertura':['Coverage data','覆盖数据'],
    'Detalhamento dos registros encontrados na planilha para a seleção atual.':['Details of the spreadsheet records for the current selection.','当前所选范围内的电子表格记录详情。'],
    'Indicadores de cobertura':['Coverage indicators','覆盖指标'],
    'Estados com registros':['States with records','有记录的州'],
    'Unidades federativas na seleção':['States in the selection','所选范围内的州'],
    'Localidades informadas':['Reported locations','已列出的地区'],
    'Nomes distintos por estado':['Distinct names by state','各州的不同地区名称'],
    'Parceiros':['Partners','合作伙伴'],
    'Parceiros distintos na seleção':['Distinct partners in the selection','所选范围内的不同合作伙伴'],
    'Linhas correspondentes aos filtros':['Rows matching the filters','符合筛选条件的行'],
    'Refine sua análise':['Refine your analysis','细化分析'],
    'Os indicadores, o mapa e a tabela respondem aos mesmos filtros. Registros nacionais ou sem UF aparecem na tabela, sem atribuição a estados.':['The indicators, map and table use the same filters. National records or records without a state appear in the table without being assigned to a state.','指标、地图和表格使用相同的筛选条件。全国性记录或未注明州的记录会显示在表格中，但不会归属于任何州。'],
    'Limpar filtros':['Clear filters','清除筛选'],
    'Buscar':['Search','搜索'],
    'Estado, cidade ou parceiro':['State, city or partner','州、城市或合作伙伴'],
    'Região':['Region','地区'],
    'Todas as regiões':['All regions','所有地区'],
    'Estado':['State','州'],
    'Todos os estados':['All states','所有州'],
    'Cidade / abrangência':['City / coverage area','城市 / 覆盖范围'],
    'Todas as localidades':['All locations','所有地区'],
    'Parceiro':['Partner','合作伙伴'],
    'Todos os parceiros':['All partners','所有合作伙伴'],
    'Todos os tiers':['All tiers','所有层级'],
    'Cobertura por estado':['Coverage by state','按州查看覆盖情况'],
    'Clique em um estado para ver os detalhes; clique novamente para desmarcar.':['Click a state to see details; click it again to deselect.','点击州查看详情；再次点击可取消选择。'],
    'Diminuir zoom':['Zoom out','缩小'],
    'Aumentar zoom':['Zoom in','放大'],
    'Resetar zoom':['Reset zoom','重置缩放'],
    'Tela cheia':['Fullscreen','全屏'],
    'Sair da tela cheia':['Exit fullscreen','退出全屏'],
    'Mapa dos estados brasileiros. Selecione um estado para ver detalhes.':['Map of Brazilian states. Select a state to see details.','巴西各州地图。选择一个州查看详情。'],
    'Legenda do mapa':['Map legend','地图图例'],
    'Norte':['North','北部'],
    'Nordeste':['Northeast','东北部'],
    'Centro-Oeste':['Central-West','中西部'],
    'Sudeste':['Southeast','东南部'],
    'Sul':['South','南部'],
    'Cor esmaecida: sem registros nos filtros':['Faded color: no records match the filters','颜色变淡：没有符合筛选条件的记录'],
    'Contorno escuro: estado selecionado':['Dark outline: selected state','深色边框：已选州'],
    'Detalhes do estado':['State details','州详情'],
    'Uma visão da sua seleção':['An overview of your selection','所选内容概览'],
    'Explore o mapa':['Explore the map','探索地图'],
    'Selecione um estado no mapa ou na tabela para ver os parceiros e localidades correspondentes.':['Select a state on the map or in the table to see its partners and locations.','在地图或表格中选择一个州，查看相应的合作伙伴和地区。'],
    'Planejamento de expansão':['Expansion planning','扩张规划'],
    'Cobertura das localidades-alvo':['Target location coverage','目标地区覆盖情况'],
    'Compare a lista de localidades-alvo com os registros dos parceiros por nome e UF.':['Compare target locations with partner records by name and state.','按名称和州对照目标地区列表与合作伙伴记录。'],
    'Localidades com registro':['Locations with records','有记录的地区'],
    'O percentual considera a situação selecionada.':['The percentage reflects the selected status.','该百分比基于所选状态计算。'],
    'Deslize para os lados para ver toda a tabela.':['Scroll sideways to see the full table.','左右滑动以查看完整表格。'],
    'Tabela de localidades-alvo':['Target locations table','目标地区表格'],
    'Tabela de dados da cobertura':['Coverage data table','覆盖数据表格'],
    'de':['of','/'],
    'localidades na seleção':['locations in the selection','个所选地区'],
    'Sem correspondência explícita':['No explicit match','没有明确匹配'],
    'UF não informada':['State not specified','未注明州'],
    'Como interpretar este resultado':['How to interpret this result','如何解读此结果'],
    'Percentual = localidades com ao menos um registro explícito ÷ localidades na seleção, incluindo as sem UF informada. Os filtros desta seção são independentes dos filtros do mapa; selecionar um parceiro altera os registros e as situações. O filtro de situação também restringe o total usado no cálculo. A lista inclui municípios e abrangências. Incluímos serviços de gestão e plataformas, que podem não fornecer entregadores. Um registro pode cobrir apenas parte da localidade; ausência de correspondência não prova ausência de cobertura. Alegações nacionais ou regionais não são distribuídas automaticamente.':['Percentage = locations with at least one explicit record ÷ locations in the selection, including those without a state. This section’s filters are independent of the map filters; selecting a partner changes the records and statuses. The status filter also restricts the total used in the calculation. The list includes municipalities and coverage areas. We include management services and platforms, which may not supply couriers. A record may cover only part of a location; no match does not prove an absence of coverage. National or regional claims are not automatically assigned to locations.','百分比 = 至少有一条明确记录的地区 ÷ 所选地区（包括未注明州的地区）。本部分的筛选条件独立于地图；选择合作伙伴会改变记录和状态。状态筛选也会限制计算所用的总数。列表包括市镇和覆盖范围。我们纳入了可能不提供配送员的管理服务和平台。一条记录可能只覆盖地区的一部分；没有匹配并不证明没有覆盖。全国或区域范围的声明不会自动分配至具体地区。'],
    'Buscar localidade':['Search locations','搜索地区'],
    'Nome ou UF':['Name or state code','名称或州代码'],
    'Tier da localidade':['Location tier','地区层级'],
    'Situação':['Status','状态'],
    'Todas as situações':['All statuses','所有状态'],
    'Recolher lista ↑':['Collapse list ↑','收起列表 ↑'],
    'Localidades na seleção':['Locations in the selection','所选地区'],
    'Confira os registros, áreas atendidas e eventuais pontos de atenção.':['Review records, service areas and points to note.','查看记录、服务区域及注意事项。'],
    'Localidade-alvo':['Target location','目标地区'],
    'Parceiros com registro':['Partners with records','有记录的合作伙伴'],
    'Área / observação':['Area / note','区域 / 备注'],
    'Mostrar mais localidades ↓':['Show more locations ↓','显示更多地区 ↓'],
    'Detalhamento dos registros encontrados na planilha.':['Details of records found in the spreadsheet.','电子表格中的记录详情。'],
    'Recolher ↑':['Collapse ↑','收起 ↑'],
    'Expandir ↓':['Expand ↓','展开 ↓'],
    'Bairro / localidade':['Neighborhood / location','街区 / 地区'],
    'Observação':['Note','备注'],
    'Nenhum resultado encontrado':['No results found','未找到结果'],
    'Tente alterar a busca ou limpar os filtros para ampliar sua análise.':['Try changing your search or clearing the filters to broaden your analysis.','尝试更改搜索词或清除筛选条件，以扩大分析范围。'],
    'Com registros':['With records','有记录'],
    'Sem registros':['No records','无记录'],
    'Alvo':['Target','目标'],
    'Cobertura':['Coverage','覆盖'],
    'Alvo + cobertura':['Target + coverage','目标 + 覆盖'],
    'Com registro':['With a record','有记录'],
    'Sem correspondência':['No match','无匹配'],
    'Localidades neste estado':['Locations in this state','该州的地区'],
    'Bee Delivery no estado':['Bee Delivery in this state','该州的 Bee Delivery'],
    'operação própria':['own operation','直营'],
    'franquia':['franchise','加盟'],
    'entregas/mês':['deliveries/month','月配送量'],
    'Nenhuma localidade na seleção.':['No locations in the selection.','所选范围内没有地区。'],
    'Parceiros na seleção':['Partners in the selection','所选范围内的合作伙伴'],
    'Nenhum registro para este estado com os filtros atuais.':['No records for this state with the current filters.','当前筛选条件下该州没有记录。'],
    'Filtros ativos:':['Active filters:','当前筛选：'],
    'Não informado':['Not specified','未注明'],
    'UF complementada':['State supplemented','州信息已补充'],
    'Nenhuma localidade encontrada para os filtros selecionados.':['No locations found for the selected filters.','未找到符合所选筛选条件的地区。'],
    'Observação:':['Note:','备注：'],
    'Fonte pública':['Public source','公开来源'],
    'declara uso de seu software em seis capitais; isso não comprova presença de entregadores, portanto não é somado ao indicador.':['reports use of its software in six state capitals; this does not demonstrate the presence of couriers and is therefore excluded from the indicator.','称其软件在六个州首府使用；这不能证明当地有配送员，因此未计入该指标。'],
    'Fontes: Delivery_Plan (1).xlsx, abas Tier; SaaS BR City Tiers (DBR definition) 2026-11-11.xlsx, aba City List;':['Sources: Delivery_Plan (1).xlsx, Tier sheets; SaaS BR City Tiers (DBR definition) 2026-11-11.xlsx, City List sheet;','来源：Delivery_Plan (1).xlsx（Tier 工作表）；SaaS BR City Tiers (DBR definition) 2026-11-11.xlsx（City List 工作表）；'],
    ', consultado em 04/12/2026; e':[', accessed on 04/12/2026; and','，查询于 2026 年 12 月 4 日；以及'],
    'para complementação de UFs. As bases são retratos extraídos das planilhas; alterações posteriores exigem nova extração. “Cidade” inclui também regiões e descrições de abrangência. A presença de um registro não comprova cobertura integral do estado ou da cidade. Mapa:':['for supplementing state codes. The datasets are snapshots extracted from spreadsheets; later changes require a new extraction. “City” also includes regions and coverage descriptions. A record does not prove full coverage of the state or city. Map:','用于补充州代码。这些数据是电子表格提取时的快照；后续变更需要重新提取。“城市”也包括区域和覆盖范围描述。有记录并不证明覆盖整个州或城市。地图：'],
    ', baseado em':[', based on','，基于'],
    '; formato adaptado para uso local.':['; format adapted for local use.','；格式已调整以供本地使用。']
  };
  const patterns = [
    [/^(Registros|Localidades|Parceiros)$/, key => {
      const labels = {Registros:['Records','记录'], Localidades:['Locations','地区'], Parceiros:['Partners','合作伙伴']};
      return [labels[key][0], labels[key][1]];
    }],
    [/^(Norte|Nordeste|Centro-Oeste|Sudeste|Sul) · ([A-Z]{2})$/, (region,uf) => [`${copy[region][0]} · ${uf}`,`${copy[region][1]} · ${uf}`]],
    [/^(\d+) estados com registros$/, n => [`${n} states with records`,`${n} 个州有记录`]],
    [/^(\d+)$/, n => [n,n]],
    [/^([\d.,]+) registro\(s\)$/, n => [`${n} record(s)`,`${n} 条记录`]],
    [/^Exibindo ([\d.,]+) de ([\d.,]+) localidades$/, (a,b) => [`Showing ${a} of ${b} locations`,`显示 ${a} / ${b} 个地区`]],
    [/^Localidades-alvo em (.+)$/, uf => [`Target locations in ${uf}`,`${uf} 的目标地区`]],
    [/^com registro explícito \((\d+) de (\d+)\); (\d+) sem correspondência\.$/, (a,b,c) => [`with an explicit record (${a} of ${b}); ${c} without a match.`,`有明确记录（${a} / ${b}）；${c} 个无匹配。`]],
    [/^Total geral deste estado, independente dos filtros dos dois painéis\. (?:(\d+) localidade\(s\) com UF complementada\. )?O cruzamento exige cidade e UF; registros de abrangência não são atribuídos\. Alguns parceiros oferecem gestão de entregas e não necessariamente frota própria\. Ter registro não confirma cobertura integral, e ausência de correspondência não comprova ausência de cobertura\.$/, n => [`Statewide total, independent of the filters in both panels. ${n ? `${n} location(s) have a supplemented state. ` : ''}Matching requires a city and state; coverage-area records are not assigned. Some partners provide delivery management and may not have their own fleet. A record does not confirm complete coverage, and no match does not prove an absence of coverage.`,`全州总计，不受两个面板的筛选条件影响。${n ? `${n} 个地区的州信息已补充。` : ''}匹配要求城市和州均一致；覆盖范围记录不会分配到具体地区。部分合作伙伴提供配送管理服务，未必拥有自有配送团队。有记录不代表完全覆盖，没有匹配也不证明没有覆盖。`]],
    [/^(Busca|Região|Estado|Localidade|Parceiro|Tier): (.+)$/, (key,value) => {
      const labels = {Busca:['Search','搜索'],Região:['Region','地区'],Estado:['State','州'],Localidade:['Location','地区'],Parceiro:['Partner','合作伙伴'],Tier:['Tier','层级']};
      const region = key === 'Região' && copy[value] ? copy[value] : [value,value];
      return [`${labels[key][0]}: ${region[0]}`,`${labels[key][1]}：${region[1]}`];
    }],
    [/^(.+), ([A-Z]{2}), região (Norte|Nordeste|Centro-Oeste|Sudeste|Sul)\. (Possui registros na seleção|Sem registros na seleção)$/, (name,uf,region,status) => [`${name}, ${uf}, ${copy[region][0]} region. ${status === 'Possui registros na seleção' ? 'Has records in the selection' : 'No records in the selection'}`,`${name}，${uf}，${copy[region][1]}地区。${status === 'Possui registros na seleção' ? '所选范围内有记录' : '所选范围内无记录'}`]],
    [/^Fonte pública \(consulta (.+)\)$/, date => [`Public source (accessed ${date})`,`公开来源（查询日期 ${date}）`]],
    [/^Plataforma de gestão; a planilha informa que não fornece nem contrata entregadores\.$/, () => ['Management platform; the spreadsheet says it does not provide or hire couriers.','管理平台；电子表格显示其不提供或雇用配送员。']]
  ];
  const allowed = new Set(['pt-BR','en','zh-CN']);
  const nodeState = new WeakMap();
  const attributeState = new WeakMap();
  let language = 'pt-BR';
  let observer;

  function translate(text, node) {
    const trimmed = text.trim();
    if (!trimmed) return text;
    if (language !== 'pt-BR' && node.parentElement && node.parentElement.matches('.target-method p') && trimmed.endsWith('. A') && copy[trimmed.slice(0, -2)]) {
      return text.replace(trimmed, copy[trimmed.slice(0, -2)][language === 'en' ? 0 : 1] + ' ');
    }
    if (language !== 'pt-BR' && node.parentElement && node.parentElement.matches('#target-body .results-note') && trimmed !== 'UF complementada') {
      const labels = language === 'en' ? ['Location: ', 'Source: sheet ', 'cell ', 'Excerpt: ', 'Management platform; the spreadsheet says it does not provide or hire couriers.'] : ['地区：', '来源：工作表 ', '单元格 ', '摘录：', '管理平台；电子表格显示其不提供或雇用配送员。'];
      return text.replace(/^Localidade: /, labels[0]).replace(/(^| · )Fonte: aba /, `$1${labels[1]}`).replace(/, célula /, `, ${labels[2]}`).replace(/(^| · )Trecho: /, `$1${labels[3]}`).replace('Plataforma de gestão; a planilha informa que não fornece nem contrata entregadores.', labels[4]);
    }
    // These words are only UI labels in the target summary, not source data.
    if ((trimmed === 'de' || trimmed === 'localidades na seleção') && !(node.parentElement && node.parentElement.closest('.target-primary'))) return text;
    let translated = copy[trimmed];
    if (!translated) {
      for (const [pattern, make] of patterns) {
        const match = trimmed.match(pattern);
        if (match) { translated = make(...match.slice(1)); break; }
      }
    }
    if (!translated || language === 'pt-BR') return text;
    return text.replace(trimmed, translated[language === 'en' ? 0 : 1]);
  }
  function isSourceNode(node) {
    const parent = node.parentElement;
    if (!parent) return true;
    if (parent.closest('script, style, #language-select, .footer-note a')) return true;
    if (parent.closest('#table-body')) {
      const saved = nodeState.get(node);
      return !(parent.matches('a') || (parent.matches('td:first-child') && (saved ? saved.original : node.nodeValue).trim() === 'Não informado'));
    }
    if (parent.closest('#target-body')) {
      if (parent.matches('strong')) {
        const saved = nodeState.get(node);
        return (saved ? saved.original : node.nodeValue).trim() !== 'Observação:';
      }
      return !parent.matches('.target-status, td[colspan], a, .results-note');
    }
    if (parent.closest('#city option, #partner option, #target-partner option')) return parent.value !== '';
    if (parent.closest('.partner-detail-record')) return true;
    return false;
  }
  function updateText(node) {
    if (isSourceNode(node)) return;
    const current = node.nodeValue;
    let state = nodeState.get(node);
    if (!state || current !== state.rendered) state = {original: current};
    state.rendered = translate(state.original, node);
    if (current !== state.rendered) node.nodeValue = state.rendered;
    nodeState.set(node, state);
  }
  function updateAttribute(element, name) {
    if (!element.hasAttribute(name)) return;
    const current = element.getAttribute(name);
    let states = attributeState.get(element);
    if (!states) { states = {}; attributeState.set(element, states); }
    let state = states[name];
    if (!state || current !== state.rendered) state = {original: current};
    state.rendered = translate(state.original, element);
    if (current !== state.rendered) element.setAttribute(name, state.rendered);
    states[name] = state;
  }
  function apply() {
    if (observer) observer.disconnect();
    document.documentElement.lang = language;
    document.title = language === 'en' ? 'Coverage Map | Delivery' : language === 'zh-CN' ? '覆盖地图 | Delivery' : 'Mapa de Cobertura | Delivery';
    const meta = document.querySelector('meta[name="description"]');
    if (meta) meta.content = language === 'en' ? 'Delivery partner coverage dashboard in Brazil.' : language === 'zh-CN' ? '巴西配送合作伙伴覆盖情况仪表板。' : 'Painel de cobertura de parceiros de delivery no Brasil.';
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) updateText(walker.currentNode);
    document.querySelectorAll('[aria-label], [placeholder]').forEach(el => { updateAttribute(el, 'aria-label'); updateAttribute(el, 'placeholder'); });
    if (observer) observer.observe(document.body, {subtree:true, childList:true, characterData:true, attributes:true, attributeFilter:['aria-label','placeholder']});
  }
  function init() {
    const select = document.getElementById('language-select');
    if (!select) return;
    try { const saved = localStorage.getItem('delivery-map-language'); if (allowed.has(saved)) language = saved; } catch (_) { /* Storage can be unavailable in private contexts. */ }
    select.value = language;
    observer = new MutationObserver(() => apply());
    apply();
    select.addEventListener('change', () => {
      language = allowed.has(select.value) ? select.value : 'pt-BR';
      try { localStorage.setItem('delivery-map-language', language); } catch (_) { /* Language still works for this page. */ }
      apply();
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, {once:true});
  else init();
})();
