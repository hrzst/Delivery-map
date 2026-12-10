// Fonte pública consultada em 04/12/2026: https://entregas.ayoapp.com.br/
window.DELIVERY_WEB_COVERAGE = [
  { Parceiro:'Ayo Delivery', Cidade:'Aracaju', Estado:'SE', Tier:'4 & 5', 'Bairro/Localidade':'', Observação:'A Ayo declara atendimento na cidade; abrangência e disponibilidade locais devem ser confirmadas.', fonte_url:'https://entregas.ayoapp.com.br/', fonte_data:'2026-12-04', trecho:'Quais cidades a Ayo atende? Aracaju/SE, N. S. Socorro/SE, Campina Grande/PB, João Pessoa/PB e Serra/ES.' },
  { Parceiro:'Ayo Delivery', Cidade:'Nossa Senhora do Socorro', Estado:'SE', Tier:'4 & 5', 'Bairro/Localidade':'', Observação:'A fonte usa a abreviação N. S. Socorro/SE; a grafia do município foi expandida. Abrangência local a confirmar.', fonte_url:'https://entregas.ayoapp.com.br/', fonte_data:'2026-12-04', trecho:'N. S. Socorro/SE' },
  { Parceiro:'Ayo Delivery', Cidade:'Campina Grande', Estado:'PB', Tier:'4 & 5', 'Bairro/Localidade':'', Observação:'A Ayo declara atendimento na cidade; abrangência e disponibilidade locais devem ser confirmadas.', fonte_url:'https://entregas.ayoapp.com.br/', fonte_data:'2026-12-04', trecho:'Campina Grande/PB' },
  { Parceiro:'Ayo Delivery', Cidade:'João Pessoa', Estado:'PB', Tier:'4 & 5', 'Bairro/Localidade':'', Observação:'A Ayo declara atendimento na cidade; abrangência e disponibilidade locais devem ser confirmadas.', fonte_url:'https://entregas.ayoapp.com.br/', fonte_data:'2026-12-04', trecho:'João Pessoa/PB' },
  { Parceiro:'Ayo Delivery', Cidade:'Serra', Estado:'ES', Tier:'4 & 5', 'Bairro/Localidade':'', Observação:'A Ayo declara atendimento na cidade; abrangência e disponibilidade locais devem ser confirmadas.', fonte_url:'https://entregas.ayoapp.com.br/', fonte_data:'2026-12-04', trecho:'Serra/ES' }
];
window.DELIVERY_WEB_COVERAGE.push(...[
  ['São Paulo','SP'], ['Campinas','SP'], ['Rio de Janeiro','RJ'], ['Belo Horizonte','MG'],
  ['Goiânia','GO'], ['Belém','PA'], ['Manaus','AM'], ['Fortaleza','CE']
].map(([Cidade,Estado]) => ({ Parceiro:'Box Delivery', Cidade, Estado, Tier:'1', 'Bairro/Localidade':'Hubs em shoppings', Observação:'Fonte histórica de 2023: hubs em shoppings. Operação atual e área de atendimento precisam de confirmação.', fonte_url:'https://boxdelivery.com.br/hubs-logisticos-entrevista-gerente-operacoes-box-delivery/', fonte_data:'2026-12-04', trecho:'Hubs nos principais shoppings nas cidades mencionadas.' })));
window.DELIVERY_WEB_COVERAGE.push(...[
  ['Florianópolis','SC'], ['Palhoça','SC'], ['São José','SC'], ['Joinville','SC'], ['Curitiba','PR']
].map(([Cidade,Estado]) => ({ Parceiro:'Voa Delivery', Cidade, Estado, Tier:'3', 'Bairro/Localidade':'Modelo Nuvem', Observação:'A empresa lista localidades diferentes em duas páginas para o modelo Nuvem; disponibilidade e área precisam de confirmação.', fonte_url: (Cidade === 'Joinville' || Cidade === 'Curitiba') ? 'https://voa.delivery/planos/' : 'https://voa.delivery/entregadores-da-casa/', fonte_data:'2026-12-04', trecho:'Rede de entregadores Nuvem declarada pela Voa.' })));

