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

function dadosDia(d) {
  const lancs = db.lancamentos.filter(l => l.data === d).sort((a, b) => (a.hora || '99').localeCompare(b.hora || '99'));
  const ent = lancs.filter(l => l.tipo === 'entrada');
  const sai = lancs.filter(l => l.tipo === 'saida');
  const lav = ent.filter(l => l.categoria === 'Serviço');
  const t = totais(lancs);

  const porServ = {};
  lav.forEach(l => {
    const k = l.servico || l.descricao || 'Serviço';
    porServ[k] = porServ[k] || { n: 0, v: 0 };
    porServ[k].n++; porServ[k].v += l.valor - somaAd(l);
  });
  const porAd = {};
  ent.forEach(l => (l.adicionais || []).forEach(a => {
    const k = a.descricao || 'Adicional';
    porAd[k] = porAd[k] || { n: 0, v: 0 };
    porAd[k].n++; porAd[k].v += a.valor;
  }));
  const porPag = {};
  ent.forEach(l => {
    const k = l.pagamento || 'Não informado';
    porPag[k] = porPag[k] || { n: 0, v: 0 };
    porPag[k].n++; porPag[k].v += l.valor;
  });

  const mes = totais(db.lancamentos.filter(l => l.data.startsWith(d.slice(0, 7)) && l.data <= d));

  return {
    d, ent, sai, lav, t, mes,
    porAd: Object.entries(porAd).sort((a, b) => b[1].v - a[1].v),
    porServ: Object.entries(porServ).sort((a, b) => b[1].n - a[1].n),
    porPag: Object.entries(porPag).sort((a, b) => b[1].v - a[1].v)
  };
}

function textoRelatorio(r, obs) {
  const L = [`*Relatório do dia - ${EMPRESA.nome}*`, `*${dataLonga(deISO(r.d))}*`, ''];
  L.push(`Lavagens: *${r.lav.length}*`);
  L.push(`Entradas: *${brl(r.t.e)}*`);
  L.push(`Saídas: *${brl(r.t.s)}*`);
  L.push(`Saldo do dia: *${brl(r.t.saldo)}*`, '');

  if (r.porServ.length) {
    L.push('*Lavagens por serviço*');
    r.porServ.forEach(([k, o]) => L.push(`${k}: ${o.n}x - ${brl(o.v)}`));
    L.push('');
  }
  if (r.porAd.length) {
    L.push('*Adicionais*');
    r.porAd.forEach(([k, o]) => L.push(`${k}: ${o.n}x - ${brl(o.v)}`));
    L.push('');
  }
  if (r.porPag.length) {
    L.push('*Formas de pagamento*');
    r.porPag.forEach(([k, o]) => L.push(`${k}: ${brl(o.v)}`));
    L.push('');
  }
  if (r.sai.length) {
    L.push('*Saídas*');
    r.sai.forEach(l => L.push(`${l.descricao || l.categoria}: ${brl(l.valor)}`));
    L.push('');
  }
  if (obs) L.push('*Observações*', obs, '');
  L.push(`Acumulado de ${nomeMes(r.d.slice(0, 7))}: ${brl(r.mes.saldo)}`);
  return L.join('\n');
}

