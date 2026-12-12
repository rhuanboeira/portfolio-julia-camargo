// Verificações estáticas do portfólio: garante que o redesign preserva conteúdo,
// links comerciais, paleta e que todo arquivo referenciado existe.
// Rodar com: npm test
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const html = read('index.html');
const css = read('style.css');

const WHATSAPP = 'https://wa.me/5551985381021?text=Ol%C3%A1%20J%C3%BAlia!%20Vim%20pelo%20site%20e%20gostaria%20de%20um%20or%C3%A7amento.';
let checks = 0;
const ok = (cond, msg) => { assert.ok(cond, msg); checks++; };

/* Estrutura e navegação */
ok(html.includes('<html lang="pt-BR">'), 'idioma pt-BR');
for (const id of ['hero', 'sobre', 'trabalhos', 'servicos', 'branding', 'duvidas', 'contato', 'conteudo']) {
  ok(html.includes(`id="${id}"`), `seção #${id} existe`);
}
for (const [href, label] of [['#hero', 'Início'], ['#sobre', 'Sobre'], ['#trabalhos', 'Trabalhos'], ['#servicos', 'Serviços'], ['#duvidas', 'Dúvidas'], ['#contato', 'Contato']]) {
  ok(html.includes(`href="${href}">${label}</a>`), `menu: ${label}`);
}

/* Links comerciais preservados */
const waLinks = html.match(/https:\/\/wa\.me\/[^"]+/g) || [];
ok(waLinks.length >= 6, 'há CTAs de WhatsApp em todo o site');
ok(waLinks.every((u) => u === WHATSAPP), 'todos os links de WhatsApp usam o número e a mensagem originais');
ok(html.includes('https://www.youtube.com/shorts/ibt2fwM7358'), 'link original do vídeo no YouTube');
ok(html.includes('https://instagram.com/ju.producoes'), 'Instagram');
ok(html.includes('https://www.facebook.com/share/19XKj4xHpn/'), 'Facebook');
ok(!/autoplay/.test(html), 'nenhum vídeo com autoplay no HTML (o player só carrega ao clicar)');

/* Textos originais */
for (const text of [
  'VideoMaker, Storymaker <em>&amp;</em> Fotografia',
  'Porto Alegre e Região Metropolitana · RS',
  'Desde pequena, sempre tive um olhar diferente para fotos, vídeos e momentos que merecem ser registrados.',
  'Hoje, atuo como videomaker, storymaker e fotógrafa por smartphone',
  'Estou constantemente aprendendo e me aperfeiçoando em captação, fotografia e edição',
  'Festas e eventos', 'Negócios e marcas', 'Ensaios',
  'Cada orçamento é montado de acordo com o que você precisa',
  'Seu momento, <em>do seu jeito.</em>',
  'Por que registrar seu momento <em>comigo?</em>',
  'Conteúdo personalizado', 'Tudo produzido pelo smartphone', 'Criatividade em cada registro',
  'Atenção aos detalhes', 'Conteúdo pensado para você aproveitar',
  'Quais cidades você atende?', 'Como funciona o orçamento?',
  'Por que tudo é produzido pelo smartphone?', 'Você produz conteúdo para empresas?',
  'Vamos <em>conversar?</em>', 'Tudo começa com um “oi”.',
  '© 2026 Júlia Camargo. Todos os direitos reservados.',
]) {
  ok(html.includes(text), `texto preservado: ${text.slice(0, 50)}`);
}

/* SEO */
ok(html.includes('<link rel="canonical" href="https://portfolio-julia-camargo.vercel.app/">'), 'canonical');
ok(html.includes('"@type": "ProfessionalService"'), 'dados estruturados');
ok(html.includes('og:image" content="https://portfolio-julia-camargo.vercel.app/foto-inicial.jpeg"'), 'og:image');

/* Paleta original */
for (const hex of ['#F2F2F2', '#DDCDC2', '#F2E2DC', '#402E19', '#A67051']) {
  ok(css.includes(hex), `cor original ${hex}`);
}
ok(css.includes('prefers-reduced-motion: reduce'), 'respeita movimento reduzido');

/* Todo arquivo local referenciado existe */
const refs = new Set();
for (const m of html.matchAll(/(?:src|href)="([^"#:]+)"/g)) refs.add(m[1]);
for (const m of html.matchAll(/srcset="([^"]+)"/g)) m[1].split(',').forEach((s) => refs.add(s.trim().split(' ')[0]));
// Ignora comentários (ex.: bloco de fontes licenciadas ainda desativado).
const cssCode = css.replace(/\/\*[\s\S]*?\*\//g, '');
for (const m of cssCode.matchAll(/url\("?([^")]+)"?\)/g)) if (!m[1].startsWith('data:')) refs.add(m[1]);
for (const ref of refs) ok(fs.existsSync(path.join(root, ref.replace(/^\//, ''))), `arquivo existe: ${ref}`);

/* Imports dos módulos JS resolvem */
function checkModule(file) {
  const src = read(file);
  for (const m of src.matchAll(/from '(\.[^']+)'/g)) {
    const target = path.join(path.dirname(file), m[1]);
    ok(fs.existsSync(path.join(root, target)), `${file} importa ${m[1]}`);
  }
}
const jsFiles = [];
(function walk(dir) {
  for (const f of fs.readdirSync(path.join(root, dir))) {
    const p = path.join(dir, f);
    if (fs.statSync(path.join(root, p)).isDirectory()) walk(p);
    else if (p.endsWith('.js')) jsFiles.push(p);
  }
})('js');
jsFiles.forEach(checkModule);

console.log(`Portfólio OK: ${checks} verificações passaram.`);
