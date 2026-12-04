var NOTAS = [900, 700, 600, 200, 0, -900];
var MB_SISTEMA = 250;
var MB_LAUNCHER = 100;

var ram = 0;
var desempate = 'antigo';
var limites = [];
var processos = [];
var listas = {};
var historico = [];
var relogio = 0;

function numeroValido(valor) {
  return /^[0-9]{1,6}$/.test(valor) && Number(valor) > 0;
}

function iniciar(novaRam, critico, medio, alto, novoDesempate) {
  if (!numeroValido(novaRam)) {
    return 'A RAM precisa ser um número inteiro de 1 a 999999.';
  }
  if (!numeroValido(critico) || !numeroValido(medio) || !numeroValido(alto)) {
    return 'Os limites precisam ser números inteiros de 1 a 999999.';
  }

  novaRam = Number(novaRam);
  critico = Number(critico);
  medio = Number(medio);
  alto = Number(alto);

  if (critico >= medio || medio >= alto) {
    return 'Limites fora de ordem: o crítico deve ser menor que o médio, e o médio menor que o alto.';
  }

  var ramMinima = MB_SISTEMA + MB_LAUNCHER + alto;
  if (novaRam < ramMinima) {
    return 'RAM pequena demais: com esses limites, o mínimo é ' + ramMinima + ' MB.';
  }

  ram = novaRam;
  desempate = novoDesempate;
  limites = [
    { nome: 'Crítico', mb: critico, nota: 0 },
    { nome: 'Médio', mb: medio, nota: 200 },
    { nome: 'Alto', mb: alto, nota: 900 }
  ];
  processos = [
    { nome: 'Launcher', mb: MB_LAUNCHER, tipo: 'launcher', musica: false, nota: 600, ultimoUso: 0 },
    { nome: 'Sistema', mb: MB_SISTEMA, tipo: 'sistema', musica: false, nota: -900, ultimoUso: 0 }
  ];
  historico = [];
  relogio = 0;
  montarListas();
  return '';
}

function calcularLivre() {
  var usado = 0;
  for (var i = 0; i < processos.length; i++) {
    usado = usado + processos[i].mb;
  }
  return ram - usado;
}

function calcularNotas() {
  var achouTela = false;
  var achouAnterior = false;

  processos.sort(function (a, b) {
    return b.ultimoUso - a.ultimoUso;
  });

  for (var i = 0; i < processos.length; i++) {
    var p = processos[i];
    if (p.tipo === 'sistema') {
      p.nota = -900;
    } else if (p.tipo === 'launcher') {
      p.nota = 600;
    } else if (!achouTela) {
      p.nota = 0;
      achouTela = true;
    } else if (p.musica) {
      p.nota = 200;
    } else if (!achouAnterior) {
      p.nota = 700;
      achouAnterior = true;
    } else {
      p.nota = 900;
    }
  }
}

function montarListas() {
  listas = {};
  for (var i = 0; i < NOTAS.length; i++) {
    listas[NOTAS[i]] = [];
  }
  for (var j = 0; j < processos.length; j++) {
    listas[processos[j].nota].push(processos[j]);
  }
}

function buscarLimite(livre) {
  for (var i = 0; i < limites.length; i++) {
    if (livre < limites[i].mb) {
      return limites[i];
    }
  }
  return null;
}

function maisPesado(lista) {
  var escolhido = lista[0];
  for (var i = 1; i < lista.length; i++) {
    if (lista[i].mb > escolhido.mb) {
      escolhido = lista[i];
    }
  }
  return escolhido;
}

function escolherVitima(notaMinima) {
  for (var i = 0; i < NOTAS.length; i++) {
    var lista = listas[NOTAS[i]];
    if (NOTAS[i] < notaMinima) {
      return null;
    }
    if (lista.length > 0 && desempate === 'pesado') {
      return maisPesado(lista);
    }
    if (lista.length > 0) {
      return lista[lista.length - 1];
    }
  }
  return null;
}

function removerProcesso(processo) {
  processos.splice(processos.indexOf(processo), 1);
  montarListas();
}

function buscarProcesso(nome) {
  for (var i = 0; i < processos.length; i++) {
    if (processos[i].nome.toLowerCase() === nome.toLowerCase()) {
      return processos[i];
    }
  }
  return null;
}

