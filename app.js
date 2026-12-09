const KEY = 'solemar-gestao-v1';
const NOME = 'Lava-Rápido Sol & Mar';

const ic = {
  cal: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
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

const ROT = { agendado: 'Agendado', concluido: 'Concluído', cancelado: 'Cancelado' };
const PAGAMENTOS = ['Pix', 'Dinheiro', 'Cartão de débito', 'Cartão de crédito', 'A receber'];
const CAT_ENTRADA = ['Serviço', 'Venda de produto', 'Outros'];
const DS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

const PADRAO = {
  agendamentos: [],
  lancamentos: [],
  fixos: [],
  servicos: [
    { nome: 'Lavagem pequena simples', valor: 0 },
    { nome: 'Lavagem pequena + aspiração', valor: 0 },
    { nome: 'Lavagem grande simples', valor: 0 },
    { nome: 'Lavagem grande + aspiração', valor: 0 }
  ],
  contatos: [],
  config: { fechamento: '18:00' },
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
const diaCurto = s => { const d = deISO(s); return `${DS[d.getDay()]}, ${z(d.getDate())}/${z(d.getMonth() + 1)}`; };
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
  agMes: hoje().slice(0, 7),
  dia: hoje(),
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

function sincronizar(a) {
  const i = db.lancamentos.findIndex(l => l.agendamentoId === a.id);
  if (a.status === 'concluido') {
    const l = {
      id: i >= 0 ? db.lancamentos[i].id : uid(),
      data: a.data,
      tipo: 'entrada',
      categoria: 'Serviço',
      descricao: [a.servico, a.veiculo].filter(Boolean).join(' · '),
      cliente: a.cliente,
      servico: a.servico,
      valor: a.valor,
      pagamento: a.pagamento,
      agendamentoId: a.id,
      hora: a.hora || (i >= 0 ? db.lancamentos[i].hora : agoraHM())
    };
    if (i >= 0) db.lancamentos[i] = l; else db.lancamentos.push(l);
  } else if (i >= 0) {
    db.lancamentos.splice(i, 1);
  }
}

const doMes = m => db.lancamentos.filter(l => l.data.startsWith(m));
const doDia = d => db.agendamentos.filter(a => a.data === d).sort(ordem);
function totais(lista) {
  let e = 0, s = 0;
  lista.forEach(l => l.tipo === 'entrada' ? e += l.valor : s += l.valor);
  return { e, s, saldo: e - s };
}

function cardAg(a, comData) {
  return `<button class="ag st-${a.status}" data-acao="ver-ag" data-id="${a.id}">
    <div class="ag-hora"><strong>${esc(a.hora || '--:--')}</strong>${comData ? `<small>${diaCurto(a.data)}</small>` : ''}</div>
    <div class="ag-info">
      <strong>${esc(a.cliente || 'Cliente')}</strong>
      <span>${esc(a.veiculo || 'Veículo não informado')}</span>
      <span class="serv">${esc(a.servico || '')}</span>
    </div>
    <div class="ag-dir"><strong>${brl(a.valor)}</strong><span class="badge">${ROT[a.status]}</span></div>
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
  const lista = doDia(hoje());
  const ativos = lista.filter(a => a.status !== 'cancelado');
  const pend = lista.filter(a => a.status === 'agendado').length;
  const recHoje = doMes(mes).filter(l => l.data === hoje() && l.tipo === 'entrada').reduce((s, l) => s + l.valor, 0);
  const lavHoje = doMes(mes).filter(l => l.data === hoje() && l.tipo === 'entrada' && l.categoria === 'Serviço').length;
  const semPreco = db.servicos.some(s => !s.valor);
  const prox = db.agendamentos.filter(a => a.data > hoje() && a.status === 'agendado').sort(ordem).slice(0, 5);
  const pct = t.e + t.s ? (t.e / (t.e + t.s)) * 100 : 0;

  const fimExp = agoraHM() >= (db.config?.fechamento || '18:00') && !db.relEnviados.includes(hoje()) && doMes(mes).some(l => l.data === hoje());
  return `
    <section class="hero"><p class="sub">${dataLonga(agora)}</p><h1>${saud}!</h1></section>
    ${fimExp ? `<button class="aviso-rel" data-acao="relatorio" data-dia="${hoje()}">${ic.doc}<div><strong>Fim do expediente</strong><span>Envie o relatório de hoje pelo WhatsApp</span></div>${ic.dir}</button>` : ''}
    <div class="stats">
      <div class="stat"><span>Lavagens hoje</span><strong>${lavHoje}</strong><small>${pend ? `${pend} na agenda a fazer` : ativos.length ? 'Agenda concluída' : 'Agenda livre'}</small></div>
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
    <p class="dica">Toque no serviço quando o carro chegar sem agendamento. Entra direto no caixa.</p>
    <div class="atalhos">
      <button data-acao="novo-ag">${ic.cal}Novo agendamento</button>
      <button data-acao="nova-ent">${ic.up}Lançar entrada</button>
      <button data-acao="nova-sai">${ic.down}Lançar gasto</button>
    </div>
    <button class="btn cheio rel-btn" data-acao="relatorio" data-dia="${hoje()}">${ic.doc} Relatório do dia</button>
    <h2 class="titulo">Hoje <button data-acao="ir" data-view="agenda">Ver agenda</button></h2>
    ${lista.length ? `<div class="lista">${lista.map(a => cardAg(a)).join('')}</div>
      <button class="btn zap cheio" style="margin-top:10px" data-acao="enviar-dia" data-dia="${hoje()}">${ic.zap} Enviar agenda de hoje</button>` : vazio('Nenhum carro agendado para hoje.', 'novo-ag', 'Agendar')}
    ${prox.length ? `<h2 class="titulo">Próximos</h2><div class="lista">${prox.map(a => cardAg(a, true)).join('')}</div>` : ''}
  `;
}

function vAgenda() {
  const [y, m] = ui.agMes.split('-').map(Number);
  const qtdDias = new Date(y, m, 0).getDate();
  const offset = (new Date(y, m - 1, 1).getDay() + 6) % 7;
  const doMesAg = db.agendamentos.filter(a => a.data.startsWith(ui.agMes) && a.status !== 'cancelado');
  const previsto = doMesAg.reduce((s, a) => s + a.valor, 0);
  const feito = doMesAg.filter(a => a.status === 'concluido').reduce((s, a) => s + a.valor, 0);

  let celulas = '<span class="cal-vazio"></span>'.repeat(offset);
  for (let d = 1; d <= qtdDias; d++) {
    const k = `${ui.agMes}-${z(d)}`;
    const ags = doMesAg.filter(a => a.data === k);
    const pend = ags.some(a => a.status === 'agendado');
    celulas += `<button class="cal-dia ${k === ui.dia ? 'sel' : ''} ${k === hoje() ? 'hoje' : ''} ${k < hoje() ? 'passado' : ''}" data-acao="dia" data-dia="${k}">
      <strong>${d}</strong>${ags.length ? `<i class="${pend ? 'pend' : 'ok'}">${ags.length}</i>` : ''}</button>`;
  }

  const lista = ui.dia.startsWith(ui.agMes) ? doDia(ui.dia) : [];
  const corpo = ui.dia.startsWith(ui.agMes)
    ? `<h2 class="titulo">${dataLonga(deISO(ui.dia))}</h2>
      ${lista.length ? `<div class="lista">${lista.map(a => cardAg(a)).join('')}</div>
        <button class="btn zap cheio" style="margin-top:10px" data-acao="enviar-dia" data-dia="${ui.dia}">${ic.zap} Enviar agenda do dia</button>` : vazio('Dia livre. Nenhum agendamento.', 'novo-ag', 'Agendar neste dia', `data-dia="${ui.dia}"`)}`
    : '';

  return `
    <div class="nav-periodo">
      <button class="seta" data-acao="agmes" data-n="-1" aria-label="Mês anterior">${ic.esq}</button>
      <strong>${cap(nomeMes(ui.agMes))}</strong>
      <button class="seta" data-acao="agmes" data-n="1" aria-label="Próximo mês">${ic.dir}</button>
    </div>
    ${ui.agMes === hoje().slice(0, 7) ? '' : '<button class="link-hoje" data-acao="agmes-hoje">Voltar para hoje</button>'}
    <div class="cal">
      <div class="cal-sem">${['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'].map(d => `<span>${d}</span>`).join('')}</div>
      <div class="cal-grade">${celulas}</div>
      <div class="cal-leg"><span><i class="pend"></i>Com serviço a fazer</span><span><i class="ok"></i>Tudo concluído</span></div>
    </div>
    <div class="resumo" style="margin-top:10px">
      <div><span>Carros no mês</span><strong>${doMesAg.length}</strong></div>
      <div><span>Previsto</span><strong>${brl(previsto)}</strong></div>
      <div><span>Já feito</span><strong style="color:var(--verde)">${brl(feito)}</strong></div>
    </div>
    ${corpo}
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
    ps[k].n++; ps[k].v += l.valor;
  });
  const porServ = Object.entries(ps).sort((a, b) => b[1].n - a[1].n);

  const linhas = filtrada.map(l => `<tr data-acao="ver-lanc" data-id="${l.id}">
    <td class="data">${dataBR(l.data).slice(0, 5)}</td>
    <td>${esc(l.descricao || l.categoria)}${l.agendamentoId ? '<span class="tag">Agenda</span>' : ''}${l.cliente ? `<br><small style="color:var(--sub)">${esc(l.cliente)}</small>` : ''}</td>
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
    <p class="dica">Serviços concluídos na agenda entram aqui automaticamente. Toque numa linha para editar.</p>`
      : vazio('Nenhum lançamento neste mês.')}

    ${porServ.length ? `<h2 class="titulo">Lavagens do mês</h2>
      <div class="cats">${porServ.map(([sv, o]) => `<div class="cat-linha"><span>${esc(sv)} <small style="color:var(--sub)">· ${o.n}x</small></span><b style="color:var(--verde)">${brl(o.v)}</b></div>`).join('')}</div>` : ''}

    ${cats.length ? `<h2 class="titulo">Para onde foi o dinheiro</h2>
      <div class="cats">${cats.map(([c, v]) => `<div>
        <div class="cat-linha"><span>${esc(c)}</span><b>${brl(v)}</b></div>
        <div class="cat-barra"><i style="width:${(v / max) * 100}%"></i></div>
      </div>`).join('')}</div>` : ''}
  `;
}

function vAjustes() {
  const nAg = db.agendamentos.length, nL = db.lancamentos.length;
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
    <p class="dica">Aparecem como sugestão ao agendar. Com preço sugerido, o valor já vem preenchido.</p>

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

    <h2 class="titulo">Relatório diário</h2>
    <div class="painel">
      <div class="painel-item">
        <div><strong>Fim do expediente</strong><span>A partir deste horário o app lembra de enviar o relatório</span></div>
        <input type="time" class="hora-in" data-acao-change="fechamento" value="${esc(db.config?.fechamento || '18:00')}">
      </div>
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
    <p class="dica">Pessoas que recebem a agenda e o relatório do dia pelo WhatsApp, como o dono ou sócio.</p>

    <h2 class="titulo">Backup</h2>
    <div class="painel">
      <p>Os dados ficam salvos <b>neste aparelho</b> (${nAg} agendamento(s), ${nL} lançamento(s)). Faça um backup de vez em quando para não perder nada se trocar de celular ou limpar o navegador.</p>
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

const VIEWS = { inicio: vInicio, agenda: vAgenda, financeiro: vFinanceiro, ajustes: vAjustes };

function render() {
  if (!VIEWS[ui.view]) ui.view = 'inicio';
  document.querySelectorAll('.nav button').forEach(b => b.classList.toggle('ativo', b.dataset.view === ui.view));
  const m = $('#main');
  m.innerHTML = VIEWS[ui.view]();
  m.style.animation = 'none'; m.offsetHeight; m.style.animation = '';
  $('#fab').hidden = ui.view === 'ajustes';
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
  [...db.agendamentos].sort(ordem).forEach(a => a.cliente && m.set(a.cliente.trim().toLowerCase(), a));
  return [...m.values()];
}

function formAg(a, dataPadrao) {
  const n = !a;
  a = a || { data: dataPadrao || ui.dia || hoje(), hora: '', cliente: '', telefone: '', veiculo: '', servico: '', valor: 0, pagamento: 'Pix', status: 'agendado', obs: '' };
  abrir(`${cab(n ? 'Novo agendamento' : 'Editar agendamento')}
    <form class="form" id="f-ag">
      <div class="linha2">
        <div class="campo"><label>Dia</label><input type="date" name="data" value="${a.data}" required></div>
        <div class="campo"><label>Horário</label><input type="time" name="hora" value="${esc(a.hora)}"></div>
      </div>
      <div class="campo"><label>Cliente</label><input name="cliente" list="dl-cli" value="${esc(a.cliente)}" placeholder="Nome do cliente" autocomplete="off" required></div>
      <div class="campo"><label>WhatsApp</label><input name="telefone" type="tel" inputmode="tel" value="${esc(a.telefone)}" placeholder="(84) 9 0000-0000"></div>
      <div class="campo"><label>Veículo</label><input name="veiculo" value="${esc(a.veiculo)}" placeholder="Ex: Onix prata"></div>
      <div class="campo"><label>Serviço</label><input name="servico" list="dl-serv" value="${esc(a.servico)}" placeholder="Qual serviço" autocomplete="off" required></div>
      <div class="linha2">
        <div class="campo"><label>Valor</label><div class="valor-in"><span>R$</span><input name="valor" inputmode="decimal" value="${fmtNum(a.valor)}" placeholder="0,00"></div></div>
        <div class="campo"><label>Pagamento</label><select name="pagamento">${opts(PAGAMENTOS, a.pagamento)}</select></div>
      </div>
      <div class="campo"><label>Situação</label>
        <div class="status-pick">${Object.entries(ROT).map(([k, v]) => `<label><input type="radio" name="status" value="${k}" ${a.status === k ? 'checked' : ''}><span>${v}</span></label>`).join('')}</div>
      </div>
      <p class="aviso">Ao marcar como Concluído, o valor entra no caixa automaticamente.</p>
      <div class="campo"><label>Observação</label><textarea name="obs" placeholder="Algum detalhe do carro ou do serviço">${esc(a.obs)}</textarea></div>
      <button class="btn prim cheio" type="submit">${ic.check} ${n ? 'Agendar' : 'Salvar alterações'}</button>
    </form>
    <datalist id="dl-cli">${clientes().map(c => `<option value="${esc(c.cliente)}">`).join('')}</datalist>
    <datalist id="dl-serv">${db.servicos.map(s => `<option value="${esc(s.nome)}">`).join('')}</datalist>`);

  const f = $('#f-ag');
  f.cliente.addEventListener('change', () => {
    const c = clientes().find(x => x.cliente.trim().toLowerCase() === f.cliente.value.trim().toLowerCase());
    if (!c) return;
    if (!f.telefone.value) f.telefone.value = c.telefone || '';
    if (!f.veiculo.value) f.veiculo.value = c.veiculo || '';
  });
  f.servico.addEventListener('change', () => {
    const s = db.servicos.find(x => x.nome.toLowerCase() === f.servico.value.trim().toLowerCase());
    if (s && s.valor && !num(f.valor.value)) f.valor.value = fmtNum(s.valor);
  });
  f.addEventListener('submit', e => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(f));
    const novo = {
      ...a,
      id: a.id || uid(),
      data: d.data,
      hora: d.hora,
      cliente: d.cliente.trim(),
      telefone: d.telefone.trim(),
      veiculo: d.veiculo.trim(),
      servico: d.servico.trim(),
      valor: num(d.valor),
      pagamento: d.pagamento,
      status: d.status,
      obs: d.obs.trim()
    };
    const i = db.agendamentos.findIndex(x => x.id === novo.id);
    if (i >= 0) db.agendamentos[i] = novo; else db.agendamentos.push(novo);
    sincronizar(novo);
    salvar();
    fechar();
    ui.dia = novo.data;
    ui.agMes = novo.data.slice(0, 7);
    render();
    toast(n ? 'Agendado' : 'Alterações salvas');
  });
}

function verAg(id) {
  const a = db.agendamentos.find(x => x.id === id);
  if (!a) return;
  const tel = (a.telefone || '').replace(/\D/g, '');
  abrir(`${cab(esc(a.cliente || 'Agendamento'))}
    <div class="detalhe">
      <div><span>Quando</span><b>${diaCurto(a.data)}${a.hora ? ' às ' + esc(a.hora) : ''}</b></div>
      <div><span>Veículo</span><b>${esc(a.veiculo || '-')}</b></div>
      <div><span>Serviço</span><b>${esc(a.servico || '-')}</b></div>
      <div class="grande"><span>Valor</span><b>${brl(a.valor)}</b></div>
      <div><span>Pagamento</span><b>${esc(a.pagamento)}</b></div>
      <div><span>Situação</span><b><span class="badge ${a.status === 'concluido' ? 'ok' : ''}" ${a.status === 'cancelado' ? 'style="background:rgba(154,154,163,.15);color:var(--sub)"' : ''}>${ROT[a.status]}</span></b></div>
      ${a.telefone ? `<div><span>WhatsApp</span><b>${esc(a.telefone)}</b></div>` : ''}
      ${a.obs ? `<div><span>Obs.</span><b>${esc(a.obs)}</b></div>` : ''}
    </div>
    <div class="acoes-sheet">
      ${a.status === 'agendado' ? `<button class="btn verde cheio" data-acao="concluir" data-id="${a.id}">${ic.check} Concluir e lançar no caixa</button>` : ''}
      ${a.status === 'concluido' ? `<button class="btn cheio" data-acao="reabrir" data-id="${a.id}">${ic.desfazer} Voltar para agendado</button>` : ''}
      ${tel ? `<button class="btn zap cheio" data-acao="zap" data-id="${a.id}">${ic.zap} Chamar no WhatsApp</button>` : ''}
      <div class="duas">
        <button class="btn" data-acao="editar-ag" data-id="${a.id}">${ic.edit} Editar</button>
        ${a.status === 'cancelado'
          ? `<button class="btn" data-acao="reabrir" data-id="${a.id}">${ic.desfazer} Reativar</button>`
          : `<button class="btn" data-acao="cancelar-ag" data-id="${a.id}">${ic.x} Cancelar</button>`}
      </div>
      <button class="btn perigo cheio" data-acao="excluir-ag" data-id="${a.id}">${ic.lixo} Excluir agendamento</button>
    </div>`);
}

function mudarStatus(id, status, msg) {
  const a = db.agendamentos.find(x => x.id === id);
  if (!a) return;
  a.status = status;
  sincronizar(a);
  salvar();
  fechar();
  render();
  toast(msg);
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

function formLavagem(i) {
  const s = db.servicos[i];
  if (!s) return;
  abrir(`${cab(esc(s.nome))}
    <form class="form" id="f-lav">
      <div class="campo"><label>Valor</label><div class="valor-in"><span>R$</span><input name="valor" inputmode="decimal" value="${fmtNum(s.valor)}" placeholder="0,00" required></div></div>
      <div class="campo"><label>Pagamento</label>
        <div class="status-pick pag">${PAGAMENTOS.map((p, k) => `<label><input type="radio" name="pagamento" value="${esc(p)}" ${k === 0 ? 'checked' : ''}><span>${esc(p)}</span></label>`).join('')}</div>
      </div>
      <div class="linha2">
        <div class="campo"><label>Veículo (opcional)</label><input name="veiculo" placeholder="Ex: Gol branco"></div>
        <div class="campo"><label>Cliente (opcional)</label><input name="cliente" list="dl-cli" placeholder="Nome" autocomplete="off"></div>
      </div>
      <button class="btn verde cheio" type="submit">${ic.check} Lançar no caixa</button>
    </form>
    <datalist id="dl-cli">${clientes().map(c => `<option value="${esc(c.cliente)}">`).join('')}</datalist>`);
  const f = $('#f-lav');
  if (!s.valor) setTimeout(() => f.valor.focus(), 320);
  f.addEventListener('submit', e => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(f));
    const v = num(d.valor);
    if (!v) { toast('Informe o valor'); return; }
    db.lancamentos.push({
      id: uid(),
      data: hoje(),
      hora: agoraHM(),
      tipo: 'entrada',
      categoria: 'Serviço',
      descricao: [s.nome, d.veiculo.trim()].filter(Boolean).join(' · '),
      cliente: d.cliente.trim(),
      servico: s.nome,
      valor: v,
      pagamento: d.pagamento
    });
    salvar();
    fechar();
    render();
    toast('Lavagem lançada no caixa');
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

function textoDia(d, comValor) {
  const lista = doDia(d).filter(a => a.status !== 'cancelado');
  const total = lista.reduce((s, a) => s + a.valor, 0);
  const linhas = [`*Agenda ${NOME}*`, `*${dataLonga(deISO(d))}*`, ''];
  lista.forEach(a => {
    linhas.push(`*${a.hora || 'Sem horário'}* - ${a.cliente}`);
    if (a.veiculo) linhas.push(`Veículo: ${a.veiculo}`);
    linhas.push(`Serviço: ${a.servico}${comValor ? ' - ' + brl(a.valor) : ''}`);
    if (a.obs) linhas.push(`Obs: ${a.obs}`);
    if (a.status === 'concluido') linhas.push('_Concluído_');
    linhas.push('');
  });
  linhas.push(`Total: ${lista.length} ${lista.length === 1 ? 'carro' : 'carros'}${comValor ? ' - ' + brl(total) : ''}`);
  return linhas.join('\n');
}

function formEnviar(d) {
  const qtd = doDia(d).filter(a => a.status !== 'cancelado').length;
  if (!qtd) { toast('Nenhum agendamento neste dia'); return; }
  const cs = db.contatos;
  abrir(`${cab('Enviar agenda do dia')}
    <form class="form" id="f-env">
      <p class="aviso" style="margin:0">${dataLonga(deISO(d))} · ${qtd} ${qtd === 1 ? 'carro' : 'carros'}</p>
      <div class="campo"><label>Enviar para</label>
        <div class="contatos-pick">
          ${cs.map((c, i) => `<label><input type="radio" name="dest" value="${i}" ${i === 0 ? 'checked' : ''}><span><strong>${esc(c.nome)}</strong><small>${esc(c.telefone)}</small></span></label>`).join('')}
          <label><input type="radio" name="dest" value="novo" ${cs.length ? '' : 'checked'}><span><strong>Outra pessoa</strong><small>Digitar o número</small></span></label>
        </div>
      </div>
      <div class="form" id="novo-dest" ${cs.length ? 'hidden' : ''}>
        <div class="linha2">
          <div class="campo"><label>Nome</label><input name="nome" placeholder="Ex: João"></div>
          <div class="campo"><label>WhatsApp</label><input name="telefone" type="tel" inputmode="tel" placeholder="(84) 9 0000-0000"></div>
        </div>
        <label class="check"><input type="checkbox" name="salvar" checked><span>Salvar contato para as próximas vezes</span></label>
      </div>
      <label class="check"><input type="checkbox" name="valores" checked><span>Incluir valores dos serviços</span></label>
      <div class="campo"><label>Prévia da mensagem</label><pre class="previa" id="previa"></pre></div>
      <button class="btn zap cheio" type="submit">${ic.zap} Enviar pelo WhatsApp</button>
    </form>`);

  const f = $('#f-env');
  const atualizar = () => {
    $('#novo-dest').hidden = f.dest.value !== 'novo';
    $('#previa').textContent = textoDia(d, f.valores.checked);
  };
  f.addEventListener('change', atualizar);
  atualizar();
  f.addEventListener('submit', e => {
    e.preventDefault();
    let tel;
    if (f.dest.value === 'novo') {
      const nome = f.nome.value.trim();
      tel = f.telefone.value.trim();
      if (tel.replace(/\D/g, '').length < 10) { toast('Digite o WhatsApp com DDD'); return; }
      if (f.salvar.checked && !db.contatos.some(c => waNum(c.telefone) === waNum(tel))) {
        db.contatos.push({ nome: nome || tel, telefone: tel });
        salvar();
      }
    } else {
      tel = db.contatos[Number(f.dest.value)].telefone;
    }
    window.open(`https://wa.me/${waNum(tel)}?text=${encodeURIComponent(textoDia(d, f.valores.checked))}`, '_blank');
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
      if (!Array.isArray(d.agendamentos) || !Array.isArray(d.lancamentos)) throw new Error();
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
  'novo-ag': el => formAg(null, el.dataset.dia),
  lavagem: el => formLavagem(Number(el.dataset.i)),
  relatorio: el => formRelatorio(el.dataset.dia || hoje()),
  'ver-ag': el => verAg(el.dataset.id),
  'editar-ag': el => formAg(db.agendamentos.find(a => a.id === el.dataset.id)),
  concluir: el => mudarStatus(el.dataset.id, 'concluido', 'Concluído e lançado no caixa'),
  reabrir: el => mudarStatus(el.dataset.id, 'agendado', 'Voltou para agendado'),
  'cancelar-ag': el => mudarStatus(el.dataset.id, 'cancelado', 'Agendamento cancelado'),
  'excluir-ag': el => {
    if (!confirm('Excluir este agendamento? Se ele já entrou no caixa, o lançamento também será removido.')) return;
    db.agendamentos = db.agendamentos.filter(a => a.id !== el.dataset.id);
    db.lancamentos = db.lancamentos.filter(l => l.agendamentoId !== el.dataset.id);
    salvar(); fechar(); render(); toast('Agendamento excluído');
  },
  zap: el => {
    const a = db.agendamentos.find(x => x.id === el.dataset.id);
    const tel = waNum(a.telefone);
    const msg = a.status === 'concluido'
      ? `Olá, ${a.cliente}! Seu ${a.veiculo || 'veículo'} está pronto aqui no ${NOME}.`
      : `Olá, ${a.cliente}! Aqui é do ${NOME}. Confirmando seu horário ${diaCurto(a.data).toLowerCase()}${a.hora ? ' às ' + a.hora : ''} para ${a.servico}.`;
    window.open(`https://wa.me/${tel}?text=${encodeURIComponent(msg)}`, '_blank');
  },
  dia: el => { ui.dia = el.dataset.dia; render(); const t = document.querySelector('#main .titulo'); if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' }); },
  agmes: el => {
    const [y, m] = ui.agMes.split('-').map(Number);
    ui.agMes = iso(new Date(y, m - 1 + Number(el.dataset.n), 1)).slice(0, 7);
    ui.dia = ui.agMes === hoje().slice(0, 7) ? hoje() : ui.agMes + '-01';
    render();
  },
  'agmes-hoje': () => { ui.agMes = hoje().slice(0, 7); ui.dia = hoje(); render(); },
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
    if (l.agendamentoId && db.agendamentos.some(a => a.id === l.agendamentoId)) verAg(l.agendamentoId);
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
  'enviar-dia': el => formEnviar(el.dataset.dia),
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
    if (!confirm('Apagar TODOS os agendamentos e lançamentos? Isso não pode ser desfeito.')) return;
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

$('#fab').addEventListener('click', () => {
  if (ui.view === 'financeiro') formLanc(null, 'saida');
  else formAg(null, ui.view === 'agenda' ? ui.dia : hoje());
});

$('#arquivo-backup').addEventListener('change', e => {
  if (e.target.files[0]) importar(e.target.files[0]);
  e.target.value = '';
});

document.addEventListener('change', e => {
  if (e.target.dataset.acaoChange === 'fechamento' && e.target.value) {
    db.config = { ...db.config, fechamento: e.target.value };
    salvar();
    toast('Horário salvo');
  }
});

document.addEventListener('keydown', e => { if (e.key === 'Escape') fechar(); });

render();

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}
