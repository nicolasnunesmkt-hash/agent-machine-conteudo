#!/usr/bin/env node
// Valida os posts da rotina (pagina-venda/conteudo/*.json). Roda na rotina antes de enviar e no GitHub Actions antes de publicar.
// Uso: node servidor/scripts/validar-posts.mjs   (depois de python3 pagina-venda/conteudo.py, que gera agenda.json e pautas.json)
// Sai com código 1 se algum post tiver erro. Regra de ritmo: posts novos com pelo menos 2 dias entre um e outro (dia sim, dia não).
import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const CORTE = '2026-12-08'; // último post da agenda fixa (conteudo.py)

export const textoPuro = (html) => String(html).replace(/<pre[\s\S]*?<\/pre>/g, (m) => ' ' + m.replace(/<[^>]+>/g, ' ') + ' ').replace(/<[^>]+>/g, ' ').replace(/&[a-z#0-9]+;/gi, ' ').replace(/\s+/g, ' ').trim();
// ── validação do que a rotina envia
const TAGS_OK = new Set(['p', 'h2', 'h3', 'ul', 'ol', 'li', 'strong', 'em', 'a', 'blockquote', 'table', 'thead', 'tbody', 'tr', 'th', 'td', 'code', 'pre', 'br']);
const PROIBIDAS = ['revolucion', 'incrível', 'incrivel', 'explodir', 'segredo', 'garantido', 'garantia de resultado', 'mágica', 'magica',
  'fórmula', 'hack', 'renda extra', 'dinheiro fácil', 'fique rico', 'game changer', 'disruptiv', 'potencializ', 'alavanc', 'turbin',
  'piloto automático', 'nossos clientes', 'no mundo de hoje', 'cada vez mais'];
const MIN_PALAVRAS = 1500;
const MAX_PALAVRAS = 3200;

export const contarPalavras = (html) => (textoPuro(html).match(/[\p{L}\p{N}]+/gu) || []).length;

export function validar(post, { slugsAgentes, slugsPosts }) {
  const erros = [];
  const avisos = [];
  const s = (v) => (typeof v === 'string' ? v.trim() : '');
  const slug = s(post.slug);
  const titulo = s(post.titulo);
  const descricao = s(post.descricao);
  const resposta = s(post.resposta);
  const html = s(post.html);

  if (!/^[a-z0-9]+(-[a-z0-9]+){1,12}$/.test(slug) || slug.length > 90) erros.push('slug inválido (minúsculas, números e hífen, 2 a 13 palavras)');
  if (titulo.length < 20 || titulo.length > 65) erros.push(`título com ${titulo.length} caracteres (20 a 65)`);
  else if (titulo.length > 60) avisos.push('título acima de 60 caracteres');
  if (descricao.length < 110 || descricao.length > 165) erros.push(`descrição com ${descricao.length} caracteres (110 a 165)`);
  if (resposta.length < 150 || resposta.length > 420) erros.push(`resposta com ${resposta.length} caracteres (150 a 420)`);

  // campos de texto puro: sem < nem > (vão para atributo, JSON-LD e sitemap)
  const textos = [titulo, descricao, resposta, s(post.keyword_principal), ...(Array.isArray(post.keywords) ? post.keywords : []).map(String),
    ...(Array.isArray(post.fontes) ? post.fontes.map((f) => String(f?.titulo ?? '')) : [])];
  if (textos.some((t) => /[<>]/.test(t))) erros.push('campo de texto com < ou > (título, descrição, resposta, palavras-chave e fontes são texto puro)');
  if (post.atualizado !== undefined && !/^\d{4}-\d{2}-\d{2}$/.test(String(post.atualizado))) erros.push('atualizado deve ser AAAA-MM-DD');
  const conhecidos = new Set(['slug', 'data', 'aprofunda', 'atualizado', 'titulo', 'descricao', 'resposta', 'html', 'keyword_principal', 'keywords', 'fontes', 'revisao']);
  const sobrando = Object.keys(post).filter((k) => !conhecidos.has(k) && k !== 'simular');
  if (sobrando.length) erros.push(`campo desconhecido: ${sobrando.join(', ')}`);
  const tudo = [titulo, descricao, resposta, html].join('\n');
  if (/[—–]/.test(tudo)) erros.push('tem travessão ou meia-risca');
  if (/\p{Extended_Pictographic}/u.test(tudo)) erros.push('tem emoji');
  const baixo = tudo.toLowerCase();
  const achadas = PROIBIDAS.filter((w) => baixo.includes(w));
  if (achadas.length) erros.push(`palavras proibidas: ${achadas.join(', ')}`);
  const precos = (tudo.match(/R\$\s?[\d.,]+/g) || []).filter((v) => !/^R\$\s?147(,00)?$/.test(v.replace(/[.,]$/, '')));
  if (precos.length) erros.push(`preço não permitido (só R$ 147): ${[...new Set(precos)].join(', ')}`);

  // HTML: só tags simples, sem atributos além de href
  for (const m of html.matchAll(/<\/?([a-zA-Z0-9]+)([^>]*)>/g)) {
    const tag = m[1].toLowerCase();
    if (!TAGS_OK.has(tag)) { erros.push(`tag não permitida: <${tag}>`); break; }
    const attrs = m[2].trim().replace(/\/$/, '').trim();
    if (attrs && !(tag === 'a' && /^href="[^"<>]+"$/.test(attrs))) { erros.push(`atributo não permitido em <${tag}>: ${attrs.slice(0, 60)}`); break; }
  }
  if (/<h1/i.test(html)) erros.push('o HTML não deve ter H1');

  const palavras = contarPalavras(html);
  if (palavras < MIN_PALAVRAS) erros.push(`texto com ${palavras} palavras (mínimo ${MIN_PALAVRAS})`);
  if (palavras > MAX_PALAVRAS) erros.push(`texto com ${palavras} palavras (máximo ${MAX_PALAVRAS})`);

  const h2 = [...html.matchAll(/<h2>([\s\S]*?)<\/h2>/g)].map((m) => textoPuro(m[1]));
  if (h2.length < 6) erros.push(`só ${h2.length} H2 (mínimo 6, contando "Perguntas frequentes")`);
  const iFaq = html.indexOf('<h2>Perguntas frequentes</h2>');
  if (iFaq < 0) erros.push('falta o H2 exatamente "Perguntas frequentes"');
  else {
    const depois = html.slice(iFaq);
    const prox = depois.indexOf('<h2>', 5);
    const bloco = prox > 0 ? depois.slice(0, prox) : depois;
    const n = (bloco.match(/<h3>/g) || []).length;
    if (n < 3 || n > 6) erros.push(`"Perguntas frequentes" com ${n} perguntas (3 a 5)`);
  }
  if (!/<pre>|<table>|<ol>/.test(html)) erros.push('falta bloco copiável (<pre>), tabela ou passo a passo numerado');

  // links
  const hrefs = [...html.matchAll(/<a href="([^"]+)">/g)].map((m) => m[1]);
  const internos = hrefs.filter((h) => h.startsWith('/'));
  const internoRuim = internos.filter((h) => !/^\/((agentes|conteudo)(\/[a-z0-9-]+)?)?$/.test(h));
  if (internoRuim.length) erros.push(`link interno inválido (use /, /agentes/<slug> ou /conteudo/<slug>): ${internoRuim[0]}`);
  const externos = hrefs.filter((h) => /^https?:/.test(h));
  const outros = hrefs.filter((h) => !h.startsWith('/') && !/^https?:/.test(h));
  if (outros.length) erros.push(`link inválido: ${outros[0]}`);
  const agLinks = internos.filter((h) => /^\/agentes\/[a-z-]+$/.test(h));
  if (!agLinks.length) erros.push('falta link para a página de um agente (/agentes/<slug>)');
  for (const h of agLinks) if (!slugsAgentes.has(h.split('/')[2])) erros.push(`agente não existe: ${h}`);
  const postLinks = internos.filter((h) => /^\/conteudo\/[a-z0-9-]+$/.test(h));
  if (!postLinks.length) erros.push('falta link para outro post (/conteudo/<slug>)');
  for (const h of postLinks) if (!slugsPosts.has(h.split('/')[2])) erros.push(`post não publicado: ${h}`);
  if (!internos.includes('/')) erros.push('falta link para a página principal (/)');
  if (externos.some((h) => /agentmachine\.com\.br/.test(h))) erros.push('link do próprio site deve ser relativo (/agentes/..., /conteudo/...)');
  if (externos.some((h) => /nicolasnunes\.com\.br|nicolasnuunes\.com\.br/.test(h))) erros.push('o site do Agent Machine é independente: sem link para nicolasnunes.com.br no texto');

  // fontes
  const fontes = Array.isArray(post.fontes) ? post.fontes : [];
  if (fontes.length < 2) erros.push('mínimo 2 fontes');
  for (const f of fontes) {
    if (!f || typeof f.titulo !== 'string' || !/^https:\/\/[^\s"<>]+$/.test(f.url || '') || !/^\d{4}-\d{2}-\d{2}$/.test(f.acessado_em || '')) {
      erros.push('fonte sem titulo, url https ou acessado_em (AAAA-MM-DD)');
      break;
    }
  }
  const urlsFontes = new Set(fontes.map((f) => f && f.url));
  const semFonte = externos.filter((h) => !urlsFontes.has(h));
  if (semFonte.length) erros.push(`link externo fora das fontes: ${semFonte.slice(0, 3).join(', ')}`);

  const keywords = Array.isArray(post.keywords) ? post.keywords.filter((k) => typeof k === 'string' && k.trim()).map((k) => k.trim().slice(0, 80)) : [];
  if (keywords.length < 3 || keywords.length > 8) erros.push('keywords: 3 a 8');
  const kp = s(post.keyword_principal);
  if (!kp) erros.push('falta keyword_principal');
  else if (!titulo.toLowerCase().includes(kp.toLowerCase().split(' ')[0])) avisos.push('a palavra-chave principal não aparece no título');
  if (kp && !resposta.toLowerCase().includes(kp.toLowerCase())) avisos.push('a palavra-chave principal não aparece na resposta');
  const revisao = Array.isArray(post.revisao) ? post.revisao.filter((r) => typeof r === 'string').slice(0, 30) : [];
  if (revisao.length < 3) erros.push('falta o registro da revisão (campo revisao, lista de frases do que foi conferido)');

  return {
    erros, avisos,
    limpo: { slug, titulo, descricao, resposta, html, palavras, keyword_principal: kp, keywords, revisao,
      fontes: fontes.map((f) => ({ titulo: String(f.titulo).slice(0, 200), url: f.url, acessado_em: f.acessado_em })),
      agente: agLinks[0] ? agLinks[0].split('/')[2] : null },
  };
}


export function hojeBR(agora = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(agora);
}
const dias = (a, b) => Math.round((Date.parse(`${b}T12:00:00Z`) - Date.parse(`${a}T12:00:00Z`)) / 86400000);

// valida todos os arquivos; devolve { [arquivo]: {erros, avisos} }
export function validarTudo({ dirPosts, agenda, agentes, hoje = hojeBR() }) {
  const arquivos = readdirSync(dirPosts).filter((f) => f.endsWith('.json')).sort();
  const posts = arquivos.map((f) => ({ f, p: JSON.parse(readFileSync(join(dirPosts, f), 'utf8')) }));
  const datas = agenda.posts; // slug -> data (fixos + rotina)
  const slugsAgentes = new Set(agentes.map((a) => a.slug));
  const out = {};
  for (const { f, p } of posts) {
    const data = p.aprofunda ? datas[p.slug] : p.data;
    const publicadosAteData = new Set(Object.entries(datas).filter(([s, d]) => s !== p.slug && d <= (data || hoje)).map(([s]) => s));
    const r = validar(p, { slugsAgentes, slugsPosts: publicadosAteData });
    if (f !== `${p.slug}.json`) r.erros.push(`o arquivo deve se chamar ${p.slug}.json`);
    if (p.aprofunda) {
      if (agenda.info?.[p.slug]?.origem === 'rotina') r.erros.push('aprofunda: só para posts fixos antigos');
    } else {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(p.data || '')) r.erros.push('falta data (AAAA-MM-DD, hoje)');
      else if (p.data > hoje) r.erros.push(`data no futuro: ${p.data}`);
      else if (p.data <= CORTE) r.erros.push(`data antes do fim da agenda fixa (${CORTE})`);
    }
    out[f] = r;
  }
  // ritmo: datas dos posts novos, em ordem, com 2 dias ou mais entre si (contando o último fixo)
  const novos = posts.filter(({ p }) => !p.aprofunda && p.data).sort((a, b) => (a.p.data < b.p.data ? -1 : 1));
  let anterior = CORTE;
  for (const { f, p } of novos) {
    if (dias(anterior, p.data) < 2) out[f].erros.push(`ritmo: ${p.data} fica a menos de 2 dias do post anterior (${anterior}); hoje é dia de aprofundar`);
    anterior = p.data;
  }
  return out;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const agenda = JSON.parse(readFileSync(join(RAIZ, 'servidor/agenda/agenda.json'), 'utf8'));
  const { agentes } = JSON.parse(readFileSync(join(RAIZ, 'servidor/agenda/pautas.json'), 'utf8'));
  const res = validarTudo({ dirPosts: join(RAIZ, 'pagina-venda/conteudo'), agenda, agentes });
  let falhou = false;
  for (const [f, { erros, avisos }] of Object.entries(res)) {
    console.log(`${erros.length ? 'ERRO' : 'ok  '} ${f}${erros.length ? '\n  - ' + erros.join('\n  - ') : ''}${avisos.length ? '\n  aviso: ' + avisos.join('; ') : ''}`);
    if (erros.length) falhou = true;
  }
  if (!Object.keys(res).length) console.log('nenhum post da rotina ainda');
  process.exit(falhou ? 1 : 0);
}
