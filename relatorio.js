const EMPRESA = {
  nome: 'Lava-Rápido Sol & Mar',
  slogan: 'Lavagem Inteligente & Coeficiente',
  cidade: 'Parnamirim - Rio Grande do Norte',
  instagram: '@lavarapido_solemar'
};

const COR = {
  navy: [2, 45, 92],
  navyEsc: [2, 26, 54],
  azul: [1, 163, 239],
  verde: [2, 205, 97],
  sol: [129, 205, 1],
  coral: [232, 84, 62],
  txt: [22, 34, 52],
  sub: [104, 122, 146],
  linha: [222, 231, 242],
  fundo: [243, 248, 253]
};

let logoPDF = null;
fetch('icons/logo.png')
  .then(r => r.blob())
  .then(b => new Promise(ok => { const fr = new FileReader(); fr.onload = () => ok(fr.result); fr.readAsDataURL(b); }))
  .then(d => { logoPDF = d; })
  .catch(() => {});

const agrupar = (lista, chave, valor) => {
  const o = {};
  lista.forEach(l => {
    const k = chave(l);
    o[k] = o[k] || { n: 0, v: 0 };
    o[k].n++; o[k].v += valor(l);
  });
  return Object.entries(o);
};

function periodo(tipo, a, b) {
  if (tipo === 'mes') {
    const [y, mm] = a.split('-').map(Number);
    const ant = iso(new Date(y, mm - 2, 1)).slice(0, 7);
    return {
      tipo, ini: `${a}-01`, fim: iso(new Date(y, mm, 0)), chave: a,
      titulo: 'Relatório mensal', nome: cap(nomeMes(a)), curto: mesNome(a), arquivo: a,
      ant: { nome: mesNome(ant), ini: `${ant}-01`, fim: iso(new Date(y, mm - 1, 0)) }
    };
  }
  if (tipo === 'dia') {
    return { tipo, ini: a, fim: a, chave: a, titulo: 'Relatório do dia', nome: cap(dataLonga(deISO(a))), curto: dataBR(a).slice(0, 5), arquivo: a };
  }
  const [ini, fim] = a <= b ? [a, b] : [b, a];
  return { tipo, ini, fim, chave: `${ini}_${fim}`, titulo: 'Relatório do período', nome: `${dataBR(ini)} a ${dataBR(fim)}`, curto: `${dataBR(ini).slice(0, 5)} a ${dataBR(fim).slice(0, 5)}`, arquivo: `${ini}-a-${fim}` };
}

const noIntervalo = (l, ini, fim) => l.data >= ini && l.data <= fim;

function dadosRel(p) {
  const lancs = db.lancamentos.filter(l => noIntervalo(l, p.ini, p.fim)).sort((a, b) => (a.data + (a.hora || '99')).localeCompare(b.data + (b.hora || '99')));
  const ent = lancs.filter(l => l.tipo === 'entrada');
  const sai = lancs.filter(l => l.tipo === 'saida');
  const lav = ent.filter(l => l.categoria === 'Serviço');
  const t = totais(lancs);
  const ads = ent.flatMap(l => l.adicionais || []);

  const dias = {};
  lancs.forEach(l => {
    const d = dias[l.data] = dias[l.data] || { lav: 0, e: 0, s: 0 };
    if (l.tipo === 'entrada') { d.e += l.valor; if (l.categoria === 'Serviço') d.lav++; }
    else d.s += l.valor;
  });

  return {
    p, ent, sai, lav, t,
    porDia: Object.entries(dias).sort((a, b) => a[0].localeCompare(b[0])),
    porServ: agrupar(lav, l => l.servico || l.descricao || 'Serviço', l => l.valor - somaAd(l)).sort((a, b) => b[1].n - a[1].n),
    porAd: agrupar(ads, a => a.descricao || 'Adicional', a => a.valor).sort((a, b) => b[1].v - a[1].v),
    porPag: agrupar(ent.flatMap(l => l.pagamentos?.length ? l.pagamentos : [{ forma: l.pagamento || 'Não informado', valor: l.valor }]), x => x.forma, x => x.valor).sort((a, b) => b[1].v - a[1].v),
    porCat: agrupar(sai, l => l.categoria || 'Outros', l => l.valor).sort((a, b) => b[1].v - a[1].v),
    ant: p.ant ? { ...p.ant, ...totais(db.lancamentos.filter(l => noIntervalo(l, p.ant.ini, p.ant.fim))) } : { e: 0, s: 0, saldo: 0 }
  };
}