function textoMemoria(livre) {
  if (livre < 0) {
    return 'Faltam ' + (-livre) + ' MB.';
  }
  return 'Memória livre: ' + livre + ' MB.';
}

function textoListas() {
  var partes = [];
  for (var i = 0; i < NOTAS.length; i++) {
    var lista = listas[NOTAS[i]];
    var nomes = [];
    for (var j = 0; j < lista.length; j++) {
      nomes.push(lista[j].nome);
    }
    if (nomes.length > 0) {
      partes.push('[' + NOTAS[i] + '] ' + nomes.join(' → '));
    }
  }
  return partes.join(' | ');
}

function textoEmpate(vitima) {
  if (listas[vitima.nota].length === 1) {
    return '';
  }
  if (desempate === 'pesado') {
    return ' Empate: saiu o mais pesado.';
  }
  return ' Empate: saiu o que está há mais tempo sem uso.';
}

function aplicarLmkd(novo, passos) {
  while (true) {
    var livre = calcularLivre();
    var limite = buscarLimite(livre);

    passos.push({ tipo: 'memoria', texto: textoMemoria(livre) });
    passos.push({ tipo: 'listas', texto: textoListas() });

    if (limite === null) {
      passos.push({ tipo: 'fim', texto: 'Acima de todos os limites. Ninguém precisa sair.' });
      return true;
    }

    passos.push({ tipo: 'limite', texto: 'Limite: abaixo de ' + limite.mb + ' MB. Nota mínima: ' + limite.nota + '.' });

    var vitima = escolherVitima(limite.nota);

    if (vitima === null) {
      passos.push({ tipo: 'fim', texto: 'Nenhum processo tem nota ' + limite.nota + ' ou maior. Ninguém sai.' });
      return true;
    }

    if (vitima === novo) {
      passos.push({ tipo: 'morte', texto: 'Só restou ' + novo.nome + '. Pedido negado: memória insuficiente.' });
      removerProcesso(novo);
      return false;
    }

    passos.push({ tipo: 'morte', texto: 'Encerrado: ' + vitima.nome + ' (nota ' + vitima.nota + '). Recupera ' + vitima.mb + ' MB.' + textoEmpate(vitima) });
    removerProcesso(vitima);
  }
}

function abrirApp(nome, mb, musica) {
  nome = nome.trim();

  if (nome === '' || nome.length > 20) {
    return 'O nome do app precisa ter de 1 a 20 caracteres.';
  }
  if (nome.toLowerCase() === 'sistema' || nome.toLowerCase() === 'launcher') {
    return 'Esse nome é reservado.';
  }
  if (buscarProcesso(nome) !== null) {
    return 'Já existe um app aberto com o nome ' + nome + '.';
  }
  if (!numeroValido(mb)) {
    return 'O tamanho precisa ser um número inteiro de 1 a 999999.';
  }

  relogio = relogio + 1;
  var novo = { nome: nome, mb: Number(mb), tipo: 'app', musica: musica, nota: 0, ultimoUso: relogio };
  var passos = [];

  processos.push(novo);
  calcularNotas();
  montarListas();

  var abriu = aplicarLmkd(novo, passos);

  calcularNotas();
  montarListas();

  var titulo = 'Abrir ' + novo.nome + ' (' + novo.mb + ' MB): ';
  if (abriu) {
    titulo = titulo + 'aberto';
  } else {
    titulo = titulo + 'pedido negado';
  }
  historico.unshift({ titulo: titulo, passos: passos });
  return '';
}

function usarApp(nome) {
  var app = buscarProcesso(nome);
  relogio = relogio + 1;
  app.ultimoUso = relogio;
  calcularNotas();
  montarListas();
  historico.unshift({
    titulo: 'Voltar para ' + app.nome,
    passos: [{ tipo: 'listas', texto: textoListas() }]
  });
}

function fecharApp(nome) {
  var app = buscarProcesso(nome);
  removerProcesso(app);
  calcularNotas();
  montarListas();
  historico.unshift({
    titulo: 'Fechar ' + app.nome + ' (libera ' + app.mb + ' MB)',
    passos: [{ tipo: 'listas', texto: textoListas() }]
  });
}
