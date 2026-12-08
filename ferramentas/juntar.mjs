// Junta os posts da rotina que estão nos ramos claude/* do repositório de conteúdo (agent-machine-conteudo).
// Só lê arquivos posts/<slug>.json comuns (sem link simbólico, até 200 KB); nada do ramo é executado.
// Ordem: do ramo mais antigo ao mais novo; o mesmo slug num ramo mais novo substitui o anterior (ex.: aprofundar).
// Este arquivo existe nos dois repositórios: no do código (usado na publicação) e no de conteúdo (usado pela rotina).
import { execFileSync } from 'node:child_process';

const NOME = /^[a-z0-9]+(-[a-z0-9]+)*\.json$/;
const git = (repo, args, opts = {}) => execFileSync('git', ['-C', repo, ...args], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, ...opts });

export function postsDosRamos(repo, { prefixo = 'refs/remotes/origin/claude/', pasta = 'posts/' } = {}) {
  const refs = git(repo, ['for-each-ref', '--sort=committerdate', '--format=%(refname)', prefixo]).split('\n').filter(Boolean);
  const candidatos = [];
  for (const ref of refs) {
    const linhas = git(repo, ['ls-tree', '-r', '-l', ref, '--', pasta]).split('\n').filter(Boolean);
    for (const l of linhas) {
      const [meta, caminho] = l.split('\t');
      const [modo, tipo, obj, tamanho] = meta.trim().split(/\s+/);
      const nome = caminho.slice(pasta.length);
      if (modo !== '100644' || tipo !== 'blob' || !NOME.test(nome) || Number(tamanho) > 200000) continue;
      let post;
      try { post = JSON.parse(git(repo, ['cat-file', 'blob', obj])); } catch { continue; }
      if (!post || typeof post !== 'object' || Array.isArray(post)) continue;
      candidatos.push({ ref, nome, post });
    }
  }
  return candidatos;
}
