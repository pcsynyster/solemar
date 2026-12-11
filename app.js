const KEY = 'solemar-gestao-v1';
const NOME = 'Lava-Rápido Sol & Mar';

const ic = {
  up: '<svg viewBox="0 0 24 24"><path d="M12 19V5M5 12l7-7 7 7"/></svg>',
  down: '<svg viewBox="0 0 24 24"><path d="M12 5v14M19 12l-7 7-7-7"/></svg>',
  esq: '<svg viewBox="0 0 24 24"><path d="M15 18l-6-6 6-6"/></svg>',
  dir: '<svg viewBox="0 0 24 24"><path d="M9 18l6-6-6-6"/></svg>',
  x: '<svg viewBox="0 0 24 24"><path d="M18 6 6 18M6 6l12 12"/></svg>',
  check: '<svg viewBox="0 0 24 24"><path d="M20 6 9 17l-5-5"/></svg>',
  edit: '<svg viewBox="0 0 24 24"><path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>',
  lixo: '<svg viewBox="0 0 24 24"><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/></svg>',
  zap: '<svg viewBox="0 0 24 24"><path d="M21 11.5a8.4 8.4 0 0 1-12.4 7.4L3 21l2.1-5.5A8.5 8.5 0 1 1 21 11.5z"/></svg>',
  baixar: '<svg viewBox="0 0 24 24"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/></svg>',
  subir: '<svg viewBox="0 0 24 24"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/></svg>',
  mais: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
  desfazer: '<svg viewBox="0 0 24 24"><path d="M3 7v6h6"/><path d="M21 17a9 9 0 0 0-15-6.7L3 13"/></svg>',
  gota: '<svg viewBox="0 0 24 24"><path d="M12 3s6 6.6 6 11a6 6 0 0 1-12 0c0-4.4 6-11 6-11z"/></svg>',
  doc: '<svg viewBox="0 0 24 24"><path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h5"/></svg>',
  vento: '<svg viewBox="0 0 24 24"><path d="M3 8h11a3 3 0 1 0-3-3M3 12h16a3 3 0 1 1-3 3M3 16h7"/></svg>'
};

const PAGAMENTOS = ['Pix', 'Dinheiro', 'Cartão de débito', 'Cartão de crédito', 'A receber'];
const CAT_ENTRADA = ['Serviço', 'Venda de produto', 'Outros'];

const PADRAO = {
  lancamentos: [],
  fixos: [],
  servicos: [
    { nome: 'Lavagem pequena simples', valor: 0 },
    { nome: 'Lavagem pequena + aspiração', valor: 0 },
    { nome: 'Lavagem grande simples', valor: 0 },
    { nome: 'Lavagem grande + aspiração', valor: 0 }
  ],
  contatos: [],
  relEnviados: [],
  catSaida: ['Produtos', 'Aluguel', 'Energia', 'Água', 'Internet', 'Funcionário', 'Equipamento', 'Marketing', 'Retirada', 'Outros']
};

const $ = (s, r = document) => r.querySelector(s);
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const brl = v => (Number(v) || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const fmtNum = v => v ? Number(v).toFixed(2).replace('.', ',') : '';
const z = n => String(n).padStart(2, '0');
const iso = d => `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`;
const deISO = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const hoje = () => iso(new Date());
const agoraHM = () => { const d = new Date(); return `${z(d.getHours())}:${z(d.getMinutes())}`; };
const ordem = (a, b) => (a.data + (a.hora || '99')).localeCompare(b.data + (b.hora || '99'));
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const dataLonga = d => cap(d.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' }));
const dataBR = s => s.split('-').reverse().join('/');
const waNum = t => { const n = String(t || '').replace(/\D/g, ''); return n.length <= 11 ? '55' + n : n; };
const nomeMes = m => deISO(m + '-01').toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });

function num(s) {
  if (typeof s === 'number') return s;
  s = String(s || '').replace(/[^\d,.-]/g, '');
  if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.');
  const n = parseFloat(s);
  return isNaN(n) ? 0 : Math.round(n * 100) / 100;
}

function carregar() {
  try {
    const d = JSON.parse(localStorage.getItem(KEY));
    return d ? { ...structuredClone(PADRAO), ...d } : structuredClone(PADRAO);
  } catch {
    return structuredClone(PADRAO);
  }
}

function salvar() {
  try { localStorage.setItem(KEY, JSON.stringify(db)); }
  catch { toast('Não foi possível salvar no aparelho'); }
}

let db = carregar();

const ui = {
  view: sessionStorage.getItem('solemar-view') || 'inicio',
  mes: hoje().slice(0, 7),
  filtro: 'todos'
};

function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('on');
  clearTimeout(toast.t);
  toast.t = setTimeout(() => t.classList.remove('on'), 2200);
}

const somaAd = l => (l.adicionais || []).reduce((t, a) => t + a.valor, 0);
const doMes = m => db.lancamentos.filter(l => l.data.startsWith(m));
function totais(lista) {
  let e = 0, s = 0;
  lista.forEach(l => l.tipo === 'entrada' ? e += l.valor : s += l.valor);
  return { e, s, saldo: e - s };
}

function cardLav(l) {
  const ad = l.adicionais || [];
  return `<button class="ag lav" data-acao="ver-lanc" data-id="${l.id}">
    <div class="ag-hora"><strong>${esc(l.hora || '--:--')}</strong></div>
    <div class="ag-info">
      <strong>${esc(l.servico || l.descricao)}</strong>
      ${l.veiculo || l.placa || l.cliente ? `<span>${esc([l.veiculo, l.placa, l.cliente].filter(Boolean).join(' · '))}</span>` : ''}
      ${ad.length ? `<span class="serv">+ ${esc(ad.map(a => a.descricao).join(', '))}</span>` : ''}
    </div>
    <div class="ag-dir"><strong>${brl(l.valor)}</strong><span class="badge ok">${esc(l.pagamento || '')}</span></div>
  </button>`;
}

