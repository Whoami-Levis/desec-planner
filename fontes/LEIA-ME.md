# Fontes do curso

Esta pasta guarda, só no seu computador, os arquivos oficiais do curso de onde saíram as fases e as aulas do planner. Eles são material do curso pago e não estão no repositório (o `.gitignore` ignora `.pdf`, `.ods` e `.xlsx` aqui).

| Arquivo | O que é | Para que serve |
|---|---|---|
| `Plano_de_estudos-NPP.pdf` | Plano de estudos oficial da Formação Pentest Profissional: 12 semanas, com módulos, laboratórios e conquistas | Foi lido à mão para montar `fases`, `labs` e `conquistas` em `data/planner.json` |
| `Cronograma_Detalhado_NPP_DESEC-Aulas_v4.ods` | Planilha com as aulas de cada módulo do curso e a duração de cada vídeo | É lida por `scripts/importar_npp.py`, que preenche as listas `aulas` em `data/planner.json` |

Você não precisa desses arquivos para usar o planner: as aulas já estão em `data/planner.json`. Eles só servem se sair uma versão nova da planilha. Se você é aluno, baixe-os da área do curso e coloque-os aqui com estes nomes.

## Atualizar as aulas a partir de uma planilha nova

```bash
python scripts/importar_npp.py --check --ods fontes/<planilha nova>.ods   # só compara, não grava
python scripts/importar_npp.py --ods fontes/<planilha nova>.ods           # grava as aulas em data/planner.json
python scripts/build.py                                                    # atualiza o painel e o Cofre
```

O importador troca só as listas `aulas` e confere as somas de cada bloco, de cada semana e do total com os números da própria planilha. Se algo não bater, ele para sem gravar.