const mesNome = m => cap(nomeMes(m).split(' ')[0]);

function textoRelatorio(r, obs) {
  const diasMov = r.porDia.filter(([, d]) => d.lav).length;
  const L = [`*${r.p.titulo} - ${EMPRESA.nome}*`, `*${r.p.nome}*`, ''];
  L.push(`Lavagens: *${r.lav.length}*`);
  L.push(`Entradas: *${brl(r.t.e)}*`);
  L.push(`Saídas: *${brl(r.t.s)}*`);
  L.push(`Saldo: *${brl(r.t.saldo)}*`);
  if (diasMov > 1) L.push(`Dias com lavagem: ${diasMov} · média de ${(r.lav.length / diasMov).toFixed(1).replace('.', ',')} por dia`);
  L.push('');
  const bloco = (t, lista, fmt) => {
    if (!lista.length) return;
    L.push(`*${t}*`);
    lista.forEach(x => L.push(fmt(x)));
    L.push('');
  };
  bloco('Lavagens por serviço', r.porServ, ([k, o]) => `${k}: ${o.n}x - ${brl(o.v)}`);
  bloco('Adicionais', r.porAd, ([k, o]) => `${k}: ${o.n}x - ${brl(o.v)}`);
  bloco('Formas de pagamento', r.porPag, ([k, o]) => `${k}: ${brl(o.v)}`);
  bloco('Saídas por categoria', r.porCat, ([k, o]) => `${k}: ${brl(o.v)}`);
  if (obs) L.push('*Observações*', obs, '');
  if (r.ant.e || r.ant.s) L.push(`${r.ant.nome} (mês anterior): saldo de ${brl(r.ant.saldo)}`);
  return L.join('\n').trim();
}

