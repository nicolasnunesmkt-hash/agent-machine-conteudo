# Guia do conteúdo do Agent Machine (agentmachine.com.br/conteudo)

Este guia é a regra. Vence qualquer outra instrução sobre conteúdo. Leia inteiro antes de escrever.

## 1. Para que serve o blog

Fazer quem procura no Google, no ChatGPT, no Gemini ou no Perplexity uma resposta sobre usar IA no trabalho da empresa encontrar a resposta aqui, sair com algo que aplica hoje e entender por que o Agent Machine faz isso melhor que uma conversa comum com IA.

O post ensina de verdade. Uma pessoa que nunca vai comprar precisa sair dele com um molde, um pedido pronto, um checklist ou um critério de decisão. A venda vem da confiança, não de empurrão.

## 2. Para quem escrevemos

Dono de empresa de serviço, agência, consultoria, autônomo e profissional liberal (advogado, contador, arquiteto, consultor, designer, gestor de tráfego). Pessoa ocupada, que faz várias funções, já testou ChatGPT e achou o resultado genérico. Não é programador.

Nunca use exemplo de lanchonete, restaurante ou loja de varejo. Os exemplos são de quem vende serviço.

## 3. Fontes de fato (nada inventado)

- **Fatos do Agent Machine:** só os de https://agentmachine.com.br/llms-full.txt, da página principal e das páginas /agentes/<slug>. Leia o llms-full.txt antes de escrever. Se um fato não está lá, ele não existe.
- **Fatos de ferramentas** (Claude, Claude Code, Obsidian, ChatGPT, Google etc.): só da página oficial da empresa, com a data de acesso de hoje.
- **Lei, saúde e dinheiro:** só fonte oficial (órgão, conselho, lei publicada), com data. Se não achar, não afirme.
- **Estatística:** só de pesquisa primária com autor e ano. Sem fonte boa, escreva sem número.
- **Proibido:** depoimento, cliente, caso, resultado, número de vendas, tempo economizado ou porcentagem que não esteja numa fonte acima. Nada de "nossos clientes", "empresas que usam relatam". Exemplos ilustrativos são permitidos se ditos como exemplo ("imagine uma consultoria que...").
- **Preço:** o único preço que pode aparecer é R$ 147 (pagamento único do Agent Machine). Preço de ferramenta de terceiros não se escreve: aponte para a página oficial.
- **O "base" da pauta**, quando existe, já foi aprovado: pode usar.

## 4. Voz

- Direta, calma, sem hype. Frases curtas. Leitor tratado por "você". O blog fala como a equipe do Agent Machine; o autor é Nicolas Nunes.
- Zero travessão (—) e zero meia-risca (–). Use vírgula, ponto ou dois-pontos.
- Zero emoji.
- Sem citar concorrente por nome para falar mal. Comparar com "uma conversa comum com IA" é permitido.
- Sem promessa de renda, de mais clientes ou de resultado garantido. O ganho que se vende é tempo de começar do zero, entrega com o jeito da empresa e conferência antes de chegar ao dono.
- Nunca diga que a IA faz sozinha: nada é publicado, enviado ou gasto sem aprovação do dono.
- Palavras proibidas: revolucionar, revolucionário, incrível, explodir, segredo, garantido, garantia de resultado, mágica, fórmula, hack, renda extra, dinheiro fácil, fique rico, game changer, disruptivo, potencializar, alavancar, turbinar, no piloto automático.

## 5. Estrutura obrigatória (AEO e SEO)

