var ESTADOS = {
  '900': 'em cache',
  '700': 'anterior',
  '600': 'launcher',
  '200': 'música',
  '0': 'na tela',
  '-900': 'sistema'
};

document.addEventListener('DOMContentLoaded', function () {
  ligarEventos();
  aplicarParametros();
});

function buscar(id) {
  return document.getElementById(id);
}

function criar(tag, classe, texto) {
  var elemento = document.createElement(tag);
  elemento.className = classe;
  elemento.textContent = texto;
  return elemento;
}

function ligarEventos() {
  buscar('formParametros').addEventListener('submit', function (evento) {
    evento.preventDefault();
    aplicarParametros();
  });

  buscar('formApp').addEventListener('submit', function (evento) {
    evento.preventDefault();
    abrirPeloFormulario();
  });

  var botoes = document.querySelectorAll('[data-cenario]');
  for (var i = 0; i < botoes.length; i++) {
    botoes[i].addEventListener('click', function () {
      rodarCenario(this.getAttribute('data-cenario'));
    });
  }
}

function aplicarParametros() {
  var erro = iniciar(
    buscar('ram').value.trim(),
    buscar('critico').value.trim(),
    buscar('medio').value.trim(),
    buscar('alto').value.trim(),
    buscar('desempate').value
  );
  buscar('erroParametros').textContent = erro;
  buscar('erroApp').textContent = '';
  desenharTudo();
}

function abrirPeloFormulario() {
  var erro = abrirApp(buscar('nome').value, buscar('tamanho').value.trim(), buscar('musica').checked);
  buscar('erroApp').textContent = erro;

  if (erro === '') {
    buscar('formApp').reset();
    buscar('nome').focus();
  }
  desenharTudo();
}

function rodarCenario(nome) {
  var cenario = cenarios[nome];
  buscar('ram').value = cenario.ram;
  buscar('critico').value = 72;
  buscar('medio').value = 108;
  buscar('alto').value = 144;
  buscar('desempate').value = cenario.desempate;
  aplicarParametros();

  for (var i = 0; i < cenario.apps.length; i++) {
    var app = cenario.apps[i];
    abrirApp(app.nome, String(app.mb), app.musica);
  }
  desenharTudo();
}

function desenharTudo() {
  desenharBarra();
  desenharListas();
  desenharLimites();
  desenharHistorico();
}

function desenharBarra() {
  var barra = buscar('barra');
  var livre = calcularLivre();
  barra.innerHTML = '';

  for (var i = processos.length - 1; i >= 0; i--) {
    var p = processos[i];
    var classe = 'pedaco';
    if (p.tipo === 'sistema') {
      classe = 'pedaco sistema';
    } else if (p.nota === 0) {
      classe = 'pedaco tela';
    }
    desenharPedaco(barra, classe, p.nome, p.mb);
  }

  if (livre > 0) {
    desenharPedaco(barra, 'pedaco livre', 'livre', livre);
  }

  buscar('resumoMemoria').textContent = 'Memória: ' + livre + ' MB livres de ' + ram + ' MB';
}

function desenharPedaco(barra, classe, nome, mb) {
  var pedaco = criar('div', classe, '');
  pedaco.style.flexGrow = mb;
  pedaco.appendChild(criar('span', '', nome));
  pedaco.appendChild(criar('strong', '', String(mb)));
  barra.appendChild(pedaco);
}

function desenharListas() {
  var area = buscar('listas');
  area.innerHTML = '';

  for (var i = 0; i < NOTAS.length; i++) {
    var lista = listas[NOTAS[i]];
    var linha = criar('div', 'lista', '');
    var rotulo = criar('div', 'rotulo', String(NOTAS[i]));
    rotulo.appendChild(criar('small', '', ESTADOS[NOTAS[i]]));
    linha.appendChild(rotulo);

    if (lista.length === 0) {
      linha.appendChild(criar('span', 'vazia', 'vazia'));
    }
    for (var j = 0; j < lista.length; j++) {
      linha.appendChild(criar('span', 'seta', '→'));
      linha.appendChild(desenharProcesso(lista[j]));
    }
    area.appendChild(linha);
  }
}

function desenharProcesso(processo) {
  var caixa = criar('div', 'processo', '');
  caixa.appendChild(criar('span', '', processo.nome + ' ' + processo.mb));

  if (processo.tipo === 'app' && processo.nota !== 0) {
    var botaoUsar = criar('button', 'mini', 'usar');
    botaoUsar.type = 'button';
    botaoUsar.addEventListener('click', function () {
      usarApp(processo.nome);
      desenharTudo();
    });
    caixa.appendChild(botaoUsar);
  }

  if (processo.tipo === 'app') {
    var botaoFechar = criar('button', 'mini', 'fechar');
    botaoFechar.type = 'button';
    botaoFechar.addEventListener('click', function () {
      fecharApp(processo.nome);
      desenharTudo();
    });
    caixa.appendChild(botaoFechar);
  }
  return caixa;
}

function desenharLimites() {
  var corpo = buscar('limites');
  var livre = calcularLivre();
  corpo.innerHTML = '';

  for (var i = limites.length - 1; i >= 0; i--) {
    var linha = document.createElement('tr');
    linha.appendChild(criar('td', '', limites[i].mb + ' MB'));
    linha.appendChild(criar('td', '', String(limites[i].nota)));
    if (livre < limites[i].mb) {
      linha.appendChild(criar('td', 'atingido', 'atingido'));
    } else {
      linha.appendChild(criar('td', '', 'ok'));
    }
    corpo.appendChild(linha);
  }
}

function desenharHistorico() {
  var area = buscar('historico');
  area.innerHTML = '';

  if (historico.length === 0) {
    area.appendChild(criar('p', 'vazia', 'Abra um aplicativo ou escolha um cenário pronto.'));
  }

  for (var i = 0; i < historico.length; i++) {
    var acao = historico[i];
    var bloco = criar('div', 'acao', '');
    bloco.appendChild(criar('h3', '', (historico.length - i) + '. ' + acao.titulo));

    for (var j = 0; j < acao.passos.length; j++) {
      bloco.appendChild(criar('p', acao.passos[j].tipo, acao.passos[j].texto));
    }
    area.appendChild(bloco);
  }
}