function gerarPDF(r, obs) {
  const { jsPDF } = window.jspdf;
  const pdf = new jsPDF({ unit: 'mm', format: 'a4' });
  const W = 210, H = 297, M = 14, CW = W - M * 2;
  let y = 0;

  const cor = (c, tipo = 'text') => tipo === 'text' ? pdf.setTextColor(...c) : tipo === 'fill' ? pdf.setFillColor(...c) : pdf.setDrawColor(...c);
  const fonte = (tam, peso = 'normal', c = COR.txt) => { pdf.setFont('helvetica', peso); pdf.setFontSize(tam); cor(c); };
  const reais = v => brl(v).replace(/ /g, ' ');
  const diaMes = d => d.split('-').reverse().slice(0, 2).join('/');
  const VERDE = [0, 150, 70], LIMA = [70, 130, 0];

  function faixa(yy, h) {
    const n = 60;
    for (let i = 0; i < n; i++) {
      const k = i / (n - 1);
      pdf.setFillColor(...COR.verde.map((v, j) => Math.round(v + (COR.azul[j] - v) * k)));
      pdf.rect((W / n) * i, yy, W / n + 0.3, h, 'F');
    }
  }

  function cabecalho(completo) {
    const h = completo ? 46 : 20;
    cor(COR.navy, 'fill'); pdf.rect(0, 0, W, h, 'F');
    faixa(h, 2.2);
    if (completo) {
      if (logoPDF) pdf.addImage(logoPDF, 'PNG', M, 9, 64, 64 * 312 / 731);
      fonte(17, 'bold', [255, 255, 255]);
      pdf.text(r.p.titulo.toUpperCase(), W - M, 19, { align: 'right' });
      fonte(10.5, 'normal', [200, 226, 250]);
      pdf.text(r.p.nome, W - M, 26, { align: 'right' });
      fonte(9, 'bold', COR.sol);
      pdf.text(EMPRESA.slogan.toUpperCase(), W - M, 34, { align: 'right' });
      y = h + 10;
    } else {
      if (logoPDF) pdf.addImage(logoPDF, 'PNG', M, 4, 28, 28 * 312 / 731);
      fonte(9, 'normal', [200, 226, 250]);
      pdf.text(`${r.p.titulo} · ${r.p.nome}`, W - M, 12, { align: 'right' });
      y = h + 10;
    }
  }

  function espaco(h) {
    if (y + h > H - 20) { pdf.addPage(); cabecalho(false); }
  }

  function secao(t) {
    espaco(34);
    cor(COR.azul, 'fill'); pdf.roundedRect(M, y - 3.6, 1.6, 5, 0.8, 0.8, 'F');
    fonte(11.5, 'bold', COR.navy);
    pdf.text(t, M + 4, y);
    y += 5;
  }

  function tabela(cols, linhas, total) {
    const lh = 8;
    const cab = () => {
      cor(COR.fundo, 'fill'); pdf.rect(M, y, CW, lh, 'F');
      fonte(8, 'bold', COR.sub);
      let x = M;
      cols.forEach(c => {
        const tx = c.dir ? x + c.w - 3 : x + 3;
        pdf.text(c.t.toUpperCase(), tx, y + 5.3, { align: c.dir ? 'right' : 'left' });
        x += c.w;
      });
      y += lh;
    };
    cab();
    linhas.forEach(l => {
      if (y + lh > H - 20) { pdf.addPage(); cabecalho(false); cab(); }
      let x = M;
      l.forEach((v, i) => {
        const c = cols[i];
        fonte(9.5, c.negrito ? 'bold' : 'normal', c.cor || COR.txt);
        let s = String(v ?? '');
        while (s.length > 1 && pdf.getTextWidth(s) > c.w - 6) s = s.slice(0, -2) + '…';
        pdf.text(s, c.dir ? x + c.w - 3 : x + 3, y + 5.4, { align: c.dir ? 'right' : 'left' });
        x += c.w;
      });
      y += lh;
      cor(COR.linha, 'draw'); pdf.setLineWidth(0.2); pdf.line(M, y, M + CW, y);
    });
    if (total) {
      if (y + lh > H - 20) { pdf.addPage(); cabecalho(false); }
      fonte(9.5, 'bold', COR.navy);
      pdf.text(total[0], M + 3, y + 5.6);
      fonte(9.5, 'bold', total[2] || COR.navy);
      pdf.text(total[1], M + CW - 3, y + 5.6, { align: 'right' });
      y += lh;
    }
    y += 8;
  }

  function vazio(t) {
    espaco(12);
    fonte(9.5, 'italic', COR.sub);
    pdf.text(t, M + 3, y + 3);
    y += 12;
  }

  cabecalho(true);

  fonte(9, 'normal', COR.sub);
  pdf.text(`${EMPRESA.nome}  ·  ${EMPRESA.cidade}  ·  ${EMPRESA.instagram}`, M, y);
  y += 7;

  const cards = [
    ['Lavagens', String(r.lav.length), COR.navy],
    ['Entradas', reais(r.t.e), VERDE],
    ['Saídas', reais(r.t.s), COR.coral],
    [r.p.tipo === 'mes' ? 'Saldo do mês' : 'Saldo', reais(r.t.saldo), r.t.saldo < 0 ? COR.coral : COR.azul]
  ];
  const gap = 4, cw = (CW - gap * 3) / 4;
  cards.forEach(([t, v, c], i) => {
    const x = M + i * (cw + gap);
    cor(COR.fundo, 'fill'); cor(COR.linha, 'draw'); pdf.setLineWidth(0.3);
    pdf.roundedRect(x, y, cw, 22, 3, 3, 'FD');
    cor(c, 'fill'); pdf.roundedRect(x, y, cw, 1.6, 0.8, 0.8, 'F');
    fonte(8, 'bold', COR.sub); pdf.text(t.toUpperCase(), x + 4, y + 8.5);
    let tam = 14; fonte(tam, 'bold', c);
    while (pdf.getTextWidth(v) > cw - 8 && tam > 9) { tam -= 0.5; pdf.setFontSize(tam); }
    pdf.text(v, x + 4, y + 17);
  });
  y += 29;

  const diasMov = r.porDia.filter(([, d]) => d.lav).length;
  if (diasMov && r.p.tipo !== 'dia') {
    const ticket = r.lav.length ? r.lav.reduce((s, l) => s + l.valor, 0) / r.lav.length : 0;
    const itens = [
      ['Dias com lavagem', String(diasMov)],
      ['Média por dia', `${(r.lav.length / diasMov).toFixed(1).replace('.', ',')} lavagens`],
      ['Ticket médio', reais(ticket)],
      ['Adicionais', reais(r.porAd.reduce((s, [, o]) => s + o.v, 0))]
    ];
    itens.forEach(([t, v], i) => {
      const x = M + i * (cw + gap);
      fonte(7.5, 'bold', COR.sub); pdf.text(t.toUpperCase(), x + 4, y);
      fonte(10.5, 'bold', COR.navy); pdf.text(v, x + 4, y + 5.5);
    });
    y += 15;
  } else y += 4;

  secao('Lavagens por serviço');
  if (r.porServ.length) {
    tabela(
      [{ t: 'Serviço', w: CW - 70 }, { t: 'Qtd.', w: 25, dir: true }, { t: 'Total', w: 45, dir: true, negrito: true }],
      r.porServ.map(([k, o]) => [k, `${o.n}`, reais(o.v)]),
      [`Total · ${r.lav.length} lavagem(ns)`, reais(r.porServ.reduce((s, [, o]) => s + o.v, 0))]
    );
  } else vazio('Nenhuma lavagem registrada neste período.');

  if (r.porAd.length) {
    secao('Adicionais');
    tabela(
      [{ t: 'Adicional', w: CW - 70 }, { t: 'Qtd.', w: 25, dir: true }, { t: 'Total', w: 45, dir: true, negrito: true, cor: LIMA }],
      r.porAd.map(([k, o]) => [k, `${o.n}`, reais(o.v)]),
      ['Total de adicionais', reais(r.porAd.reduce((s, [, o]) => s + o.v, 0)), LIMA]
    );
  }

  secao('Formas de pagamento');
  if (r.porPag.length) {
    tabela(
      [{ t: 'Forma', w: CW - 70 }, { t: 'Qtd.', w: 25, dir: true }, { t: 'Valor', w: 45, dir: true, negrito: true }],
      r.porPag.map(([k, o]) => [k, `${o.n}`, reais(o.v)])
    );
  } else vazio('Nenhuma entrada neste período.');

  secao('Saídas por categoria');
  if (r.porCat.length) {
    tabela(
      [{ t: 'Categoria', w: CW - 70 }, { t: 'Qtd.', w: 25, dir: true }, { t: 'Total', w: 45, dir: true, negrito: true, cor: COR.coral }],
      r.porCat.map(([k, o]) => [k, `${o.n}`, reais(o.v)]),
      ['Total de saídas', reais(r.t.s), COR.coral]
    );
  } else vazio('Nenhuma saída neste período.');

  espaco(36);
  cor(COR.navy, 'fill'); pdf.roundedRect(M, y, CW, 30, 4, 4, 'F');
  fonte(8.5, 'bold', [160, 196, 230]);
  pdf.text(`FECHAMENTO ${r.p.tipo === 'mes' ? 'DE ' + r.p.curto.toUpperCase() : r.p.tipo === 'dia' ? 'DO DIA ' + r.p.curto : 'DO PERÍODO'}`, M + 7, y + 9);
  fonte(20, 'bold', [255, 255, 255]);
  pdf.text(reais(r.t.saldo), M + 7, y + 21);
  if (r.ant.e || r.ant.s) {
    const dif = r.t.saldo - r.ant.saldo;
    fonte(8.5, 'bold', [160, 196, 230]);
    pdf.text(`COMPARADO A ${r.ant.nome.toUpperCase()}`, M + CW - 7, y + 9, { align: 'right' });
    fonte(9.5, 'normal', [220, 236, 252]);
    pdf.text(`Saldo de ${r.ant.nome.toLowerCase()}: ${reais(r.ant.saldo)}`, M + CW - 7, y + 16, { align: 'right' });
    fonte(13, 'bold', dif >= 0 ? COR.sol : [255, 140, 120]);
    pdf.text(`${dif >= 0 ? '+' : '-'} ${reais(Math.abs(dif))}`, M + CW - 7, y + 24, { align: 'right' });
  } else {
    fonte(9.5, 'normal', [220, 236, 252]);
    pdf.text(`Entradas ${reais(r.t.e)}   ·   Saídas ${reais(r.t.s)}`, M + CW - 7, y + 16, { align: 'right' });
    fonte(13, 'bold', COR.sol);
    pdf.text(`${r.lav.length} lavagem(ns)`, M + CW - 7, y + 24, { align: 'right' });
  }
  y += 38;

  if (r.porDia.length > 1) {
    secao('Movimento por dia');
    tabela(
      [{ t: 'Dia', w: CW - 136 }, { t: 'Lavagens', w: 26, dir: true }, { t: 'Entradas', w: 38, dir: true, cor: VERDE }, { t: 'Saídas', w: 36, dir: true, cor: COR.coral }, { t: 'Saldo', w: 36, dir: true, negrito: true }],
      r.porDia.map(([d, o]) => [`${diaMes(d)} · ${['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'][deISO(d).getDay()]}`, `${o.lav}`, o.e ? reais(o.e) : '-', o.s ? reais(o.s) : '-', reais(o.e - o.s)]),
      ['Saldo', reais(r.t.saldo), r.t.saldo < 0 ? COR.coral : COR.azul]
    );
  }

  if (r.sai.length) {
    secao('Saídas');
    tabela(
      [{ t: 'Data', w: 18 }, { t: 'Descrição', w: CW - 120 }, { t: 'Categoria', w: 32 }, { t: 'Pagamento', w: 28 }, { t: 'Valor', w: 42, dir: true, negrito: true, cor: COR.coral }],
      r.sai.map(l => [diaMes(l.data), l.descricao || l.categoria, l.categoria, (l.pagamento || '-').replace('Cartão de ', ''), reais(l.valor)])
    );
  }

  if (r.ent.length) {
    secao('Detalhamento das entradas');
    tabela(
      [{ t: 'Data', w: 15 }, { t: 'Hora', w: 14 }, { t: 'Serviço', w: CW - 129 }, { t: 'Veículo / Placa', w: 46 }, { t: 'Pagamento', w: 24 }, { t: 'Valor', w: 30, dir: true, negrito: true, cor: VERDE }],
      r.ent.map(l => [
        diaMes(l.data),
        l.hora || '-',
        l.servico ? l.servico + (l.adicionais || []).map(a => ' + ' + a.descricao).join('') : (l.descricao || l.categoria),
        [l.veiculo, l.placa].filter(Boolean).join(' · ') || '-',
        (l.pagamento || '-').replace(/Cartão de /g, ''),
        reais(l.valor)
      ]),
      ['Total de entradas', reais(r.t.e), VERDE]
    );
  }

  if (obs) {
    secao('Observações');
    fonte(10, 'normal', COR.txt);
    const linhas = pdf.splitTextToSize(obs, CW - 10);
    const h = linhas.length * 5 + 8;
    espaco(h);
    cor(COR.fundo, 'fill'); pdf.roundedRect(M, y, CW, h, 3, 3, 'F');
    fonte(10, 'normal', COR.txt);
    pdf.text(linhas, M + 5, y + 7);
    y += h + 8;
  }


  const total = pdf.getNumberOfPages();
  const agora = new Date();
  for (let i = 1; i <= total; i++) {
    pdf.setPage(i);
    faixa(H - 10, 1);
    fonte(7.5, 'normal', COR.sub);
    pdf.text(`Gerado em ${dataBR(iso(agora))} às ${agoraHM()} · Sol & Mar Gestão`, M, H - 5);
    pdf.text(`${EMPRESA.instagram}   ·   Página ${i} de ${total}`, W - M, H - 5, { align: 'right' });
  }

  return pdf.output('blob');
}

