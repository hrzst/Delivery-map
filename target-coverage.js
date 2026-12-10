(() => {
  'use strict';

  const byId = id => document.getElementById(id);
  const normalize = value => String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim().replace(/\s+/g, ' ');
  const escapeHTML = value => String(value || '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const stateNames = {
    AC:'Acre', AL:'Alagoas', AP:'Amapá', AM:'Amazonas', BA:'Bahia', CE:'Ceará', DF:'Distrito Federal',
    ES:'Espírito Santo', GO:'Goiás', MA:'Maranhão', MT:'Mato Grosso', MS:'Mato Grosso do Sul', MG:'Minas Gerais',
    PA:'Pará', PB:'Paraíba', PR:'Paraná', PE:'Pernambuco', PI:'Piauí', RJ:'Rio de Janeiro', RN:'Rio Grande do Norte',
    RS:'Rio Grande do Sul', RO:'Rondônia', RR:'Roraima', SC:'Santa Catarina', SP:'São Paulo', SE:'Sergipe', TO:'Tocantins'
  };
  const stateLookup = new Map();
  Object.entries(stateNames).forEach(([uf, name]) => {
    stateLookup.set(normalize(uf), uf);
    stateLookup.set(normalize(name), uf);
  });
  function stateCode(value) {
    const normalized = normalize(value);
    // A planilha de cidades anota uma única UF com referência a outra aba.
    if (/^sao paulo \(see tab "t1 state check"\)$/.test(normalized)) return 'SP';
    return stateLookup.get(normalized) || '';
  }
  const keyFor = (city, uf) => `${uf}|${normalize(city)}`;
  const coverage = [...window.DELIVERY_COVERAGE_DATA.records, ...window.DELIVERY_WEB_COVERAGE, ...(window.DELIVERY_BEE_COVERAGE || [])];
  const targets = window.TARGET_CITIES_DATA.records;
  const stateEnrichment = window.TARGET_STATE_ENRICHMENT || {};
  const coverageIndex = new Map();
  coverage.forEach(record => {
    const uf = stateCode(record.Estado);
    if (!uf || !normalize(record.Cidade)) return;
    const key = keyFor(record.Cidade, uf);
    if (!coverageIndex.has(key)) coverageIndex.set(key, []);
    coverageIndex.get(key).push(record);
  });
  const rows = targets.map(record => {
    const explicitUF = stateCode(record.Estado);
    const supplementedUF = !explicitUF ? stateCode(stateEnrichment[String(record.city_id)]) : '';
    const uf = explicitUF || supplementedUF;
    return {record, uf, supplemented: !!supplementedUF, matches: uf ? coverageIndex.get(keyFor(record.Cidade, uf)) || [] : []};
  });
  const search = byId('target-search');
  const state = byId('target-state');
  const tier = byId('target-tier');
  const status = byId('target-status');
  const partner = byId('target-partner');
  const unique = values => [...new Set(values.filter(Boolean))];
  const sorted = values => values.sort((a, b) => a.localeCompare(b, 'pt-BR', {numeric:true}));
  function addOption(select, value, label) {
    const option = document.createElement('option');
    option.value = value;
    option.textContent = label;
    select.appendChild(option);
  }
  sorted(unique(rows.map(row => row.uf))).forEach(uf => addOption(state, uf, `${stateNames[uf]} (${uf})`));
  if (rows.some(row => !row.uf)) addOption(state, '__missing__', 'UF não informada');
  sorted(unique(targets.map(record => record.Tier))).forEach(value => addOption(tier, value, value));
  ['Com registro', 'Sem correspondência', 'UF não informada'].forEach(value => addOption(status, value, value));
  sorted(unique(coverage.map(record => record.Parceiro))).forEach(value => addOption(partner, value, value));

  function selectedMatches(row) {
    return partner.value ? row.matches.filter(record => record.Parceiro === partner.value) : row.matches;
  }
  function situation(row, matches) {
    return !row.uf ? 'UF não informada' : matches.length ? 'Com registro' : 'Sem correspondência';
  }
  function details(matches) {
    const names = sorted(unique(matches.map(record => record.Parceiro)));
    if (!names.length) return '—';
    return names.map(name => {
      const entries = unique(matches.filter(record => record.Parceiro === name).map(record => {
        const parts = [];
        if (record['Bairro/Localidade']) parts.push(`Localidade: ${record['Bairro/Localidade']}`);
        if (record.Parceiro === 'Food Delivery') parts.push('Plataforma de gestão; a planilha informa que não fornece nem contrata entregadores.');
        const source = [record.aba ? `aba ${record.aba}` : '', record.celula ? `célula ${record.celula}` : ''].filter(Boolean).join(', ');
        if (source) parts.push(`Fonte: ${source}`);
        if (record.trecho) parts.push(`Trecho: ${record.trecho}`);
        const webLink = /^https:\/\//i.test(record.fonte_url || '') ? `<a href="${escapeHTML(record.fonte_url)}" target="_blank" rel="noopener noreferrer">Fonte pública (consulta ${escapeHTML(record.fonte_data || '')})</a>` : '';
        return [parts.map(escapeHTML).join(' · '), webLink].filter(Boolean).join(' · ');
      }));
      return `<div><strong>${escapeHTML(name)}</strong>${entries.map(entry => `<div class="results-note">${entry}</div>`).join('')}</div>`;
    }).join('');
  }
  function observations(matches) {
    const notes = unique(matches.filter(record => record.Observação).map(record => `${record.Parceiro || 'Parceiro não informado'}: ${record.Observação}`));
    return notes.length ? notes.map(note => `<div><strong>Observação:</strong> ${escapeHTML(note)}</div>`).join('') : '—';
  }
  const pageSize = targets.length || 133;
  let shown = pageSize;
  const statusRank = {'Com registro': 0, 'Sem correspondência': 1, 'UF não informada': 2};
  const statusClass = {'Com registro': 'matched', 'Sem correspondência': 'unmatched', 'UF não informada': 'missing'};
  function render() {
    const query = normalize(search.value);
    const visible = rows.map(row => {
      const matches = selectedMatches(row);
      return {...row, selected: matches, situation: situation(row, matches)};
    }).filter(row => {
      if (state.value && (state.value === '__missing__' ? !!row.uf : row.uf !== state.value)) return false;
      if (tier.value && row.record.Tier !== tier.value) return false;
      if (status.value && row.situation !== status.value) return false;
      return !query || normalize([row.record.Cidade, row.uf, stateNames[row.uf] || '', row.record.Estado].join(' ')).includes(query);
    }).sort((a, b) => statusRank[a.situation] - statusRank[b.situation] || String(a.record.Cidade || '').localeCompare(String(b.record.Cidade || ''), 'pt-BR', {sensitivity:'base'}) || a.uf.localeCompare(b.uf));
    const matched = visible.filter(row => row.situation === 'Com registro').length;
    const unmatched = visible.filter(row => row.situation === 'Sem correspondência').length;
    const missing = visible.filter(row => row.situation === 'UF não informada').length;
    byId('target-rate').textContent = visible.length ? `${(matched * 100 / visible.length).toLocaleString('pt-BR', {maximumFractionDigits: 1})}%` : '—';
    byId('target-count').textContent = visible.length.toLocaleString('pt-BR');
    byId('target-matched').textContent = matched.toLocaleString('pt-BR');
    byId('target-unmatched').textContent = unmatched.toLocaleString('pt-BR');
    byId('target-missing').textContent = missing.toLocaleString('pt-BR');
    const countShown = Math.min(shown, visible.length);
    byId('target-shown').textContent = `Exibindo ${countShown.toLocaleString('pt-BR')} de ${visible.length.toLocaleString('pt-BR')} localidades`;
    byId('target-more').hidden = countShown >= visible.length;
    byId('target-body').innerHTML = visible.length ? visible.slice(0, countShown).map(row => `<tr><td>${escapeHTML(row.record.Cidade || '—')}</td><td>${escapeHTML(row.uf || '—')}${row.supplemented ? '<br><span class="results-note">UF complementada</span>' : ''}</td><td>${escapeHTML(row.record.Tier || '—')}</td><td><span class="target-status ${statusClass[row.situation]}">${escapeHTML(row.situation)}</span></td><td>${details(row.selected)}</td><td>${observations(row.selected)}</td></tr>`).join('') : '<tr><td colspan="6">Nenhuma localidade encontrada para os filtros selecionados.</td></tr>';
    document.dispatchEvent(new CustomEvent('target-summary-change', {detail: {rate: visible.length ? `${(matched * 100 / visible.length).toLocaleString('pt-BR', {maximumFractionDigits: 1})}%` : '—', matched, total: visible.length}}));
  }
  document.addEventListener('coverage-state-change', event => {
    const container = byId('target-state-insights');
    if (!container) return;
    const uf = stateCode(event.detail);
    if (!uf) { container.hidden = true; container.innerHTML = ''; return; }
    const subset = rows.filter(row => row.uf === uf);
    const matched = subset.filter(row => row.matches.length > 0).length;
    const unmatched = subset.length - matched;
    const supplemented = subset.filter(row => row.supplemented).length;
    const rate = subset.length ? `${(matched * 100 / subset.length).toLocaleString('pt-BR', {maximumFractionDigits: 1})}%` : '—';
    container.hidden = false;
    container.innerHTML = `<div class="partner-list"><h3>Localidades-alvo em ${escapeHTML(uf)}</h3><p><strong>${escapeHTML(rate)}</strong> com registro explícito (${matched} de ${subset.length}); ${unmatched} sem correspondência.</p><p class="results-note">Total geral deste estado, independente dos filtros dos dois painéis. ${supplemented ? `${supplemented} localidade(s) com UF complementada. ` : ''}O cruzamento exige cidade e UF; registros de abrangência não são atribuídos. Alguns parceiros oferecem gestão de entregas e não necessariamente frota própria. Ter registro não confirma cobertura integral, e ausência de correspondência não comprova ausência de cobertura.</p></div>`;
  });
  [search, state, tier, status, partner].forEach(control => control.addEventListener(control === search ? 'input' : 'change', () => { shown = pageSize; render(); }));
  byId('target-more').addEventListener('click', () => { shown += pageSize; render(); });
  byId('target-clear').addEventListener('click', () => {
    [search, state, tier, status, partner].forEach(control => { control.value = ''; });
    shown = pageSize;
    render();
  });
  byId('target-toggle').addEventListener('click', () => {
    const panel = byId('target-results');
    const button = byId('target-toggle');
    panel.hidden = !panel.hidden;
    button.setAttribute('aria-expanded', String(!panel.hidden));
    button.textContent = panel.hidden ? 'Expandir ↓' : 'Recolher ↑';
  });
  document.addEventListener('target-refresh', render);
  render();
})();