1. **Título** até 60 caracteres (máximo 65), com a palavra-chave no começo. Promete o que o leitor leva, não um dado.
2. **Resposta** (campo `resposta`): 2 a 3 frases, 150 a 400 caracteres, que respondem a pergunta do título sozinhas. É o que as IAs citam. Escreva como definição ou resposta direta, com a palavra-chave.
3. **Abertura** (primeiros 2 parágrafos do HTML): a situação que o leitor vive, concreta. Sem "no mundo de hoje".
4. **De 5 a 8 seções H2**, cada uma com um exemplo, um passo que se aplica ou um molde. Use H3 dentro quando ajudar.
5. **Pelo menos um bloco copiável**: um pedido pronto para colar na IA, um molde, um checklist ou uma tabela. Pedido pronto vai em `<pre><code>`.
6. **Uma tabela** quando houver comparação ou etapas (`<table><thead>...`).
7. **Seção "Como o Agent Machine faz isso"** (H2 com esse sentido, nome livre): no máximo 20% do texto. Diga qual agente faz, o que ele lê na memória, o que entrega e que o Revisor confere antes. Link para a página do agente (/agentes/<slug>) e para a página principal (/).
8. **H2 exatamente "Perguntas frequentes"** com 3 a 5 H3 (perguntas reais de quem busca) e resposta curta em parágrafo.
9. Sem H1 no HTML (o título já vira H1).

## 6. Tamanho e profundidade

- 1.500 a 2.800 palavras no HTML. Menos que 1.500 é recusado pelo servidor.
- Profundidade é exemplo, não enrolação. Cada parágrafo precisa ensinar, mostrar ou decidir algo. Se uma frase pode sair sem perda, tire.
- O grátis não entrega o pago: ensine o porquê e o passo, com exemplo. Não reproduza o texto interno dos agentes nem os modelos do produto.

## 7. Links

- **Internos (mínimo 3):** pelo menos 1 para /agentes/<slug> do agente da pauta, 1 para outro post de /conteudo/ e 1 para a página principal (/). Use caminho relativo (/agentes/copy). Âncora descritiva, nunca "clique aqui".
- **Externos:** todo link externo do texto precisa estar em `fontes`. Mínimo 2 fontes, cada uma com titulo, url (https) e acessado_em (AAAA-MM-DD).
- Não linke para nicolasnunes.com.br no corpo: o site do Agent Machine é independente.

## 8. HTML permitido

p, h2, h3, ul, ol, li, strong, em, a, blockquote, table, thead, tbody, tr, th, td, code, pre, br. Nada de script, style, iframe, img, atributos on*, class ou style.

## 9. Método de produção (como os agentes do Agent Machine trabalham)

Siga esta ordem, como a equipe do produto faz:

1. **Pesquisador:** leia a pauta, o llms-full.txt e as fontes oficiais. Liste os fatos que vai usar com a origem de cada um. Fato sem origem não entra.
2. **Estrategista:** defina a intenção de quem busca a palavra-chave (o que essa pessoa quer resolver agora) e o que ela precisa levar do post. Confira os títulos já publicados e não repita a mesma busca.
3. **Conteúdo:** escreva três versões do título, de tipos diferentes (o erro que custa algo, a lista com número, a afirmação que contraria o senso comum), escolha uma e escreva. Exemplo concreto em toda seção.
4. **Revisor:** antes de publicar, confira item por item:
   - cada nome, número, preço, data e link contra a fonte;
   - zero travessão, zero emoji, nenhuma palavra proibida;
   - nada de caso, cliente ou resultado inventado;
   - a resposta responde sozinha à pergunta do título;
   - existe bloco copiável, tabela (se couber), "Perguntas frequentes" com 3 a 5 perguntas;
   - a seção do Agent Machine tem no máximo 20% e diz que nada sai sem aprovação;
   - nenhuma abertura, estrutura ou exemplo repete um post já publicado.
   Registre o que conferiu no campo `revisao` (lista curta de frases).

## 10. Aprofundar posts curtos

Nos dias em que o servidor não aceita post novo, a tarefa é reescrever um post curto da lista `aprofundar` na versão longa, com o mesmo slug, mantendo o que já foi dito (os fatos são aprovados) e seguindo todo este guia. No JSON: `"aprofunda": true` e `"atualizado"` com a data de hoje, sem `data`.
