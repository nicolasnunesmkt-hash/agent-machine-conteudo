#!/usr/bin/env node
// Ferramenta da rotina (repositório de conteúdo). Não publica nada: a publicação é feita e revalidada pelo repositório do código.
//   node ferramentas/estado.mjs            -> o que fazer hoje (post novo ou aprofundar), publicados, pautas, agentes
//   node ferramentas/estado.mjs --validar  -> valida os posts (os dos ramos claude/* + os da pasta posts/ deste clone)
// Antes: git fetch origin '+refs/heads/claude/*:refs/remotes/origin/claude/*'
import { readFileSync, readdirSync, mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { postsDosRamos } from './juntar.mjs';
import { validarTudo, hojeBR } from './validar.mjs';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const ler = (f) => JSON.parse(readFileSync(join(RAIZ, f), 'utf8'));
const fixos = ler('fixos.json'); const pautas = ler('pautas.json'); const agentes = ler('agentes.json');
const CORTE = '2026-12-08';
const hoje = hojeBR();

const posts = new Map();
for (const { post } of postsDosRamos(RAIZ)) if (post.slug) posts.set(post.slug, post);
for (const f of readdirSync(join(RAIZ, 'posts')).filter((x) => x.endsWith('.json'))) {
  const p = JSON.parse(readFileSync(join(RAIZ, 'posts', f), 'utf8')); posts.set(p.slug || f.replace(/\.json$/, ''), p);
}

const agenda = { posts: Object.fromEntries(Object.entries(fixos).map(([s, i]) => [s, i.data])), info: {} };
for (const [s, i] of Object.entries(fixos)) agenda.info[s] = { titulo: i.titulo, data: i.data, origem: 'fixo' };
for (const p of posts.values()) {
  if (p.aprofunda) { if (agenda.info[p.slug]) agenda.info[p.slug].origem = 'aprofundado'; }
  else if (p.slug && p.data) { agenda.posts[p.slug] = p.data; agenda.info[p.slug] = { titulo: p.titulo, data: p.data, origem: 'rotina' }; }
}

if (process.argv.includes('--validar')) {
  const d = mkdtempSync(join(tmpdir(), 'posts-'));
  for (const p of posts.values()) writeFileSync(join(d, `${p.slug}.json`), JSON.stringify(p));
  const r = validarTudo({ dirPosts: d, agenda, agentes, hoje });
  rmSync(d, { recursive: true, force: true });
  let falhou = false;
  for (const [f, { erros, avisos }] of Object.entries(r)) {
    console.log(`${erros.length ? 'ERRO' : 'ok  '} ${f}${erros.length ? '\n  - ' + erros.join('\n  - ') : ''}${avisos.length ? '\n  aviso: ' + avisos.join('; ') : ''}`);
    if (erros.length) falhou = true;
  }
  process.exit(falhou ? 1 : 0);
}

const novos = Object.values(agenda.info).filter((i) => i.origem === 'rotina').map((i) => i.data).sort();
const ultimo = novos.length ? novos[novos.length - 1] : CORTE;
const dias = Math.round((Date.parse(`${hoje}T12:00:00Z`) - Date.parse(`${ultimo}T12:00:00Z`)) / 86400000);
const pode = dias >= 2;
const publicados = Object.entries(agenda.posts).filter(([, d]) => d <= hoje).sort((a, b) => (a[1] < b[1] ? 1 : -1))
  .map(([s, d]) => ({ slug: s, titulo: agenda.info[s].titulo, data: d }));
console.log(JSON.stringify({
  hoje, pode_publicar_novo: pode, ultimo_post_novo: ultimo,
  motivo: pode ? 'ok' : `último post novo em ${ultimo}: hoje é dia de aprofundar um post curto`,
  publicados,
  aprofundar: Object.entries(fixos).filter(([s, i]) => agenda.info[s].origem === 'fixo' && !i.proprio)   // proprio: já escrito na versão longa no repo do código
    .sort((a, b) => (a[1].data < b[1].data ? -1 : 1))
    .map(([s, i]) => ({ slug: s, titulo: i.titulo, data: i.data, url: `https://agentmachine.com.br/conteudo/${s}` })),
  proximas_pautas: pautas.filter((p) => !agenda.posts[p.slug]).slice(0, 5),
  pautas_restantes: pautas.filter((p) => !agenda.posts[p.slug]).length,
  agentes,
}, null, 1));
