const fs = require('fs');
const path = require('path');

const dir = process.cwd();

// 1. Processar arquivos HTML
const htmlFiles = fs.readdirSync(dir).filter(file => file.endsWith('.html'));

htmlFiles.forEach(file => {
  let content = fs.readFileSync(path.join(dir, file), 'utf-8');
  
  // Remove classes de delay
  content = content.replace(/ delay-1| delay-2| delay-3/g, '');
  
  // Substitui meta description
  content = content.replace(
    /<meta name="description" content="([^"]*)" \/>/,
    '<meta name="description" content="Portfólio de Álex Brandon: Videomaker, Fotógrafo documental e de eventos institucionais, mesclando comunicação visual e tecnologia. Atendimento em Petrolina-PE e região." />'
  );
  
  // Imagem preguiçosa para foto secundaria em #credenciais (index.html)
  if (file === 'index.html') {
    content = content.replace(
      /<img src="assets\/alex-profile\.png" alt="Retrato secundário de Álex Brandon" \/>/,
      '<img src="assets/alex-profile.png" alt="Retrato secundário de Álex Brandon" loading="lazy" />'
    );
  }
  
  fs.writeFileSync(path.join(dir, file), content);
});

// 2. Processar style.css
const cssPath = path.join(dir, 'style.css');
if (fs.existsSync(cssPath)) {
  let css = fs.readFileSync(cssPath, 'utf-8');
  
  // Adicionar seções e comentários formatados no inicio
  if (!css.includes('/* --- BASE --- */')) {
    css = css.replace(':root {', '/* --- BASE --- */\n:root {');
    css = css.replace('.section{', '/* --- LAYOUT BÁSICO --- */\n.section{');
    css = css.replace('.card{', '/* --- COMPONENTES --- */\n.card{');
    css = css.replace('.site-header{', '/* --- HEADER E NAVEGAÇÃO --- */\n.site-header{');
  }

  // Alterar cursor-glow para ter top 0 e left 0
  css = css.replace(
    /\.cursor-glow\{position:fixed;width:320px;height:320px;border-radius:50%;pointer-events:none;background:radial-gradient\(circle, rgba\(123,181,125,\.16\), rgba\(123,181,125,0\) 66\%\);filter:blur\(12px\);transform:translate\(-50%, -50%\);z-index:0;opacity:\.8\}/,
    '.cursor-glow{position:fixed;top:0;left:0;width:320px;height:320px;border-radius:50%;pointer-events:none;background:radial-gradient(circle, rgba(123,181,125,.16), rgba(123,181,125,0) 66%);filter:blur(12px);transform:translate(-50%, -50%);z-index:0;opacity:.8}'
  );
  
  // Remover os delays 
  css = css.replace(/\.delay-1\{[^\}]+\}\.delay-2\{[^\}]+\}\.delay-3\{[^\}]+\}\r?\n?/, '');
  
  // Atualizar intro-avatar e profile-photo
  css = css.replace(
    /\.intro-avatar img,\.profile-photo img\{width:100%;height:100%;object-fit:cover;object-position:center 12%;transform:scale\(1\.18\)\}/,
    '.intro-avatar img,.profile-photo img{width:100%;height:100%;object-fit:cover;object-position:center;display:block}'
  );
  
  // Remover o final de overrides rígidos
  const strictIndex = css.indexOf('/* STRICT 4');
  if (strictIndex !== -1) {
    css = css.substring(0, strictIndex).trim() + '\n';
  }
  
  fs.writeFileSync(cssPath, css);
}

// 3. Processar script.js
const jsPath = path.join(dir, 'script.js');
if (fs.existsSync(jsPath)) {
  let js = fs.readFileSync(jsPath, 'utf-8');
  
  // Substituir mousemove cursor-glow
  js = js.replace(
    /cursorGlow\.style\.left = `\$\{event\.clientX\}px`;\s*cursorGlow\.style\.top = `\$\{event\.clientY\}px`;/g,
    'cursorGlow.style.transform = `translate(${event.clientX}px, ${event.clientY}px) translate(-50%, -50%)`;'
  );
  
  // Modificar Intersection Observer com transitionDelay
  js = js.replace(
    /const revealObserver = new IntersectionObserver\(\(entries, observer\) => \{\s*entries\.forEach\(\(entry\) => \{\s*if \(\!entry\.isIntersecting\) return;\s*entry\.target\.classList\.add\('is-visible'\);\s*observer\.unobserve\(entry\.target\);\s*\}\);\s*\}, \{ threshold: 0\.14 \}\);/m,
    `const revealObserver = new IntersectionObserver((entries, observer) => {
  entries.forEach((entry, index) => {
    if (!entry.isIntersecting) return;
    entry.target.style.transitionDelay = \`\${index * 0.08}s\`;
    entry.target.classList.add('is-visible');
    observer.unobserve(entry.target);
  });
}, { threshold: 0.14 });`
  );

  // Mover lógica SVG para o final (extraindo do inicio)
  const svgMatch = js.match(/const svgPreview = \(\{[\s\S]*?\}\);\s*\};\s*\}\);/);
  if (svgMatch) {
    const svgCode = svgMatch[0];
    js = js.replace(svgCode, '');
    js += '\n\n/* --- SVG PREVIEW GENERATOR --- */\n' + svgCode + '\n';
  }

  // A função estática escapeXml também pode ir para o final junto com o gerador
  const escapeXmlMatch = js.match(/const escapeXml = \(value\) => String\(value\)[\s\S]*?\.replace\(\/'\/g, '\&apos;'\);/);
  if (escapeXmlMatch && svgMatch) {
      js = js.replace(escapeXmlMatch[0], '');
      js = js.replace('/* --- SVG PREVIEW GENERATOR --- */\n', '/* --- SVG PREVIEW GENERATOR --- */\n' + escapeXmlMatch[0] + '\n\n');
  }

  fs.writeFileSync(jsPath, js);
}
console.log('Done');
