(() => {
  'use strict';

  const records = [...window.DELIVERY_COVERAGE_DATA.records, ...window.DELIVERY_WEB_COVERAGE, ...(window.DELIVERY_BEE_COVERAGE || [])];
  const regions = { Norte:['AC','AP','AM','PA','RO','RR','TO'], Nordeste:['AL','BA','CE','MA','PB','PE','PI','RN','SE'], 'Centro-Oeste':['DF','GO','MT','MS'], Sudeste:['ES','MG','RJ','SP'], Sul:['PR','RS','SC'] };
  const regionOf = uf => Object.keys(regions).find(region => regions[region].includes(uf)) || '';
  const states = Object.fromEntries(BRAZIL_MAP.locations.map(item => [item.id.toUpperCase(), item.name]));
  const normalize = value => String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim().replace(/\s+/g, ' ');
  const escapeHTML = value => String(value || '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const unique = values => [...new Set(values.filter(Boolean))];
  const byId = id => document.getElementById(id);

  const STATE_NAME_TO_UF = {
    'acre':'AC','alagoas':'AL','amapa':'AP','amazonas':'AM','bahia':'BA','ceara':'CE','distrito federal':'DF','espirito santo':'ES','goias':'GO','maranhao':'MA','mato grosso':'MT','mato grosso do sul':'MS','minas gerais':'MG','para':'PA','paraiba':'PB','parana':'PR','pernambuco':'PE','piaui':'PI','rio de janeiro':'RJ','rio grande do norte':'RN','rio grande do sul':'RS','rondonia':'RO','roraima':'RR','santa catarina':'SC','sao paulo':'SP','sergipe':'SE','tocantins':'TO'
  };

  function extractUf(value) {
    const raw = String(value || '').trim();
    if (!raw || /blank in source/i.test(raw)) return '';
    const direct = raw.match(/\b([A-Z]{2})\b/);
    if (direct && states[direct[1]]) return direct[1];
    const normalized = normalize(raw.replace(/\s*\(.*?\)\s*/g, ''));
    return STATE_NAME_TO_UF[normalized] || '';
  }

  function cityKey(uf, city) {
    return `${uf}|${normalize(city)}`;
  }

  function buildTargetIndex() {
    const enrichment = window.TARGET_STATE_ENRICHMENT || {};
    const targetRecords = (window.TARGET_CITIES_DATA && window.TARGET_CITIES_DATA.records) || [];
    const index = new Map();
    const stateIndex = new Map();
    let unresolved = 0;

    targetRecords.forEach(record => {
      const uf = extractUf(record.Estado) || extractUf(enrichment[String(record.city_id)]);
      const normalizedCity = normalize(record.Cidade);
      if (!uf || !normalizedCity) {
        unresolved += 1;
        return;
      }
      const key = cityKey(uf, record.Cidade);
      if (!index.has(key)) {
        index.set(key, { uf, city: record.Cidade, normalizedCity, targetCount: 0, coverageCount: 0, records: [] });
      }
      const entry = index.get(key);
      entry.targetCount += 1;
      entry.records.push(record);
      if (!stateIndex.has(uf)) stateIndex.set(uf, new Set());
      stateIndex.get(uf).add(key);
    });

    return { index, stateIndex, unresolved };
  }

  function buildCoverageIndex() {
    const index = new Map();
    const stateIndex = new Map();
    records.forEach(record => {
      const uf = extractUf(record.Estado);
      const normalizedCity = normalize(record.Cidade);
      if (!uf || !normalizedCity) return;
      const key = cityKey(uf, record.Cidade);
      if (!index.has(key)) {
        index.set(key, { uf, city: record.Cidade, normalizedCity, targetCount: 0, coverageCount: 0, coverageRecords: [] });
      }
      const entry = index.get(key);
      entry.coverageCount += 1;
      entry.coverageRecords.push(record);
      if (!stateIndex.has(uf)) stateIndex.set(uf, new Set());
      stateIndex.get(uf).add(key);
    });
    return { index, stateIndex };
  }

  const targetData = buildTargetIndex();
  const coverageData = buildCoverageIndex();

  const search = byId('search'), region = byId('region'), state = byId('state'), partner = byId('partner'), tier = byId('tier');
  const partnersGrid = byId('partners-grid');
  const mapCanvas = document.querySelector('.map-canvas');
  const mapViewport = byId('map-viewport');
  const mapControls = {
    zoomIn: byId('map-zoom-in'),
    zoomOut: byId('map-zoom-out'),
    reset: byId('map-zoom-reset'),
    fullscreen: byId('map-fullscreen')
  };
  const legendTargetCount = byId('legend-target-count');
  const legendCoveredCount = byId('legend-covered-count');
  const legendBothCount = byId('legend-both-count');

  let selected = null;
  let zoomLevel = 1;
  let panX = 0;
  let panY = 0;
  const MIN_ZOOM = 1;
  const MAX_ZOOM = 4;
  const ZOOM_STEP = 0.25;

  function option(select, value, label) {
    const node = document.createElement('option');
    node.value = value;
    node.textContent = label;
    select.appendChild(node);
  }

  Object.keys(regions).forEach(name => option(region, name, name));
  Object.entries(states).sort((a,b) => a[1].localeCompare(b[1], 'pt-BR')).forEach(([uf,name]) => option(state, uf, `${name} (${uf})`));
  unique(records.map(r => r.Parceiro)).sort((a,b) => a.localeCompare(b, 'pt-BR')).forEach(name => option(partner, name, name));
  unique(records.map(r => r.Tier)).sort((a,b) => a.localeCompare(b, 'pt-BR', {numeric:true})).forEach(value => option(tier, value, value));

  function updateGeographyOptions() {
    const previousState = state.value;
    state.innerHTML = '<option value="">Todos os estados</option>';
    Object.entries(states)
      .filter(([uf]) => !region.value || regionOf(uf) === region.value)
      .sort((a,b) => a[1].localeCompare(b[1], 'pt-BR'))
      .forEach(([uf,name]) => option(state, uf, `${name} (${uf})`));
    if ([...state.options].some(item => item.value === previousState)) state.value = previousState;
  }
  updateGeographyOptions();

  const svg = byId('brazil-map');
  const markerLayer = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  markerLayer.setAttribute('id', 'city-marker-layer');

  BRAZIL_MAP.locations.forEach(item => {
    const uf = item.id.toUpperCase();
    const path = document.createElementNS('http://www.w3.org/2000/svg','path');
    path.setAttribute('d', item.path);
    path.setAttribute('class','state-shape');
    path.setAttribute('tabindex','0');
    path.setAttribute('role','button');
    path.setAttribute('aria-label', `${item.name}, ${uf}`);
    path.dataset.uf = uf;
    path.dataset.region = regionOf(uf);
    const title = document.createElementNS('http://www.w3.org/2000/svg','title');
    title.textContent = `${item.name} (${uf})`;
    path.appendChild(title);
    const toggleSelection = () => { selected = selected === uf ? null : uf; render(); };
    path.addEventListener('click', toggleSelection);
    path.addEventListener('keydown', event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); toggleSelection(); } });
    svg.appendChild(path);
  });
  svg.appendChild(markerLayer);

  function filtered() {
    const q = normalize(search.value.trim());
    return records.filter(r => {
      const uf = extractUf(r.Estado);
      if (region.value && regionOf(uf) !== region.value) return false;
      if (state.value && uf !== state.value) return false;
      if (partner.value && r.Parceiro !== partner.value) return false;
      if (tier.value && r.Tier !== tier.value) return false;
      return !q || normalize([r.Estado, states[uf] || '', r.Cidade, r['Bairro/Localidade'] || '', r.Parceiro, r.Observação || '', r.Tier].join(' ')).includes(q);
    });
  }

  function applyZoom() {
    if (!mapViewport) return;
    mapViewport.style.transition = panDrag ? 'none' : '';
    mapViewport.style.transform = `translate(${panX}px, ${panY}px) scale(${zoomLevel})`;
    mapViewport.style.transformOrigin = 'center center';
    const stage = mapViewport.parentElement;
    if (stage) stage.classList.toggle('is-pannable', zoomLevel > 1.01);
    mapControls.zoomOut.disabled = zoomLevel <= MIN_ZOOM + 0.001;
    mapControls.zoomIn.disabled = zoomLevel >= MAX_ZOOM - 0.001;
    mapControls.reset.disabled = Math.abs(zoomLevel - 1) < 0.001 && Math.abs(panX) < 1 && Math.abs(panY) < 1;
  }

  function setZoom(next) {
    zoomLevel = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Number(next.toFixed(2))));
    if (zoomLevel <= 1.01) { panX = 0; panY = 0; }
    applyZoom();
  }

  function toggleFullscreen() {
    if (!mapCanvas) return;
    if (document.fullscreenElement === mapCanvas) document.exitFullscreen().catch(() => {});
    else mapCanvas.requestFullscreen().catch(() => {});
  }

  function updateFullscreenButton() {
    const expanded = document.fullscreenElement === mapCanvas;
    if (!mapControls.fullscreen) return;
    mapControls.fullscreen.setAttribute('aria-pressed', String(expanded));
    mapControls.fullscreen.setAttribute('title', expanded ? 'Sair da tela cheia' : 'Tela cheia');
  }

  function stateBBox(uf) {
    const path = svg.querySelector(`.state-shape[data-uf="${uf}"]`);
    if (!path) return null;
    try { return path.getBBox(); } catch (_) { return null; }
  }

  function buildVisibleCoverageIndex(visible) {
    const coverageMap = new Map();
    visible.forEach(record => {
      const uf = extractUf(record.Estado);
      const normalizedCity = normalize(record.Cidade);
      if (!uf || !normalizedCity) return;
      const key = cityKey(uf, record.Cidade);
      if (!coverageMap.has(key)) {
        coverageMap.set(key, { uf, city: record.Cidade, normalizedCity, targetCount: 0, coverageCount: 0, coverageRecords: [] });
      }
      const entry = coverageMap.get(key);
      entry.coverageCount += 1;
      entry.coverageRecords.push(record);
    });
    return coverageMap;
  }

  function cityMarkerStatus(entry) {
    if (entry.targetCount > 0 && entry.coverageCount > 0) return 'both';
    if (entry.targetCount > 0) return 'target';
    return 'covered';
  }

  function cityAnchor(uf, city) {
    const anchors = window.CITY_ANCHORS || {};
    const direct = anchors[`${uf}|${city}`];
    if (direct) return direct;
    const wanted = normalize(city);
    const sameUf = Object.keys(anchors).find(key => key.startsWith(`${uf}|`) && normalize(key.slice(3)) === wanted);
    if (sameUf) return anchors[sameUf];
    return null;
  }

  function markerLayoutForState(uf, visibleCoverageMap) {
    const combined = [];
    const seen = new Set();
    const targetKeys = targetData.stateIndex.get(uf) || new Set();
    const coverageKeys = [];

    visibleCoverageMap.forEach((value, key) => {
      if (value.uf === uf) coverageKeys.push(key);
    });

    targetKeys.forEach(key => {
      const targetEntry = targetData.index.get(key);
      const coverageEntry = visibleCoverageMap.get(key);
      combined.push({
        uf,
        city: targetEntry.city,
        normalizedCity: targetEntry.normalizedCity,
        targetCount: targetEntry.targetCount,
        coverageCount: coverageEntry ? coverageEntry.coverageCount : 0,
        coverageRecords: coverageEntry ? coverageEntry.coverageRecords : []
      });
      seen.add(key);
    });

    coverageKeys.forEach(key => {
      if (seen.has(key)) return;
      const coverageEntry = visibleCoverageMap.get(key);
      combined.push({
        uf,
        city: coverageEntry.city,
        normalizedCity: coverageEntry.normalizedCity,
        targetCount: 0,
        coverageCount: coverageEntry.coverageCount,
        coverageRecords: coverageEntry.coverageRecords
      });
      seen.add(key);
    });

    return combined.sort((a,b) => a.normalizedCity.localeCompare(b.normalizedCity, 'pt-BR'));
  }

  function createMarkerGeometry(group, status, size) {
    const outer = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    outer.setAttribute('r', String(size));
    outer.setAttribute('class', 'city-marker-outer');
    group.appendChild(outer);

    if (status === 'both') {
      const left = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      left.setAttribute('d', `M 0 -${size} A ${size} ${size} 0 0 0 0 ${size} Z`);
      left.setAttribute('class', 'city-marker-half target');
      group.appendChild(left);
      const right = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      right.setAttribute('d', `M 0 -${size} A ${size} ${size} 0 0 1 0 ${size} Z`);
      right.setAttribute('class', 'city-marker-half covered');
      group.appendChild(right);
    } else {
      const fill = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      fill.setAttribute('r', String(Math.max(4.4, size - 2.8)));
      fill.setAttribute('class', `city-marker-fill ${status}`);
      group.appendChild(fill);
    }

    const core = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    core.setAttribute('r', String(Math.max(1.8, size * 0.24)));
    core.setAttribute('class', 'city-marker-core');
    group.appendChild(core);
  }

  function renderCityMarkers(visible) {
    markerLayer.innerHTML = '';
    const visibleCoverageMap = buildVisibleCoverageIndex(visible);
    let targetCities = 0;
    let coveredCities = 0;
    let overlappingCities = 0;
    let unplacedCities = 0;

    Object.keys(states).forEach(uf => {
      const entries = markerLayoutForState(uf, visibleCoverageMap);
      if (!entries.length) return;
      entries.forEach(entry => {
        const anchor = cityAnchor(uf, entry.city);
        if (!anchor) { unplacedCities += 1; return; }
        const [cx, cy] = anchor;
        const status = cityMarkerStatus(entry);
        const repeatCount = Math.max(entry.targetCount, entry.coverageCount);
        const size = repeatCount > 1 ? 8.8 : 7.2;

        if (status === 'target') targetCities += 1;
        if (status === 'covered') coveredCities += 1;
        if (status === 'both') overlappingCities += 1;

        const group = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        group.setAttribute('class', `city-marker is-${status}${repeatCount > 1 ? ' is-repeated' : ''}`);
        group.setAttribute('transform', `translate(${cx.toFixed(2)} ${cy.toFixed(2)})`);
        group.setAttribute('role', 'button');
        group.setAttribute('tabindex', '0');
        group.dataset.city = entry.city;
        group.dataset.uf = uf;
        const label = `${entry.city}, ${states[uf] || uf} (${uf})`;
        group.setAttribute('aria-label', label);
        createMarkerGeometry(group, status, size);

        if (repeatCount > 1) {
          const ring = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
          ring.setAttribute('r', String(size + 2.2));
          ring.setAttribute('class', 'city-marker-repeat-ring');
          group.appendChild(ring);
        }

        const title = document.createElementNS('http://www.w3.org/2000/svg', 'title');
        title.textContent = `${label}. Alvo: ${entry.targetCount}. Cobertura: ${entry.coverageCount}.`;
        group.appendChild(title);

        const showCity = event => {
          event.preventDefault();
          event.stopPropagation();
          markerLayer.querySelectorAll('.city-marker.is-active').forEach(node => node.classList.remove('is-active'));
          group.classList.add('is-active');
          openCityPop(entry, uf, event.currentTarget);
        };
        group.addEventListener('click', showCity);
        group.addEventListener('keydown', event => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            showCity(event);
          }
        });
        markerLayer.appendChild(group);
      });
    });

    if (legendTargetCount) legendTargetCount.textContent = String(targetCities);
    if (legendCoveredCount) legendCoveredCount.textContent = String(coveredCities);
    if (legendBothCount) legendBothCount.textContent = String(overlappingCities);
    byId('legend-unplaced-count').textContent = String(unplacedCities);
  }

  const detailsCard = document.querySelector('.details-card');
  const detailsClose = byId('details-close');
  const cityPop = byId('city-pop');
  const isMobile = () => window.matchMedia('(max-width: 800px)').matches;
  let cityFocus = null;

  function partnerNamesForCity(city, uf) {
    const names = unique(records.filter(record => extractUf(record.Estado) === uf && normalize(record.Cidade) === normalize(city)).map(record => record.Parceiro));
    return names.sort((a, b) => a.localeCompare(b, 'pt-BR'));
  }

  function closeCityPop() {
    if (!cityPop) return;
    cityPop.hidden = true;
    cityFocus = null;
  }

  function openCityPop(entry, uf, marker) {
    if (!cityPop) return;
    cityFocus = { city: entry.city, uf };
    const names = partnerNamesForCity(entry.city, uf);
    byId('city-pop-name').textContent = entry.city;
    byId('city-pop-state').textContent = `${states[uf] || uf} · ${uf}`;
    byId('city-pop-meta').textContent = names.length ? `Atendida por ${names.slice(0, 3).join(', ')}${names.length > 3 ? ` +${names.length - 3}` : ''}` : 'Sem parceiro com registro nesta cidade.';
    const canvas = cityPop.parentElement;
    const point = marker.getBoundingClientRect();
    const bounds = canvas.getBoundingClientRect();
    const width = Math.min(228, bounds.width - 24);
    const left = Math.min(Math.max(12, point.left - bounds.left), Math.max(12, bounds.width - width - 12));
    const top = Math.max(12, point.bottom - bounds.top + 8);
    cityPop.style.left = `${left}px`;
    cityPop.style.top = `${top}px`;
    cityPop.hidden = false;
  }

  function revealCityDetails() {
    if (!cityFocus) return;
    const scrollY = window.scrollY;
    selected = cityFocus.uf;
    render();
    const detail = byId('state-content');
    if (detail) {
      const note = document.createElement('p');
      note.className = 'results-note city-picked';
      note.textContent = `Cidade selecionada: ${cityFocus.city} · ${states[cityFocus.uf] || cityFocus.uf} (${cityFocus.uf})`;
      detail.prepend(note);
    }
    closeCityPop();
    const target = detailsCard || detail;
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    else window.scrollTo(0, scrollY);
  }

  function openSheet() {
    if (!isMobile() || !selected) return;
    detailsCard.classList.add('is-open');
    document.body.classList.add('sheet-open');
  }

  function closeSheet() {
    detailsCard.classList.remove('is-open');
    document.body.classList.remove('sheet-open');
  }

  detailsClose.addEventListener('click', closeSheet);
  if (byId('city-pop-close')) byId('city-pop-close').addEventListener('click', closeCityPop);
  if (byId('city-pop-more')) byId('city-pop-more').addEventListener('click', revealCityDetails);
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    if (cityPop && !cityPop.hidden) closeCityPop();
    else closeSheet();
  });
  document.addEventListener('click', event => {
    if (document.body.classList.contains('sheet-open') && !detailsCard.contains(event.target) && !event.target.closest('.state-shape')) closeSheet();
  });

  const pages = {
    partners: document.querySelector('.page-block[data-page="partners"]'),
    mapa: document.querySelector('.page-block[data-page="mapa"]'),
    'target-coverage': document.querySelector('.page-block[data-page="target-coverage"]'),
    resultados: document.querySelector('.page-block[data-page="resultados"]')
  };
  let currentPage = 'partners';
  const pageKeys = Object.keys(pages);

  function showPage(name, force) {
    if (!pages[name]) name = 'partners';
    if (name === currentPage && !force) { window.scrollTo({top:0}); return; }
    const changed = name !== currentPage;
    currentPage = name;
    pageKeys.forEach(key => { if (pages[key]) pages[key].hidden = key !== name; });
    document.querySelectorAll('.nav-item').forEach(item => item.classList.toggle('active', item.dataset.nav === name));
    if (history.replaceState) history.replaceState(null, '', name === 'partners' ? location.pathname + location.search : `#${name}`);
    if (changed) { window.scrollTo(0, 0); closeSheet(); if (name === 'target-coverage') document.dispatchEvent(new CustomEvent('target-refresh')); }
  }

  document.querySelectorAll('[data-nav]').forEach(link => link.addEventListener('click', event => { event.preventDefault(); showPage(link.dataset.nav); }));

  function pageFromHash() {
    const hash = (location.hash || '').replace('#', '');
    showPage(pages[hash] ? hash : 'partners', true);
  }

  window.addEventListener('hashchange', pageFromHash);
  pageFromHash();

  const regionColors = { Norte:'var(--color-norte)', Nordeste:'var(--color-nordeste)', 'Centro-Oeste':'var(--color-centro-oeste)', Sudeste:'var(--color-sudeste)', Sul:'var(--color-sul)' };
  let chartMetric = 'records';
  const chartMetricLabel = { records:'registros', localities:'localidades', partners:'parceiros' };

  function renderChart(visible) {
    const regionNames = Object.keys(regions);
    const valueFor = (regionName) => {
      const subset = visible.filter(r => regionOf(extractUf(r.Estado)) === regionName);
      if (chartMetric === 'records') return subset.length;
      if (chartMetric === 'localities') return new Set(subset.filter(r => r.Cidade).map(r => `${extractUf(r.Estado)}|${normalize(r.Cidade)}`)).size;
      return unique(subset.map(r => r.Parceiro)).length;
    };
    const values = regionNames.map(valueFor);
    const max = Math.max(1, ...values);
    byId('region-chart').setAttribute('aria-label', `Distribuição por região: ${chartMetricLabel[chartMetric]}`);
    byId('region-chart').innerHTML = regionNames.map((name, i) => {
      const value = values[i];
      const width = (value / max) * 100;
      return `<div class="bar-row"><span class="bar-label"><i style="background:${regionColors[name]}"></i>${escapeHTML(name)}</span><span class="bar-track"><span class="bar-fill" style="width:${width.toFixed(1)}%;background:${regionColors[name]}"></span></span><span class="bar-value">${value}</span></div>`;
    }).join('');
  }

  document.querySelectorAll('.segmented-btn').forEach(button => button.addEventListener('click', () => {
    chartMetric = button.dataset.chart;
    document.querySelectorAll('.segmented-btn').forEach(item => {
      const active = item === button;
      item.classList.toggle('active', active);
      item.setAttribute('aria-pressed', String(active));
    });
    renderChart(filtered());
  }));

  function renderPartnersGrid(visible) {
    if (selected) visible = visible.filter(r => extractUf(r.Estado) === selected);
    const partnerStats = {};
    visible.forEach(r => {
      if (!partnerStats[r.Parceiro]) partnerStats[r.Parceiro] = { count: 0, cities: new Set(), states: new Set(), bee: [] };
      partnerStats[r.Parceiro].count++;
      if (r.Cidade) partnerStats[r.Parceiro].cities.add(`${extractUf(r.Estado)}|${normalize(r.Cidade)}`);
      const uf = extractUf(r.Estado);
      if (uf) partnerStats[r.Parceiro].states.add(uf);
      if (r.Parceiro === 'Bee Delivery' && r.Tipo) partnerStats[r.Parceiro].bee.push({ tipo: r.Tipo, finalizadas: r.Finalizadas || 0 });
    });

    partnersGrid.innerHTML = unique(visible.map(r => r.Parceiro)).sort((a,b) => a.localeCompare(b, 'pt-BR')).map(name => {
      const stats = partnerStats[name];
      const isBee = name === 'Bee Delivery';
      const operacaoCount = isBee ? stats.bee.filter(b => b.tipo === 'Propria').length : 0;
      const franquiaCount = isBee ? stats.bee.filter(b => b.tipo === 'Franquia').length : 0;
      const totalEntregas = isBee ? stats.bee.reduce((sum, b) => sum + b.finalizadas, 0) : 0;
      return `
        <div class="partner-card">
          <div class="partner-card-header">
            <div class="partner-logo">${escapeHTML(name.charAt(0).toUpperCase())}</div>
            <div class="partner-status connected"></div>
          </div>
          <h3 class="partner-name">${escapeHTML(name)}</h3>
          <p class="partner-desc">${stats.count} registro(s) · ${stats.cities.size} cidades · ${stats.states.size} estados</p>
          <div class="partner-meta">
            <div class="partner-stat"><span class="partner-stat-label">Registros</span><span class="partner-stat-value">${stats.count}</span></div>
            <div class="partner-stat"><span class="partner-stat-label">Cidades</span><span class="partner-stat-value">${stats.cities.size}</span></div>
          </div>
          ${isBee ? `<div class="bee-summary"><div><strong>${operacaoCount}</strong><span>própria</span></div><div><strong>${franquiaCount}</strong><span>franquia</span></div><div><strong>${(totalEntregas).toLocaleString('pt-BR')}</strong><span>entregas/mês</span></div></div>` : ''}
          <div class="partner-actions">
            <button class="partner-action" type="button" data-partner-details="${escapeHTML(name)}">Ver detalhes</button>
          </div>
        </div>`;
    }).join('') || '<p class="results-note">Nenhum parceiro encontrado para esta seleção.</p>';
  }

  const partnerDialog = byId('partner-dialog');
  partnersGrid.addEventListener('click', event => {
    const button = event.target.closest('[data-partner-details]');
    if (!button) return;
    const name = button.dataset.partnerDetails;
    const source = (window.DELIVERY_PARTNER_SOURCE_DATA?.records || []).filter(row => row.Partner === name);
    const coverage = records.filter(row => row.Parceiro === name);
    const fields = row => Object.entries(row).filter(([, value]) => value !== null && value !== '').map(([key, value]) => `<div><dt>${escapeHTML(key)}</dt><dd>${escapeHTML(value)}</dd></div>`).join('');
    byId('partner-dialog-title').textContent = name;
    byId('partner-dialog-content').innerHTML = `<h3>Informações da planilha</h3>${source.length ? source.map(row => `<dl class="partner-detail-record">${fields(row)}</dl>`).join('') : '<p>Sem informações adicionais na planilha.</p>'}<h3>Registros de cobertura</h3><p class="results-note">Os dados abaixo são registros das fontes e não confirmam cobertura integral.</p>${coverage.map(row => `<details><summary>${escapeHTML(row.Cidade || row.Estado || 'Não informado')} · ${escapeHTML(row.Estado || '—')}</summary><dl class="partner-detail-record">${fields(row)}</dl></details>`).join('')}`;
    partnerDialog.showModal();
  });
  byId('partner-dialog-close').addEventListener('click', () => partnerDialog.close());

  function render() {
    const visible = filtered();
    const mapped = visible.filter(r => states[extractUf(r.Estado)]);
    const stateSet = new Set(mapped.map(r => extractUf(r.Estado)));
    const localities = new Set(visible.filter(r => r.Cidade).map(r => `${extractUf(r.Estado)}|${normalize(r.Cidade)}`));

    byId('stat-states').textContent = stateSet.size;
    byId('stat-cities').textContent = localities.size;
    byId('stat-partners').textContent = unique(visible.map(r => r.Parceiro)).length;
    byId('stat-records').textContent = visible.length;

    renderPartnersGrid(visible);
    renderCityMarkers(visible);

    document.querySelectorAll('.state-shape').forEach(path => {
      const uf = path.dataset.uf;
      path.classList.toggle('is-muted', !stateSet.has(uf));
      path.classList.toggle('is-selected', selected === uf);
      path.setAttribute('aria-pressed', String(selected === uf));
      path.setAttribute('aria-label', `${states[uf]}, ${uf}, região ${regionOf(uf)}. ${stateSet.has(uf) ? 'Possui registros na seleção' : 'Sem registros na seleção'}`);
    });

    const detail = byId('state-content');
    const placeholder = byId('state-placeholder');
    placeholder.hidden = !!selected;
    detail.hidden = !selected;

    if (selected) {
      const subset = visible.filter(r => extractUf(r.Estado) === selected);
      const names = unique(subset.map(r => r.Parceiro)).sort((a,b) => a.localeCompare(b, 'pt-BR'));
      const count = new Set(subset.filter(r => r.Cidade).map(r => normalize(r.Cidade))).size;
      const places = unique(subset.map(r => r.Cidade)).sort((a,b) => a.localeCompare(b, 'pt-BR'));
      const bee = subset.filter(r => r.Parceiro === 'Bee Delivery');
      const beeBlock = bee.length ? `<div class="partner-list"><h3>Bee Delivery no estado</h3><div class="bee-summary"><div><strong>${bee.filter(r => r.Tipo === 'Propria').length}</strong><span>operação própria</span></div><div><strong>${bee.filter(r => r.Tipo === 'Franquia').length}</strong><span>franquia</span></div><div><strong>${bee.reduce((sum, r) => sum + (r.Finalizadas || 0), 0).toLocaleString('pt-BR')}</strong><span>entregas/mês</span></div></div>${bee.map(r => `<div class="bee-row"><span class="bee-city">${escapeHTML(r.Cidade)}</span><span class="bee-tier t${escapeHTML(String(r.Tier).charAt(0))}">${escapeHTML(r.Score || r.Tier)}</span><span class="bee-metric" title="OTD">${r.OTD != null ? `${r.OTD.toLocaleString('pt-BR')}% OTD` : ''}</span></div>`).join('')}</div>` : '';
      detail.innerHTML = `<div class="state-heading"><div><div class="eyebrow">${escapeHTML(regionOf(selected))} · ${escapeHTML(selected)}</div><h3>${escapeHTML(states[selected])}</h3></div><span class="state-badge${subset.length ? '' : ' empty'}">${subset.length ? 'Com registros' : 'Sem registros'}</span></div><div class="detail-stat-grid"><div class="detail-stat"><span>Parceiros</span><strong>${names.length}</strong></div><div class="detail-stat"><span>Localidades</span><strong>${count}</strong></div></div><div class="partner-list"><h3>Cidades no estado</h3><div class="locality-list">${places.length ? places.map(place => `<span class="locality-tag">${escapeHTML(place)}</span>`).join('') : '<p class="results-note">Nenhuma localidade.</p>'}</div></div>${beeBlock}<div class="partner-list"><h3>Parceiros</h3>${names.length ? names.map(name => `<div class="partner-row"><div class="partner-logo">${escapeHTML(name.charAt(0).toUpperCase())}</div><div><strong>${escapeHTML(name)}</strong><div class="results-note">${subset.filter(r => r.Parceiro === name).length} registro(s)</div></div></div>`).join('') : '<p class="results-note">Nenhum registro.</p>'}</div>`;
      openSheet();
    } else {
      closeSheet();
    }

    const rowsHtml = visible.map(r => {
      const uf = extractUf(r.Estado);
      return `<tr><td>${states[uf] ? `<button class="table-state" type="button" data-state="${escapeHTML(uf)}">${escapeHTML(uf)}</button>` : escapeHTML(r.Estado || '—')}</td><td>${escapeHTML(r.Cidade || '—')}</td><td>${escapeHTML(r['Bairro/Localidade'] || '—')}</td><td><strong>${escapeHTML(r.Parceiro || '—')}</strong></td><td>${escapeHTML(r.Tier || '—')}</td><td>${escapeHTML(r.Observação || '—')}</td></tr>`;
    }).join('');

    const bindStateButtons = tbody => tbody.querySelectorAll('[data-state]').forEach(button => button.addEventListener('click', () => {
      selected = button.dataset.state;
      render();
      showPage('partners');
    }));

    const coverageBody = byId('coverage-table-body');
    if (coverageBody) {
      coverageBody.innerHTML = rowsHtml;
      coverageBody.closest('.table-wrap').hidden = visible.length === 0;
      bindStateButtons(coverageBody);
    }

    const resultsBody = byId('table-body');
    if (resultsBody) {
      resultsBody.innerHTML = rowsHtml;
      resultsBody.closest('.table-wrap').hidden = visible.length === 0;
      bindStateButtons(resultsBody);
    }

    byId('table-count').textContent = `${visible.length} registro(s)`;
    byId('empty-state').hidden = visible.length !== 0;

    const active = [];
    if (search.value.trim()) active.push({label:`Busca: ${search.value.trim()}`, control:'search'});
    if (region.value) active.push({label:`Região: ${region.value}`, control:'region'});
    if (state.value) active.push({label:`Estado: ${state.value}`, control:'state'});
    if (partner.value) active.push({label:`Parceiro: ${partner.value}`, control:'partner'});
    if (tier.value) active.push({label:`Tier: ${tier.value}`, control:'tier'});
    byId('active-filters').innerHTML = active.length ? `<span>Filtros ativos:</span>${active.map((x, i) => `<span class="chip">${escapeHTML(x.label)}<button type="button" data-chip="${i}" aria-label="Remover filtro">✕</button></span>`).join('')}` : '';
    byId('active-filters').querySelectorAll('[data-chip]').forEach(button => button.addEventListener('click', () => {
      const control = byId(active[Number(button.dataset.chip)].control);
      control.value = '';
      if (control === region || control === state) updateGeographyOptions();
      render();
    }));

    if (currentPage === 'partners') renderChart(visible);
    document.dispatchEvent(new CustomEvent('coverage-state-change', {detail: selected}));
  }

  byId('clear-filters').addEventListener('click', () => {
    search.value = '';
    region.value = '';
    state.value = '';
    partner.value = '';
    tier.value = '';
    selected = null;
    updateGeographyOptions();
    render();
  });

  [search, partner, tier].forEach(control => control.addEventListener(control === search ? 'input' : 'change', render));
  [region, state].forEach(control => control.addEventListener('change', () => { updateGeographyOptions(); render(); }));

  if (mapControls.zoomIn) mapControls.zoomIn.addEventListener('click', () => setZoom(zoomLevel + ZOOM_STEP));
  if (mapControls.zoomOut) mapControls.zoomOut.addEventListener('click', () => setZoom(zoomLevel - ZOOM_STEP));
  if (mapControls.reset) mapControls.reset.addEventListener('click', () => { panX = 0; panY = 0; setZoom(1); });
  if (mapControls.fullscreen) mapControls.fullscreen.addEventListener('click', toggleFullscreen);
  document.addEventListener('fullscreenchange', updateFullscreenButton);

  const mapStage = mapViewport && mapViewport.parentElement;
  let panDrag = null;
  let suppressMapClick = false;
  if (mapStage) {
    mapStage.addEventListener('pointerdown', event => {
      if (zoomLevel <= 1.01 || event.button > 0 || event.target.closest('.map-btn, .city-marker, .city-pop')) return;
      suppressMapClick = false;
      panDrag = { id: event.pointerId, x: event.clientX, y: event.clientY, panX, panY, moved: false };
    });
    mapStage.addEventListener('pointermove', event => {
      if (!panDrag || panDrag.id !== event.pointerId) return;
      if (!panDrag.moved && Math.hypot(event.clientX - panDrag.x, event.clientY - panDrag.y) < 4) return;
      if (!panDrag.moved) {
        panDrag.moved = true;
        mapStage.classList.add('is-panning');
        if (mapStage.setPointerCapture) mapStage.setPointerCapture(event.pointerId);
      }
      panX = panDrag.panX + (event.clientX - panDrag.x);
      panY = panDrag.panY + (event.clientY - panDrag.y);
      applyZoom();
    });
    const endPan = event => {
      if (!panDrag || (event && panDrag.id !== event.pointerId)) return;
      suppressMapClick = panDrag.moved;
      panDrag = null;
      mapStage.classList.remove('is-panning');
      applyZoom();
    };
    mapStage.addEventListener('pointerup', endPan);
    mapStage.addEventListener('pointercancel', endPan);
    mapStage.addEventListener('click', event => {
      if (!suppressMapClick) return;
      suppressMapClick = false;
      event.preventDefault();
      event.stopPropagation();
    }, true);
  }

  document.addEventListener('target-summary-change', event => {
    const {rate, matched, total} = event.detail;
    byId('progress-rate').textContent = rate;
    byId('progress-matched').textContent = matched;
    byId('progress-open').textContent = total - matched;
    const pct = total ? (matched * 100 / total) : 0;
    const progressFill = byId('progress-fill');
    if (progressFill) progressFill.style.width = `${Math.min(100, pct).toFixed(1)}%`;
  });

  window.addEventListener('resize', () => renderCityMarkers(filtered()));
  applyZoom();
  updateFullscreenButton();
  render();
  if (typeof requestAnimationFrame === 'function') requestAnimationFrame(() => renderCityMarkers(filtered()));
})();
