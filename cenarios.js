var APPS_BASE = [
  { nome: 'WhatsApp', mb: 120, musica: false },
  { nome: 'Instagram', mb: 150, musica: false },
  { nome: 'Spotify', mb: 80, musica: true },
  { nome: 'Chrome', mb: 130, musica: false },
  { nome: 'Câmera', mb: 60, musica: false }
];

var JOGO = { nome: 'Jogo', mb: 500, musica: false };
var EDITOR = { nome: 'Editor', mb: 900, musica: false };

var cenarios = {
  normal: { ram: 1000, desempate: 'antigo', apps: APPS_BASE },
  pesado: { ram: 1000, desempate: 'pesado', apps: APPS_BASE },
  ram900: { ram: 900, desempate: 'antigo', apps: APPS_BASE },
  jogo: { ram: 1000, desempate: 'antigo', apps: APPS_BASE.concat([JOGO]) },
  editor: { ram: 1000, desempate: 'antigo', apps: APPS_BASE.concat([JOGO, EDITOR]) }
};