const vazio = (txt, acao, rotulo, extra = '') =>
  `<div class="vazio">${txt}${acao ? `<button class="btn prim peq" data-acao="${acao}" ${extra}>${ic.mais} ${rotulo}</button>` : ''}</div>`;

function vInicio() {
  const agora = new Date();
  const h = agora.getHours();
  const saud = h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite';
  const mes = hoje().slice(0, 7);
  const t = totais(doMes(mes));
  const recHoje = doMes(mes).filter(l => l.data === hoje() && l.tipo === 'entrada').reduce((s, l) => s + l.valor, 0);
  const lavs = doMes(mes).filter(l => l.data === hoje() && l.tipo === 'entrada' && l.categoria === 'Serviço').sort((a, b) => (b.hora || '').localeCompare(a.hora || ''));
  const lavHoje = lavs.length;
  const adHoje = lavs.reduce((s, l) => s + somaAd(l), 0);
  const semPreco = db.servicos.some(s => !s.valor);
  const pct = t.e + t.s ? (t.e / (t.e + t.s)) * 100 : 0;

  const ultimoDia = new Date(agora.getFullYear(), agora.getMonth() + 1, 0).getDate() === agora.getDate();
  const mesAnt = iso(new Date(agora.getFullYear(), agora.getMonth() - 1, 1)).slice(0, 7);
  const mesRel = ultimoDia ? mes : agora.getDate() <= 5 ? mesAnt : null;
  const avisoRel = mesRel && !db.relEnviados.includes(mesRel) && doMes(mesRel).length;
  return `
    <section class="hero"><p class="sub">${dataLonga(agora)}</p><h1>${saud}!</h1></section>
    ${avisoRel ? `<button class="aviso-rel" data-acao="relatorio" data-mes="${mesRel}">${ic.doc}<div><strong>Fechamento de ${nomeMes(mesRel).split(' ')[0]}</strong><span>Envie o relatório do mês pelo WhatsApp</span></div>${ic.dir}</button>` : ''}
    <div class="stats">
      <div class="stat"><span>Lavagens hoje</span><strong>${lavHoje}</strong><small>${adHoje ? `${brl(adHoje)} em adicionais` : 'Carros lavados'}</small></div>
      <div class="stat ent"><span>Recebido hoje</span><strong>${brl(recHoje)}</strong><small>Entradas do dia</small></div>
    </div>
    <div class="saldo-card">
      <span>Saldo de ${nomeMes(mes)}</span>
      <strong>${brl(t.saldo)}</strong>
      <div class="barra"><i style="width:${pct}%"></i></div>
      <div class="legenda"><span>Entrou ${brl(t.e)}</span><span>Saiu ${brl(t.s)}</span></div>
    </div>
    <h2 class="titulo">Lavagem rápida ${semPreco ? '<button data-acao="ir" data-view="ajustes">Definir preços</button>' : ''}</h2>
    <div class="lavagens">${db.servicos.map((s, i) => `<button data-acao="lavagem" data-i="${i}">
      ${/aspira/i.test(s.nome) ? ic.vento : ic.gota}
      <strong>${esc(s.nome)}</strong>
      <span>${s.valor ? brl(s.valor) : 'Sem preço'}</span>
    </button>`).join('')}</div>
    <p class="dica">Toque no serviço quando o carro chegar. Dá para somar adicionais, como lavar a caçamba.</p>
    <div class="atalhos dois">
      <button data-acao="nova-ent">${ic.up}Lançar entrada</button>
      <button data-acao="nova-sai">${ic.down}Lançar gasto</button>
    </div>
    <button class="btn cheio rel-btn" data-acao="relatorio" data-mes="${mes}" data-tipo="dia">${ic.doc} Relatórios</button>
    <h2 class="titulo">Lavagens de hoje</h2>
    ${lavs.length ? `<div class="lista">${lavs.map(cardLav).join('')}</div>` : vazio('Nenhuma lavagem lançada hoje.')}
  `;
}

