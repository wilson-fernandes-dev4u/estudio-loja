/* Tamanhos das lojas, aparelhos, fundos, paletas e modelos prontos.
   Para mudar uma exigência da Apple/Google, mexa só aqui. */

const FORMATS = [
  // Apple: conferido em developer.apple.com (screenshot specifications), dez/2026
  { id: 'ios-medium', store: 'Apple', name: 'iPhone 6,3" (obrigatório)', w: 1206, h: 2622, max: 10, device: 'iphone17' },
  { id: 'ios-large', store: 'Apple', name: 'iPhone 6,9"', w: 1320, h: 2868, max: 10, device: 'iphone17' },
  { id: 'ios-65', store: 'Apple', name: 'iPhone 6,5"', w: 1284, h: 2778, max: 10, device: 'iphone13' },
  // iPhone Duo (dobrável): a Apple avisa que passa a exigir em apps feitos com o SDK do iOS 27.1, a partir de abril/2027
  { id: 'duo-in', store: 'Apple', name: 'iPhone Duo aberto', w: 2007, h: 2853, max: 10, device: 'duoopen' },
  { id: 'duo-inl', store: 'Apple', name: 'iPhone Duo aberto deitado', w: 2853, h: 2007, max: 10, device: 'duoopen', land: true },
  { id: 'duo-out', store: 'Apple', name: 'iPhone Duo fechado', w: 1398, h: 2034, max: 10, device: 'duoclosed' },
  { id: 'ipad-13', store: 'Apple', name: 'iPad 13"', w: 2064, h: 2752, max: 10, device: 'ipad' },
  { id: 'ipad-13l', store: 'Apple', name: 'iPad 13" deitado', w: 2752, h: 2064, max: 10, device: 'ipad', land: true },
  { id: 'mac', store: 'Apple', name: 'Mac', w: 2880, h: 1800, max: 10, device: 'macbook' },
  // Google: conferido em support.google.com/googleplay (preview assets), dez/2026
  { id: 'gp-phone', store: 'Google Play', name: 'Celular', w: 1080, h: 1920, max: 8, device: 'pixel' },
  { id: 'gp-tab7', store: 'Google Play', name: 'Tablet 7"', w: 1440, h: 2560, max: 8, device: 'androidtab' },
  { id: 'gp-tab10', store: 'Google Play', name: 'Tablet 10"', w: 1800, h: 3200, max: 8, device: 'androidtab' },
  { id: 'gp-chrome', store: 'Google Play', name: 'Chromebook', w: 2560, h: 1440, max: 8, device: 'notebook' },
  { id: 'gp-feature', store: 'Google Play', name: 'Imagem de destaque', w: 1024, h: 500, max: 1, device: 'pixel' },
  // Extras
  { id: 'web', store: 'Outros', name: 'PC / site (Full HD)', w: 1920, h: 1080, max: 10, device: 'browser' },
  { id: 'social', store: 'Outros', name: 'Post quadrado', w: 1080, h: 1080, max: 10, device: 'iphone17' },
  { id: 'story', store: 'Outros', name: 'Stories', w: 1080, h: 1920, max: 10, device: 'iphone17' },
];

/* aspect = largura/altura da tela. b = bordas [cima, direita, baixo, esquerda],
   r = raio externo, sr = raio da tela (tudo em fração da largura da tela). */
const DEVICES = {
  iphone17: { group: 'iPhone', name: 'iPhone 17 Pro', aspect: 1206 / 2622, b: [.035, .035, .035, .035], r: .17, sr: .14, feature: 'island' },
  duoopen: { group: 'iPhone', name: 'iPhone Duo aberto', aspect: 2007 / 2853, b: [.028, .028, .028, .028], r: .085, sr: .062, feature: 'fold' },
  duoclosed: { group: 'iPhone', name: 'iPhone Duo fechado', aspect: 1398 / 2034, b: [.035, .035, .035, .035], r: .13, sr: .1, feature: 'island', cut: .8 },
  iphone15: { group: 'iPhone', name: 'iPhone 15', aspect: 1179 / 2556, b: [.045, .045, .045, .045], r: .18, sr: .14, feature: 'island' },
  iphone13: { group: 'iPhone', name: 'iPhone 13', aspect: 1170 / 2532, b: [.045, .045, .045, .045], r: .17, sr: .125, feature: 'notch' },
  iphonese: { group: 'iPhone', name: 'iPhone SE', aspect: 750 / 1334, b: [.19, .055, .19, .055], r: .16, sr: .005, feature: 'home' },
  pixel: { group: 'Android', name: 'Google Pixel', aspect: 1080 / 2400, b: [.035, .035, .035, .035], r: .13, sr: .1, feature: 'punch' },
  galaxy: { group: 'Android', name: 'Samsung Galaxy', aspect: 1080 / 2340, b: [.022, .022, .022, .022], r: .09, sr: .07, feature: 'punch' },
  android: { group: 'Android', name: 'Android com bordas', aspect: 9 / 16, b: [.11, .04, .11, .04], r: .11, sr: .02, feature: 'speaker' },
  ipad: { group: 'Tablet', name: 'iPad Pro 13"', aspect: 3 / 4, b: [.042, .042, .042, .042], r: .075, sr: .035, feature: 'camera' },
  ipadhome: { group: 'Tablet', name: 'iPad com botão', aspect: 3 / 4, b: [.11, .045, .11, .045], r: .07, sr: .004, feature: 'home' },
  androidtab: { group: 'Tablet', name: 'Tablet Android', aspect: 10 / 16, b: [.045, .045, .045, .045], r: .07, sr: .03, feature: 'camera' },
  macbook: { group: 'Computador', name: 'MacBook', aspect: 16 / 10, b: [.022, .016, .032, .016], r: .028, sr: .008, feature: 'laptop', notch: true },
  notebook: { group: 'Computador', name: 'Notebook', aspect: 16 / 9, b: [.025, .018, .04, .018], r: .02, sr: .004, feature: 'laptop' },
  monitor: { group: 'Computador', name: 'PC com monitor', aspect: 16 / 9, b: [.018, .018, .05, .018], r: .018, sr: .002, feature: 'monitor' },
  browser: { group: 'Computador', name: 'Janela do navegador', aspect: 16 / 10, b: [.055, .002, .002, .002], r: .018, sr: 0, feature: 'browser' },
  none: { group: 'Sem moldura', name: 'Só a captura', aspect: null, b: [0, 0, 0, 0], r: .05, sr: .05, feature: 'none' },
};

