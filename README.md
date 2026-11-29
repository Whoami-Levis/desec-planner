# Planner Desec Pentest

Planner de estudos para a **Formação Pentest Profissional** da Desec Security. São duas peças que saem do mesmo arquivo de dados:

- **Painel no navegador** (`index.html`): você informa quando começa e quantas horas tem por semana, e ele calcula a data de término, distribui os módulos do curso por semana, acompanha o progresso e mostra o grafo do curso.
- **Cofre do Obsidian** (`Cofre/`): uma nota por módulo do curso, com as aulas em lista de tarefas e espaço para perguntas, comandos e dúvidas. Também tem fases, glossário, ferramentas, requisitos e rotina.

Não precisa de servidor, banco de dados, conta nem instalação. O painel é HTML, CSS e JavaScript puros. O gerador do Cofre usa Python 3 só com a biblioteca padrão.

> Projeto pessoal, sem vínculo com a Desec Security. Horas de estudo por módulo do curso, requisitos, glossário e lista de ferramentas são estimativas e escolhas do autor. Os arquivos oficiais do curso (PDF e planilha) não estão no repositório; veja [`fontes/LEIA-ME.md`](fontes/LEIA-ME.md).

| Módulos do curso | Fases (semanas do plano oficial) | Aulas | Vídeo | Termos do glossário | Ferramentas | Cenários de esforço |
|---|---|---|---|---|---|---|
| 45 | 12 | 546 itens, 518 vídeos | 67 h 17 min | 50 | 25 | 220 h · 301 h · 400 h |

---

## Começo rápido

1. **Baixe o projeto.** No GitHub, clique em *Code* e depois em *Download ZIP*, e descompacte. Ou, com o Git:

   ```bash
   git clone https://github.com/Whoami-Levis/planner-desec.git
   ```

2. **Abra o painel.** Dê dois cliques em `index.html`. Ele abre no navegador direto do arquivo, sem servidor. Se preferir um endereço local:

   ```bash
   python -m http.server      # no Linux e no macOS: python3 -m http.server
   ```

   Depois acesse <http://localhost:8000/>.