function gerarPDF(r, obs) {
  const { jsPDF } = window.jspdf;
  const pdf = new jsPDF({ unit: 'mm', format: 'a4' });
  const W = 210, H = 297, M = 14, CW = W - M * 2;
  let y = 0;

  const cor = (c, tipo = 'text') => tipo === 'text' ? pdf.setTextColor(...c) : tipo === 'fill' ? pdf.setFillColor(...c) : pdf.setDrawColor(...c);
  const fonte = (tam, peso = 'normal', c = COR.txt) => { pdf.setFont('helvetica', peso); pdf.setFontSize(tam); cor(c); };
  const reais = v => brl(v).replace(/ /g, ' ');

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
      pdf.text('RELATÓRIO DO DIA', W - M, 19, { align: 'right' });
      fonte(10.5, 'normal', [200, 226, 250]);
      pdf.text(dataLonga(deISO(r.d)), W - M, 26, { align: 'right' });
      fonte(9, 'bold', COR.sol);
      pdf.text(EMPRESA.slogan.toUpperCase(), W - M, 34, { align: 'right' });
      y = h + 10;
    } else {
      if (logoPDF) pdf.addImage(logoPDF, 'PNG', M, 4, 28, 28 * 312 / 731);
      fonte(9, 'normal', [200, 226, 250]);
      pdf.text(`Relatório do dia · ${dataBR(r.d)}`, W - M, 12, { align: 'right' });
      y = h + 10;
    }
  }

  function espaco(h) {
    if (y + h > H - 20) { pdf.addPage(); cabecalho(false); }
  }

  function secao(t) {
    espaco(16);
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
    ['Entradas', reais(r.t.e), [0, 150, 70]],
    ['Saídas', reais(r.t.s), COR.coral],
    ['Saldo do dia', reais(r.t.saldo), r.t.saldo < 0 ? COR.coral : COR.azul]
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
  y += 32;

  secao('Lavagens por serviço');
  if (r.porServ.length) {
    tabela(
      [{ t: 'Serviço', w: CW - 70 }, { t: 'Qtd.', w: 25, dir: true }, { t: 'Total', w: 45, dir: true, negrito: true }],
      r.porServ.map(([k, o]) => [k, `${o.n}`, reais(o.v)]),
      [`Total · ${r.lav.length} lavagem(ns)`, reais(r.porServ.reduce((s, [, o]) => s + o.v, 0))]
    );
  } else vazio('Nenhuma lavagem registrada neste dia.');

  if (r.porAd.length) {
    secao('Adicionais');
    tabela(
      [{ t: 'Adicional', w: CW - 70 }, { t: 'Qtd.', w: 25, dir: true }, { t: 'Total', w: 45, dir: true, negrito: true, cor: [70, 130, 0] }],
      r.porAd.map(([k, o]) => [k, `${o.n}`, reais(o.v)]),
      ['Total de adicionais', reais(r.porAd.reduce((s, [, o]) => s + o.v, 0)), [70, 130, 0]]
    );
  }

  secao('Formas de pagamento');
  if (r.porPag.length) {
    tabela(
      [{ t: 'Forma', w: CW - 70 }, { t: 'Qtd.', w: 25, dir: true }, { t: 'Valor', w: 45, dir: true, negrito: true }],
      r.porPag.map(([k, o]) => [k, `${o.n}`, reais(o.v)])
    );
  } else vazio('Nenhuma entrada neste dia.');

  secao('Entradas do dia');
  if (r.ent.length) {
    tabela(
      [{ t: 'Hora', w: 15 }, { t: 'Serviço', w: CW - 121 }, { t: 'Veículo / Placa', w: 52 }, { t: 'Pagamento', w: 28 }, { t: 'Valor', w: 26, dir: true, negrito: true, cor: [0, 150, 70] }],
      r.ent.map(l => [
        l.hora || '--:--',
        l.servico ? l.servico + (l.adicionais || []).map(a => ' + ' + a.descricao).join('') : (l.descricao || l.categoria),
        [l.veiculo, l.placa].filter(Boolean).join(' · ') || '-',
        (l.pagamento || '-').replace('Cartão de ', ''),
        reais(l.valor)
      ]),
      ['Total de entradas', reais(r.t.e), [0, 150, 70]]
    );
  } else vazio('Nenhuma entrada neste dia.');

  secao('Saídas do dia');
  if (r.sai.length) {
    tabela(
      [{ t: 'Hora', w: 18 }, { t: 'Descrição', w: CW - 120 }, { t: 'Categoria', w: 34 }, { t: 'Pagamento', w: 32 }, { t: 'Valor', w: 36, dir: true, negrito: true, cor: COR.coral }],
      r.sai.map(l => [l.hora || '--:--', l.descricao || l.categoria, l.categoria, l.pagamento || '-', reais(l.valor)]),
      ['Total de saídas', reais(r.t.s), COR.coral]
    );
  } else vazio('Nenhuma saída neste dia.');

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

  espaco(36);
  cor(COR.navy, 'fill'); pdf.roundedRect(M, y, CW, 30, 4, 4, 'F');
  fonte(8.5, 'bold', [160, 196, 230]);
  pdf.text('FECHAMENTO DO DIA', M + 7, y + 9);
  fonte(20, 'bold', [255, 255, 255]);
  pdf.text(reais(r.t.saldo), M + 7, y + 21);
  fonte(8.5, 'bold', [160, 196, 230]);
  pdf.text(`ACUMULADO DE ${nomeMes(r.d.slice(0, 7)).toUpperCase()}`, M + CW - 7, y + 9, { align: 'right' });
  fonte(9.5, 'normal', [220, 236, 252]);
  pdf.text(`Entradas ${reais(r.mes.e)}   ·   Saídas ${reais(r.mes.s)}`, M + CW - 7, y + 16, { align: 'right' });
  fonte(13, 'bold', COR.sol);
  pdf.text(`Saldo ${reais(r.mes.saldo)}`, M + CW - 7, y + 24, { align: 'right' });
  y += 38;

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

function marcarEnviado(d) {
  if (!db.relEnviados.includes(d)) db.relEnviados.push(d);
  db.relEnviados = db.relEnviados.slice(-60);
  salvar();
}

function formRelatorio(d) {
  const cs = db.contatos;
  abrir(`${cab('Relatório do dia')}
    <form class="form" id="f-rel">
      <div class="campo"><label>Dia</label><input type="date" name="data" value="${d}" max="${hoje()}" required></div>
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
      <div class="campo"><label>Observações (opcional)</label><textarea name="obs" placeholder="Ex: Faltou energia à tarde, comprar mais shampoo"></textarea></div>
      <p class="aviso" id="rel-aviso"></p>
      <div class="campo" id="rel-prev-campo"><label>Prévia da mensagem</label><pre class="previa" id="rel-previa"></pre></div>
      <button class="btn zap cheio" type="submit" id="rel-enviar">${ic.zap} Enviar</button>
      <button class="btn cheio" type="button" id="rel-baixar">${ic.baixar} Baixar PDF</button>
    </form>`);

  const f = $('#f-rel');
  const pdfMode = () => f.formato.value === 'pdf';
  const atualizar = () => {
    const r = dadosDia(f.data.value || hoje());
    const mostrar = (sel, v) => { $(sel).style.display = v ? '' : 'none'; };
    mostrar('#rel-novo', f.dest.value === 'novo');
    mostrar('#rel-prev-campo', !pdfMode());
    mostrar('#rel-baixar', pdfMode());
    $('#rel-previa').textContent = textoRelatorio(r, f.obs.value.trim());
    $('#rel-enviar').innerHTML = `${ic.zap} ${pdfMode() ? 'Enviar PDF pelo WhatsApp' : 'Enviar texto pelo WhatsApp'}`;
    $('#rel-aviso').textContent = pdfMode()
      ? 'O celular abre a tela de compartilhar: escolha o WhatsApp e a pessoa. Se não abrir, o PDF é baixado e o WhatsApp abre para você anexar.'
      : `${r.lav.length} lavagem(ns) · saldo de ${brl(r.t.saldo)}`;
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
    const dia = f.data.value || hoje();
    const blob = gerarPDF(dadosDia(dia), f.obs.value.trim());
    return new File([blob], `relatorio-solemar-${dia}.pdf`, { type: 'application/pdf' });
  };

  $('#rel-baixar').addEventListener('click', () => {
    if (!window.jspdf) { toast('Não foi possível gerar o PDF'); return; }
    const a = arquivo();
    baixar(a.name, a, 'application/pdf');
    toast('PDF baixado');
  });

  f.addEventListener('submit', async e => {
    e.preventDefault();
    const dia = f.data.value || hoje();
    const r = dadosDia(dia);
    const obs = f.obs.value.trim();

    if (!pdfMode()) {
      const tel = destino();
      if (!tel) { toast('Digite o WhatsApp com DDD'); return; }
      window.open(`https://wa.me/${waNum(tel)}?text=${encodeURIComponent(textoRelatorio(r, obs))}`, '_blank');
      marcarEnviado(dia); fechar(); render();
      return;
    }

    if (!window.jspdf) { toast('Não foi possível gerar o PDF'); return; }
    const file = arquivo();
    const legenda = `Relatório do dia ${dataBR(dia)} - ${EMPRESA.nome}`;
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: legenda, text: legenda });
        marcarEnviado(dia); fechar(); render(); toast('Relatório enviado');
      } catch (err) {
        if (err.name !== 'AbortError') toast('Não foi possível compartilhar');
      }
      return;
    }
    const tel = destino();
    baixar(file.name, file, 'application/pdf');
    if (tel) window.open(`https://wa.me/${waNum(tel)}?text=${encodeURIComponent(legenda + ' (PDF em anexo)')}`, '_blank');
    marcarEnviado(dia); fechar(); render();
    toast('PDF baixado. Anexe na conversa do WhatsApp');
  });
}