const FRAME_COLORS = {
  preto: { body: '#141417', edge: '#4a4a52', name: 'Preto' },
  grafite: { body: '#3b3c42', edge: '#777982', name: 'Grafite' },
  prata: { body: '#d9dbe0', edge: '#f7f8fa', name: 'Prata' },
  branco: { body: '#f4f4f6', edge: '#c9cad1', name: 'Branco' },
  azul: { body: '#2f4668', edge: '#6b86ad', name: 'Azul' },
  dourado: { body: '#d8c3a0', edge: '#f1e2c6', name: 'Dourado' },
};

const BACKGROUNDS = {
  bolhas: 'Bolhas',
  losangos: 'Losangos com onda',
  curva: 'Cor chapada com curva',
  degrade: 'Degradê liso',
  ondas: 'Ondas em camadas',
  aneis: 'Anéis',
  pontos: 'Pontilhado',
  grade: 'Grade',
  diagonal: 'Diagonal',
  listras: 'Listras',
  manchas: 'Manchas de luz',
  confete: 'Confete',
  panorama: 'Fita contínua entre telas',
  esferas: 'Esferas 3D',
  aurora: 'Aurora',
  raios: 'Raios de sol',
  hexagonos: 'Colmeia',
  triangulos: 'Mosaico de triângulos',
  montanhas: 'Montanhas',
  topografia: 'Linhas topográficas',
  zigzag: 'Zigue-zague',
  arcos: 'Arcos geométricos',
  estrelas: 'Céu estrelado',
  retro: 'Retrô neon',
  papel: 'Papel recortado',
  vidro: 'Blocos de vidro',
  circuito: 'Circuito',
  cantos: 'Losangos nos cantos (como nos cards)',
  tricantos: 'Triângulos nos cantos',
  cacho: 'Cacho de losangos',
  tripadrao: 'Padrão de triângulos',
  imagem: 'Minha imagem',
};

// [cor 1, cor 2, destaque, texto]
const PALETTES = {
  'Azul kids': ['#5b6be3', '#3f8cf0', '#ffffff', '#ffffff'],
  'Roxo noite': ['#13111d', '#7a45e0', '#ffffff', '#ffffff'],
  'Lilás claro': ['#f6f4ff', '#7c3fe4', '#8b6cf0', '#1a1430'],
  'Rosa choque': ['#ff0558', '#000000', '#ffffff', '#ffffff'],
  'Oceano': ['#032b43', '#0a9396', '#94d2bd', '#ffffff'],
  'Pôr do sol': ['#ff6b35', '#c9184a', '#ffd166', '#ffffff'],
  'Floresta': ['#1b4332', '#40916c', '#d8f3dc', '#ffffff'],
  'Grafite': ['#121212', '#2b2d33', '#ff7a3d', '#ffffff'],
  'Menta': ['#e8fbf3', '#06d6a0', '#118ab2', '#073b4c'],
  'Areia': ['#fdf3e3', '#e07a5f', '#3d405b', '#2b2d42'],
  'Céu': ['#caf0f8', '#48cae4', '#0077b6', '#03045e'],
  'Vinho': ['#2d0a1b', '#800f2f', '#ffb3c1', '#ffffff'],
  'Amarelo': ['#ffd60a', '#ffaa00', '#001d3d', '#001d3d'],
  'Branco': ['#ffffff', '#eef1f6', '#4f6df5', '#111827'],
  'Azul royal': ['#3b6fd6', '#2a4fa0', '#3ee0a9', '#ffffff'],
  'Azul gelo': ['#f4f7fd', '#e6edfb', '#3b6fd6', '#14213d'],
};