3. **Abra o Cofre no Obsidian.** Instale o [Obsidian](https://obsidian.md/download). Em *Abrir pasta como cofre*, escolha a pasta `Cofre` deste projeto. Comece pela nota `Desec/Início`.

Pronto. As notas do Cofre já vêm geradas e em branco. Você só precisa do Python se for mudar os dados (seção "Fazer o seu").

---

## O painel

No topo ficam os controles: início do curso, semanas de férias (0 a 12), horas por semana nas férias e depois (1 a 60) e o cenário de esforço (enxuto, realista ou profundo). Mudou um número, o plano inteiro se recalcula. "Voltar ao padrão" restaura os valores iniciais.

| Aba | O que tem |
|---|---|
| Plano | Status (antes do início, no ritmo, atrasado, adiantado, concluído), progresso em vídeo e em horas, os três cenários, fases com datas e exportação para o calendário (.ics) |
| Módulos | Os 45 módulos do curso por fase, com horas estimadas, aulas, filtro por fase e caixa de concluído |
| Cronograma | A distribuição semana a semana. Módulo do curso que não cabe numa semana continua na seguinte |
| Preparação | Conhecimentos prévios, hardware, sistema, máquinas virtuais, comandos de instalação do Kali e espaço em disco, com checklist |
| Método | Rotina da semana de férias e da semana normal, estrutura de cada sessão, o que fazer se atrasar ou adiantar e técnicas de estudo |
| Glossário | Termos e ferramentas, cada um ligado aos módulos do curso em que aparece, com busca |
| Grafo | Mapa de fases, módulos, termos e ferramentas. Clique num ponto para ver as conexões |
| Referências | Seus links de estudo por módulo do curso: criar, editar, excluir, buscar, exportar em Markdown para o Obsidian. Também tem o backup |
| Obsidian | Como abrir o Cofre e o que tem nele |

Atalhos: `Ctrl K` (ou `/`) abre a busca de abas e ações. O botão de sol e lua troca o tema claro e escuro.

### Calendário e alertas

Na aba Plano, **Exportar para o calendário (.ics)** baixa `planner-desec.ics` com: início do curso, fim previsto de cada fase ainda não concluída, término previsto, vencimento da VPN (data de ativação mais 365 dias) e avisos 30, 7 e 1 dia antes. Informe a data de ativação da VPN no campo da própria aba.

Importe o arquivo num calendário separado (por exemplo, "Planner Desec") e defina nele a notificação padrão por e-mail, porque alguns calendários ignoram lembretes de arquivo importado. Quando o plano mudar, exporte de novo: os eventos são atualizados, não duplicados. Uma fase concluída sai do arquivo, mas não some do calendário: apague-a lá.

### Onde o painel guarda seus dados

Tudo fica no `localStorage` do navegador, com o prefixo `desec.`:

| Chave | O que guarda |
|---|---|
| `desec.settings` | Início, semanas e horas, cenário e início da VPN |
| `desec.done` | Módulos do curso concluídos |
| `desec.lessons` | Aulas assistidas |
| `desec.checks` | Itens marcados na Preparação |
| `desec.refs` | Suas referências |

Isso tem consequências:

- Outro navegador, outro computador ou outro endereço (arquivo local ou `localhost`) começam do zero.
- Limpar os dados do navegador apaga o progresso.
- Para guardar ou levar o progresso, use **Baixar backup JSON** na aba Referências e, no outro lugar, **Importar backup JSON**. A importação restaura a configuração e soma o progresso ao que já existe: marca o que estiver marcado no backup, mas não desmarca nada. Referência com o mesmo endereço não é duplicada.

---

## O Cofre do Obsidian

```
Cofre/
  .obsidian/app.json        configuração mínima (links absolutos, atualização automática)
  Desec/
    Início.md               página inicial: fases, conquistas, módulos, glossário e ferramentas
    Módulos/                45 notas, uma por módulo do curso
    Fases/                  12 notas, uma por semana do plano oficial
    Glossário/              50 termos, cada um ligado aos módulos do curso
    Ferramentas/            25 ferramentas, cada uma ligada aos módulos do curso
    Requisitos.md           checklist de preparação
    Rotina.md               semana de férias, semana normal e estrutura da sessão
    00 Painel/              como abrir o painel
```

Cada nota de módulo do curso traz as propriedades `fase`, `semana_oficial`, `horas_estimadas`, `aulas`, `video_s` e `concluido`, as tags `desec/modulo` e `desec/fase-N`, as aulas como lista de tarefas com a duração, os laboratórios e conquistas da fase, e as seções *Perguntas para a próxima sessão*, *Comandos*, *Por que funcionou* e *Dúvidas*.

O Cofre usa só recursos nativos do Obsidian (links, propriedades, busca e grafo). Nenhum plugin é necessário.

### Onde escrever sem perder nada

O gerador (`scripts/build.py`) trata as notas de dois jeitos diferentes:

| Notas | O que o gerador faz | Pode anotar? |
|---|---|---|
| `Módulos/*.md` e `Requisitos.md` | Cria só se não existirem. Depois, preserva | **Sim** |
| Notas novas que você criar, com nomes que o gerador não usa | Nunca toca | **Sim** |
| `Início.md`, `Rotina.md`, `Fases/`, `Glossário/`, `Ferramentas/`, `00 Painel/` | Regrava a cada execução | **Não**: o texto some no próximo build |

Cuidados:

- `python scripts/build.py --force` recria também as notas de `Módulos/` e o `Requisitos.md`, **apagando suas anotações, sem cópia**. Antes de usar, copie a pasta `Cofre`.
- O progresso do painel e o do Cofre (`concluido: true` e as caixas marcadas) não se sincronizam. Escolha um dos dois como o oficial.
- Renomear um módulo do curso em `data/planner.json` cria uma nota nova em branco e deixa a antiga, com as anotações, solta na pasta. O gerador nunca apaga nem renomeia arquivo.

---

## Fazer o seu

Tudo sai de um arquivo: **`data/planner.json`**. Edite-o e rode o gerador na raiz do projeto:

```bash
python scripts/build.py           # no Linux e no macOS: python3 scripts/build.py
```

O gerador valida os dados antes de gravar qualquer coisa. Se algo estiver errado (fase inexistente, termo apontando para módulo do curso que não existe, campo faltando), ele lista todos os problemas e não grava nada. Se der certo, ele regrava `js/data.js` (o que o painel lê) e atualiza `Cofre/Desec/`.

Não edite `js/data.js` à mão: ele é regravado a cada build.

### O que tem em `data/planner.json`

| Chave | Conteúdo |
|---|---|
| `meta` | Título, descrição, autor, `repositorio`, `url` do painel publicado (vazio = uso local), data em que os dados foram conferidos e o registro `npp` das fontes oficiais |
| `fases` | `id`, `nome`, `curto` (rótulo do gráfico), `semana` do plano oficial e `labs` |
| `modulos` | `id` (m01 a m45), `fase`, `nome`, `horas` no cenário realista, `planilha` (bloco de origem) e `aulas` (`{"t": título, "s": segundos de vídeo}`) |
| `conquistas` | Conquistas do plano oficial e os módulos do curso de que dependem |
| `cenarios` | Enxuto, realista e profundo, com o total de horas |
| `requisitos` | Grupos do checklist de preparação |
| `rotina` | Semana de férias, semana normal e passos da sessão |
| `glossario` | `termo`, `def` e os `modulos` em que aparece |
| `ferramentas` | `nome`, `uso` e os `modulos` em que aparece |
| `referencias` | Links iniciais da aba Referências |

Ideias de personalização:

- **Horas por módulo do curso:** ajuste `horas` ao seu ritmo. O cenário realista é a soma delas.
- **Glossário e ferramentas:** acrescente os seus e ligue-os aos módulos do curso pelos ids (`"modulos": ["m12", "m13"]`). Eles aparecem no painel, no grafo e no Cofre.
- **Referências iniciais:** acrescente em `referencias`. Atenção: elas só entram no navegador na primeira vez que o painel é aberto. Depois disso, cadastre pela própria aba.
- **Datas padrão do painel:** ficam em `DEFAULTS`, no começo de `js/app.js` (início do curso e da VPN, semanas e horas).
- **Publicar o painel** (GitHub Pages, por exemplo): ponha o endereço em `meta.url` e rode o build. O link vai para a nota `00 Painel/Abrir o Painel`. Lembre que o progresso continua no navegador de cada pessoa, e não publique a pasta `Cofre` se ela tiver anotações pessoais.

Parte do conteúdo não está no JSON e é editada direto em `index.html`: tabela de hardware, comandos do Kali, "Se atrasar" e "Se adiantar" e técnicas de estudo. O espaço em disco é calculado em `js/app.js` (`renderDisk`).

---

## Estrutura do projeto

```
planner-desec/
  index.html                painel (uma página só)
  css/style.css             estilos do painel
  js/app.js                 lógica do painel: plano, abas, progresso, calendário, backup
  js/graph.js               grafo em SVG, sem biblioteca
  js/data.js                dados do painel (gerado, não editar)
  assets/base.css           sistema visual: cores, tipografia, componentes, tema claro e escuro
  assets/ui.js              comportamentos comuns: tema, avisos, busca (Ctrl K), animações
  assets/seccoala.svg       ícone
  data/planner.json         fonte única dos dados
  scripts/build.py          gera js/data.js e Cofre/Desec/
  scripts/importar_npp.py   importa as aulas da planilha oficial para data/planner.json
  fontes/LEIA-ME.md         onde ficam os arquivos oficiais do curso (não versionados)
  Cofre/                    cofre do Obsidian
```

No código, a biblioteca de `assets/ui.js` se chama `window.HubSec` e a chave do tema no navegador é `hub.theme`. São só nomes internos, herdados do projeto de onde este saiu.

---

## Requisitos

| Para | Precisa de |
|---|---|
| Usar o painel | Um navegador atual. Testado no Chrome. As fontes vêm do Google Fonts; sem internet, o navegador usa fontes do sistema |
| Usar o Cofre | Obsidian |
| Mudar os dados e regerar | Python 3, sem pacotes extras (testado com 3.12). No Windows o comando costuma ser `python` ou `py`; no Linux e no macOS, `python3` |

## Limitações conhecidas

- O cronograma não replaneja sozinho: ele usa a data de início e a configuração, não o que você já concluiu. O status compara as horas concluídas com as previstas até hoje.
- O progresso por horas é binário por módulo do curso: um módulo de 31 h conta zero até ser marcado como concluído.
- O painel foi pensado para tela de computador.

## Fontes

- Página oficial do curso: <https://desecsecurity.com/formacao> (conferida em 2026-11-25).
- Fases, laboratórios, conquistas e aulas: plano de estudos e planilha oficiais do curso (conferidos em 2026-11-26). Os arquivos não estão aqui; veja `fontes/LEIA-ME.md`.
- Técnicas de estudo: Dunlosky, J. et al. (2013). Improving Students' Learning With Effective Learning Techniques. *Psychological Science in the Public Interest*, 14(1), 4–58. <https://doi.org/10.1177/1529100612453266>