function vFinanceiro() {
  const lista = doMes(ui.mes).sort((a, b) => b.data.localeCompare(a.data) || (b.id > a.id ? 1 : -1));
  const t = totais(lista);
  const filtrada = ui.filtro === 'todos' ? lista : lista.filter(l => l.tipo === ui.filtro);
  const ft = totais(filtrada);
  const pct = t.e + t.s ? (t.e / (t.e + t.s)) * 100 : 0;

  const fixos = db.fixos.map(f => {
    const l = lista.find(x => x.fixoId === f.id);
    return `<div class="fixo">
      <div><strong>${esc(f.descricao)}</strong><span>Vence dia ${f.dia} · ${esc(f.categoria)}</span></div>
      <div class="lado"><b>${brl(f.valor)}</b>${l ? '<span class="badge ok">Lançado</span>' : `<button class="btn prim peq" data-acao="lancar-fixo" data-id="${f.id}">Lançar</button>`}</div>
    </div>`;
  }).join('');

  const porCat = {};
  lista.filter(l => l.tipo === 'saida').forEach(l => porCat[l.categoria] = (porCat[l.categoria] || 0) + l.valor);
  const cats = Object.entries(porCat).sort((a, b) => b[1] - a[1]);
  const max = cats.length ? cats[0][1] : 1;
  const ps = {};
  lista.filter(l => l.tipo === 'entrada' && l.categoria === 'Serviço').forEach(l => {
    const k = l.servico || l.descricao || 'Serviço';
    ps[k] = ps[k] || { n: 0, v: 0 };
    ps[k].n++; ps[k].v += l.valor - somaAd(l);
  });
  const pa = {};
  lista.filter(l => l.tipo === 'entrada').forEach(l => (l.adicionais || []).forEach(a => {
    const k = a.descricao || 'Adicional';
    pa[k] = pa[k] || { n: 0, v: 0 };
    pa[k].n++; pa[k].v += a.valor;
  }));
  const porAd = Object.entries(pa).sort((a, b) => b[1].v - a[1].v);
  const porServ = Object.entries(ps).sort((a, b) => b[1].n - a[1].n);

  const linhas = filtrada.map(l => `<tr data-acao="ver-lanc" data-id="${l.id}">
    <td class="data">${dataBR(l.data).slice(0, 5)}</td>
    <td>${esc(l.descricao || l.categoria)}${(l.adicionais || []).length ? '<span class="tag">+ adicional</span>' : ''}${l.cliente ? `<br><small style="color:var(--sub)">${esc(l.cliente)}</small>` : ''}</td>
    <td>${esc(l.categoria)}</td>
    <td>${esc(l.pagamento || '-')}</td>
    <td class="num ${l.tipo === 'entrada' ? 'e' : 's'}">${l.tipo === 'entrada' ? '+' : '-'} ${brl(l.valor)}</td>
  </tr>`).join('');

  return `
    <div class="nav-periodo">
      <button class="seta" data-acao="mes" data-n="-1" aria-label="Mês anterior">${ic.esq}</button>
      <strong>${cap(nomeMes(ui.mes))}</strong>
      <button class="seta" data-acao="mes" data-n="1" aria-label="Próximo mês">${ic.dir}</button>
    </div>
    ${ui.mes === hoje().slice(0, 7) ? '' : '<button class="link-hoje" data-acao="mes-hoje">Voltar para o mês atual</button>'}
    <div class="stats">
      <div class="stat ent"><span>Entradas</span><strong>${brl(t.e)}</strong><small>${lista.filter(l => l.tipo === 'entrada').length} lançamento(s)</small></div>
      <div class="stat sai"><span>Saídas</span><strong>${brl(t.s)}</strong><small>${lista.filter(l => l.tipo === 'saida').length} lançamento(s)</small></div>
    </div>
    <div class="saldo-card">
      <span>Saldo do mês</span>
      <strong>${brl(t.saldo)}</strong>
      <div class="barra"><i style="width:${pct}%"></i></div>
      <div class="legenda"><span>${t.e + t.s ? Math.round(pct) + '% entradas' : 'Sem lançamentos'}</span><span>${t.e ? 'Margem ' + Math.round((t.saldo / t.e) * 100) + '%' : ''}</span></div>
    </div>
    <div class="acoes-linha">
      <button class="btn" data-acao="nova-ent" style="color:var(--verde)">${ic.up} Entrada</button>
      <button class="btn" data-acao="nova-sai" style="color:var(--coral)">${ic.down} Saída</button>
    </div>
    <button class="btn cheio rel-btn" data-acao="relatorio" data-mes="${ui.mes}">${ic.doc} Enviar relatório de ${nomeMes(ui.mes).split(' ')[0]}</button>

    <h2 class="titulo">Gastos fixos do mês <button data-acao="novo-fixo">+ Adicionar</button></h2>
    ${db.fixos.length ? `<div class="fixos">${fixos}</div>` : vazio('Cadastre aluguel, energia, água e outros gastos que se repetem todo mês.', 'novo-fixo', 'Cadastrar gasto fixo')}

    <h2 class="titulo">Planilha <button data-acao="csv">Exportar</button></h2>
    <div class="filtros">
      <button class="chip ${ui.filtro === 'todos' ? 'ativo' : ''}" data-acao="filtro" data-f="todos">Tudo</button>
      <button class="chip ${ui.filtro === 'entrada' ? 'ativo' : ''}" data-acao="filtro" data-f="entrada">Entradas</button>
      <button class="chip ${ui.filtro === 'saida' ? 'ativo' : ''}" data-acao="filtro" data-f="saida">Saídas</button>
    </div>
    ${filtrada.length ? `<div class="planilha-wrap"><table class="planilha">
      <thead><tr><th>Data</th><th>Descrição</th><th>Categoria</th><th>Pagamento</th><th class="num">Valor</th></tr></thead>
      <tbody>${linhas}</tbody>
      <tfoot><tr><td colspan="4">Total (${filtrada.length})</td><td class="num ${ft.saldo < 0 ? 's' : 'e'}">${brl(ft.saldo)}</td></tr></tfoot>
    </table></div>
    <p class="dica">As lavagens lançadas na tela inicial entram aqui automaticamente. Toque numa linha para editar.</p>`
      : vazio('Nenhum lançamento neste mês.')}

    ${porServ.length ? `<h2 class="titulo">Lavagens do mês</h2>
      <div class="cats">${porServ.map(([sv, o]) => `<div class="cat-linha"><span>${esc(sv)} <small style="color:var(--sub)">· ${o.n}x</small></span><b style="color:var(--verde)">${brl(o.v)}</b></div>`).join('')}</div>` : ''}
    ${porAd.length ? `<h2 class="titulo">Adicionais do mês</h2>
      <div class="cats">${porAd.map(([ad, o]) => `<div class="cat-linha"><span>${esc(ad)} <small style="color:var(--sub)">· ${o.n}x</small></span><b style="color:var(--sol)">${brl(o.v)}</b></div>`).join('')}</div>` : ''}

    ${cats.length ? `<h2 class="titulo">Para onde foi o dinheiro</h2>
      <div class="cats">${cats.map(([c, v]) => `<div>
        <div class="cat-linha"><span>${esc(c)}</span><b>${brl(v)}</b></div>
        <div class="cat-barra"><i style="width:${(v / max) * 100}%"></i></div>
      </div>`).join('')}</div>` : ''}
  `;
}

