/* Núcleo do sistema: utilidades, topo, login, navegação, janelas e formulários compartilhados. */
(function () {
  const calc = GAH.calc;
  const D = GAH.dados;
  GAH.telas = GAH.telas || {};

  /* ---------- utilidades ---------- */
  const esc = (v) =>
    String(v === undefined || v === null ? '' : v)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  const fmtMoeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
  const moeda = (v) => fmtMoeda.format(calc.num(v));
  const moedaCurta = (v) => {
    const n = calc.num(v);
    if (Math.abs(n) >= 1e6) return 'R$ ' + (n / 1e6).toLocaleString('pt-BR', { maximumFractionDigits: 2 }) + ' mi';
    if (Math.abs(n) >= 1e3) return 'R$ ' + (n / 1e3).toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + ' mil';
    return moeda(n);
  };
  const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  const MESES_CURTOS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
  const dataBR = (d) => (d ? d.slice(8, 10) + '/' + d.slice(5, 7) + '/' + d.slice(0, 4) : '—');
  const mesBR = (mes) => (mes ? MESES[Number(mes.slice(5, 7)) - 1] + ' ' + mes.slice(0, 4) : '');
  const pct = (v) => (calc.num(v) * 100).toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + '%';
  const soDigitos = (t) => String(t || '').replace(/\D/g, '');
  const linkWhats = (tel) => {
    let d = soDigitos(tel);
    if (!d) return '';
    if (d.length <= 11) d = '55' + d;
    return 'https://wa.me/' + d;
  };
  const linkSeguro = (url) => (/^https?:\/\//i.test(url || '') ? url : '');

  const UFS = ['AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MT', 'MS', 'MG', 'PA', 'PB', 'PR', 'PE', 'PI', 'RJ', 'RN', 'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO'];
  const opcoes = (lista, atual, vazio) =>
    (vazio !== undefined ? '<option value="">' + esc(vazio) + '</option>' : '') +
    lista
      .map((o) => {
        const [v, t] = Array.isArray(o) ? o : [o, o];
        return '<option value="' + esc(v) + '"' + (String(v) === String(atual || '') ? ' selected' : '') + '>' + esc(t) + '</option>';
      })
      .join('');

  // Mesma logo do cabeçalho do site (arquivo logo-gah.png na raiz do site)
  const LOGO = '<img class="logo-marca" src="../logo-gah.png?v=3" alt="GAH Licita" width="50" height="64">';
  const ICONE_DRIVE =
    '<svg width="28" height="25" viewBox="0 0 87 78" aria-hidden="true"><path d="m6.6 66.85 3.85 6.65c.8 1.4 1.95 2.5 3.3 3.3l13.75-23.8h-27.5c0 1.55.4 3.1 1.2 4.5z" fill="#0066da"/><path d="m43.65 25-13.75-23.8c-1.35.8-2.5 1.9-3.3 3.3l-25.4 44a9.06 9.06 0 0 0 -1.2 4.5h27.5z" fill="#00ac47"/><path d="m73.55 76.8c1.35-.8 2.5-1.9 3.3-3.3l1.6-2.75 7.65-13.25c.8-1.4 1.2-2.95 1.2-4.5h-27.502l5.852 11.5z" fill="#ea4335"/><path d="m43.65 25 13.75-23.8c-1.35-.8-2.9-1.2-4.5-1.2h-18.5c-1.6 0-3.15.45-4.5 1.2z" fill="#00832d"/><path d="m59.8 53h-32.3l-13.75 23.8c1.35.8 2.9 1.2 4.5 1.2h50.8c1.6 0 3.15-.45 4.5-1.2z" fill="#2684fc"/><path d="m73.4 26.5-12.7-22c-.8-1.4-1.95-2.5-3.3-3.3l-13.75 23.8 16.15 28h27.45c0-1.55-.4-3.1-1.2-4.5z" fill="#ffba00"/></svg>';

  function aviso(msg, erro) {
    document.querySelectorAll('.aviso-rapido').forEach((x) => x.remove());
    const el = document.createElement('div');
    el.className = 'aviso-rapido' + (erro ? ' erro' : '');
    el.setAttribute('role', 'status');
    el.textContent = msg;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), erro ? 5000 : 2600);
  }

  /* Janela modal. Retorna { el, fechar }. */
  function janela({ titulo, corpo, rodape, estreita, larga, aoFechar, iconeTitulo }) {
    const fundo = document.createElement('div');
    fundo.className = 'fundo-janela';
    fundo.innerHTML =
      '<div class="janela' + (estreita ? ' estreita' : '') + (larga ? ' larga' : '') + '" role="dialog" aria-modal="true" aria-label="' + esc(titulo) + '">' +
      '<div class="janela-cab"><h2' + (iconeTitulo ? ' class="titulo-com-logo">' + iconeTitulo + '<span>' + esc(titulo) + '</span>' : '>' + esc(titulo)) + '</h2><button type="button" class="fechar" aria-label="Fechar">×</button></div>' +
      '<div class="janela-corpo">' + corpo + '</div>' +
      (rodape ? '<div class="janela-rodape">' + rodape + '</div>' : '') +
      '</div>';
    document.body.appendChild(fundo);
    document.body.style.overflow = 'hidden';
    const fechar = () => {
      fundo.remove();
      if (!document.querySelector('.fundo-janela')) document.body.style.overflow = '';
      document.removeEventListener('keydown', tecla);
      if (aoFechar) aoFechar();
    };
    const tecla = (e) => {
      if (e.key === 'Escape') fechar();
    };
    document.addEventListener('keydown', tecla);
    fundo.querySelector('.fechar').addEventListener('click', fechar);
    fundo.addEventListener('mousedown', (e) => {
      if (e.target === fundo) fechar();
    });
    const primeiro = fundo.querySelector('input, select, textarea');
    if (primeiro) setTimeout(() => primeiro.focus(), 30);
    return { el: fundo, fechar };
  }

  /* Botão de excluir em dois passos (o navegador do sistema não mostra confirm()). */
  function botaoExcluir(container, seletor, texto, acao) {
    const btn = container.querySelector(seletor);
    if (!btn) return;
    btn.addEventListener('click', () => {
      const caixa = document.createElement('div');
      caixa.className = 'confirmacao';
      caixa.innerHTML =
        '<span>' + esc(texto) + '</span><button type="button" class="botao perigo pequeno" data-sim>Sim, excluir</button><button type="button" class="botao secundario pequeno" data-nao>Cancelar</button>';
      btn.replaceWith(caixa);
      caixa.querySelector('[data-nao]').addEventListener('click', () => caixa.replaceWith(btn));
      caixa.querySelector('[data-sim]').addEventListener('click', acao);
    });
  }

  function lerForm(form) {
    const dados = {};
    form.querySelectorAll('[name]').forEach((campo) => {
      if (campo.closest('[data-ignorar]')) return;
      if (campo.type === 'checkbox') dados[campo.name] = campo.checked;
      else if (campo.type === 'number') dados[campo.name] = campo.value === '' ? '' : Number(campo.value);
      else dados[campo.name] = campo.value.trim();
    });
    return dados;
  }

  const nomeCliente = (id) => {
    const c = D.obter('clientes', id);
    return c ? c.nome : 'Órgão removido';
  };
  const ufCliente = (id) => {
    const c = D.obter('clientes', id);
    return c ? c.uf || '' : '';
  };

  function seloVigencia(s) {
    const mapa = {
      vigente: ['ok', 'Vigente'],
      vencendo: ['alerta', s.diasParaFimVigencia === 0 ? 'Vence hoje' : 'Vence em ' + s.diasParaFimVigencia + ' dias'],
      encerrada: ['', 'Encerrada'],
      cancelado: ['critico', 'Cancelado'],
      'sem data': ['', 'Sem vigência']
    };
    const [cls, txt] = mapa[s.vigencia] || ['', s.vigencia];
    return '<span class="selo ' + cls + '">' + esc(txt) + '</span>';
  }

  const FORMAS_VENDA = [['integral', 'Integral (pagamento único)'], ['mensal', 'Mensal'], ['parcelado', 'Parcelado']];
  const FORMAS_COMPRA = [['avista', 'À vista'], ['parcelado', 'Parcelado']];
  const nomeForma = (f) => ({ integral: 'Integral', mensal: 'Mensal', parcelado: 'Parcelado', avista: 'À vista', porLicenca: 'Por licença' }[f] || f || '—');

  GAH.u = { esc, moeda, moedaCurta, dataBR, mesBR, pct, MESES, MESES_CURTOS, UFS, opcoes, linkWhats, linkSeguro, soDigitos, aviso, janela, botaoExcluir, lerForm, nomeCliente, ufCliente, seloVigencia, nomeForma, ICONE_DRIVE, LOGO };

  /* ---------- formulário de órgão (cliente) ---------- */
  const TIPOS_ORGAO = ['Prefeitura', 'Câmara Municipal', 'Secretaria / Governo estadual', 'Autarquia / Fundação', 'Empresa pública', 'Conselho profissional', 'Órgão federal', 'Outro'];

  function linhaContato(c, i) {
    c = c || {};
    return (
      '<div class="form-grade contato-linha" data-i="' + i + '" style="border:1px solid var(--linha);border-radius:8px;padding:10px">' +
      '<div class="campo"><label>Nome</label><input data-c="nome" value="' + esc(c.nome) + '"></div>' +
      '<div class="campo"><label>Cargo / setor</label><input data-c="cargo" value="' + esc(c.cargo) + '"></div>' +
      '<div class="campo"><label>Telefone / WhatsApp</label><input data-c="telefone" inputmode="tel" value="' + esc(c.telefone) + '"></div>' +
      '<div class="campo"><label>E-mail</label><input data-c="email" type="email" value="' + esc(c.email) + '"></div>' +
      '<div class="largo"><button type="button" class="link-botao" data-remover-contato>Remover contato</button></div>' +
      '</div>'
    );
  }

  GAH.formCliente = function (cliente, aoSalvar) {
    const c = cliente || { contatos: [{}] };
    const site = Object.assign({}, GAH.site.doCliente(c));
    const corpo =
      '<form id="form-cliente" class="form-secao" style="border:0;padding:0">' +
      '<div class="form-grade">' +
      '<div class="campo largo"><label for="cli-nome">Nome do órgão *</label><input id="cli-nome" name="nome" required value="' + esc(c.nome) + '" placeholder="Ex.: Prefeitura Municipal de Concórdia"></div>' +
      '<div class="campo"><label for="cli-sigla">Sigla / nome curto</label><input id="cli-sigla" name="sigla" value="' + esc(c.sigla) + '"></div>' +
      '<div class="campo"><label for="cli-tipo">Tipo</label><select id="cli-tipo" name="tipo">' + opcoes(TIPOS_ORGAO, c.tipo, 'Selecione') + '</select></div>' +
      '<div class="campo"><label for="cli-cnpj">CNPJ</label><input id="cli-cnpj" name="cnpj" value="' + esc(c.cnpj) + '"></div>' +
      '<div class="campo"><label for="cli-cidade">Cidade</label><input id="cli-cidade" name="cidade" value="' + esc(c.cidade) + '"></div>' +
      '<div class="campo"><label for="cli-uf">Estado</label><select id="cli-uf" name="uf">' + opcoes(UFS, c.uf, 'UF') + '</select></div>' +
      '<div class="campo largo"><label for="cli-endereco">Endereço</label><input id="cli-endereco" name="endereco" value="' + esc(c.endereco) + '"></div>' +
      '<div class="campo largo"><label for="cli-drive">Link da pasta no Google Drive</label><input id="cli-drive" name="linkDrive" type="url" value="' + esc(c.linkDrive) + '" placeholder="https://drive.google.com/drive/folders/..."><span class="ajuda">No Drive, clique com o botão direito na pasta do órgão → Compartilhar → Copiar link.</span></div>' +
      '</div>' +
      '<h3 style="margin-top:8px">Faturamento: para onde vai a nota fiscal</h3>' +
      '<div class="form-grade">' +
      '<div class="campo"><label for="cli-fat-email">E-mail para envio da NF</label><input id="cli-fat-email" name="fatEmail" type="email" multiple placeholder="Mais de um: separe por vírgula" value="' + esc((c.faturamento || {}).email) + '"></div>' +
      '<div class="campo"><label for="cli-fat-resp">Responsável pelo faturamento / pagamento</label><input id="cli-fat-resp" name="fatResponsavel" value="' + esc((c.faturamento || {}).responsavel) + '"></div>' +
      '<div class="campo"><label for="cli-fat-tel">Telefone do faturamento</label><input id="cli-fat-tel" name="fatTelefone" inputmode="tel" value="' + esc((c.faturamento || {}).telefone) + '"></div>' +
      '<div class="campo"><label for="cli-fat-portal">Portal / sistema para enviar a NF</label><input id="cli-fat-portal" name="fatPortal" value="' + esc((c.faturamento || {}).portal) + '" placeholder="Ex.: e-mail, SEI, 1Doc, protocolo"></div>' +
      '<div class="campo largo"><label for="cli-fat-inst">O que precisa constar na NF</label><textarea id="cli-fat-inst" name="fatInstrucoes" placeholder="Ex.: nº do contrato e da nota de empenho, dados bancários">' + esc((c.faturamento || {}).instrucoes) + '</textarea></div>' +
      '</div>' +
      // como o órgão aparece no site da empresa (seção de clientes)
      '<h3 style="margin-top:8px">No site da empresa</h3>' +
      '<div class="form-grade" data-ignorar>' +
      '<label class="parcela-check largo"><input type="checkbox" id="cli-site-mostrar"' + (site.mostrar !== false ? ' checked' : '') + '> Mostrar no site (aparece quando o órgão tiver contrato)</label>' +
      '<div class="campo"><label for="cli-site-nome">Nome no site</label><input id="cli-site-nome" value="' + esc(site.nome) + '" placeholder="Ex.: Prefeitura de Lins"></div>' +
      '<div class="campo"><label for="cli-site-desc">Descrição curta</label><input id="cli-site-desc" value="' + esc(site.descricao) + '" placeholder="Ex.: Município de Lins — SP"></div>' +
      '<div class="campo"><label for="cli-site-logo">Logo / brasão</label><div class="logo-site"><span class="logo-site-img" id="cli-site-previa"></span>' +
      '<input id="cli-site-logo" type="file" accept="image/*"><button type="button" class="link-botao" id="cli-site-tirar">remover logo</button></div>' +
      '<span class="ajuda">Qualquer imagem; o sistema reduz sozinho.</span></div>' +
      '</div>' +
      '<h3 style="margin-top:8px">Contatos no órgão</h3>' +
      '<div class="contatos" id="lista-contatos">' + (c.contatos && c.contatos.length ? c.contatos : [{}]).map(linhaContato).join('') + '</div>' +
      '<div><button type="button" class="botao secundario pequeno" id="add-contato">+ Adicionar contato</button></div>' +
      '<div class="campo"><label for="cli-obs">Observações</label><textarea id="cli-obs" name="observacoes">' + esc(c.observacoes) + '</textarea></div>' +
      '</form>';
    const rodape =
      (c.id ? '<button type="button" class="botao perigo" id="excluir-cliente">Excluir órgão</button>' : '') +
      '<div class="dir"><button type="button" class="botao secundario" data-cancelar>Cancelar</button><button type="submit" form="form-cliente" class="botao">Salvar</button></div>';
    const j = janela({ titulo: c.id ? 'Editar órgão' : 'Novo órgão', corpo, rodape });
    const form = j.el.querySelector('#form-cliente');
    const lista = j.el.querySelector('#lista-contatos');
    const previa = () => {
      const caixa = j.el.querySelector('#cli-site-previa');
      caixa.innerHTML = site.logo ? '<img src="' + esc(GAH.site.srcLogo(site.logo)) + '" alt="">' : '<span class="texto-suave">sem logo</span>';
      j.el.querySelector('#cli-site-tirar').hidden = !site.logo;
    };
    previa();
    j.el.querySelector('#cli-site-logo').addEventListener('change', async (e) => {
      const arq = e.target.files && e.target.files[0];
      if (!arq) return;
      try { site.logo = await GAH.site.reduzirLogo(arq); previa(); } catch (erro) { aviso(erro.message, true); }
    });
    j.el.querySelector('#cli-site-tirar').addEventListener('click', () => { site.logo = ''; j.el.querySelector('#cli-site-logo').value = ''; previa(); });
    j.el.querySelector('[data-cancelar]').addEventListener('click', j.fechar);
    j.el.querySelector('#add-contato').addEventListener('click', () => {
      lista.insertAdjacentHTML('beforeend', linhaContato({}, lista.children.length));
    });
    lista.addEventListener('click', (e) => {
      if (e.target.matches('[data-remover-contato]')) e.target.closest('.contato-linha').remove();
    });
    botaoExcluir(j.el, '#excluir-cliente', 'Excluir este órgão?', async () => {
      const temContratos = D.lista('contratos').some((x) => x.clienteId === c.id);
      if (temContratos) {
        aviso('Este órgão tem contratos. Exclua os contratos antes de excluir o órgão.', true);
        return;
      }
      await D.excluir('clientes', c.id);
      j.fechar();
      aviso('Órgão excluído');
      location.hash = '#/clientes';
    });
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const dados = lerForm(form);
      dados.site = { mostrar: j.el.querySelector('#cli-site-mostrar').checked, nome: j.el.querySelector('#cli-site-nome').value.trim(), descricao: j.el.querySelector('#cli-site-desc').value.trim(), logo: site.logo || '' };
      dados.faturamento = { email: dados.fatEmail, responsavel: dados.fatResponsavel, telefone: dados.fatTelefone, portal: dados.fatPortal, instrucoes: dados.fatInstrucoes };
      ['fatEmail', 'fatResponsavel', 'fatTelefone', 'fatPortal', 'fatInstrucoes'].forEach((k) => delete dados[k]);
      dados.contatos = [...lista.querySelectorAll('.contato-linha')]
        .map((l) => {
          const o = {};
          l.querySelectorAll('[data-c]').forEach((i) => (o[i.dataset.c] = i.value.trim()));
          return o;
        })
        .filter((o) => o.nome || o.telefone || o.email);
      try {
        const salvo = await D.salvar('clientes', Object.assign({}, c, dados));
        j.fechar();
        aviso('Órgão salvo');
        if (aoSalvar) aoSalvar(salvo);
      } catch (erro) {
        aviso('Não foi possível salvar: ' + erro.message, true);
      }
    });
  };

  /* ---------- formulário de contrato ---------- */
  const MODALIDADES = ['Dispensa de licitação', 'Pregão eletrônico', 'Adesão a ata (carona)', 'Inexigibilidade', 'Concorrência', 'Outra'];

  /* Recria as parcelas mantendo o que já foi marcado como pago, NF e emissão, pela posição. */
  function refazerParcelas(antigas, total, n, primeiro) {
    const novas = calc.gerarParcelas(total, n, primeiro);
    (antigas || []).forEach((a, i) => {
      if (!novas[i]) return;
      ['pago', 'dataPagamento', 'nf', 'emissao', 'nfEnviada', 'aliquotaNF'].forEach((k) => {
        if (a[k] !== undefined) novas[i][k] = a[k];
      });
    });
    return novas;
  }

  /* Uma licença do contrato. A parte "compra" só aparece quando a compra é informada por licença. */
  function linhaItem(it) {
    const k = it.compra || {};
    const cartao = k.cartao || {};
    return '<div class="item-linha" data-item-id="' + esc(it.id || D.novoId()) + '"><div class="form-grade">' +
      '<div class="campo"><label>Licença</label><input data-it="produto" value="' + esc(it.produto) + '" placeholder="Ex.: ChatGPT Plus"></div>' +
      '<div class="campo"><label>Fabricante</label><input data-it="fornecedor" list="lista-fornecedores" value="' + esc(it.fornecedor) + '" placeholder="Ex.: OpenAI"></div>' +
      '<div class="campo"><label>Quantidade</label><input data-it="quantidade" type="number" min="0" value="' + esc(it.quantidade) + '"></div>' +
      '<div class="campo"><label>Valor de venda</label><input data-it="valor" type="number" step="0.01" min="0" value="' + esc(it.valor) + '"></div>' +
      '</div>' +
      '<div class="form-grade item-compra"><h4 class="largo">Compra desta licença</h4>' +
      '<div class="campo" data-ik-sem-cartao><label>Forma de pagamento</label><select data-ik="forma">' + opcoes(FORMAS_COMPRA, k.forma || 'avista') + '</select></div>' +
      '<div class="campo"><label>Valor pago na compra</label><input data-ik="valorTotal" type="number" step="0.01" min="0" value="' + esc(k.valorTotal) + '"></div>' +
      '<div class="campo" data-ik-parcelas><label>Nº de parcelas</label><input data-ik="qtdParcelas" type="number" min="1" max="120" value="' + esc(k.qtdParcelas || 1) + '"></div>' +
      '<div class="campo" data-ik-sem-cartao><label>1º pagamento</label><input data-ik="primeiroVencimento" type="date" value="' + esc(k.primeiroVencimento) + '"></div>' +
      '<div class="campo"><label>Pago com</label><select data-ik="meio">' + opcoes(MEIOS_COMPRA, k.meio || '', 'Selecione') + '</select></div>' +
      '<div class="campo" data-ik-meio="dolar"><label>Valor em dólar (US$)</label><input data-ik="valorDolar" type="number" step="0.01" min="0" value="' + esc(k.valorDolar) + '"></div>' +
      '<div class="campo" data-ik-meio="dolar"><label>Cotação usada (R$ por US$)</label><input data-ik="cotacaoDolar" type="number" step="0.0001" min="0" value="' + esc(k.cotacaoDolar) + '"></div>' +
      (GAH.cartoesUsados().length ? '<div class="campo" data-ik-meio="cartao"><label>Cartão já usado</label><select data-ik="usado">' + GAH.opcoesCartoesUsados() + '</select></div>' : '') +
      '<div class="campo" data-ik-meio="cartao"><label>Banco do cartão</label><input data-ik="banco" list="lista-bancos-cartao" value="' + esc(cartao.banco) + '"></div>' +
      '<div class="campo" data-ik-meio="cartao"><label>Bandeira</label><select data-ik="bandeira">' + opcoes(BANDEIRAS, cartao.bandeira || '', 'Selecione') + '</select></div>' +
      '<div class="campo" data-ik-meio="cartao"><label>Final do cartão (4 últimos dígitos)</label><input data-ik="final" inputmode="numeric" maxlength="4" value="' + esc(cartao.final) + '" placeholder="0000"></div>' +
      '<div class="campo" data-ik-meio="cartao"><label>Parcelas no cartão</label><input data-ik="parcelasCartao" type="number" min="1" max="24" value="' + esc(cartao.parcelas) + '" placeholder="1"></div>' +
      '<div class="campo" data-ik-meio="cartao"><label>Vencimento da fatura</label><input data-ik="vencimentoFatura" type="date" value="' + esc(cartao.vencimentoFatura) + '"><span class="ajuda">Fica a pagar até você marcar como paga, quando pagar a fatura.</span></div>' +
      '</div>' +
      '<div><button type="button" class="link-botao" data-remover-item>Remover licença</button></div>' +
      '</div>';
  }

  /* Lê as licenças do formulário, com a compra de cada uma ({ forma, valorTotal, qtdParcelas, primeiroVencimento, meio… }). */
  function lerItens(raiz) {
    return [...raiz.querySelectorAll('.item-linha')].map((l) => {
      const o = { id: l.dataset.itemId };
      l.querySelectorAll('[data-it]').forEach((i) => (o[i.dataset.it] = i.type === 'number' ? (i.value === '' ? '' : Number(i.value)) : i.value.trim()));
      const v = (k) => { const i = l.querySelector('[data-ik="' + k + '"]'); return i ? i.value.trim() : ''; };
      let forma = v('forma') || 'avista';
      const meio = v('meio');
      let qtd = forma === 'avista' ? 1 : Math.max(1, Number(v('qtdParcelas')) || 1);
      let primeiro = v('primeiroVencimento');
      // cartão com vencimento da fatura: uma parcela por fatura (parcelas no cartão), a 1ª no vencimento informado
      if (meio === 'cartao' && v('vencimentoFatura')) {
        qtd = Math.max(1, Number(v('parcelasCartao')) || 1);
        forma = qtd > 1 ? 'parcelado' : 'avista';
        primeiro = v('vencimentoFatura');
      }
      o.compra = {
        forma,
        valorTotal: v('valorTotal') === '' ? '' : Number(v('valorTotal')),
        qtdParcelas: qtd,
        primeiroVencimento: primeiro,
        meio,
        valorDolar: meio === 'dolar' && v('valorDolar') !== '' ? Number(v('valorDolar')) : '',
        cotacaoDolar: meio === 'dolar' && v('cotacaoDolar') !== '' ? Number(v('cotacaoDolar')) : '',
        cartao: meio === 'cartao' ? { banco: v('banco'), bandeira: v('bandeira'), final: v('final').replace(/\D/g, '').slice(-4), parcelas: v('parcelasCartao') === '' ? '' : Number(v('parcelasCartao')), vencimentoFatura: v('vencimentoFatura') } : null
      };
      return o;
    }).filter((o) => o.produto || o.fornecedor || o.valor || o.compra.valorTotal);
  }

  /* Compra por licença: uma parcela pode juntar várias licenças pagas no mesmo cartão e na mesma fatura.
     'partes' guarda quanto de cada licença está na parcela ([{ itemId, valor }]); parcela antiga só tem itemId. */
  GAH.partesDaParcela = function (p) {
    return (p && p.partes) || (p && p.itemId ? [{ itemId: p.itemId, valor: p.valor }] : []);
  };
  GAH.itensDaParcela = function (c, p) {
    if (!c.compra || !c.compra.porLicenca) return [];
    return GAH.partesDaParcela(p).map((x) => (c.itens || []).find((i) => i.id === x.itemId)).filter(Boolean);
  };
  /* Licença da parcela (a primeira, quando a parcela junta mais de uma). */
  GAH.itemDaParcela = function (c, p) {
    return GAH.itensDaParcela(c, p)[0] || null;
  };
  /* Cartão como chave (banco + final), para juntar e filtrar. */
  GAH.chaveCartao = (c) => (c && (c.banco || c.final) ? [String(c.banco || '').trim().toLowerCase(), c.final || ''].join('|') : '');
  /* Parcelas de compra de um contrato com o meio de pagamento e o cartão de cada uma:
     [{ indice, meio ('real' | 'dolar' | 'cartao' | ''), chave, cartao, vencimento, valor, pago, dataPagamento, licencas }].
     Compra por licença: a parte de cada licença vai para o cartão dela. Parcela sem cartão fica com chave vazia. */
  GAH.parcelasDeCompraComCartao = function (c) {
    const k = c.compra || {};
    const lista = [];
    (k.parcelas || []).forEach((p, indice) => {
      if (k.porLicenca) {
        const porCartao = {};
        GAH.partesDaParcela(p).forEach((x) => {
          const it = (c.itens || []).find((i) => i.id === x.itemId) || {};
          const kc = it.compra || {};
          const cartao = kc.meio === 'cartao' ? kc.cartao : null;
          const chave = GAH.chaveCartao(cartao);
          const meio = kc.meio || '';
          const g = (porCartao[meio + '|' + chave] = porCartao[meio + '|' + chave] || { indice, meio, chave, cartao, vencimento: p.vencimento, valor: 0, pago: !!p.pago, dataPagamento: p.dataPagamento || '', licencas: [] });
          g.valor = calc.centavos(g.valor + calc.num(x.valor));
          g.licencas.push(it.produto || it.fornecedor || 'Licença');
        });
        Object.values(porCartao).forEach((g) => lista.push(g));
      } else {
        const cartao = k.meio === 'cartao' ? k.cartao : null;
        lista.push({ indice, meio: k.meio || '', chave: GAH.chaveCartao(cartao), cartao, vencimento: p.vencimento, valor: calc.num(p.valor), pago: !!p.pago, dataPagamento: p.dataPagamento || '', licencas: [c.produto || 'Licença'] });
      }
    });
    return lista;
  };
  const nomesLicencas = (itens) => itens.map((i) => i.produto || i.fornecedor || 'Licença').join(' + ');
  GAH.nomesLicencasDaParcela = (c, p) => nomesLicencas(GAH.itensDaParcela(c, p));

  const MEIOS_COMPRA = [['real', 'Dinheiro em real (Pix, transferência, boleto)'], ['dolar', 'Dinheiro em dólar'], ['cartao', 'Cartão de crédito']];
  const BANDEIRAS = ['Visa', 'Mastercard', 'Elo', 'American Express', 'Hipercard', 'Diners', 'Outra'];
  /* Cartões de crédito já usados em compras de licenças, custos fixos e despesas (banco, bandeira, final). */
  GAH.cartoesUsados = function () {
    const lista = [];
    const add = (c) => { if (c && (c.banco || c.final)) lista.push({ banco: c.banco || '', bandeira: c.bandeira || '', final: c.final || '' }); };
    D.lista('contratos').forEach((x) => { add(x.compra && x.compra.cartao); (x.itens || []).forEach((i) => add(i.compra && i.compra.cartao)); });
    D.lista('custos').forEach((x) => add(x.cartao));
    D.lista('despesas').forEach((x) => add(x.cartao));
    const unicos = {};
    lista.forEach((c) => (unicos[[c.banco.toLowerCase(), c.bandeira, c.final].join('|')] = c));
    return Object.values(unicos).sort((a, b) => GAH.textoCartao(a).localeCompare(GAH.textoCartao(b)));
  };
  const bancosCartao = () => [...new Set(GAH.cartoesUsados().map((c) => c.banco).filter(Boolean))].sort();
  /* "Cartão Nubank · Visa · final 1234" */
  GAH.textoCartao = function (c) {
    if (!c || !(c.banco || c.bandeira || c.final)) return '';
    return 'Cartão ' + [c.banco, c.bandeira, c.final ? 'final ' + c.final : ''].filter(Boolean).join(' · ');
  };
  /* Lista "Cartão já usado": escolher um preenche banco, bandeira e final nos campos indicados. */
  GAH.opcoesCartoesUsados = function () {
    const usados = GAH.cartoesUsados();
    return '<option value="">Escolha para preencher</option>' + usados.map((c, i) => '<option value="' + i + '">' + esc(GAH.textoCartao(c)) + '</option>').join('');
  };
  GAH.preencherCartao = function (indice, campos) {
    const c = GAH.cartoesUsados()[Number(indice)];
    if (!c || indice === '') return;
    if (campos.banco) campos.banco.value = c.banco;
    if (campos.bandeira) campos.bandeira.value = c.bandeira;
    if (campos.final) campos.final.value = c.final;
  };
  /* Campos de cartão para custos fixos e despesas (prefixo dos ids), visíveis só com "Cartão de crédito". */
  GAH.camposCartao = function (prefixo, cartao) {
    cartao = cartao || {};
    const usados = GAH.cartoesUsados();
    return (usados.length ? '<div class="campo" data-so-cartao><label for="' + prefixo + '-usado">Cartão já usado</label><select id="' + prefixo + '-usado" data-ignorar>' + GAH.opcoesCartoesUsados() + '</select></div>' : '') +
      '<div class="campo" data-so-cartao><label for="' + prefixo + '-banco">Banco do cartão</label><input id="' + prefixo + '-banco" data-ignorar list="' + prefixo + '-bancos" value="' + esc(cartao.banco) + '" placeholder="Ex.: Banco do Brasil, Nubank"><datalist id="' + prefixo + '-bancos">' + bancosCartao().map((b) => '<option value="' + esc(b) + '">').join('') + '</datalist></div>' +
      '<div class="campo" data-so-cartao><label for="' + prefixo + '-bandeira">Bandeira</label><select id="' + prefixo + '-bandeira" data-ignorar>' + opcoes(BANDEIRAS, cartao.bandeira || '', 'Selecione') + '</select></div>' +
      '<div class="campo" data-so-cartao><label for="' + prefixo + '-final">Final do cartão (4 últimos dígitos)</label><input id="' + prefixo + '-final" data-ignorar inputmode="numeric" maxlength="4" value="' + esc(cartao.final) + '" placeholder="0000"><span class="ajuda">Só os 4 últimos números.</span></div>';
  };
  /* Liga os campos de cartão ao select de forma de pagamento; devolve uma função que lê o cartão (ou null). */
  GAH.ligarCartao = function (raiz, prefixo, selectForma) {
    const $p = (id) => raiz.querySelector('#' + prefixo + '-' + id);
    const ehCartao = () => /cart[aã]o/i.test(selectForma.value);
    const mostrar = () => raiz.querySelectorAll('[data-so-cartao]').forEach((el) => (el.hidden = !ehCartao()));
    selectForma.addEventListener('change', mostrar);
    mostrar();
    if ($p('usado')) $p('usado').addEventListener('change', (e) => GAH.preencherCartao(e.target.value, { banco: $p('banco'), bandeira: $p('bandeira'), final: $p('final') }));
    return () => (ehCartao() ? { banco: $p('banco').value.trim(), bandeira: $p('bandeira').value, final: $p('final').value.replace(/\D/g, '').slice(-4) } : null);
  };
  /* Compra por licença: uma linha por licença com forma, como foi paga, quanto já foi pago e quanto falta. */
  GAH.comprasPorLicenca = function (c) {
    if (!c.compra || !c.compra.porLicenca) return [];
    const parcelas = c.compra.parcelas || [];
    return (c.itens || []).map((it) => {
      // parte desta licença em cada parcela (a parcela pode juntar licenças do mesmo cartão)
      const ps = [];
      parcelas.forEach((p) => GAH.partesDaParcela(p).forEach((x) => { if (x.itemId === it.id) ps.push({ valor: x.valor, pago: p.pago }); }));
      const total = calc.centavos(ps.reduce((t, p) => t + calc.num(p.valor), 0));
      const pago = calc.centavos(ps.filter((p) => p.pago).reduce((t, p) => t + calc.num(p.valor), 0));
      const k = it.compra || {};
      return { item: it, total, pago, aPagar: calc.centavos(total - pago), parcelas: ps.length, pagas: ps.filter((p) => p.pago).length,
        forma: k.forma === 'parcelado' ? 'Parcelado em ' + ps.length + 'x' : 'À vista', meio: GAH.textoMeioCompra(k) };
    });
  };

  /* Texto curto de como a compra foi paga (usado no quadro do contrato). */
  GAH.textoMeioCompra = function (k) {
    if (!k || !k.meio) return '';
    if (k.meio === 'real') return 'Pago em real';
    if (k.meio === 'dolar') return 'Pago em dólar' + (k.valorDolar ? ': US$ ' + Number(k.valorDolar).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '') + (k.cotacaoDolar ? ' (cotação R$ ' + Number(k.cotacaoDolar).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 4 }) + ')' : '');
    const c = k.cartao || {};
    return 'Cartão de crédito' + [c.banco, c.bandeira, c.final ? 'final ' + c.final : '', c.parcelas > 1 ? c.parcelas + 'x' : '', c.vencimentoFatura ? 'fatura vence ' + dataBR(c.vencimentoFatura) : ''].filter(Boolean).map((x) => ' · ' + x).join('');
  };

  GAH.formContrato = function (contrato, opcoesForm) {
    opcoesForm = opcoesForm || {};
    const cfg = D.configuracao();
    const hoje = calc.hoje();
    const c = contrato || {
      clienteId: opcoesForm.clienteId || '',
      status: 'ativo',
      produto: opcoesForm.produto || '',
      venda: { forma: 'integral', qtdParcelas: 1, aliquotaNF: cfg.aliquotaNF, valorTotal: opcoesForm.valor || '', primeiroVencimento: calc.addDias(hoje, 30) },
      compra: { forma: 'avista', qtdParcelas: 1, aliquotaCompra: cfg.aliquotaCompra, valorTotal: '', primeiroVencimento: hoje },
      vigenciaInicio: hoje,
      vigenciaFim: calc.addDias(calc.addMeses(hoje, 12), -1)
    };
    const v = c.venda || {};
    const k = c.compra || {};
    const qtdV = v.qtdParcelas || (v.parcelas && v.parcelas.length) || 1;
    const qtdK = k.qtdParcelas || (k.parcelas && k.parcelas.length) || 1;
    const valorVendaCampo = v.forma === 'mensal' && qtdV ? calc.centavos(calc.num(v.valorTotal) / qtdV) : v.valorTotal;
    // recebimento parcelado: parcelas de valores (ou datas) diferentes são digitadas uma a uma no formulário
    const psV = v.parcelas || [];
    const vDiferentes = v.forma === 'parcelado' && psV.length > 1 && (!!v.valoresDiferentes ||
      psV.some((p) => Math.abs(calc.num(p.valor) - calc.num(psV[0].valor)) > 0.01 * psV.length + 0.01) ||
      psV.some((p, i) => p.vencimento !== calc.addMeses(psV[0].vencimento, i)));
    const linhaDif = (p, i) => '<tr><td>' + (i + 1) + 'ª</td><td><input class="mini" data-dif="valor" type="number" step="0.01" min="0" value="' + esc(p.valor) + '" aria-label="Valor da parcela ' + (i + 1) + '"></td>' +
      '<td><input class="mini" data-dif="vencimento" type="date" value="' + esc(p.vencimento) + '" aria-label="Vencimento da parcela ' + (i + 1) + '"></td></tr>';
    const clientes = D.lista('clientes').slice().sort((a, b) => a.nome.localeCompare(b.nome));
    const produtos = [...new Set(D.lista('contratos').map((x) => x.produto).filter(Boolean))].sort();
    const fornecedores = [...new Set(D.lista('contratos').map((x) => x.fornecedor).filter(Boolean))].sort();

    // contrato novo fica pendente de entrega até marcar "Entregue" (aqui ou no botão Licenças entregues)
    const jaEntregue = !!c.licencasEntregues || (!!c.dataEntrega && c.dataEntrega <= hoje);
    const corpo =
      '<form id="form-contrato">' +
      '<div class="form-secao"><h3>Contrato</h3><div class="form-grade">' +
      '<div class="campo largo"><label for="ct-cliente">Órgão *</label><select id="ct-cliente" name="clienteId" required>' + opcoes(clientes.map((x) => [x.id, x.nome + (x.uf ? ' — ' + x.uf : '')]), c.clienteId, 'Selecione o órgão') + '</select></div>' +
      '<div class="campo"><label for="ct-produto">Licença / produto *</label><input id="ct-produto" name="produto" list="lista-produtos" required value="' + esc(c.produto) + '" placeholder="Ex.: ChatGPT Business"><datalist id="lista-produtos">' + produtos.map((p) => '<option value="' + esc(p) + '">').join('') + '</datalist></div>' +
      '<div class="campo"><label for="ct-fornecedor">Fabricante / marca</label><input id="ct-fornecedor" name="fornecedor" list="lista-fornecedores" value="' + esc(c.fornecedor) + '" placeholder="Ex.: OpenAI"><datalist id="lista-fornecedores">' + fornecedores.map((p) => '<option value="' + esc(p) + '">').join('') + '</datalist></div>' +
      '<div class="campo"><label for="ct-qtd">Quantidade de licenças</label><input id="ct-qtd" name="quantidade" type="number" min="0" value="' + esc(c.quantidade) + '"></div>' +
      '<div class="campo"><label for="ct-modalidade">Modalidade</label><select id="ct-modalidade" name="modalidade">' + opcoes(MODALIDADES, c.modalidade, 'Selecione') + '</select></div>' +
      '<div class="campo"><label for="ct-numero">Nº do contrato / processo</label><input id="ct-numero" name="numeroContrato" value="' + esc(c.numeroContrato) + '"></div>' +
      '<div class="campo"><label for="ct-empenho">Nº da nota de empenho</label><input id="ct-empenho" name="numeroEmpenho" value="' + esc(c.numeroEmpenho) + '"></div>' +
      '<div class="campo"><label for="ct-dataempenho">Recebimento da NE</label><input id="ct-dataempenho" name="dataEmpenho" type="date" value="' + esc(c.dataEmpenho) + '"></div>' +
      '<div class="campo"><label for="ct-entregue">Entrega das licenças</label><select id="ct-entregue" data-ignorar>' + opcoes([['pendente', 'Pendente de entrega'], ['entregue', 'Entregue']], jaEntregue ? 'entregue' : 'pendente') + '</select></div>' +
      '<div class="campo" id="ct-entrega-campo"><label for="ct-entrega">Data da entrega</label><input id="ct-entrega" name="dataEntrega" type="date" value="' + esc(jaEntregue ? c.dataEntrega || hoje : '') + '"></div>' +
      '<div class="campo"><label for="ct-vini">Início da vigência</label><input id="ct-vini" name="vigenciaInicio" type="date" value="' + esc(c.vigenciaInicio) + '"></div>' +
      '<div class="campo"><label for="ct-vfim">Fim da vigência</label><input id="ct-vfim" name="vigenciaFim" type="date" value="' + esc(c.vigenciaFim) + '"></div>' +
      '<div class="campo"><label for="ct-status">Situação</label><select id="ct-status" name="status">' + opcoes([['ativo', 'Ativo'], ['encerrado', 'Encerrado'], ['cancelado', 'Cancelado']], c.status) + '</select></div>' +
      '<div class="campo largo"><label for="ct-drive">Link no Drive deste contrato (opcional)</label><input id="ct-drive" name="linkDrive" type="url" value="' + esc(c.linkDrive) + '" placeholder="Se vazio, usa a pasta do órgão"></div>' +
      '</div></div>' +

      '<div class="form-secao"><h3>Licenças do contrato</h3>' +
      '<p class="ajuda" style="margin:0 0 8px">Preencha quando o contrato tiver licenças de mais de um fabricante: cada uma entra separada em "Vendas por fabricante", na proporção do valor. ' +
      'Quando cada licença foi comprada de um jeito (uma à vista, outra parcelada), escolha "Cada licença com a sua forma de pagamento" em Compra da licença.</p>' +
      '<div id="ct-itens" data-ignorar>' + (c.itens || []).map(linhaItem).join('') + '</div>' +
      '<button type="button" class="botao secundario pequeno" id="ct-add-item">+ Adicionar licença</button></div>' +

      '<div class="form-secao"><h3>Venda ao órgão (recebimento e faturamento da NF)</h3><div class="form-grade" data-ignorar>' +
      '<div class="campo"><label for="v-forma">Forma de recebimento e faturamento</label><select id="v-forma">' + opcoes(FORMAS_VENDA, v.forma) + '</select></div>' +
      '<div class="campo" id="v-tipo-campo"><label for="v-tipo">Valor das parcelas</label><select id="v-tipo">' + opcoes([['iguais', 'Parcelas iguais'], ['diferentes', 'Parcelas diferentes']], vDiferentes ? 'diferentes' : 'iguais') + '</select></div>' +
      '<div class="campo" id="v-valor-campo"><label for="v-valor" id="v-valor-rotulo">Valor de venda</label><input id="v-valor" type="number" step="0.01" min="0" value="' + esc(valorVendaCampo) + '"></div>' +
      '<div class="campo" id="v-qtd-campo"><label for="v-qtd" id="v-qtd-rotulo">Nº de parcelas</label><input id="v-qtd" type="number" min="1" max="120" value="' + esc(qtdV) + '"></div>' +
      '<div class="campo" id="v-venc-campo"><label for="v-venc">1º vencimento</label><input id="v-venc" type="date" value="' + esc(v.primeiroVencimento || (v.parcelas && v.parcelas[0] && v.parcelas[0].vencimento) || '') + '"></div>' +
      '<div class="largo" id="v-dif" hidden><div class="tabela-rolagem"><table class="tabela tabela-compacta tabela-dif"><thead><tr><th>Parcela</th><th>Valor</th><th>Vencimento</th></tr></thead><tbody id="v-dif-corpo">' +
      (vDiferentes ? psV.map(linhaDif).join('') : '') + '</tbody></table></div><div class="ajuda" id="v-dif-soma"></div></div>' +
      '<div class="campo"><label for="v-aliq">Imposto da NF (%)</label><input id="v-aliq" type="number" step="0.01" min="0" value="' + esc(v.aliquotaNF) + '"><span class="ajuda">Vale para todas as NFs. Se o imposto de uma NF for diferente, ajuste em "Editar valores, datas e NFs" nas parcelas a receber.</span></div>' +
      // faturamento da NF: uma NF por parcela (integral = uma NF; mensal = uma NF por mês), com lembrete na Agenda
      '<div class="campo"><label for="v-fat" id="v-fat-rotulo">Data do faturamento (emitir a NF)</label><input id="v-fat" type="date" value="' + esc(v.primeiroFaturamento || ((v.parcelas || [])[0] || {}).faturamento || '') + '"><span class="ajuda" id="v-fat-ajuda"></span></div>' +
      '<div class="campo" id="v-nf-campo"><label for="v-nf-num">Nº da NF</label><input id="v-nf-num" value="' + esc(((v.parcelas || [])[0] || {}).nf) + '"></div>' +
      '<label class="parcela-check largo" id="v-nf-enviada-campo"><input type="checkbox" id="v-nf-enviada"' + (((v.parcelas || [])[0] || {}).nfEnviada ? ' checked' : '') + '> NF já emitida e enviada ao órgão</label>' +
      '</div></div>' +

      '<div class="form-secao"><h3>Compra da licença (pagamento ao fornecedor)</h3><div class="form-grade" data-ignorar>' +
      '<div class="campo largo"><label for="k-modo">Como foi a compra</label><select id="k-modo">' + opcoes([['unica', 'Uma compra só, para o contrato todo'], ['licenca', 'Cada licença com a sua forma de pagamento']], k.porLicenca ? 'licenca' : 'unica') + '</select>' +
      '<span class="ajuda" id="k-nota-licenca">Informe a compra de cada licença (à vista ou parcelada, valor, 1º pagamento e com o que foi paga) em "Licenças do contrato", acima.</span></div>' +
      '<div class="campo" data-compra-unica data-sem-cartao><label for="k-forma">Forma de pagamento</label><select id="k-forma">' + opcoes(FORMAS_COMPRA, k.forma) + '</select></div>' +
      '<div class="campo" data-compra-unica><label for="k-valor">Valor total pago na compra</label><input id="k-valor" type="number" step="0.01" min="0" value="' + esc(k.valorTotal) + '"></div>' +
      '<div class="campo" id="k-qtd-campo" data-compra-unica data-sem-cartao><label for="k-qtd">Nº de parcelas</label><input id="k-qtd" type="number" min="1" max="120" value="' + esc(qtdK) + '"></div>' +
      '<div class="campo" data-compra-unica data-sem-cartao><label for="k-venc">1º pagamento</label><input id="k-venc" type="date" value="' + esc(k.primeiroVencimento || (k.parcelas && k.parcelas[0] && k.parcelas[0].vencimento) || '') + '"></div>' +
      '<div class="campo"><label for="k-aliq">Imposto na compra (%)</label><input id="k-aliq" type="number" step="0.01" min="0" value="' + esc(k.aliquotaCompra) + '"><span class="ajuda">IOF, câmbio ou outro custo sobre a compra.</span></div>' +
      // como a compra foi paga: dinheiro em real, dinheiro em dólar ou cartão de crédito (banco, bandeira, final)
      '<div class="campo" data-compra-unica><label for="k-meio">Pago com</label><select id="k-meio">' + opcoes(MEIOS_COMPRA, k.meio || '', 'Selecione') + '</select></div>' +
      '<div class="campo" data-meio="dolar" data-compra-unica><label for="k-usd">Valor em dólar (US$)</label><input id="k-usd" type="number" step="0.01" min="0" value="' + esc(k.valorDolar) + '"></div>' +
      '<div class="campo" data-meio="dolar" data-compra-unica><label for="k-cot">Cotação usada (R$ por US$)</label><input id="k-cot" type="number" step="0.0001" min="0" value="' + esc(k.cotacaoDolar) + '"></div>' +
      (GAH.cartoesUsados().length ? '<div class="campo" data-meio="cartao" data-compra-unica><label for="k-usado">Cartão já usado</label><select id="k-usado">' + GAH.opcoesCartoesUsados() + '</select></div>' : '') +
      '<div class="campo" data-meio="cartao" data-compra-unica><label for="k-banco">Banco do cartão</label><input id="k-banco" list="lista-bancos-cartao" value="' + esc((k.cartao || {}).banco) + '" placeholder="Ex.: Banco do Brasil, Nubank"><datalist id="lista-bancos-cartao">' + bancosCartao().map((b) => '<option value="' + esc(b) + '">').join('') + '</datalist></div>' +
      '<div class="campo" data-meio="cartao" data-compra-unica><label for="k-bandeira">Bandeira</label><select id="k-bandeira">' + opcoes(BANDEIRAS, (k.cartao || {}).bandeira || '', 'Selecione') + '</select></div>' +
      '<div class="campo" data-meio="cartao" data-compra-unica><label for="k-final">Final do cartão (4 últimos dígitos)</label><input id="k-final" inputmode="numeric" maxlength="4" value="' + esc((k.cartao || {}).final) + '" placeholder="0000"><span class="ajuda">Só os 4 últimos números. Nunca o número inteiro.</span></div>' +
      '<div class="campo" data-meio="cartao" data-compra-unica><label for="k-parcartao">Parcelas no cartão</label><input id="k-parcartao" type="number" min="1" max="24" value="' + esc((k.cartao || {}).parcelas) + '" placeholder="1"></div>' +
      '<div class="campo" data-meio="cartao" data-compra-unica><label for="k-fatura">Vencimento da fatura</label><input id="k-fatura" type="date" value="' + esc((k.cartao || {}).vencimentoFatura) + '"><span class="ajuda">A compra fica em "a pagar" até você marcar como paga, quando pagar a fatura. Parcelado no cartão: as demais vencem nas faturas dos meses seguintes.</span></div>' +
      '</div></div>' +
      '<div class="previa" id="previa-contrato"></div>' +
      '<div class="campo" style="margin-top:12px"><label for="ct-obs">Observações</label><textarea id="ct-obs" name="observacoes">' + esc(c.observacoes) + '</textarea></div>' +
      '</form>';
    const rodape =
      (c.id ? '<button type="button" class="botao perigo" id="excluir-contrato">Excluir contrato</button>' : '') +
      '<div class="dir"><button type="button" class="botao secundario" data-cancelar>Cancelar</button><button type="submit" form="form-contrato" class="botao">Salvar contrato</button></div>';
    const j = janela({ titulo: opcoesForm.titulo || (c.id ? 'Editar contrato' : 'Novo contrato'), corpo, rodape });
    const $ = (s) => j.el.querySelector(s);
    j.el.querySelector('[data-cancelar]').addEventListener('click', j.fechar);

    // parcelas diferentes: uma linha por parcela (valor e vencimento)
    const lerDif = () => [...$('#v-dif-corpo').querySelectorAll('tr')].map((tr) => ({
      valor: Number(tr.querySelector('[data-dif="valor"]').value) || 0,
      vencimento: tr.querySelector('[data-dif="vencimento"]').value
    }));
    // acerta o número de linhas ao nº de parcelas: a 1ª vez parte da divisão igual; linhas novas vencem um mês depois da anterior
    function montarDif() {
      const dif = $('#v-forma').value === 'parcelado' && $('#v-tipo').value === 'diferentes';
      $('#v-tipo-campo').hidden = $('#v-forma').value !== 'parcelado';
      $('#v-dif').hidden = !dif;
      $('#v-venc-campo').hidden = dif;
      $('#v-valor-campo').hidden = dif;
      if (!dif) return;
      const n = Math.max(1, Math.min(120, Number($('#v-qtd').value) || 1));
      const corpo = $('#v-dif-corpo');
      let linhas = lerDif();
      if (!linhas.length) {
        linhas = calc.gerarParcelas(Number($('#v-valor').value) || 0, n, $('#v-venc').value || calc.addDias(hoje, 30)).map((p) => ({ valor: p.valor || '', vencimento: p.vencimento }));
      }
      while (linhas.length < n) {
        const ult = linhas[linhas.length - 1];
        linhas.push({ valor: '', vencimento: ult && ult.vencimento ? calc.addMeses(ult.vencimento, 1) : '' });
      }
      if (corpo.children.length !== n || !corpo.children.length) corpo.innerHTML = linhas.slice(0, n).map(linhaDif).join('');
    }

    function termos() {
      const formaV = $('#v-forma').value;
      const qV = formaV === 'integral' ? 1 : Math.max(1, Number($('#v-qtd').value) || 1);
      const valorV = Number($('#v-valor').value) || 0;
      const difV = formaV === 'parcelado' && $('#v-tipo').value === 'diferentes' ? lerDif() : null;
      const totalV = difV ? calc.centavos(difV.reduce((t, p) => t + p.valor, 0)) : formaV === 'mensal' ? calc.centavos(valorV * qV) : valorV;
      const porLicenca = $('#k-modo').value === 'licenca';
      let formaK = $('#k-forma').value;
      let qK = formaK === 'avista' ? 1 : Math.max(1, Number($('#k-qtd').value) || 1);
      let totalK = Number($('#k-valor').value) || 0;
      let vencK = $('#k-venc').value;
      // cartão com vencimento da fatura: uma parcela por fatura, a 1ª no vencimento informado
      if (!porLicenca && $('#k-meio').value === 'cartao' && $('#k-fatura').value) {
        qK = Math.max(1, Number($('#k-parcartao').value) || 1);
        formaK = qK > 1 ? 'parcelado' : 'avista';
        vencK = $('#k-fatura').value;
      }
      if (porLicenca) {
        const compras = lerItens($('#ct-itens')).map((i) => i.compra);
        formaK = 'porLicenca';
        qK = compras.reduce((t, k) => t + k.qtdParcelas, 0);
        totalK = calc.centavos(compras.reduce((t, k) => t + calc.num(k.valorTotal), 0));
        vencK = compras.map((k) => k.primeiroVencimento).filter(Boolean).sort()[0] || '';
      }
      return {
        porLicenca,
        formaV, qV, totalV, difV, vencV: difV ? (difV[0] || {}).vencimento || '' : $('#v-venc').value, aliqV: Number($('#v-aliq').value) || 0,
        formaK, qK, totalK, vencK, aliqK: Number($('#k-aliq').value) || 0
      };
    }
    function atualizar() {
      const t = termos();
      $('#v-qtd-campo').hidden = t.formaV === 'integral';
      $('#k-qtd-campo').hidden = t.formaK === 'avista' || t.porLicenca || $('#k-meio').value === 'cartao';
      $('#v-valor-rotulo').textContent = t.formaV === 'mensal' ? 'Valor por mês' : 'Valor total de venda';
      const umaNF = t.formaV === 'integral';
      $('#v-fat-rotulo').textContent = umaNF ? 'Data do faturamento (emitir a NF)' : '1º faturamento (emitir a 1ª NF)';
      $('#v-fat-ajuda').textContent = umaNF ? 'Faturamento integral: uma NF. Aparece na Agenda até ser marcada como enviada.' : (t.difV ? 'Faturamento por parcela: uma NF por parcela; cada NF fica com a mesma antecedência do vencimento que a 1ª. Marque cada NF enviada em "Ver parcelas", no contrato.' : 'Faturamento ' + (t.formaV === 'mensal' ? 'mensal' : 'por parcela') + ': uma NF por parcela, no mesmo dia dos meses seguintes. Marque cada NF enviada em "Ver parcelas", no contrato.');
      $('#v-nf-campo').hidden = !umaNF;
      $('#v-nf-enviada-campo').hidden = !umaNF;
      $('#v-qtd-rotulo').textContent = t.formaV === 'mensal' ? 'Quantidade de meses' : 'Nº de parcelas';
      if (t.difV) $('#v-dif-soma').textContent = t.difV.length + ' parcela(s) · total ' + moeda(t.totalV) + ' (o valor de venda é a soma das parcelas)';
      const impV = (t.totalV * t.aliqV) / 100;
      const impK = (t.totalK * t.aliqK) / 100;
      const lucro = t.totalV - t.totalK - impV - impK;
      $('#previa-contrato').innerHTML =
        '<span>Venda total: <b>' + moeda(t.totalV) + '</b>' + (t.difV ? ' (' + t.difV.length + ' parcelas diferentes)' : t.qV > 1 ? ' (' + t.qV + '× ' + moeda(t.totalV / t.qV) + ')' : '') + '</span>' +
        '<span>Compra: <b>' + moeda(t.totalK) + '</b>' + (t.porLicenca ? ' (por licença, ' + t.qK + ' pagamento(s))' : t.qK > 1 ? ' (' + t.qK + '×)' : '') + '</span>' +
        '<span>Impostos: <b>' + moeda(impV + impK) + '</b></span>' +
        '<span>Lucro: <b class="' + (lucro >= 0 ? 'positivo' : 'negativo') + '">' + moeda(lucro) + '</b>' + (t.totalV ? ' (' + pct(lucro / t.totalV) + ')' : '') + '</span>';
    }
    ['#v-forma', '#v-tipo'].forEach((sel) => $(sel).addEventListener('change', () => { montarDif(); atualizar(); }));
    $('#v-qtd').addEventListener('input', montarDif);
    montarDif();
    j.el.querySelector('form').addEventListener('input', atualizar);
    atualizar();
    const mostrarEntrega = () => {
      const entregue = $('#ct-entregue').value === 'entregue';
      $('#ct-entrega-campo').hidden = !entregue;
      if (entregue && !$('#ct-entrega').value) $('#ct-entrega').value = hoje;
    };
    $('#ct-entregue').addEventListener('change', mostrarEntrega);
    mostrarEntrega();
    // compra única (campos do contrato) ou por licença (campos dentro de cada licença)
    const mostrarCompra = () => {
      const porLicenca = $('#k-modo').value === 'licenca';
      $('#ct-itens').classList.toggle('por-licenca', porLicenca);
      $('#k-nota-licenca').hidden = !porLicenca;
      j.el.querySelectorAll('[data-compra-unica]').forEach((el) => (el.hidden = porLicenca || (el.dataset.meio ? el.dataset.meio !== $('#k-meio').value : false)));
      if (!porLicenca) $('#k-qtd-campo').hidden = $('#k-forma').value === 'avista';
      // no cartão, forma, parcelas e 1º pagamento vêm das parcelas no cartão e do vencimento da fatura
      if (!porLicenca && $('#k-meio').value === 'cartao') j.el.querySelectorAll('[data-sem-cartao]').forEach((el) => (el.hidden = true));
      j.el.querySelectorAll('.item-linha').forEach((l) => {
        const meio = l.querySelector('[data-ik="meio"]').value;
        l.querySelectorAll('[data-ik-meio]').forEach((el) => (el.hidden = el.dataset.ikMeio !== meio));
        l.querySelectorAll('[data-ik-sem-cartao]').forEach((el) => (el.hidden = meio === 'cartao'));
        l.querySelector('[data-ik-parcelas]').hidden = meio === 'cartao' || l.querySelector('[data-ik="forma"]').value === 'avista';
      });
    };
    $('#k-modo').addEventListener('change', () => {
      if ($('#k-modo').value === 'licenca' && !$('#ct-itens').children.length) $('#ct-add-item').click();
      mostrarCompra();
      atualizar();
    });
    $('#k-meio').addEventListener('change', mostrarCompra);
    if ($('#k-usado')) $('#k-usado').addEventListener('change', (e) => GAH.preencherCartao(e.target.value, { banco: $('#k-banco'), bandeira: $('#k-bandeira'), final: $('#k-final') }));
    $('#ct-itens').addEventListener('change', (e) => {
      if (!e.target.matches('[data-ik="usado"]')) return;
      const l = e.target.closest('.item-linha');
      GAH.preencherCartao(e.target.value, { banco: l.querySelector('[data-ik="banco"]'), bandeira: l.querySelector('[data-ik="bandeira"]'), final: l.querySelector('[data-ik="final"]') });
    });
    $('#k-forma').addEventListener('change', mostrarCompra);
    $('#ct-itens').addEventListener('change', mostrarCompra);
    mostrarCompra();
    $('#ct-add-item').addEventListener('click', () => {
      $('#ct-itens').insertAdjacentHTML('beforeend', linhaItem({ compra: { forma: 'avista', primeiroVencimento: $('#k-venc').value || hoje } }));
      $('#ct-itens').lastElementChild.querySelector('input').focus();
      mostrarCompra();
    });
    $('#ct-itens').addEventListener('click', (e) => { if (e.target.closest('[data-remover-item]')) { e.target.closest('.item-linha').remove(); atualizar(); } });

    botaoExcluir(j.el, '#excluir-contrato', 'Excluir este contrato e todas as parcelas?', async () => {
      await D.excluir('contratos', c.id);
      j.fechar();
      aviso('Contrato excluído');
    });

    $('#form-contrato').addEventListener('submit', async (e) => {
      e.preventDefault();
      const dados = lerForm($('#form-contrato'));
      const entregue = $('#ct-entregue').value === 'entregue';
      dados.licencasEntregues = entregue;
      dados.dataEntrega = entregue ? dados.dataEntrega || hoje : '';
      const t = termos();
      const vAnt = c.venda || {};
      const kAnt = c.compra || {};
      if (t.difV && t.difV.some((p) => !(p.valor > 0) || !p.vencimento)) { aviso('Preencha o valor e o vencimento de todas as parcelas.', true); return; }
      const antigasV = vAnt.parcelas || [];
      const mudouV = t.difV
        ? antigasV.length !== t.difV.length || t.difV.some((p, i) => calc.num(antigasV[i].valor) !== p.valor || (antigasV[i].vencimento || '') !== p.vencimento)
        : !antigasV.length || vAnt.forma !== t.formaV || !!vAnt.valoresDiferentes || calc.num(vAnt.valorTotal) !== t.totalV || (vAnt.qtdParcelas || antigasV.length) !== t.qV || (vAnt.primeiroVencimento || '') !== t.vencV;
      let mudouK = !kAnt.parcelas || !kAnt.parcelas.length || kAnt.forma !== t.formaK || calc.num(kAnt.valorTotal) !== t.totalK || (kAnt.qtdParcelas || kAnt.parcelas.length) !== t.qK || (kAnt.primeiroVencimento || '') !== t.vencK;
      const venda = Object.assign({}, vAnt, { forma: t.formaV, valorTotal: t.totalV, qtdParcelas: t.difV ? t.difV.length : t.qV, primeiroVencimento: t.vencV, aliquotaNF: t.aliqV, valoresDiferentes: !!t.difV });
      const compra = Object.assign({}, kAnt, { forma: t.formaK, valorTotal: t.totalK, qtdParcelas: t.qK, primeiroVencimento: t.vencK, aliquotaCompra: t.aliqK });
      const meio = $('#k-meio').value;
      compra.meio = meio;
      compra.valorDolar = meio === 'dolar' && $('#k-usd').value !== '' ? Number($('#k-usd').value) : '';
      compra.cotacaoDolar = meio === 'dolar' && $('#k-cot').value !== '' ? Number($('#k-cot').value) : '';
      const finalCartao = $('#k-final').value.replace(/\D/g, '').slice(-4);
      compra.cartao = meio === 'cartao' ? { banco: $('#k-banco').value.trim(), bandeira: $('#k-bandeira').value, final: finalCartao, parcelas: $('#k-parcartao').value === '' ? '' : Number($('#k-parcartao').value), vencimentoFatura: $('#k-fatura').value } : null;
      if (mudouV && t.difV) {
        // parcelas digitadas uma a uma; o que já foi marcado (recebida, NF, emissão, imposto da NF) fica pela posição
        venda.parcelas = t.difV.map((p, i) => {
          const nova = { num: i + 1, valor: calc.centavos(p.valor), vencimento: p.vencimento, pago: false, dataPagamento: '' };
          const a = antigasV[i] || {};
          ['pago', 'dataPagamento', 'nf', 'emissao', 'nfEnviada', 'aliquotaNF'].forEach((k) => { if (a[k] !== undefined) nova[k] = a[k]; });
          return nova;
        });
      } else if (mudouV) venda.parcelas = refazerParcelas(vAnt.parcelas, t.totalV, t.qV, t.vencV || dados.dataEntrega || hoje);
      // faturamento: data de emitir a NF de cada parcela (a 1ª na data informada, as demais nos meses seguintes)
      venda.parcelas = JSON.parse(JSON.stringify(venda.parcelas || []));
      const fat = $('#v-fat').value;
      venda.primeiroFaturamento = fat;
      if (fat && (mudouV || (vAnt.primeiroFaturamento || '') !== fat || venda.parcelas.some((p) => !p.faturamento))) {
        // parcelas diferentes: cada NF guarda a mesma distância do vencimento que a 1ª (datas podem não ser mês a mês)
        venda.parcelas.forEach((p, i) => (p.faturamento = t.difV && venda.parcelas[0].vencimento && p.vencimento
          ? calc.addDias(fat, calc.diasEntre(venda.parcelas[0].vencimento, p.vencimento))
          : calc.addMeses(fat, i)));
      }
      if (t.formaV === 'integral' && venda.parcelas[0]) {
        const p0 = venda.parcelas[0];
        p0.nf = $('#v-nf-num').value.trim();
        p0.nfEnviada = $('#v-nf-enviada').checked;
        if (p0.nfEnviada && !p0.emissao) p0.emissao = fat && fat <= hoje ? fat : hoje;
      }
      dados.itens = lerItens($('#ct-itens'));
      compra.porLicenca = t.porLicenca;
      if (t.porLicenca) {
        if (!dados.itens.length) { aviso('Adicione as licenças do contrato e a compra de cada uma.', true); return; }
        // parcelas de cada licença; as que não mudaram ficam como estão (com o que já foi pago)
        const antigas = kAnt.porLicenca ? kAnt.parcelas || [] : [];
        // parcelas antigas de uma licença (as que estavam juntas na mesma fatura são separadas de volta)
        const antigasDoItem = (id) => {
          const lista = [];
          antigas.forEach((p) => GAH.partesDaParcela(p).forEach((x) => {
            if (x.itemId === id) lista.push({ valor: calc.num(x.valor), vencimento: p.vencimento, pago: !!p.pago, dataPagamento: p.dataPagamento || '' });
          }));
          return lista.sort((a, b) => (a.vencimento || '').localeCompare(b.vencimento || ''));
        };
        const parcelas = [];
        for (const it of dados.itens) {
          const kc = it.compra;
          const velha = (kAnt.porLicenca && (c.itens || []).find((x) => x.id === it.id) || {}).compra || {};
          const doItem = antigasDoItem(it.id);
          const igual = doItem.length && velha.forma === kc.forma && calc.num(velha.valorTotal) === calc.num(kc.valorTotal) &&
            (velha.qtdParcelas || doItem.length) === kc.qtdParcelas && (velha.primeiroVencimento || '') === kc.primeiroVencimento;
          const ps = igual ? doItem : refazerParcelas(doItem, calc.num(kc.valorTotal), kc.qtdParcelas, kc.primeiroVencimento || dados.dataEntrega || hoje);
          ps.forEach((p) => (p.itemId = it.id));
          parcelas.push(...ps);
        }
        // licenças pagas no mesmo cartão com o mesmo vencimento viram uma parcela só (a fatura soma as licenças)
        const cartaoDe = (id) => {
          const k = (dados.itens.find((x) => x.id === id) || {}).compra || {};
          return k.meio === 'cartao' ? [String((k.cartao || {}).banco || '').trim().toLowerCase(), (k.cartao || {}).final || ''].join('|') : '';
        };
        const juntas = [];
        const porFatura = {};
        parcelas.sort((a, b) => (a.vencimento || '').localeCompare(b.vencimento || '')).forEach((p) => {
          const parte = { itemId: p.itemId, valor: calc.num(p.valor) };
          const chave = cartaoDe(p.itemId) && cartaoDe(p.itemId) + '|' + p.vencimento;
          const g = chave && porFatura[chave];
          if (g) {
            g.valor = calc.centavos(g.valor + parte.valor);
            g.partes.push(parte);
            g.pago = g.pago && !!p.pago;
            g.dataPagamento = g.dataPagamento || p.dataPagamento || '';
            return;
          }
          const nova = { valor: parte.valor, vencimento: p.vencimento, pago: !!p.pago, dataPagamento: p.dataPagamento || '', partes: [parte] };
          if (chave) porFatura[chave] = nova;
          juntas.push(nova);
        });
        juntas.forEach((p, i) => {
          p.num = i + 1;
          if (!p.pago) p.dataPagamento = '';
          if (p.partes.length === 1) p.itemId = p.partes[0].itemId;
        });
        compra.parcelas = juntas;
        compra.meio = '';
        compra.valorDolar = '';
        compra.cotacaoDolar = '';
        compra.cartao = null;
        mudouK = false;
      }
      if (mudouK) compra.parcelas = refazerParcelas(kAnt.porLicenca ? [] : kAnt.parcelas, t.totalK, t.qK, t.vencK || dados.dataEntrega || hoje);
      try {
      const salvo = await D.salvar('contratos', Object.assign({}, c, dados, { venda, compra }));
        j.fechar();
        aviso('Contrato salvo');
        if (opcoesForm.aoSalvar) opcoesForm.aoSalvar(salvo);
      } catch (erro) {
        aviso('Não foi possível salvar: ' + erro.message, true);
      }
    });
  };

  /* Renovação: abre um contrato novo já preenchido com o mesmo órgão, licença, fabricante e valores, com a
     vigência começando no dia seguinte ao fim do contrato atual e com a mesma duração. A entrega fica em branco,
     então o contrato aparece em Contratos como renovação aguardando "Licenças entregues". */
  GAH.renovarContrato = function (anterior) {
    if (!anterior) return;
    const inicio = anterior.vigenciaFim ? calc.addDias(anterior.vigenciaFim, 1) : calc.hoje();
    const duracao = anterior.vigenciaInicio && anterior.vigenciaFim ? calc.diasEntre(anterior.vigenciaInicio, anterior.vigenciaFim) : 364;
    const v = anterior.venda || {};
    const k = anterior.compra || {};
    const qtdV = v.qtdParcelas || (v.parcelas && v.parcelas.length) || 1;
    const qtdK = k.qtdParcelas || (k.parcelas && k.parcelas.length) || 1;
    const somaV = (v.parcelas || []).reduce((t, p) => t + calc.num(p.valor), 0);
    const somaK = (k.parcelas || []).reduce((t, p) => t + calc.num(p.valor), 0);
    const novo = {
      clienteId: anterior.clienteId,
      status: 'ativo',
      produto: anterior.produto || '',
      fornecedor: anterior.fornecedor || '',
      quantidade: anterior.quantidade || '',
      modalidade: anterior.modalidade || '',
      itens: JSON.parse(JSON.stringify(anterior.itens || [])).map((i) => (i.compra ? Object.assign(i, { compra: Object.assign(i.compra, { primeiroVencimento: inicio }) }) : i)),
      vigenciaInicio: inicio,
      vigenciaFim: calc.addDias(inicio, duracao),
      dataEntrega: '',
      venda: { forma: v.forma || 'integral', qtdParcelas: qtdV, aliquotaNF: v.aliquotaNF, valorTotal: v.valorTotal || somaV, primeiroVencimento: calc.addDias(inicio, 30) },
      compra: { forma: k.forma || 'avista', porLicenca: !!k.porLicenca, qtdParcelas: qtdK, aliquotaCompra: k.aliquotaCompra, valorTotal: k.valorTotal || somaK, primeiroVencimento: inicio }
    };
    GAH.formContrato(novo, {
      titulo: 'Renovar contrato — confira datas e valores',
      aoSalvar: () => aviso('Renovação salva. Em Contratos ela aguarda o ok de "Licenças entregues".')
    });
  };

  /* ---------- edição detalhada das parcelas ---------- */
  GAH.formParcelas = function (contrato, lado) {
    const ehVenda = lado === 'venda';
    const parcelas = JSON.parse(JSON.stringify((contrato[lado] && contrato[lado].parcelas) || []));
    const porLicenca = !ehVenda && contrato.compra && contrato.compra.porLicenca;
    const licencas = (contrato.itens || []).map((it) => [it.id, [it.produto, it.fornecedor].filter(Boolean).join(' · ') || 'Licença']);
    const linha = (p, i) =>
      '<tr data-i="' + i + '">' +
      '<td>' + (i + 1) + '</td>' +
      (porLicenca
        ? (GAH.partesDaParcela(p).length > 1
          ? '<td>' + esc(GAH.nomesLicencasDaParcela(contrato, p)) + '<input type="hidden" data-k="partesJson" value="' + esc(JSON.stringify(GAH.partesDaParcela(p))) + '"></td>'
          : '<td><select class="mini" data-k="itemId" aria-label="Licença">' + opcoes(licencas, p.itemId || (licencas[0] || [])[0]) + '</select></td>')
        : '') +
      '<td><input class="mini" data-k="valor" type="number" step="0.01" value="' + esc(p.valor) + '" aria-label="Valor"></td>' +
      '<td><input class="mini" data-k="vencimento" type="date" value="' + esc(p.vencimento) + '" aria-label="Vencimento"></td>' +
      (ehVenda
        ? '<td><input class="mini" data-k="faturamento" type="date" value="' + esc(p.faturamento) + '" aria-label="Data do faturamento"></td><td><input class="mini" data-k="emissao" type="date" value="' + esc(p.emissao) + '" aria-label="Emissão da NF"></td><td><input class="mini" data-k="nf" value="' + esc(p.nf) + '" style="min-width:60px" aria-label="Nº NF"></td><td><input data-k="nfEnviada" type="checkbox"' + (p.nfEnviada ? ' checked' : '') + ' aria-label="NF enviada"></td>' +
          '<td><input class="mini" data-k="aliquotaNF" type="number" step="0.01" min="0" style="width:72px" value="' + esc(p.aliquotaNF === undefined || p.aliquotaNF === null ? '' : p.aliquotaNF) + '" placeholder="' + esc(calc.num(contrato.venda && contrato.venda.aliquotaNF).toLocaleString('pt-BR')) + '" aria-label="Imposto da NF (%)"><span class="texto-suave" data-imposto-rs style="display:block;font-size:.75rem"></span></td>'
        : '') +
      '<td><input data-k="pago" type="checkbox"' + (p.pago ? ' checked' : '') + ' aria-label="Pago"></td>' +
      '<td><input class="mini" data-k="dataPagamento" type="date" value="' + esc(p.dataPagamento) + '" aria-label="Data do pagamento"></td>' +
      '<td><button type="button" class="link-botao" data-remover>remover</button></td></tr>';
    const corpo =
      '<p class="texto-suave" style="margin:0">' + esc(nomeCliente(contrato.clienteId)) + ' · ' + esc(contrato.produto) + '</p>' +
      '<div class="tabela-rolagem"><table class="tabela tabela-parcelas"><thead><tr><th>#</th>' + (porLicenca ? '<th>Licença</th>' : '') + '<th>Valor</th><th>Vencimento</th>' +
      (ehVenda ? '<th>Faturamento</th><th>Emissão NF</th><th>Nº NF</th><th>NF enviada</th><th title="Em branco: usa o % do contrato">Imposto NF (%)</th>' : '') +
      '<th>' + (ehVenda ? 'Recebido' : 'Pago') + '</th><th>Data</th><th></th></tr></thead><tbody id="corpo-parcelas">' +
      parcelas.map(linha).join('') +
      '</tbody></table></div>' +
      (ehVenda ? '<p class="texto-suave" style="margin:0;font-size:.85rem">Imposto NF: deixe em branco para usar o % do contrato (' + esc(calc.num(contrato.venda && contrato.venda.aliquotaNF).toLocaleString('pt-BR')) + '%). Preencha só nas NFs em que o imposto foi diferente.</p>' : '') +
      '<div><button type="button" class="botao secundario pequeno" id="add-parcela">+ Adicionar parcela</button></div>' +
      '<div class="previa" id="soma-parcelas"></div>';
    const rodape = '<div class="dir"><button type="button" class="botao secundario" data-cancelar>Cancelar</button><button type="button" class="botao" id="salvar-parcelas">Salvar parcelas</button></div>';
    const j = janela({ titulo: ehVenda ? 'Parcelas a receber do órgão' : 'Parcelas da compra', corpo, rodape, larga: ehVenda });
    const tbody = j.el.querySelector('#corpo-parcelas');
    const ler = () =>
      [...tbody.querySelectorAll('tr')].map((tr, i) => {
        const p = { num: i + 1 };
        tr.querySelectorAll('[data-k]').forEach((inp) => {
          // imposto da NF em branco = usa o % do contrato (não vira 0)
          if (inp.dataset.k === 'aliquotaNF') { if (inp.value.trim() !== '') p.aliquotaNF = Number(inp.value) || 0; return; }
          p[inp.dataset.k] = inp.type === 'checkbox' ? inp.checked : inp.type === 'number' ? Number(inp.value) || 0 : inp.value;
        });
        return p;
      });
    const somar = () => {
      const ps = ler();
      const total = ps.reduce((s, p) => s + p.valor, 0);
      const pagas = ps.filter((p) => p.pago).reduce((s, p) => s + p.valor, 0);
      let impostoTotal = 0;
      if (ehVenda) [...tbody.querySelectorAll('tr')].forEach((tr, i) => {
        const v = calc.impostoDaParcela(contrato, ps[i]);
        impostoTotal += v;
        const el = tr.querySelector('[data-imposto-rs]');
        if (el) el.textContent = moeda(v);
      });
      j.el.querySelector('#soma-parcelas').innerHTML =
        '<span>Total: <b>' + moeda(total) + '</b></span><span>' + (ehVenda ? 'Recebido' : 'Pago') + ': <b>' + moeda(pagas) + '</b></span><span>Em aberto: <b>' + moeda(total - pagas) + '</b></span>' +
        (ehVenda ? '<span>Imposto das NFs: <b>' + moeda(impostoTotal) + '</b></span>' : '');
    };
    somar();
    tbody.addEventListener('input', somar);
    tbody.addEventListener('change', (e) => {
      if (e.target.dataset.k === 'pago' && e.target.checked) {
        const data = e.target.closest('tr').querySelector('[data-k="dataPagamento"]');
        if (!data.value) data.value = calc.hoje();
      }
      somar();
    });
    tbody.addEventListener('click', (e) => {
      if (e.target.matches('[data-remover]')) {
        e.target.closest('tr').remove();
        somar();
      }
    });
    j.el.querySelector('#add-parcela').addEventListener('click', () => {
      const ps = ler();
      const ultima = ps[ps.length - 1];
      tbody.insertAdjacentHTML('beforeend', linha({ valor: ultima ? ultima.valor : 0, vencimento: ultima ? calc.addMeses(ultima.vencimento, 1) : calc.hoje(), itemId: ultima && ultima.itemId, partes: ultima && ultima.partesJson ? JSON.parse(ultima.partesJson) : undefined }, ps.length));
      somar();
    });
    j.el.querySelector('[data-cancelar]').addEventListener('click', j.fechar);
    j.el.querySelector('#salvar-parcelas').addEventListener('click', async () => {
      const ps = ler();
      // compra por licença: cada parcela guarda a parte de cada licença; se o valor mudou, as partes acompanham na proporção
      if (porLicenca) ps.forEach((p) => {
        let partes = p.partesJson ? JSON.parse(p.partesJson) : [{ itemId: p.itemId, valor: p.valor }];
        delete p.partesJson;
        const soma = partes.reduce((s, x) => s + calc.num(x.valor), 0);
        if (partes.length > 1 && Math.abs(soma - p.valor) > 0.004) {
          let resto = p.valor;
          partes = partes.map((x, i) => {
            const v = i === partes.length - 1 ? calc.centavos(resto) : calc.centavos(soma ? (calc.num(x.valor) * p.valor) / soma : p.valor / partes.length);
            resto -= v;
            return { itemId: x.itemId, valor: v };
          });
        } else if (partes.length === 1) partes[0].valor = p.valor;
        p.partes = partes;
        if (partes.length === 1) p.itemId = partes[0].itemId; else delete p.itemId;
      });
      const ladoNovo = Object.assign({}, contrato[lado], {
        parcelas: ps,
        valorTotal: calc.centavos(ps.reduce((s, p) => s + p.valor, 0)),
        qtdParcelas: ps.length,
        primeiroVencimento: ps[0] ? ps[0].vencimento : ''
      });
      const mudancas = { [lado]: ladoNovo };
      // compra por licença: a compra de cada licença passa a refletir as parcelas dela
      if (porLicenca) {
        mudancas.itens = (contrato.itens || []).map((it) => {
          const doItem = [];
          ps.forEach((p) => p.partes.forEach((x) => { if (x.itemId === it.id) doItem.push({ valor: calc.num(x.valor), vencimento: p.vencimento }); }));
          const k = Object.assign({}, it.compra || {}, {
            valorTotal: calc.centavos(doItem.reduce((s, p) => s + p.valor, 0)),
            qtdParcelas: Math.max(1, doItem.length),
            forma: doItem.length > 1 ? 'parcelado' : 'avista',
            primeiroVencimento: doItem.map((p) => p.vencimento).filter(Boolean).sort()[0] || ''
          });
          return Object.assign({}, it, { compra: k });
        });
      }
      await D.salvar('contratos', Object.assign({}, contrato, mudancas));
      j.fechar();
      aviso('Parcelas salvas');
    });
  };

  /* Marca/desmarca uma parcela direto da lista. */
  GAH.alternarParcela = async function (contratoId, lado, indice, pago) {
    const c = D.obter('contratos', contratoId);
    if (!c) return;
    const copia = JSON.parse(JSON.stringify(c));
    const p = copia[lado].parcelas[indice];
    p.pago = pago;
    p.dataPagamento = pago ? p.dataPagamento || calc.hoje() : '';
    await D.salvar('contratos', copia);
    aviso(pago ? (lado === 'venda' ? 'Parcela marcada como recebida' : 'Parcela marcada como paga') : 'Parcela reaberta');
  };

  /* Marca/desmarca a NF de uma parcela de venda como emitida e enviada ao órgão. */
  GAH.alternarNF = async function (contratoId, indice, enviada) {
    const c = D.obter('contratos', contratoId);
    if (!c) return;
    const copia = JSON.parse(JSON.stringify(c));
    const p = copia.venda.parcelas[indice];
    p.nfEnviada = enviada;
    if (enviada && !p.emissao) p.emissao = calc.hoje();
    await D.salvar('contratos', copia);
    aviso(enviada ? 'NF marcada como enviada' : 'NF marcada como não enviada');
  };

  /* ---------- bloco de contrato (usado em Clientes e Contratos) ---------- */
  function tabelaParcelas(c, lado) {
    const ehVenda = lado === 'venda';
    const parcelas = (c[lado] && c[lado].parcelas) || [];
    const porLicenca = !ehVenda && c.compra && c.compra.porLicenca;
    if (!parcelas.length) return '<p class="texto-suave" style="margin:0">Sem parcelas.</p>';
    const hoje = calc.hoje();
    return (
      '<div class="tabela-rolagem"><table class="tabela"><thead><tr><th>#</th><th>Vencimento</th>' + (ehVenda ? '<th title="NF emitida e enviada ao órgão">NF</th>' : '') + '<th class="valor">Valor</th><th>' + (ehVenda ? 'Recebida' : 'Paga') + '</th></tr></thead><tbody>' +
      parcelas
        .map((p, i) => {
          const atrasada = !p.pago && p.vencimento && p.vencimento < hoje;
          return (
            '<tr><td>' + (i + 1) + '</td><td>' + dataBR(p.vencimento) + (atrasada ? ' <span class="selo critico">atrasada</span>' : '') +
            (porLicenca ? '<div class="texto-suave" style="font-size:.78rem">' + esc(GAH.nomesLicencasDaParcela(c, p)) + '</div>' : '') +
            (ehVenda && !p.nfEnviada && p.faturamento ? '<div class="texto-suave" style="font-size:.78rem">faturar em ' + dataBR(p.faturamento).slice(0, 5) + '</div>' : '') + '</td>' +
            (ehVenda
              ? '<td><label class="parcela-check" title="NF emitida e enviada ao órgão"><input type="checkbox" data-nf-enviada="' + esc(c.id) + '|' + i + '"' + (p.nfEnviada ? ' checked' : '') + ' aria-label="NF enviada">' + (p.nf ? ' ' + esc(p.nf) : '') + '</label>' +
                (p.aliquotaNF !== undefined && p.aliquotaNF !== null && p.aliquotaNF !== '' ? '<div class="texto-suave" style="font-size:.78rem" title="Imposto desta NF">imposto ' + calc.num(p.aliquotaNF).toLocaleString('pt-BR') + '%</div>' : '') + '</td>'
              : '') +
            '<td class="valor">' + moeda(p.valor) + '</td>' +
            '<td><label class="parcela-check"><input type="checkbox" data-parcela="' + esc(c.id) + '|' + lado + '|' + i + '"' + (p.pago ? ' checked' : '') + '> ' + (p.pago ? (p.dataPagamento ? dataBR(p.dataPagamento).slice(0, 6) + p.dataPagamento.slice(2, 4) : 'sim') : 'aberta') + '</label></td></tr>'
          );
        })
        .join('') +
      '</tbody></table></div>'
    );
  }

  GAH.blocoContrato = function (c, opcoesBloco) {
    opcoesBloco = opcoesBloco || {};
    const s = calc.resumoContrato(c);
    const cli = D.obter('clientes', c.clienteId);
    const drive = linkSeguro(c.linkDrive) || (cli && linkSeguro(cli.linkDrive));
    const percRec = s.venda ? Math.min(100, (s.recebido / s.venda) * 100) : 0;
    const percPag = s.compra ? Math.min(100, (s.pago / s.compra) * 100) : 0;
    const prazo = [c.vigenciaInicio || c.vigenciaFim ? 'Vigência ' + dataBR(c.vigenciaInicio) + ' a ' + dataBR(c.vigenciaFim) : '', c.dataEntrega ? 'Licença entregue em ' + dataBR(c.dataEntrega) : '', c.numeroContrato ? 'Contrato ' + esc(c.numeroContrato) : '', c.numeroEmpenho ? 'NE ' + esc(c.numeroEmpenho) : '']
      .filter(Boolean)
      .join(' · ');
    return (
      '<article class="contrato-bloco" id="contrato-' + esc(c.id) + '">' +
      '<div class="contrato-topo"><div>' +
      (opcoesBloco.mostrarOrgao ? '<div class="sub"><a href="#/clientes/' + esc(c.clienteId) + '">' + esc(nomeCliente(c.clienteId)) + '</a></div>' : '') +
      '<h3>' + esc(c.produto || 'Licença') + (c.quantidade ? ' <span class="texto-suave" style="font-size:.85rem;font-family:var(--fonte-texto)">· ' + esc(c.quantidade) + ' licença(s)</span>' : '') + '</h3>' +
      '<div class="sub">' + [esc(c.fornecedor), esc(c.modalidade)].filter(Boolean).join(' · ') + '</div>' +
      '<div class="sub">' + prazo + '</div>' +
      '</div><div class="acoes">' + seloVigencia(s) +
      (drive ? '<a class="botao secundario pequeno" href="' + esc(drive) + '" target="_blank" rel="noopener">Abrir no Drive</a>' : '') +
      (c.status !== 'cancelado' && !calc.renovacoes(D.lista('contratos'), calc.hoje()).porAnterior[c.id] ? '<button type="button" class="botao secundario pequeno" data-renovar-contrato="' + esc(c.id) + '">Renovar</button>' : '') +
      (c.status !== 'cancelado' && !calc.licencasEntregues(c, calc.hoje(), calc.renovacoes(D.lista('contratos'), calc.hoje())) ? '<button type="button" class="botao verde pequeno" data-marcar-entregue="' + esc(c.id) + '">Licenças entregues</button>' : '') +
      '<button type="button" class="botao secundario pequeno" data-editar-contrato="' + esc(c.id) + '">Editar</button></div></div>' +
      '<div class="lados">' +
      '<section class="lado"><h4>Recebimento do órgão <span class="selo info">' + nomeForma(c.venda && c.venda.forma) + '</span></h4>' +
      '<div class="mini-numeros"><div><span>Valor de venda</span><b>' + moeda(s.venda) + '</b></div><div><span>Recebido</span><b>' + moeda(s.recebido) + '</b></div><div><span>A receber</span><b>' + moeda(s.aReceber) + '</b></div></div>' +
      '<div class="progresso" title="' + Math.round(percRec) + '% recebido"><i style="width:' + percRec + '%"></i></div>' +
      '<div class="texto-suave" style="font-size:.85rem">' + s.parcelasRecebidas + ' de ' + s.totalParcelasVenda + ' parcela(s) recebida(s)' + (s.parcelasReceber ? ' · faltam ' + s.parcelasReceber : '') + (s.parcelasAtrasadas ? ' · <b class="negativo">' + s.parcelasAtrasadas + ' em atraso</b>' : '') + '</div>' +
      '<details data-chave="' + esc(c.id) + '-venda"><summary>Ver parcelas</summary>' + tabelaParcelas(c, 'venda') + '<p style="margin:8px 0 0"><button type="button" class="link-botao" data-editar-parcelas="' + esc(c.id) + '|venda">Editar valores, datas e NFs</button></p></details>' +
      '</section>' +
      '<section class="lado"><h4>Compra da licença <span class="selo info">' + nomeForma(c.compra && c.compra.forma) + '</span></h4>' +
      '<div class="mini-numeros"><div><span>Valor de compra</span><b>' + moeda(s.compra) + '</b></div><div><span>Pago</span><b>' + moeda(s.pago) + '</b></div><div><span>Falta pagar</span><b>' + moeda(s.aPagar) + '</b></div></div>' +
      '<div class="progresso" title="' + Math.round(percPag) + '% pago"><i style="width:' + percPag + '%;background:var(--navy-suave)"></i></div>' +
      '<div class="texto-suave" style="font-size:.85rem">' + s.parcelasPagas + ' de ' + s.totalParcelasCompra + ' parcela(s) paga(s)' + (s.parcelasPagar ? ' · faltam ' + s.parcelasPagar : '') + '</div>' +
      (GAH.textoMeioCompra(c.compra) ? '<div class="meio-compra">' + esc(GAH.textoMeioCompra(c.compra)) + '</div>' : '') +
      (c.compra && c.compra.porLicenca
        ? '<ul class="compras-licenca">' + GAH.comprasPorLicenca(c).map((x) =>
            '<li><b>' + esc([x.item.produto, x.item.fornecedor].filter(Boolean).join(' · ') || 'Licença') + '</b>' +
            '<span>' + esc([x.forma, x.meio].filter(Boolean).join(' · ')) + '</span>' +
            '<span>Compra ' + moeda(x.total) + ' · pago ' + moeda(x.pago) + ' · <span class="' + (x.aPagar > 0 ? 'negativo' : 'positivo') + '">falta ' + moeda(x.aPagar) + '</span></span></li>').join('') + '</ul>'
        : '') +
      '<details data-chave="' + esc(c.id) + '-compra"><summary>Ver parcelas</summary>' + tabelaParcelas(c, 'compra') + '<p style="margin:8px 0 0"><button type="button" class="link-botao" data-editar-parcelas="' + esc(c.id) + '|compra">Editar valores e datas</button></p></details>' +
      '</section></div>' +
      '<div class="resultado"><span>Imposto NF (' + (((c.venda && c.venda.parcelas) || []).some((p) => calc.aliquotaDaNF(c, p) !== calc.num(c.venda.aliquotaNF)) ? '% de cada NF' : calc.num(c.venda && c.venda.aliquotaNF).toLocaleString('pt-BR') + '%') + '): <b>' + moeda(s.impostoNF) + '</b></span>' +
      (s.impostoCompra ? '<span>Imposto compra (' + calc.num(c.compra.aliquotaCompra).toLocaleString('pt-BR') + '%): <b>' + moeda(s.impostoCompra) + '</b></span>' : '') +
      '<span>Lucro: <b class="' + (s.lucro >= 0 ? 'positivo' : 'negativo') + '">' + moeda(s.lucro) + '</b> (' + pct(s.margem) + ')</span>' +
      (c.observacoes ? '<span style="flex-basis:100%">Obs.: ' + esc(c.observacoes) + '</span>' : '') +
      '</div></article>'
    );
  };

  /* Ok de entrega das licenças: grava a data de hoje (ou a data de entrega já passada). Renovação passa a
     mostrar a nova vigência. */
  GAH.marcarEntregue = async function (id) {
    const c = D.obter('contratos', id);
    if (!c) return;
    const hoje = calc.hoje();
    await D.salvar('contratos', Object.assign({}, c, { licencasEntregues: true, dataEntrega: c.dataEntrega && c.dataEntrega <= hoje ? c.dataEntrega : hoje }));
    aviso('Entrega das licenças registrada');
  };

  /* Liga os botões de um bloco de contrato. */
  GAH.ligarContratos = function (raiz) {
    raiz.addEventListener('click', (e) => {
      const ed = e.target.closest('[data-editar-contrato]');
      if (ed) GAH.formContrato(D.obter('contratos', ed.dataset.editarContrato));
      const me = e.target.closest('[data-marcar-entregue]');
      if (me) { me.disabled = true; GAH.marcarEntregue(me.dataset.marcarEntregue); }
      const rn = e.target.closest('[data-renovar-contrato]');
      if (rn) GAH.renovarContrato(D.obter('contratos', rn.dataset.renovarContrato));
      const ep = e.target.closest('[data-editar-parcelas]');
      if (ep) {
        const [id, lado] = ep.dataset.editarParcelas.split('|');
        GAH.formParcelas(D.obter('contratos', id), lado);
      }
    });
    raiz.addEventListener('change', (e) => {
      const p = e.target.closest('[data-parcela]');
      if (p) {
        const [id, lado, i] = p.dataset.parcela.split('|');
        GAH.alternarParcela(id, lado, Number(i), p.checked);
      }
      const nf = e.target.closest('[data-nf-enviada]');
      if (nf) {
        const [id, i] = nf.dataset.nfEnviada.split('|');
        GAH.alternarNF(id, Number(i), nf.checked);
      }
    });
  };

  /* Meses (AAAA-MM de competência) com a DAS paga em Contabilidade: a DAS vence no mês seguinte ao das NFs,
     então vale a competência pelo vencimento, em qualquer cartão em que a guia estiver. */
  GAH.mesesDasPagos = function () {
    const meses = new Set();
    D.lista('contabilidade').filter((m) => /^\d{4}-\d{2}$/.test(m.id)).forEach((m) => (m.documentos || []).forEach((d) => {
      if (/^DAS/i.test(d.tipo || '') && d.pago) meses.add(calc.competenciaDaDas(d, m.id));
    }));
    return meses;
  };

  /* Despesas lançadas, sem as guias de DAS: o DAS já está contado nos Impostos (imposto da NF), então
     somá-lo também nas despesas contaria o mesmo gasto duas vezes. */
  GAH.despesasLancadas = function () {
    const das = new Set();
    D.lista('contabilidade').forEach((m) => (m.documentos || []).forEach((d) => { if (/^DAS/i.test(d.tipo || '')) das.add('guia-' + d.id); }));
    return D.lista('despesas').filter((d) => !das.has(d.id));
  };

  /* Despesas lançadas + custos fixos + mensalidades do contador, até o mês informado (AAAA-MM). */
  GAH.despesasCompletas = function (ateMes) {
    return GAH.despesasLancadas().concat(calc.custosNoPeriodo(D.lista('custos'), D.lista('contabilidade'), ateMes || calc.mesDe(calc.hoje())));
  };

  /* Visão financeira escolhida pelo usuário: 'total' (todos os contratos, inclusive renovações ainda não
     entregues) ou 'entregues' (só contratos com as licenças já entregues). Vale para o Início e Contratos.
     A escolha dura só até sair do sistema: cada acesso começa sempre em "Total" (veja GAH.visaoInicial). */
  const VISOES = ['gah-visao-financeira', 'gah-visao-previsao', 'gah-visao-fabricantes'];
  GAH.visaoInicial = function () {
    VISOES.forEach((k) => {
      try { sessionStorage.removeItem(k); } catch (e) { /* ignora */ }
      try { localStorage.removeItem(k); } catch (e) { /* ignora: escolha guardada por versões antigas */ }
    });
  };
  GAH.visaoFinanceira = function (nova) {
    if (nova) { try { sessionStorage.setItem('gah-visao-financeira', nova); } catch (e) { /* ignora */ } return nova; }
    try { return sessionStorage.getItem('gah-visao-financeira') === 'entregues' ? 'entregues' : 'total'; } catch (e) { return 'total'; }
  };
  /* Escolha própria de um quadro (ex.: 'previsao', 'fabricantes'). Enquanto o quadro não tiver escolha
     própria, segue a escolha geral acima. */
  GAH.visaoDoQuadro = function (quadro, nova) {
    const chave = 'gah-visao-' + quadro;
    if (nova) { try { sessionStorage.setItem(chave, nova); } catch (e) { /* ignora */ } return nova; }
    try { const v = sessionStorage.getItem(chave); if (v === 'entregues' || v === 'total') return v; } catch (e) { /* ignora */ }
    return GAH.visaoFinanceira();
  };
  GAH.contratosDaVisao = function (contratos, visao, hoje) {
    if (visao !== 'entregues') return contratos;
    const ren = calc.renovacoes(contratos, hoje);
    return contratos.filter((c) => calc.licencasEntregues(c, hoje, ren));
  };

  /* Grava a situação automática dos contratos (veja calc.situacaoAutomatica). Só com o banco todo carregado,
     para não encerrar um contrato antes de a renovação dele chegar. */
  let atualizandoSituacao = null;
  GAH.atualizarSituacaoContratos = function () {
    if (atualizandoSituacao) return atualizandoSituacao;
    if (D.erroBanco || !D.carregado()) return Promise.resolve();
    const mudam = calc.situacaoAutomatica(D.lista('contratos'), calc.hoje());
    if (!mudam.length) return Promise.resolve();
    atualizandoSituacao = Promise.all(mudam.map((c) => D.salvar('contratos', c)))
      .catch((e) => console.warn('Não foi possível atualizar a situação dos contratos', e))
      .finally(() => { atualizandoSituacao = null; });
    return atualizandoSituacao;
  };
  D.aoMudar(() => { if (usuarioAtual) setTimeout(GAH.atualizarSituacaoContratos, 0); });

  /* ---------- eventos automáticos (vencimentos, renovações, disputas) ---------- */
  GAH.eventosAutomaticos = function () {
    const ev = [];
    const ren = calc.renovacoes(D.lista('contratos'), calc.hoje());
    for (const c of D.lista('contratos')) {
      if (c.status === 'cancelado') continue;
      const orgao = nomeCliente(c.clienteId);
      // NF a emitir: no dia do faturamento de cada parcela de venda, até marcar a NF como enviada
      ((c.venda && c.venda.parcelas) || []).forEach((p, i, todas) => {
        if (p.faturamento && !p.nfEnviada && !p.pago) ev.push({ chave: 'faturar:' + c.id + ':' + i, data: p.faturamento, tipo: 'faturar', titulo: 'Emitir NF — ' + orgao, detalhe: [c.produto, todas.length > 1 ? 'parcela ' + (i + 1) + '/' + todas.length : '', moeda(p.valor)].filter(Boolean).join(' · '), link: '#/clientes/' + c.clienteId, valor: p.valor });
      });
      // parcelas a receber e parcelas da compra das licenças não entram na Agenda
      // já renovado: com as licenças novas entregues não há o que fazer; sem entregar, o aviso vira "entregar licenças"
      const renovacao = ren.porAnterior[c.id] && ren[ren.porAnterior[c.id]];
      if (c.vigenciaFim && c.status !== 'encerrado' && !(renovacao && !renovacao.pendente)) {
        ev.push(renovacao
          ? { chave: 'vigencia:' + c.id, data: c.vigenciaFim, tipo: 'renovacao', titulo: 'Entregar licenças da renovação — ' + orgao, detalhe: c.produto + ' · renovação já contratada, entregar até o fim da vigência atual', link: '#/contratos' }
          : { chave: 'vigencia:' + c.id, data: c.vigenciaFim, tipo: 'renovacao', titulo: 'Fim da vigência — ' + orgao, detalhe: c.produto + ' · hora de negociar a renovação', link: '#/clientes/' + c.clienteId });
      }
    }
    // despesas a pagar: avulsas, custos fixos, mensalidade do contador e guias da Contabilidade ainda não pagas,
    // no dia do vencimento (para não esquecer de pagar)
    const ateProximoMes = calc.mesDe(calc.addMeses(calc.mesDe(calc.hoje()) + '-01', 1));
    for (const k of calc.custosNoPeriodo(D.lista('custos'), D.lista('contabilidade'), ateProximoMes)) {
      if (!k.pago) ev.push({ chave: k.origem === 'custos' ? 'custo:' + k.custoId + ':' + k.mes : 'contador:' + k.mes, data: k.data, tipo: 'pagar', titulo: 'Pagar ' + moeda(k.valor) + ' — ' + k.descricao, detalhe: [k.categoria, GAH.textoCartao(k.cartao) || k.formaPagamento].filter(Boolean).join(' · '), link: '#/despesas', valor: k.valor });
    }
    // mensalidade do contador ainda não lançada (mês atual e próximo): vem do honorário e do dia de vencimento do escritório
    const escritorio = D.obter('contabilidade', 'escritorio') || {};
    if (calc.num(escritorio.honorario) > 0) {
      [calc.mesDe(calc.hoje()), ateProximoMes].forEach((mes) => {
        const ms = (D.obter('contabilidade', mes) || {}).mensalidade || {};
        if (ms.pago || ev.some((e) => e.chave === 'contador:' + mes)) return;
        const dia = String(Math.min(Number(escritorio.diaVencimento) || 10, 28)).padStart(2, '0');
        ev.push({ chave: 'contador:' + mes, data: mes + '-' + dia, tipo: 'pagar', titulo: 'Pagar ' + moeda(escritorio.honorario) + ' — Mensalidade do contador', detalhe: 'Contabilidade', link: '#/contabilidade', valor: escritorio.honorario });
      });
    }
    for (const d of GAH.despesasLancadas()) {
      // a guia lançada nas Despesas já entra abaixo, pela Contabilidade
      if (!d.pago && d.data && !String(d.id || '').startsWith('guia-')) ev.push({ chave: 'despesa:' + d.id, data: d.data, tipo: 'pagar', titulo: 'Pagar ' + moeda(d.valor) + ' — ' + (d.descricao || 'Despesa'), detalhe: [d.categoria, GAH.textoCartao(d.cartao) || d.formaPagamento].filter(Boolean).join(' · '), link: '#/despesas', valor: d.valor });
    }
    for (const m of D.lista('contabilidade')) {
      if (!/^\d{4}-\d{2}$/.test(m.id)) continue;
      for (const g of m.documentos || []) {
        if (!g.pago && g.vencimento && calc.num(g.valor) > 0) ev.push({ chave: 'guia:' + g.id, data: g.vencimento, tipo: 'pagar', titulo: 'Pagar ' + moeda(g.valor) + ' — ' + (g.tipo || 'Guia') + (g.descricao ? ' (' + g.descricao + ')' : ''), detalhe: 'Contabilidade · ' + mesBR(m.id), link: '#/contabilidade', valor: g.valor });
      }
    }
    for (const l of D.lista('licitacoes')) {
      if (l.dataDisputa && ['analise', 'proposta', 'disputa'].includes(l.status)) ev.push({ chave: 'disputa:' + l.id, data: l.dataDisputa, hora: l.horaDisputa, tipo: 'disputa', titulo: 'Disputa — ' + (l.orgao || 'licitação'), detalhe: [l.numeroEdital, l.portal].filter(Boolean).join(' · '), link: '#/licitacoes' });
    }
    return ev;
  };

  /* ---------- telas e navegação ---------- */
  const MENU = [
    ['inicio', 'Início'],
    ['clientes', 'Clientes'],
    ['contratos', 'Contratos'],
    ['despesas', 'Despesas'],
    ['contabilidade', 'Contabilidade'],
    ['licitacoes', 'Licitações'],
    ['agenda', 'Agenda'],
    ['bancos', 'Contas bancárias']
  ];
  let usuarioAtual = null;

  function topo() {
    return (
      '<header class="topo"><div class="topo-interno">' +
      '<a class="marca" href="#/inicio" aria-label="GAH Licita, ir para o início">' + LOGO + '</a>' +
      '<nav class="menu" id="menu">' + MENU.map(([id, nome]) => '<a href="#/' + id + '" data-menu="' + id + '">' + nome + '</a>').join('') + '</nav>' +
      '<div class="topo-usuario"><a class="botao-topo" href="#/relatorio" data-menu="relatorio">Relatório</a><a class="botao-topo" href="#/ajustes" data-menu="ajustes">Ajustes</a><button type="button" class="botao-topo" id="sair">Sair</button></div>' +
      '<button type="button" class="menu-abrir" id="menu-abrir" aria-label="Abrir menu" aria-expanded="false" aria-controls="menu"><span></span><span></span><span></span></button>' +
      '</div></header>'
    );
  }

  function telaLogin() {
    const app = document.getElementById('app');
    // novo acesso: Início, Contratos e quadros voltam a mostrar "Total"
    GAH.visaoInicial();
    // Tira a última tela do endereço: depois do login o sistema sempre abre no Início.
    if (location.hash) history.replaceState(null, '', location.pathname + location.search);
    telaAtual = '';
    if (GAH.google) GAH.google.preparar();
    document.body.className = 'tela-login';
    app.innerHTML =
      '<div class="login-centro"><div class="login-coluna"><div class="logo-caixa"><img class="logo-login" src="img/logo-gah.png?v=3" width="439" height="560" alt="GAH Licita"></div><form class="cartao-login" id="form-login" aria-label="Entrar no sistema" novalidate>' +
      (D.modoDemo() ? '<div class="nota-demo">Modo demonstração: os dados ficam só neste navegador. Digite qualquer e-mail e senha para entrar.</div>' : '') +
      '<div class="campo"><label for="login-email">E-mail</label><input id="login-email" type="email" autocomplete="username" required></div>' +
      '<div class="campo"><label for="login-senha">Senha</label><input id="login-senha" type="password" autocomplete="current-password" required></div>' +
      '<div class="erro" id="login-erro" role="alert"></div>' +
      '<button class="botao" type="submit" id="login-entrar">Entrar</button>' +
      '<div class="rodape-login"><button type="button" class="link-botao" id="esqueci">Esqueci minha senha</button></div>' +
      '</form></div></div>';
    const erro = document.getElementById('login-erro');
    document.getElementById('form-login').addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = document.getElementById('login-email').value.trim();
      const senha = document.getElementById('login-senha').value;
      if (!email || !senha) {
        erro.textContent = 'Preencha o e-mail e a senha.';
        return;
      }
      const btn = document.getElementById('login-entrar');
      btn.disabled = true;
      btn.textContent = 'Entrando…';
      erro.textContent = '';
      if (location.hash) history.replaceState(null, '', location.pathname + location.search);
      if (GAH.google) GAH.google.conectarNoLogin();
      try {
        const u = await D.entrar(email, senha);
        if (D.modoDemo()) iniciarSistema(u);
      } catch (err) {
        const codigo = err.code || '';
        erro.textContent = /invalid-credential|wrong-password|user-not-found|invalid-email/.test(codigo)
          ? 'E-mail ou senha incorretos.'
          : /too-many-requests/.test(codigo)
            ? 'Muitas tentativas. Aguarde alguns minutos e tente de novo.'
            : 'Não foi possível entrar: ' + (err.message || codigo);
        btn.disabled = false;
        btn.textContent = 'Entrar';
      }
    });
    document.getElementById('esqueci').addEventListener('click', async () => {
      const email = document.getElementById('login-email').value.trim();
      if (!email) {
        erro.textContent = 'Digite seu e-mail acima e clique de novo em "Esqueci minha senha".';
        return;
      }
      try {
        await D.recuperarSenha(email);
        erro.textContent = '';
        aviso('Enviamos um link para redefinir a senha em ' + email);
      } catch (err) {
        erro.textContent = err.message;
      }
    });
  }

  let telaAtual = '';
  function rota() {
    const partes = (location.hash || '#/inicio').replace(/^#\/?/, '').split('/');
    return { tela: GAH.telas[partes[0]] ? partes[0] : 'inicio', param: partes[1] ? decodeURIComponent(partes[1]) : '' };
  }

  function desenhar(manterRolagem) {
    if (!usuarioAtual) return;
    const { tela, param } = rota();
    const main = document.getElementById('conteudo');
    const y = window.scrollY;
    const abertos = [...main.querySelectorAll('details[open][data-chave]')].map((d) => d.dataset.chave);
    document.querySelectorAll('[data-menu]').forEach((a) => a.classList.toggle('ativo', a.dataset.menu === tela));
    // No Início a página anda de seção em seção (veja .secao-inicio no CSS)
    document.documentElement.classList.toggle('snap-inicio', tela === 'inicio');
    main.innerHTML = '';
    main.onclick = null;
    try {
      GAH.telas[tela](main, param);
    } catch (erro) {
      console.error(erro);
      main.innerHTML = '<div class="painel"><div class="vazio"><strong>Algo deu errado nesta tela.</strong>' + esc(erro.message) + '</div></div>';
    }
    if (manterRolagem) {
      main.querySelectorAll('details[data-chave]').forEach((d) => {
        if (abertos.includes(d.dataset.chave)) d.open = true;
      });
      window.scrollTo(0, y);
    } else window.scrollTo(0, 0);
    telaAtual = location.hash;
  }

  let agendado = null;
  function redesenharDepois() {
    clearTimeout(agendado);
    agendado = setTimeout(() => {
      const ativo = document.activeElement;
      if (ativo && ativo.closest && ativo.closest('#conteudo') && /INPUT|SELECT|TEXTAREA/.test(ativo.tagName) && ativo.type !== 'checkbox') return;
      desenhar(true);
    }, 60);
  }

  function iniciarSistema(usuario) {
    usuarioAtual = usuario;
    document.body.className = '';
    const app = document.getElementById('app');
    app.innerHTML =
      topo() +
      (D.modoDemo() ? '<div class="faixa-demo">Modo demonstração — os dados ficam salvos só neste navegador. Para usar com login de verdade, siga o LEIAME.md.</div>' : '') +
      '<main class="conteudo" id="conteudo"></main>';
    document.getElementById('sair').addEventListener('click', () => { if (GAH.google) GAH.google.esquecerToken(); D.sair(); });
    if (D.erroBanco) {
      const faixa = document.createElement('div');
      faixa.className = 'faixa-demo';
      faixa.style.background = 'var(--critico-fundo)';
      faixa.style.color = 'var(--critico)';
      faixa.textContent = D.erroBanco;
      app.querySelector('.topo').after(faixa);
    }
    const menu = document.getElementById('menu');
    const abrir = document.getElementById('menu-abrir');
    abrir.addEventListener('click', () => {
      const aberto = menu.classList.toggle('aberto');
      abrir.setAttribute('aria-expanded', String(aberto));
    });
    menu.addEventListener('click', () => {
      menu.classList.remove('aberto');
      abrir.setAttribute('aria-expanded', 'false');
    });
    desenhar(false);
    GAH.atualizarSituacaoContratos();
    if (GAH.google) GAH.google.aoEntrar();
  }

  /* Início: cada giro da roda do mouse leva à seção seguinte (ou anterior) inteira.
     Dentro de um quadro com rolagem própria (tabela, lista de contratos), rola o quadro enquanto der. */
  let fimAnimacao = 0;
  let ultimaRoda = 0;
  window.addEventListener('wheel', (e) => {
    const raiz = document.documentElement;
    if (!raiz.classList.contains('snap-inicio') || e.ctrlKey || !/mandatory/.test(getComputedStyle(raiz).scrollSnapType)) return;
    for (let el = e.target; el && el !== document.body; el = el.parentElement) {
      if (el.scrollHeight > el.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(el).overflowY) &&
        ((e.deltaY > 0 && el.scrollTop + el.clientHeight < el.scrollHeight - 1) || (e.deltaY < 0 && el.scrollTop > 0))) return;
    }
    e.preventDefault();
    const agora = Date.now();
    const continuacao = agora - ultimaRoda < 150; // touchpad manda vários eventos seguidos: conta como um só gesto
    ultimaRoda = agora;
    if (Math.abs(e.deltaY) < 2 || agora < fimAnimacao || continuacao) return;
    const alturaTopo = (document.querySelector('.topo') || {}).offsetHeight || 0;
    const posicoes = [...document.querySelectorAll('.secao-inicio')].map((s) => Math.round(s.getBoundingClientRect().top + window.scrollY - alturaTopo));
    if (!posicoes.length) return;
    let atual = 0;
    posicoes.forEach((y, i) => { if (Math.abs(y - window.scrollY) < Math.abs(posicoes[atual] - window.scrollY)) atual = i; });
    const destino = Math.max(0, Math.min(posicoes.length - 1, atual + (e.deltaY > 0 ? 1 : -1)));
    if (destino === atual) return;
    fimAnimacao = agora + 700;
    window.scrollTo({ top: posicoes[destino], behavior: 'smooth' });
  }, { passive: false });

  window.addEventListener('hashchange', () => {
    if (usuarioAtual && location.hash !== telaAtual) desenhar(false);
  });
  D.aoMudar(redesenharDepois);

  /* Números do site da empresa, os mesmos do mapa do Início: contratos fechados (todos, menos os cancelados),
     órgãos atendidos e estados atendidos (com contrato não cancelado), e a lista de órgãos da seção de clientes
     (nome, descrição e logo; veja site-clientes.js). Só grava quando algo muda. */
  let publicado = null;
  let esperaPublicar = null;
  D.aoMudar(() => {
    clearTimeout(esperaPublicar);
    esperaPublicar = setTimeout(() => {
      if (!usuarioAtual || D.erroBanco || !D.lista('contratos').length) return;
      const g = calc.resumoGeral(D.lista('contratos'), [], D.lista('clientes'), calc.hoje());
      const numeros = { contratosFechados: D.lista('contratos').filter((c) => c.status !== 'cancelado').length, orgaosAtendidos: g.orgaosAtendidos, estados: g.estados,
        clientes: GAH.site.listaPublica() };
      const chave = JSON.stringify(numeros);
      if (chave === publicado) return;
      D.publicarNumeros(Object.assign({ atualizadoEm: new Date().toISOString() }, numeros))
        .then(() => (publicado = chave))
        .catch((e) => console.warn('Não foi possível publicar o número de contratos no site', e));
    }, 3000);
  });

  /* tema escolhido em Ajustes */
  try {
    const tema = localStorage.getItem('gah-tema');
    if (tema === 'light' || tema === 'dark') document.documentElement.dataset.theme = tema;
  } catch (e) { /* ignora */ }

  async function iniciar() {
    const app = document.getElementById('app');
    document.body.className = 'tela-login';
    app.innerHTML = '<div class="carregando">Carregando…</div>';
    try {
      await D.iniciar();
    } catch (erro) {
      app.innerHTML = '<div class="carregando">Não foi possível conectar ao Firebase. Confira o arquivo js/config.js.<br><small>' + esc(erro.message) + '</small></div>';
      return;
    }
    // Saiu para outro site nesta aba e voltou (ou abriu o endereço de novo): pede o login outra vez.
    // Só atualizar a página (F5) mantém o login.
    let saiu = false;
    try {
      const nav = performance.getEntriesByType('navigation')[0];
      saiu = sessionStorage.getItem('gah-sair') === '1' || !nav || nav.type !== 'reload';
      sessionStorage.removeItem('gah-sair');
    } catch (e) { saiu = true; }
    if (saiu) {
      if (GAH.google) GAH.google.esquecerToken();
      await D.encerrarSessao().catch(() => {});
    }
    D.observarLogin((u) => {
      if (u) {
        if (!usuarioAtual) iniciarSistema(u);
      } else {
        usuarioAtual = null;
        telaLogin();
      }
    });
  }

  document.addEventListener('DOMContentLoaded', iniciar);

  /* Aviso de versão nova: versao.json muda a cada publicação. Se mudar com o sistema aberto, mostra uma faixa
     para atualizar (na tela de login atualiza sozinho, porque não há nada em edição). F5 mantém o login. */
  let versaoAberta = null;
  async function conferirVersao() {
    try {
      const r = await fetch('versao.json?t=' + Date.now(), { cache: 'no-store' });
      if (!r.ok) return;
      const v = (await r.json()).versao;
      if (!versaoAberta) { versaoAberta = v; return; }
      if (v === versaoAberta) return;
      if (!usuarioAtual) { location.reload(); return; }
      if (document.getElementById('faixa-versao')) return;
      const faixa = document.createElement('div');
      faixa.id = 'faixa-versao';
      faixa.className = 'faixa-versao';
      faixa.setAttribute('role', 'status');
      faixa.innerHTML = '<span>Há uma versão nova do sistema.</span><button type="button" class="botao pequeno">Atualizar agora</button><span class="texto-pequeno">Salve o que estiver editando antes.</span>';
      faixa.querySelector('button').addEventListener('click', () => location.reload());
      const topo = document.querySelector('.topo');
      if (topo) topo.after(faixa); else document.body.prepend(faixa);
    } catch (e) { /* sem internet: tenta de novo depois */ }
  }
  conferirVersao();
  setInterval(() => { if (!document.hidden) conferirVersao(); }, 3 * 60 * 1000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) conferirVersao(); });
  // Voltou com o botão "voltar" e o navegador restaurou a página da memória: também pede o login.
  window.addEventListener('pageshow', (e) => {
    if (!e.persisted) return;
    try { sessionStorage.setItem('gah-sair', '1'); } catch (err) { /* ignora */ }
    location.reload();
  });
})();