const LAYOUTS = {
  topo: 'Texto em cima (centralizado)',
  topoesq: 'Texto em cima (à esquerda)',
  baixo: 'Texto embaixo',
  inteiro: 'Aparelho inteiro',
  inclinado: 'Aparelho inclinado',
  lado: 'Texto ao lado',
  cheio: 'Captura de ponta a ponta',
};

const FONTS = ['Outfit', 'Inter', 'Poppins', 'Montserrat', 'Open Sans', 'Sora', 'Bebas Neue', 'Playfair Display', 'Segoe UI', 'Georgia'];

const TEMPLATES = [
  { name: 'Cards azul', bg: 'cantos', palette: 'Azul royal', layout: 'topo', font: 'Inter' },
  { name: 'Cards claro', bg: 'cantos', palette: 'Azul gelo', layout: 'topoesq', font: 'Inter' },
  { name: 'Triângulos azul', bg: 'tricantos', palette: 'Azul royal', layout: 'topo', font: 'Outfit' },
  { name: 'Cacho noite', bg: 'cacho', palette: 'Roxo noite', layout: 'topoesq', font: 'Outfit' },
  { name: 'Triângulos claro', bg: 'tripadrao', palette: 'Lilás claro', layout: 'topo', font: 'Outfit' },
  { name: 'Bolhas azul', bg: 'bolhas', palette: 'Azul kids', layout: 'topo', font: 'Outfit' },
  { name: 'Losangos noite', bg: 'losangos', palette: 'Roxo noite', layout: 'topoesq', font: 'Outfit' },
  { name: 'Losangos claro', bg: 'losangos', palette: 'Lilás claro', layout: 'topoesq', font: 'Outfit' },
  { name: 'Curva rosa', bg: 'curva', palette: 'Rosa choque', layout: 'cheio', font: 'Open Sans' },
  { name: 'Ondas oceano', bg: 'ondas', palette: 'Oceano', layout: 'topo', font: 'Sora' },
  { name: 'Pôr do sol', bg: 'manchas', palette: 'Pôr do sol', layout: 'inclinado', font: 'Poppins' },
  { name: 'Anéis grafite', bg: 'aneis', palette: 'Grafite', layout: 'topo', font: 'Montserrat' },
  { name: 'Menta leve', bg: 'pontos', palette: 'Menta', layout: 'inteiro', font: 'Poppins' },
  { name: 'Diagonal areia', bg: 'diagonal', palette: 'Areia', layout: 'baixo', font: 'Playfair Display' },
  { name: 'Grade tech', bg: 'grade', palette: 'Grafite', layout: 'inclinado', font: 'Sora' },
  { name: 'Confete', bg: 'confete', palette: 'Amarelo', layout: 'topo', font: 'Poppins' },
  { name: 'Clean branco', bg: 'degrade', palette: 'Branco', layout: 'inteiro', font: 'Inter' },
  { name: 'Fita contínua', bg: 'panorama', palette: 'Roxo noite', layout: 'topo', font: 'Sora' },
  { name: 'Esferas 3D', bg: 'esferas', palette: 'Azul kids', layout: 'inclinado', font: 'Poppins' },
  { name: 'Aurora', bg: 'aurora', palette: 'Oceano', layout: 'topo', font: 'Outfit' },
  { name: 'Raios', bg: 'raios', palette: 'Amarelo', layout: 'inteiro', font: 'Bebas Neue' },
  { name: 'Colmeia', bg: 'hexagonos', palette: 'Grafite', layout: 'topoesq', font: 'Montserrat' },
  { name: 'Mosaico', bg: 'triangulos', palette: 'Vinho', layout: 'topo', font: 'Outfit' },
  { name: 'Montanhas', bg: 'montanhas', palette: 'Céu', layout: 'topo', font: 'Poppins' },
  { name: 'Retrô neon', bg: 'retro', palette: 'Roxo noite', layout: 'inteiro', font: 'Sora' },
  { name: 'Papel menta', bg: 'papel', palette: 'Menta', layout: 'baixo', font: 'Poppins' },
  { name: 'Noite estrelada', bg: 'estrelas', palette: 'Roxo noite', layout: 'inclinado', font: 'Outfit' },
  { name: 'Vidro', bg: 'vidro', palette: 'Pôr do sol', layout: 'topo', font: 'Inter' },
  { name: 'Arcos areia', bg: 'arcos', palette: 'Areia', layout: 'inteiro', font: 'Playfair Display' },
];

const SHAPES = {
  circulo: 'Círculo', anel: 'Anel', quadrado: 'Quadrado', losango: 'Losango',
  triangulo: 'Triângulo', suave: 'Losango arredondado', trisuave: 'Triângulo arredondado', pilula: 'Pílula', estrela: 'Estrela', mancha: 'Mancha', brilho: 'Brilho',
};