function vAjustes() {
  const nL = db.lancamentos.length;
  return `
    <section class="hero"><h1>Ajustes</h1></section>

    <h2 class="titulo">Serviços <button data-acao="novo-serv">+ Adicionar</button></h2>
    <div class="painel">
      ${db.servicos.length ? db.servicos.map((s, i) => `<div class="painel-item">
        <div><strong>${esc(s.nome)}</strong><span>${s.valor ? 'Preço sugerido ' + brl(s.valor) : 'Sem preço sugerido'}</span></div>
        <div style="flex-direction:row">
          <button class="icone-btn" data-acao="editar-serv" data-i="${i}" aria-label="Editar">${ic.edit}</button>
          <button class="icone-btn" data-acao="excluir-serv" data-i="${i}" aria-label="Excluir">${ic.lixo}</button>
        </div>
      </div>`).join('') : '<p>Nenhum serviço cadastrado.</p>'}
    </div>
    <p class="dica">Aparecem como botões na tela inicial. Com preço definido, o valor já vem preenchido.</p>

    <h2 class="titulo">Gastos fixos <button data-acao="novo-fixo">+ Adicionar</button></h2>
    <div class="painel">
      ${db.fixos.length ? db.fixos.map(f => `<div class="painel-item">
        <div><strong>${esc(f.descricao)}</strong><span>${brl(f.valor)} · dia ${f.dia} · ${esc(f.categoria)}</span></div>
        <div style="flex-direction:row">
          <button class="icone-btn" data-acao="editar-fixo" data-id="${f.id}" aria-label="Editar">${ic.edit}</button>
          <button class="icone-btn" data-acao="excluir-fixo" data-id="${f.id}" aria-label="Excluir">${ic.lixo}</button>
        </div>
      </div>`).join('') : '<p>Nenhum gasto fixo cadastrado.</p>'}
    </div>

    <h2 class="titulo">Contatos para envio <button data-acao="novo-contato">+ Adicionar</button></h2>
    <div class="painel">
      ${db.contatos.length ? db.contatos.map((c, i) => `<div class="painel-item">
        <div><strong>${esc(c.nome)}</strong><span>${esc(c.telefone)}</span></div>
        <div style="flex-direction:row">
          <button class="icone-btn" data-acao="editar-contato" data-i="${i}" aria-label="Editar">${ic.edit}</button>
          <button class="icone-btn" data-acao="excluir-contato" data-i="${i}" aria-label="Excluir">${ic.lixo}</button>
        </div>
      </div>`).join('') : '<p>Nenhum contato salvo.</p>'}
    </div>
    <p class="dica">Pessoas que recebem o relatório do mês pelo WhatsApp, como o dono ou sócio.</p>

    <h2 class="titulo">Backup</h2>
    <div class="painel">
      <p>Os dados ficam salvos <b>neste aparelho</b> (${nL} lançamento(s)). Faça um backup de vez em quando para não perder nada se trocar de celular ou limpar o navegador.</p>
      <div style="padding:0 14px 14px" class="acoes-linha">
        <button class="btn" data-acao="exportar">${ic.baixar} Salvar backup</button>
        <button class="btn" data-acao="importar">${ic.subir} Restaurar</button>
      </div>
    </div>

    <h2 class="titulo">Colocar na tela inicial</h2>
    <div class="painel">
      <p><b>iPhone:</b> abra no Safari, toque em Compartilhar e depois em "Adicionar à Tela de Início".<br><b>Android:</b> no Chrome, toque nos três pontinhos e em "Adicionar à tela inicial".</p>
    </div>

    <h2 class="titulo">Zona de perigo</h2>
    <div class="painel"><div style="padding:14px"><button class="btn perigo cheio" data-acao="apagar-tudo">${ic.lixo} Apagar todos os dados</button></div></div>
  `;
}

const VIEWS = { inicio: vInicio, financeiro: vFinanceiro, ajustes: vAjustes };

function render() {
  if (!VIEWS[ui.view]) ui.view = 'inicio';
  document.querySelectorAll('.nav button').forEach(b => b.classList.toggle('ativo', b.dataset.view === ui.view));
  const m = $('#main');
  m.innerHTML = VIEWS[ui.view]();
  m.style.animation = 'none'; m.offsetHeight; m.style.animation = '';
  $('#fab').hidden = ui.view !== 'financeiro';
  sessionStorage.setItem('solemar-view', ui.view);
}

function ir(view) {
  ui.view = view;
  render();
  window.scrollTo({ top: 0 });
}

function abrir(html) {
  $('#sheet-corpo').innerHTML = html;
  $('#sheet').classList.add('aberto');
  $('#sheet').setAttribute('aria-hidden', 'false');
  document.body.classList.add('travado');
  $('.sheet-painel').scrollTop = 0;
}

function fechar() {
  $('#sheet').classList.remove('aberto');
  $('#sheet').setAttribute('aria-hidden', 'true');
  document.body.classList.remove('travado');
}

const cab = t => `<h2>${t}<button type="button" class="x" data-acao="fechar" aria-label="Fechar">${ic.x}</button></h2>`;
const opts = (lista, sel) => lista.map(o => `<option ${o === sel ? 'selected' : ''}>${esc(o)}</option>`).join('');

function clientes() {
  const m = new Map();
  [...db.lancamentos].sort(ordem).forEach(l => l.cliente && m.set(l.cliente.trim().toLowerCase(), l.cliente.trim()));
  return [...m.values()];
}

function adicionaisUsados() {
  const m = new Map();
  [...db.lancamentos].sort(ordem).forEach(l => (l.adicionais || []).forEach(a => a.descricao && m.set(a.descricao.trim().toLowerCase(), a)));
  return [...m.values()];
}