function marcarEnviado(m) {
  if (!db.relEnviados.includes(m)) db.relEnviados.push(m);
  db.relEnviados = db.relEnviados.filter(x => x.length === 7).slice(-24);
  salvar();
}

function mesesDisponiveis(sel) {
  const ms = new Set(db.lancamentos.map(l => l.data.slice(0, 7)));
  ms.add(hoje().slice(0, 7));
  ms.add(sel);
  return [...ms].sort().reverse();
}

function formRelatorio(m, tipo = 'mes') {
  const cs = db.contatos;
  const h = hoje();
  const semanaAtras = iso(new Date(Date.now() - 6 * 864e5));
  abrir(`${cab('Relatório')}
    <form class="form" id="f-rel">
      <div class="campo"><label>Tipo de relatório</label>
        <div class="status-pick tipo-pick">
          ${[['dia', 'Dia'], ['periodo', 'Vários dias'], ['mes', 'Mês']].map(([v, t]) => `<label><input type="radio" name="tipo" value="${v}" ${v === tipo ? 'checked' : ''}><span>${t}</span></label>`).join('')}
        </div>
      </div>
      <div class="campo" id="rel-mes"><label>Mês</label><select name="mes">${mesesDisponiveis(m).map(x => `<option value="${x}" ${x === m ? 'selected' : ''}>${cap(nomeMes(x))}</option>`).join('')}</select></div>
      <div class="campo" id="rel-dia"><label>Dia</label><input type="date" name="dia" value="${h}" max="${h}"></div>
      <div class="linha2" id="rel-periodo">
        <div class="campo"><label>De</label><input type="date" name="de" value="${semanaAtras}" max="${h}"></div>
        <div class="campo"><label>Até</label><input type="date" name="ate" value="${h}" max="${h}"></div>
      </div>
      <div class="campo"><label>Formato</label>
        <div class="status-pick formato-pick">
          <label><input type="radio" name="formato" value="pdf" checked><span>${ic.doc} PDF</span></label>
          <label><input type="radio" name="formato" value="texto"><span>${ic.zap} Texto</span></label>
        </div>
      </div>
      <div class="campo" id="rel-dest"><label>Enviar para</label>
        <div class="contatos-pick">
          ${cs.map((c, i) => `<label><input type="radio" name="dest" value="${i}" ${i === 0 ? 'checked' : ''}><span><strong>${esc(c.nome)}</strong><small>${esc(c.telefone)}</small></span></label>`).join('')}
          <label><input type="radio" name="dest" value="novo" ${cs.length ? '' : 'checked'}><span><strong>Outra pessoa</strong><small>Digitar o número</small></span></label>
        </div>
      </div>
      <div class="form" id="rel-novo" ${cs.length ? 'hidden' : ''}>
        <div class="linha2">
          <div class="campo"><label>Nome</label><input name="nome" placeholder="Ex: Dono"></div>
          <div class="campo"><label>WhatsApp</label><input name="telefone" type="tel" inputmode="tel" placeholder="(84) 9 0000-0000"></div>
        </div>
        <label class="check"><input type="checkbox" name="salvar" checked><span>Salvar contato para as próximas vezes</span></label>
      </div>
      <div class="campo"><label>Observações (opcional)</label><textarea name="obs" placeholder="Ex: Choveu à tarde, movimento caiu"></textarea></div>
      <p class="aviso" id="rel-aviso"></p>
      <div class="campo" id="rel-prev-campo"><label>Prévia da mensagem</label><pre class="previa" id="rel-previa"></pre></div>
      <button class="btn zap cheio" type="submit" id="rel-enviar">${ic.zap} Enviar</button>
      <button class="btn cheio" type="button" id="rel-baixar">${ic.baixar} Baixar PDF</button>
    </form>`);

  const f = $('#f-rel');
  const pdfMode = () => f.formato.value === 'pdf';
  const per = () => {
    const t = f.tipo.value;
    if (t === 'dia') return periodo('dia', f.dia.value || h);
    if (t === 'periodo') return periodo('periodo', f.de.value || h, f.ate.value || h);
    return periodo('mes', f.mes.value);
  };
  const atualizar = () => {
    const r = dadosRel(per());
    const mostrar = (sel, v) => { $(sel).style.display = v ? '' : 'none'; };
    mostrar('#rel-mes', f.tipo.value === 'mes');
    mostrar('#rel-dia', f.tipo.value === 'dia');
    mostrar('#rel-periodo', f.tipo.value === 'periodo');
    mostrar('#rel-novo', f.dest.value === 'novo');
    mostrar('#rel-prev-campo', !pdfMode());
    mostrar('#rel-baixar', pdfMode());
    $('#rel-previa').textContent = textoRelatorio(r, f.obs.value.trim());
    $('#rel-enviar').innerHTML = `${ic.zap} ${pdfMode() ? 'Enviar PDF pelo WhatsApp' : 'Enviar texto pelo WhatsApp'}`;
    $('#rel-aviso').textContent = pdfMode()
      ? 'O celular abre a tela de compartilhar: escolha o WhatsApp e a pessoa. Se não abrir, o PDF é baixado e o WhatsApp abre para você anexar.'
      : `${r.lav.length} lavagem(ns) · saldo de ${brl(r.t.saldo)}`;
    if (!r.ent.length && !r.sai.length) $('#rel-aviso').textContent = 'Nenhum lançamento neste período.';
  };
  f.addEventListener('input', atualizar);
  f.addEventListener('change', atualizar);
  atualizar();

  const destino = () => {
    if (f.dest.value !== 'novo') return db.contatos[Number(f.dest.value)].telefone;
    const tel = f.telefone.value.trim();
    if (tel.replace(/\D/g, '').length < 10) return null;
    if (f.salvar.checked && !db.contatos.some(c => waNum(c.telefone) === waNum(tel))) {
      db.contatos.push({ nome: f.nome.value.trim() || tel, telefone: tel });
      salvar();
    }
    return tel;
  };

  const arquivo = () => {
    const p = per();
    const blob = gerarPDF(dadosRel(p), f.obs.value.trim());
    return new File([blob], `relatorio-solemar-${p.arquivo}.pdf`, { type: 'application/pdf' });
  };

  $('#rel-baixar').addEventListener('click', () => {
    if (!window.jspdf) { toast('Não foi possível gerar o PDF'); return; }
    const a = arquivo();
    baixar(a.name, a, 'application/pdf');
    toast('PDF baixado');
  });

  f.addEventListener('submit', async e => {
    e.preventDefault();
    const p = per();
    const r = dadosRel(p);
    const enviado = () => { if (p.tipo === 'mes') marcarEnviado(p.chave); };
    const obs = f.obs.value.trim();

    if (!pdfMode()) {
      const tel = destino();
      if (!tel) { toast('Digite o WhatsApp com DDD'); return; }
      window.open(`https://wa.me/${waNum(tel)}?text=${encodeURIComponent(textoRelatorio(r, obs))}`, '_blank');
      enviado(); fechar(); render();
      return;
    }

    if (!window.jspdf) { toast('Não foi possível gerar o PDF'); return; }
    const file = arquivo();
    const legenda = `${p.titulo} (${p.nome}) - ${EMPRESA.nome}`;
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: legenda, text: legenda });
        enviado(); fechar(); render(); toast('Relatório enviado');
      } catch (err) {
        if (err.name !== 'AbortError') toast('Não foi possível compartilhar');
      }
      return;
    }
    const tel = destino();
    baixar(file.name, file, 'application/pdf');
    if (tel) window.open(`https://wa.me/${waNum(tel)}?text=${encodeURIComponent(legenda + ' (PDF em anexo)')}`, '_blank');
    enviado(); fechar(); render();
    toast('PDF baixado. Anexe na conversa do WhatsApp');
  });
}