function formLanc(l, tipo) {
  const n = !l;
  l = l || { data: ui.view === 'financeiro' && ui.mes !== hoje().slice(0, 7) ? ui.mes + '-01' : hoje(), tipo: tipo || 'saida', categoria: '', descricao: '', valor: 0, pagamento: 'Pix', obs: '' };
  const cats = t => t === 'entrada' ? CAT_ENTRADA : db.catSaida;
  abrir(`${cab(n ? 'Novo lançamento' : 'Editar lançamento')}
    <form class="form" id="f-lanc">
      <div class="tipo-toggle">
        <label><input type="radio" name="tipo" value="entrada" ${l.tipo === 'entrada' ? 'checked' : ''}><span class="e">${ic.up} Entrada</span></label>
        <label><input type="radio" name="tipo" value="saida" ${l.tipo === 'saida' ? 'checked' : ''}><span class="s">${ic.down} Saída</span></label>
      </div>
      <div class="campo"><label>Valor</label><div class="valor-in"><span>R$</span><input name="valor" inputmode="decimal" value="${fmtNum(l.valor)}" placeholder="0,00" required></div></div>
      <div class="campo"><label>Descrição</label><input name="descricao" value="${esc(l.descricao)}" placeholder="Ex: Shampoo automotivo 5L"></div>
      <div class="linha2">
        <div class="campo"><label>Categoria</label><select name="categoria">${opts(cats(l.tipo), l.categoria)}</select></div>
        <div class="campo"><label>Data</label><input type="date" name="data" value="${l.data}" required></div>
      </div>
      <div class="campo"><label>Forma de pagamento</label><select name="pagamento">${opts(PAGAMENTOS, l.pagamento)}</select></div>
      <button class="btn prim cheio" type="submit">${ic.check} ${n ? 'Lançar' : 'Salvar'}</button>
      ${n ? '' : `<button class="btn perigo cheio" type="button" data-acao="excluir-lanc" data-id="${l.id}">${ic.lixo} Excluir lançamento</button>`}
    </form>`);

  const f = $('#f-lanc');
  f.querySelectorAll('[name=tipo]').forEach(r => r.addEventListener('change', () => {
    f.categoria.innerHTML = opts(cats(f.tipo.value));
  }));
  if (n) setTimeout(() => f.valor.focus(), 320);
  f.addEventListener('submit', e => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(f));
    const v = num(d.valor);
    if (!v) { toast('Informe o valor'); return; }
    const novo = { ...l, id: l.id || uid(), hora: l.hora || agoraHM(), tipo: d.tipo, valor: v, descricao: d.descricao.trim(), categoria: d.categoria, data: d.data, pagamento: d.pagamento };
    const i = db.lancamentos.findIndex(x => x.id === novo.id);
    if (i >= 0) db.lancamentos[i] = novo; else db.lancamentos.push(novo);
    salvar();
    fechar();
    render();
    toast(novo.tipo === 'entrada' ? 'Entrada lançada' : 'Saída lançada');
  });
}

function formLavagem(i, l) {
  const n = !l;
  const s = n ? db.servicos[i] : { nome: l.servico, valor: l.valor - somaAd(l) };
  if (!s) return;
  const ads = n ? [] : (l.adicionais || []);
  const pagSel = n ? PAGAMENTOS[0] : l.pagamento;
  const divs = n ? [] : (l.pagamentos || []);
  const linhaPag = (pg = { forma: '', valor: 0 }) => `<div class="pag-linha">
      <select name="pg-forma">${PAGAMENTOS.map(x => `<option ${x === pg.forma ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select>
      <div class="valor-in"><span>R$</span><input name="pg-valor" inputmode="decimal" value="${fmtNum(pg.valor)}" placeholder="0,00"></div>
      <button type="button" class="icone-btn" data-pg-remover aria-label="Remover forma">${ic.x}</button>
    </div>`;
  const linhaAd = (a = { descricao: '', valor: 0 }) => `<div class="ad-linha">
      <input name="ad-desc" list="dl-ad" value="${esc(a.descricao)}" placeholder="Ex: Lavar caçamba" autocomplete="off">
      <div class="valor-in"><span>R$</span><input name="ad-valor" inputmode="decimal" value="${fmtNum(a.valor)}" placeholder="0,00"></div>
      <button type="button" class="icone-btn" data-ad-remover aria-label="Remover adicional">${ic.x}</button>
    </div>`;

  abrir(`${cab(esc(s.nome))}
    <form class="form" id="f-lav">
      <div class="campo"><label>Valor da lavagem</label><div class="valor-in"><span>R$</span><input name="valor" inputmode="decimal" value="${fmtNum(s.valor)}" placeholder="0,00" required></div></div>
      <div class="campo"><label>Adicionais</label>
        <div id="ads">${ads.map(linhaAd).join('')}</div>
        <button type="button" class="btn cheio ad-add" id="ad-add">${ic.mais} Adicional</button>
      </div>
      <div class="total-lav"><span>Total</span><strong id="lav-total">${brl(0)}</strong></div>
      <div class="campo"><label>Pagamento</label>
        <div class="status-pick pag" id="pg-unico">${PAGAMENTOS.map(p => `<label><input type="radio" name="pagamento" value="${esc(p)}" ${p === pagSel || (divs.length && p === PAGAMENTOS[0]) ? 'checked' : ''}><span>${esc(p)}</span></label>`).join('')}</div>
        <div id="pg-div">
          <div id="pgs">${divs.map(linhaPag).join('')}</div>
          <button type="button" class="btn cheio ad-add" id="pg-add">${ic.mais} Outra forma</button>
          <p class="pg-status" id="pg-status"></p>
        </div>
        <button type="button" class="pg-toggle" id="pg-toggle"></button>
      </div>
      <div class="linha2">
        <div class="campo"><label>Veículo (opcional)</label><input name="veiculo" value="${esc(n ? '' : l.veiculo)}" placeholder="Ex: Gol branco"></div>
        <div class="campo"><label>Placa (opcional)</label><input name="placa" class="placa-in" value="${esc(n ? '' : l.placa)}" placeholder="ABC1D23" maxlength="8" autocapitalize="characters" autocomplete="off"></div>
      </div>
      <div class="campo"><label>Cliente (opcional)</label><input name="cliente" list="dl-cli" value="${esc(n ? '' : l.cliente)}" placeholder="Nome" autocomplete="off"></div>
      <button class="btn verde cheio" type="submit">${ic.check} ${n ? 'Lançar no caixa' : 'Salvar alterações'}</button>
      ${n ? '' : `<button class="btn perigo cheio" type="button" data-acao="excluir-lanc" data-id="${l.id}">${ic.lixo} Excluir lavagem</button>`}
    </form>
    <datalist id="dl-cli">${clientes().map(c => `<option value="${esc(c)}">`).join('')}</datalist>
    <datalist id="dl-ad">${adicionaisUsados().map(a => `<option value="${esc(a.descricao)}">`).join('')}</datalist>`);

  const f = $('#f-lav');
  const box = $('#ads');
  const lerAds = () => [...box.querySelectorAll('.ad-linha')]
    .map(r => ({ descricao: r.querySelector('[name=ad-desc]').value.trim(), valor: num(r.querySelector('[name=ad-valor]').value) }))
    .filter(a => a.descricao || a.valor);
  const somar = () => { $('#lav-total').textContent = brl(num(f.valor.value) + lerAds().reduce((t, a) => t + a.valor, 0)); };

  $('#ad-add').addEventListener('click', () => {
    box.insertAdjacentHTML('beforeend', linhaAd());
    box.lastElementChild.querySelector('[name=ad-desc]').focus();
  });
  box.addEventListener('click', e => {
    const b = e.target.closest('[data-ad-remover]');
    if (b) { b.closest('.ad-linha').remove(); somar(); }
  });
  box.addEventListener('change', e => {
    if (e.target.name !== 'ad-desc') return;
    const usado = adicionaisUsados().find(a => a.descricao.toLowerCase() === e.target.value.trim().toLowerCase());
    const v = e.target.closest('.ad-linha').querySelector('[name=ad-valor]');
    if (usado && !num(v.value)) { v.value = fmtNum(usado.valor); somar(); }
  });
  const pgs = $('#pgs');
  let dividir = divs.length > 1;
  const lerPgs = () => [...pgs.querySelectorAll('.pag-linha')]
    .map(r => ({ forma: r.querySelector('[name=pg-forma]').value, valor: num(r.querySelector('[name=pg-valor]').value) }));
  const totalLav = () => num(f.valor.value) + lerAds().reduce((t, a) => t + a.valor, 0);
  const statusPg = () => {
    if (!dividir) return;
    const dif = Math.round((totalLav() - lerPgs().reduce((t, x) => t + x.valor, 0)) * 100) / 100;
    const st = $('#pg-status');
    st.className = 'pg-status ' + (dif === 0 ? 'ok' : 'falta');
    st.textContent = dif === 0 ? 'Pagamento fechado certinho' : dif > 0 ? `Falta ${brl(dif)}` : `Passou ${brl(-dif)} do total`;
  };
  const modoPg = () => {
    $('#pg-unico').style.display = dividir ? 'none' : '';
    $('#pg-div').style.display = dividir ? '' : 'none';
    $('#pg-toggle').textContent = dividir ? 'Usar uma forma só' : 'Dividir em duas ou mais formas';
    statusPg();
  };
  $('#pg-toggle').addEventListener('click', () => {
    dividir = !dividir;
    if (dividir && !pgs.children.length) {
      const prim = f.pagamento.value;
      const seg = PAGAMENTOS.find(x => x !== prim && x !== 'A receber');
      pgs.insertAdjacentHTML('beforeend', linhaPag({ forma: prim, valor: 0 }) + linhaPag({ forma: seg, valor: 0 }));
      pgs.querySelector('[name=pg-valor]').focus();
    }
    modoPg();
  });
  $('#pg-add').addEventListener('click', () => {
    const usadas = lerPgs().map(x => x.forma);
    const falta = Math.max(0, totalLav() - lerPgs().reduce((t, x) => t + x.valor, 0));
    pgs.insertAdjacentHTML('beforeend', linhaPag({ forma: PAGAMENTOS.find(x => !usadas.includes(x)) || PAGAMENTOS[0], valor: falta }));
    statusPg();
  });
  pgs.addEventListener('click', e => {
    const b = e.target.closest('[data-pg-remover]');
    if (!b) return;
    b.closest('.pag-linha').remove();
    if (pgs.children.length < 2) {
      const resto = lerPgs()[0];
      if (resto) f.querySelector(`[name=pagamento][value="${resto.forma}"]`).checked = true;
      pgs.innerHTML = '';
      dividir = false;
    }
    modoPg();
  });
  pgs.addEventListener('input', e => {
    if (e.target.name !== 'pg-valor') return;
    const linhas = [...pgs.querySelectorAll('[name=pg-valor]')];
    if (linhas.length === 2) {
      const outro = linhas.find(x => x !== e.target);
      outro.value = fmtNum(Math.max(0, totalLav() - num(e.target.value)));
    }
  });

  f.addEventListener('input', () => { somar(); statusPg(); });
  somar();
  modoPg();
  if (n && !s.valor) setTimeout(() => f.valor.focus(), 320);

  f.addEventListener('submit', e => {
    e.preventDefault();
    const base = num(f.valor.value);
    const adicionais = lerAds().map(a => ({ descricao: a.descricao || 'Adicional', valor: a.valor }));
    if (adicionais.some(a => !a.valor)) { toast('Informe o valor do adicional'); return; }
    const total = base + adicionais.reduce((t, a) => t + a.valor, 0);
    if (!total) { toast('Informe o valor'); return; }
    let pagamentos = null;
    if (dividir) {
      pagamentos = lerPgs().filter(x => x.valor > 0);
      const soma = pagamentos.reduce((t, x) => t + x.valor, 0);
      if (Math.abs(soma - total) > 0.009) { toast(soma < total ? `Falta ${brl(total - soma)} no pagamento` : 'Os pagamentos passaram do total'); return; }
      const ag = {};
      pagamentos.forEach(x => { ag[x.forma] = (ag[x.forma] || 0) + x.valor; });
      pagamentos = Object.entries(ag).map(([forma, valor]) => ({ forma, valor }));
      if (pagamentos.length < 2) { f.querySelector(`[name=pagamento][value="${pagamentos[0].forma}"]`).checked = true; pagamentos = null; }
    }
    const veiculo = f.veiculo.value.trim();
    const placa = f.placa.value.trim().toUpperCase().replace(/[^A-Z0-9-]/g, '');
    const novo = {
      ...(l || {}),
      id: n ? uid() : l.id,
      data: n ? hoje() : l.data,
      hora: n ? agoraHM() : l.hora,
      tipo: 'entrada',
      categoria: 'Serviço',
      servico: s.nome,
      descricao: [s.nome + adicionais.map(a => ' + ' + a.descricao).join(''), veiculo, placa].filter(Boolean).join(' · '),
      veiculo,
      placa,
      cliente: f.cliente.value.trim(),
      adicionais,
      valor: total,
      pagamento: pagamentos ? pagamentos.map(x => x.forma).join(' + ') : f.pagamento.value,
      pagamentos: pagamentos || undefined
    };
    if (!pagamentos) delete novo.pagamentos;
    const k = db.lancamentos.findIndex(x => x.id === novo.id);
    if (k >= 0) db.lancamentos[k] = novo; else db.lancamentos.push(novo);
    salvar();
    fechar();
    render();
    toast(n ? 'Lavagem lançada no caixa' : 'Lavagem atualizada');
  });
}

function formFixo(f) {
  const n = !f;
  f = f || { descricao: '', categoria: 'Aluguel', valor: 0, dia: 5 };
  abrir(`${cab(n ? 'Novo gasto fixo' : 'Editar gasto fixo')}
    <form class="form" id="f-fixo">
      <div class="campo"><label>Descrição</label><input name="descricao" value="${esc(f.descricao)}" placeholder="Ex: Aluguel do ponto" required></div>
      <div class="campo"><label>Valor mensal</label><div class="valor-in"><span>R$</span><input name="valor" inputmode="decimal" value="${fmtNum(f.valor)}" placeholder="0,00" required></div></div>
      <div class="linha2">
        <div class="campo"><label>Categoria</label><select name="categoria">${opts(db.catSaida, f.categoria)}</select></div>
        <div class="campo"><label>Dia do vencimento</label><input name="dia" type="number" inputmode="numeric" min="1" max="31" value="${f.dia}" required></div>
      </div>
      <button class="btn prim cheio" type="submit">${ic.check} Salvar</button>
    </form>`);
  const fm = $('#f-fixo');
  fm.addEventListener('submit', e => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(fm));
    const novo = { ...f, id: f.id || uid(), descricao: d.descricao.trim(), valor: num(d.valor), categoria: d.categoria, dia: Math.min(31, Math.max(1, parseInt(d.dia) || 1)) };
    const i = db.fixos.findIndex(x => x.id === novo.id);
    if (i >= 0) db.fixos[i] = novo; else db.fixos.push(novo);
    salvar();
    fechar();
    render();
    toast('Gasto fixo salvo');
  });
}

function lancarFixo(id) {
  const f = db.fixos.find(x => x.id === id);
  if (!f) return;
  const [y, m] = ui.mes.split('-').map(Number);
  const ult = new Date(y, m, 0).getDate();
  db.lancamentos.push({ id: uid(), data: `${ui.mes}-${z(Math.min(f.dia, ult))}`, tipo: 'saida', categoria: f.categoria, descricao: f.descricao, valor: f.valor, pagamento: 'Pix', fixoId: f.id });
  salvar();
  render();
  toast(`${f.descricao} lançado`);
}

function formServ(i) {
  const s = i != null ? db.servicos[i] : { nome: '', valor: 0 };
  abrir(`${cab(i != null ? 'Editar serviço' : 'Novo serviço')}
    <form class="form" id="f-serv">
      <div class="campo"><label>Nome do serviço</label><input name="nome" value="${esc(s.nome)}" placeholder="Ex: Lavagem com cera" required></div>
      <div class="campo"><label>Preço sugerido (opcional)</label><div class="valor-in"><span>R$</span><input name="valor" inputmode="decimal" value="${fmtNum(s.valor)}" placeholder="0,00"></div></div>
      <button class="btn prim cheio" type="submit">${ic.check} Salvar</button>
    </form>`);
  const f = $('#f-serv');
  f.addEventListener('submit', e => {
    e.preventDefault();
    const novo = { nome: f.nome.value.trim(), valor: num(f.valor.value) };
    if (i != null) db.servicos[i] = novo; else db.servicos.push(novo);
    salvar();
    fechar();
    render();
  });
}

function formContato(i) {
  const c = i != null ? db.contatos[i] : { nome: '', telefone: '' };
  abrir(`${cab(i != null ? 'Editar contato' : 'Novo contato')}
    <form class="form" id="f-cont">
      <div class="campo"><label>Nome</label><input name="nome" value="${esc(c.nome)}" placeholder="Ex: João" required></div>
      <div class="campo"><label>WhatsApp</label><input name="telefone" type="tel" inputmode="tel" value="${esc(c.telefone)}" placeholder="(84) 9 0000-0000" required></div>
      <button class="btn prim cheio" type="submit">${ic.check} Salvar</button>
    </form>`);
  const f = $('#f-cont');
  f.addEventListener('submit', e => {
    e.preventDefault();
    if (f.telefone.value.replace(/\D/g, '').length < 10) { toast('Digite o WhatsApp com DDD'); return; }
    const novo = { nome: f.nome.value.trim(), telefone: f.telefone.value.trim() };
    if (i != null) db.contatos[i] = novo; else db.contatos.push(novo);
    salvar();
    fechar();
    render();
    toast('Contato salvo');
  });
}

function baixar(nome, conteudo, tipo) {
  const url = URL.createObjectURL(new Blob([conteudo], { type: tipo }));
  const a = document.createElement('a');
  a.href = url;
  a.download = nome;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function exportarCSV() {
  const lista = doMes(ui.mes).sort((a, b) => a.data.localeCompare(b.data));
  if (!lista.length) { toast('Nada para exportar neste mês'); return; }
  const c = v => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const linhas = [['Data', 'Tipo', 'Descrição', 'Cliente', 'Categoria', 'Pagamento', 'Valor'].join(';')];
  lista.forEach(l => linhas.push([dataBR(l.data), l.tipo === 'entrada' ? 'Entrada' : 'Saída', c(l.descricao), c(l.cliente), c(l.categoria), c(l.pagamento), (l.tipo === 'entrada' ? '' : '-') + l.valor.toFixed(2).replace('.', ',')].join(';')));
  const t = totais(lista);
  linhas.push('', `;;Entradas;;;;${t.e.toFixed(2).replace('.', ',')}`, `;;Saídas;;;;-${t.s.toFixed(2).replace('.', ',')}`, `;;Saldo;;;;${t.saldo.toFixed(2).replace('.', ',')}`);
  baixar(`caixa-solemar-${ui.mes}.csv`, '﻿' + linhas.join('\n'), 'text/csv;charset=utf-8');
}

function importar(arquivo) {
  const r = new FileReader();
  r.onload = () => {
    try {
      const d = JSON.parse(r.result);
      if (!Array.isArray(d.lancamentos)) throw new Error();
      if (!confirm('Restaurar este backup? Os dados atuais deste aparelho serão substituídos.')) return;
      db = { ...structuredClone(PADRAO), ...d };
      salvar();
      render();
      toast('Backup restaurado');
    } catch {
      toast('Arquivo de backup inválido');
    }
  };
  r.readAsText(arquivo);
}

const acoes = {
  fechar,
  ir: el => ir(el.dataset.view),
  lavagem: el => formLavagem(Number(el.dataset.i)),
  relatorio: el => formRelatorio(el.dataset.mes || hoje().slice(0, 7), el.dataset.tipo || 'mes'),
  mes: el => {
    const [y, m] = ui.mes.split('-').map(Number);
    ui.mes = iso(new Date(y, m - 1 + Number(el.dataset.n), 1)).slice(0, 7);
    render();
  },
  'mes-hoje': () => { ui.mes = hoje().slice(0, 7); render(); },
  filtro: el => { ui.filtro = el.dataset.f; render(); },
  'nova-ent': () => formLanc(null, 'entrada'),
  'nova-sai': () => formLanc(null, 'saida'),
  'ver-lanc': el => {
    const l = db.lancamentos.find(x => x.id === el.dataset.id);
    if (!l) return;
    if (l.servico && l.tipo === 'entrada') formLavagem(null, l);
    else formLanc(l);
  },
  'excluir-lanc': el => {
    if (!confirm('Excluir este lançamento?')) return;
    db.lancamentos = db.lancamentos.filter(l => l.id !== el.dataset.id);
    salvar(); fechar(); render(); toast('Lançamento excluído');
  },
  csv: exportarCSV,
  'novo-fixo': () => formFixo(),
  'editar-fixo': el => formFixo(db.fixos.find(f => f.id === el.dataset.id)),
  'excluir-fixo': el => {
    if (!confirm('Excluir este gasto fixo? O que já foi lançado continua no caixa.')) return;
    db.fixos = db.fixos.filter(f => f.id !== el.dataset.id);
    salvar(); render();
  },
  'lancar-fixo': el => lancarFixo(el.dataset.id),
  'novo-contato': () => formContato(),
  'editar-contato': el => formContato(Number(el.dataset.i)),
  'excluir-contato': el => {
    if (!confirm('Remover este contato?')) return;
    db.contatos.splice(Number(el.dataset.i), 1);
    salvar(); render();
  },
  'novo-serv': () => formServ(),
  'editar-serv': el => formServ(Number(el.dataset.i)),
  'excluir-serv': el => {
    if (!confirm('Remover este serviço da lista?')) return;
    db.servicos.splice(Number(el.dataset.i), 1);
    salvar(); render();
  },
  exportar: () => {
    baixar(`backup-solemar-${hoje()}.json`, JSON.stringify(db, null, 2), 'application/json');
    toast('Backup salvo');
  },
  importar: () => $('#arquivo-backup').click(),
  'apagar-tudo': () => {
    if (!confirm('Apagar TODOS os lançamentos? Isso não pode ser desfeito.')) return;
    if (!confirm('Tem certeza? Recomendo salvar um backup antes.')) return;
    db = structuredClone(PADRAO);
    salvar(); render(); toast('Dados apagados');
  }
};

document.addEventListener('click', e => {
  const nav = e.target.closest('.nav button');
  if (nav) { ir(nav.dataset.view); return; }
  const el = e.target.closest('[data-acao]');
  if (el && acoes[el.dataset.acao]) acoes[el.dataset.acao](el);
});

$('#fab').addEventListener('click', () => formLanc(null, 'saida'));

$('#arquivo-backup').addEventListener('change', e => {
  if (e.target.files[0]) importar(e.target.files[0]);
  e.target.value = '';
});

document.addEventListener('keydown', e => { if (e.key === 'Escape') fechar(); });

render();

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}
