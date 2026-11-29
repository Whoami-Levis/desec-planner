"""Gera o painel e a pasta do cofre a partir de data/planner.json.

Uso:  python scripts/build.py [--url https://endereco-do-seu-painel/] [--force]

Saídas:
  js/data.js     dados do painel (window.PLANNER), cópia de data/planner.json
  Cofre/Desec/   notas do Obsidian

Notas de módulo do curso e o checklist de Requisitos são criados uma vez só, porque recebem
anotações e marcações. As demais notas são recriadas a cada execução. --force recria tudo.
Os dados são validados antes de qualquer gravação. Arquivo com o mesmo conteúdo não é regravado.
O gerador nunca apaga nem renomeia arquivo.

As aulas de cada módulo do curso vêm da planilha oficial, por scripts/importar_npp.py.
"""
import argparse
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "data" / "planner.json"
FOLDER = "Desec"
VAULT = ROOT / "Cofre" / FOLDER


def fname(text):
    text = text.replace(":", " -").replace("/", "-").replace("\\", "-")
    text = re.sub(r'[*?"<>|#^\[\]]', "", text)
    return re.sub(r"\s+", " ", text).strip()


def num(x):
    return f"{x:g}".replace(".", ",")


def horas(h):
    return f"{num(h)} h"


def duracao(s):
    """Duração de vídeo: '7 min 29 s' abaixo de uma hora, '1 h 05 min' acima."""
    if s >= 3600:
        return f"{s // 3600} h {s % 3600 // 60:02d} min"
    if s >= 60:
        return f"{s // 60} min {s % 60:02d} s"
    return f"{s} s"


def md_texto(t):
    """Título de aula como texto comum do Obsidian (sem virar link, tag ou código)."""
    return re.sub(r"([\\`*#\[\]<>])", r"\\\1", t)


def links(content):
    # Links a partir da raiz do Cofre, para não colidir com outras notas que você criar
    return content.replace("[[", f"[[{FOLDER}/")


def write(path, content, keep_existing=False):
    if keep_existing and path.exists():
        return False
    data = links(content).rstrip() + "\n"
    try:
        if path.exists() and path.read_text(encoding="utf-8") == data:
            return False
    except (OSError, UnicodeDecodeError):
        pass
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(data, encoding="utf-8", newline="\n")
    return True


def yaml_list(items):
    return "[" + ", ".join(items) + "]"


class Ctx:
    """Índices e nomes de nota calculados uma vez a partir dos dados."""

    def __init__(self, d):
        self.d = d
        self.fases = {f["id"]: f for f in d["fases"]}
        self.fase_num = {f["id"]: i + 1 for i, f in enumerate(d["fases"])}
        self.mods = {m["id"]: m for m in d["modulos"]}
        self.mods_da_fase = {f["id"]: [m for m in d["modulos"] if m["fase"] == f["id"]] for f in d["fases"]}
        self.termos, self.ferr = {}, {}
        for t in d["glossario"]:
            for mid in t["modulos"]:
                self.termos.setdefault(mid, []).append(t["termo"])
        for f in d["ferramentas"]:
            for mid in f["modulos"]:
                self.ferr.setdefault(mid, []).append(f["nome"])

    def fase_note(self, f):
        return f"Fase {self.fase_num[f['id']]} - {fname(f['nome'])}"

    def mod_note(self, m):
        return f"{m['id'][1:]} - {fname(m['nome'])}"

    def mod_link(self, mid):
        m = self.mods[mid]
        return f"[[Módulos/{self.mod_note(m)}|{m['nome']}]]"

    def fases_de(self, mids):
        """Números das fases dos módulos do curso, em ordem, sem repetir."""
        return sorted({self.fase_num[self.mods[mid]["fase"]] for mid in mids})

    def conquistas_da_fase(self, fid):
        ms = {m["id"] for m in self.mods_da_fase[fid]}
        return [c for c in self.d.get("conquistas", []) if ms & set(c["modulos"])]


def video(ms):
    aulas = [a for m in ms for a in m["aulas"]]
    return len(aulas), sum(1 for a in aulas if a["s"] > 0), sum(a["s"] for a in aulas)


def lista_e(xs):
    xs = [str(x) for x in xs]
    return xs[0] if len(xs) == 1 else ", ".join(xs[:-1]) + " e " + xs[-1]


def bloco_labs_conquistas(c, f, nivel="##"):
    """Laboratórios e conquistas de uma fase, como o plano oficial lista."""
    labs = "\n".join(f"- {md_texto(x)}" for x in f["labs"]) or "O plano oficial não lista laboratório prático para esta semana."
    linhas = []
    n = c.fase_num[f["id"]]
    todos = {m["id"] for m in c.d["modulos"]}
    for q in c.conquistas_da_fase(f["id"]):
        outras = [k for k in c.fases_de(q["modulos"]) if k != n]
        if set(q["modulos"]) == todos:
            resto = " Exige todos os módulos do curso."
        elif len(outras) > 3:
            resto = f" Depende também de módulos do curso de outras {len(outras)} fases."
        elif outras:
            resto = f" Depende também de módulos do curso da{'s' if len(outras) > 1 else ''} fase{'s' if len(outras) > 1 else ''} {lista_e(outras)}."
        else:
            resto = ""
        linhas.append(f"- **{md_texto(q['nome'])}** ({q['quando']}): {len(q['modulos'])} módulo{'s' if len(q['modulos']) > 1 else ''} do curso.{resto}")
    conq = "\n".join(linhas) or "Nenhuma conquista do plano oficial depende desta fase."
    return f"{nivel} Laboratórios práticos\n\n{labs}\n\n{nivel} Conquistas\n\n{conq}"


def nota_modulo(c, m):
    """Molde da nota de módulo do curso (gerada uma vez)."""
    f = c.fases[m["fase"]]
    n = c.fase_num[f["id"]]
    termos = ", ".join(f"[[Glossário/{fname(t)}|{t}]]" for t in c.termos.get(m["id"], [])) or "Nenhum ainda."
    ferr = ", ".join(f"[[Ferramentas/{fname(t)}|{t}]]" for t in c.ferr.get(m["id"], [])) or "Nenhuma ainda."
    itens, vids, seg = video([m])
    if itens:
        aulas = "\n".join(f"- [ ] {md_texto(a['t'])} · {duracao(a['s']) if a['s'] else 'sem vídeo'}" for a in m["aulas"])
        fato = (f"Na planilha oficial (bloco {m['planilha']}): {itens} {'itens' if itens > 1 else 'item'}, "
                f"{vids} {'vídeos' if vids != 1 else 'vídeo'}, {duracao(seg)} de vídeo.")
    else:
        aulas = "A planilha oficial não lista aulas para este módulo do curso."
        fato = "A planilha oficial não lista aulas para este módulo do curso."
    return f"""---
tipo: modulo
id: {m['id']}
fase: "[[Fases/{c.fase_note(f)}]]"
semana_oficial: {f['semana']}
horas_estimadas: {m['horas']:g}
video_s: {seg}
aulas: {itens}
concluido: false
tags: {yaml_list(['desec/modulo', f'desec/fase-{n}'])}
---
# {m['nome']}

Fase {n}: [[Fases/{c.fase_note(f)}|{f['nome']}]], semana {f['semana']:02d} do plano oficial.

{fato} Estimativa de estudo: {horas(m['horas'])} no cenário realista, com aula, lab e anotação.

**Termos:** {termos}
**Ferramentas:** {ferr}

## Aulas

{aulas}

## Na fase {n}

{bloco_labs_conquistas(c, f, '###')}

## Perguntas para a próxima sessão

- [ ]
- [ ]
- [ ]

## Comandos

```bash

```

## Por que funcionou

## Dúvidas
"""


def render_vault(d, url):
    """Tudo o que o gerador grava no Cofre: lista de (caminho relativo, conteúdo, gerado_uma_vez)."""
    c = Ctx(d)
    out = []

    # Módulos do curso (criados uma vez)
    for m in d["modulos"]:
        out.append((f"Módulos/{c.mod_note(m)}.md", nota_modulo(c, m), True))

    # Fases (uma por semana do plano oficial)
    for f in d["fases"]:
        ms = c.mods_da_fase[f["id"]]
        tot = sum(m["horas"] for m in ms)
        itens, vids, seg = video(ms)
        def linha(m):
            i, v, s = video([m])
            vid = f"{duracao(s)} de vídeo" if i else "sem aulas na planilha"
            return f"- {c.mod_link(m['id'])} · {vid} · {horas(m['horas'])} de estudo"
        linhas = "\n".join(linha(m) for m in ms) or "Nenhum módulo do curso nesta fase."
        body = f"""---
tipo: fase
ordem: {c.fase_num[f['id']]}
semana_oficial: {f['semana']}
tags: [desec/fase]
---
# Fase {c.fase_num[f['id']]}: {f['nome']}

Semana {f['semana']:02d} do plano oficial. {len(ms)} {'módulos' if len(ms) != 1 else 'módulo'} do curso, {itens} itens e {vids} vídeos ({duracao(seg)} de vídeo, da planilha oficial). Estimativa de estudo: cerca de {horas(tot)} no cenário realista.

## Módulos do curso

{linhas}

{bloco_labs_conquistas(c, f)}
"""
        out.append((f"Fases/{c.fase_note(f)}.md", body, False))

    # Glossário
    for t in d["glossario"]:
        linhas = "\n".join(f"- {c.mod_link(mid)}" for mid in t["modulos"])
        body = f"""---
tipo: termo
tags: [desec/termo]
---
# {t['termo']}

{t['def']}

## Módulos

{linhas}
"""
        out.append((f"Glossário/{fname(t['termo'])}.md", body, False))

    # Ferramentas
    for fe in d["ferramentas"]:
        linhas = "\n".join(f"- {c.mod_link(mid)}" for mid in fe["modulos"])
        body = f"""---
tipo: ferramenta
tags: [desec/ferramenta]
---
# {fe['nome']}

{fe['uso']}

## Módulos

{linhas}
"""
        out.append((f"Ferramentas/{fname(fe['nome'])}.md", body, False))

    # Requisitos (criado uma vez, recebe marcações)
    blocos = []
    for g in d["requisitos"]:
        itens = "\n".join(
            f"- [ ] {('**' + i['rotulo'] + ':** ') if i.get('rotulo') else ''}{i['texto']}" for i in g["itens"]
        )
        blocos.append(f"## {g['nome']}\n\n{itens}")
    body = "---\ntipo: checklist\ntags: [desec/requisitos]\n---\n# Requisitos\n\n" + "\n\n".join(blocos)
    out.append(("Requisitos.md", body, True))

    # Rotina
    r = d["rotina"]
    def semana(s):
        linhas = "\n".join(f"| {i['quando']} | {i['texto']} |" for i in s["itens"])
        return f"## {s['titulo']}\n\n| Quando | O quê |\n|---|---|\n{linhas}\n\n{s['nota']}"
    sessao = "\n".join(f"{n}. **{s['titulo']}.** {s['texto']}" for n, s in enumerate(r["sessao"], 1))
    body = f"---\ntipo: rotina\ntags: [desec/rotina]\n---\n# Rotina\n\n{semana(r['ferias'])}\n\n{semana(r['normal'])}\n\n## Estrutura de cada sessão\n\n{sessao}"
    out.append(("Rotina.md", body, False))

    # Painel
    abrir = (f"[Abrir o painel no navegador]({url})" if url else
             "Abra o arquivo `index.html`, na raiz do projeto, no navegador. "
             "Se preferir um endereço local, rode `python -m http.server` na raiz e acesse <http://localhost:8000/>.")
    body = f"""# Abrir o painel

{abrir}

O painel calcula a data de término, distribui os módulos por semana e mostra o grafo. O progresso marcado no painel fica no navegador; as marcações deste cofre ficam nas notas. Os dois não se sincronizam.

Os dados de origem estão em `data/planner.json`. Para recriar esta pasta, rode `python scripts/build.py` na raiz do projeto.
"""
    out.append(("00 Painel/Abrir o Painel.md", body, False))

    # Início
    fases_md = []
    for f in d["fases"]:
        ms = c.mods_da_fase[f["id"]]
        labs = f" Laboratórios: {lista_e([md_texto(x) for x in f['labs']])}." if f["labs"] else ""
        fases_md.append(
            f"### [[Fases/{c.fase_note(f)}|Fase {c.fase_num[f['id']]}: {f['nome']}]]\n\n"
            f"Semana {f['semana']:02d} do plano oficial.{labs}\n\n"
            + ("\n".join(f"- [[Módulos/{c.mod_note(m)}|{m['nome']}]]" for m in ms) or "Nenhum módulo do curso nesta fase.")
        )
    conq_md = "\n".join(
        f"- **{md_texto(q['nome'])}** ({q['quando']}): fase{'s' if len(c.fases_de(q['modulos'])) > 1 else ''} "
        f"{lista_e(c.fases_de(q['modulos'])) if len(c.fases_de(q['modulos'])) <= 3 else str(c.fases_de(q['modulos'])[0]) + ' a ' + str(c.fases_de(q['modulos'])[-1])}"
        for q in d.get("conquistas", [])
    ) or "Nenhuma."
    termos_md = " · ".join(f"[[Glossário/{fname(t['termo'])}|{t['termo']}]]" for t in sorted(d["glossario"], key=lambda x: x["termo"].lower()))
    ferr_md = " · ".join(f"[[Ferramentas/{fname(t['nome'])}|{t['nome']}]]" for t in sorted(d["ferramentas"], key=lambda x: x["nome"].lower()))
    total = sum(m["horas"] for m in d["modulos"])
    itens, vids, seg = video(d["modulos"])
    semanas = sorted({f["semana"] for f in d["fases"]})
    body = f"""---
tipo: inicio
tags: [desec]
---
# {d['meta']['titulo']}

{d['meta']['descricao']}

{len(d['modulos'])} módulos do curso em {len(d['fases'])} fases, uma por semana do plano oficial (semanas {semanas[0]} a {semanas[-1]}). Na planilha oficial: {itens} itens, {vids} vídeos, {duracao(seg)} de vídeo. Estimativa de estudo: cerca de {horas(total)} no cenário realista. [[00 Painel/Abrir o Painel|Abrir o painel]] · [[Requisitos]] · [[Rotina]]

## Fases e módulos do curso

{(chr(10) * 2).join(fases_md)}

## Conquistas do plano oficial

{conq_md}

## Glossário

{termos_md}

## Ferramentas

{ferr_md}
"""
    out.append(("Início.md", body, False))
    return out


def build_vault(d, url, force):
    created = 0
    for rel, body, uma_vez in render_vault(d, url):
        gravou = write(VAULT / rel, body, keep_existing=uma_vez and not force)
        if uma_vez:
            created += gravou
    return created


def validate(d):
    """Confere o que build_vault e o painel usam. Junta todos os problemas numa mensagem só."""
    erros = []
    if not isinstance(d, dict):
        raise SystemExit("Erro: data/planner.json deve ser um objeto JSON.")
    listas = ("modulos", "fases", "glossario", "ferramentas", "requisitos", "conquistas")
    for k in listas:
        if not isinstance(d.get(k), list):
            erros.append(f"falta a lista \"{k}\".")
    if not isinstance(d.get("meta"), dict):
        erros.append("falta o bloco \"meta\".")
    else:
        for k in ("titulo", "descricao"):
            if not isinstance(d["meta"].get(k), str):
                erros.append(f"meta: falta o campo \"{k}\" (texto).")
    if not isinstance(d.get("rotina"), dict):
        erros.append("falta o bloco \"rotina\".")
    if erros:
        raise SystemExit("Erro: data/planner.json tem problema(s). Nada foi gravado.\n" + "\n".join(f"  - {e}" for e in erros))

    def campos(obj, onde, nomes):
        if not isinstance(obj, dict):
            erros.append(f"{onde}: deve ser um objeto.")
            return False
        falta = [n for n in nomes if n not in obj]
        for n in falta:
            erros.append(f"{onde}: falta o campo \"{n}\".")
        return not falta

    def inteiro(v):
        return isinstance(v, int) and not isinstance(v, bool)

    def texto(v):
        return isinstance(v, str) and v.strip() != ""

    fases, semanas = set(), {}
    for i, f in enumerate(d["fases"]):
        ok = campos(f, f"fases[{i}]", ("id", "nome", "semana", "labs"))
        if isinstance(f, dict) and "id" in f:
            if f["id"] in fases:
                erros.append(f"fases[{i}] ({f['id']}): id repetido.")
            fases.add(f["id"])
        if not ok:
            continue
        onde = f"fases[{i}] ({f['id']})"
        if not texto(f["nome"]):
            erros.append(f"{onde}: \"nome\" deve ser um texto.")
        if "curto" in f and not texto(f["curto"]):
            erros.append(f"{onde}: \"curto\", se existir, deve ser um texto.")
        if not inteiro(f["semana"]) or f["semana"] < 1:
            erros.append(f"{onde}: \"semana\" deve ser um inteiro a partir de 1 (semana do plano oficial).")
        elif f["semana"] in semanas:
            erros.append(f"{onde}: semana {f['semana']} já é da fase {semanas[f['semana']]}.")
        else:
            semanas[f["semana"]] = f["id"]
        if not isinstance(f["labs"], list) or not all(texto(x) for x in f["labs"]):
            erros.append(f"{onde}: \"labs\" deve ser uma lista de textos (pode ser vazia).")
    ids, blocos = set(), {}
    for i, m in enumerate(d["modulos"]):
        ok = campos(m, f"modulos[{i}]", ("id", "nome", "fase", "horas", "aulas"))
        if isinstance(m, dict) and "id" in m:
            if m["id"] in ids:
                erros.append(f"modulos[{i}]: id repetido \"{m['id']}\".")
            ids.add(m["id"])
        if not ok:
            continue
        onde = f"modulos[{i}] ({m['id']})"
        if m["fase"] not in fases:
            erros.append(f"{onde}: fase inexistente \"{m['fase']}\".")
        if not isinstance(m["horas"], (int, float)) or isinstance(m["horas"], bool) or m["horas"] < 0:
            erros.append(f"{onde}: \"horas\" deve ser um número maior ou igual a 0.")
        if "planilha" in m:
            if not texto(m["planilha"]):
                erros.append(f"{onde}: \"planilha\" deve ser o número do bloco na planilha, como texto (\"15.a\").")
            elif m["planilha"] in blocos:
                erros.append(f"{onde}: bloco \"{m['planilha']}\" da planilha já é de {blocos[m['planilha']]}.")
            else:
                blocos[m["planilha"]] = m["id"]
        if not isinstance(m["aulas"], list):
            erros.append(f"{onde}: \"aulas\" deve ser uma lista (vazia se a planilha não lista aulas).")
            continue
        if m["aulas"] and "planilha" not in m:
            erros.append(f"{onde}: tem aulas mas não tem \"planilha\" (o número do bloco de onde elas vieram).")
        for j, a in enumerate(m["aulas"]):
            oa = f"{onde}.aulas[{j}]"
            if not isinstance(a, dict) or set(a) != {"t", "s"}:
                erros.append(f"{oa}: cada aula deve ser {{\"t\": título, \"s\": segundos}}, sem outros campos.")
                continue
            if not texto(a["t"]):
                erros.append(f"{oa}: \"t\" (título) deve ser um texto.")
            if not inteiro(a["s"]) or a["s"] < 0:
                erros.append(f"{oa}: \"s\" (segundos de vídeo) deve ser um inteiro maior ou igual a 0; recebi {a['s']!r}.")
    for k, nome, txt in (("glossario", "termo", "def"), ("ferramentas", "nome", "uso")):
        for i, it in enumerate(d[k]):
            if not campos(it, f"{k}[{i}]", (nome, txt, "modulos")):
                continue
            bad = [mid for mid in it["modulos"] if mid not in ids]
            if bad:
                erros.append(f"{k}[{i}] ({it[nome]}): módulo do curso inexistente {bad}.")
    for i, q in enumerate(d["conquistas"]):
        if not campos(q, f"conquistas[{i}]", ("nome", "quando", "modulos")):
            continue
        onde = f"conquistas[{i}] ({q['nome']})"
        if not texto(q["nome"]) or not texto(q["quando"]):
            erros.append(f"{onde}: \"nome\" e \"quando\" devem ser textos.")
        if not isinstance(q["modulos"], list) or not q["modulos"]:
            erros.append(f"{onde}: \"modulos\" deve ser uma lista não vazia de ids de módulo do curso.")
            continue
        bad = [mid for mid in q["modulos"] if mid not in ids]
        if bad:
            erros.append(f"{onde}: módulo do curso inexistente {bad}.")
        if len(set(q["modulos"])) != len(q["modulos"]):
            erros.append(f"{onde}: módulo do curso repetido.")
    for i, g in enumerate(d["requisitos"]):
        if campos(g, f"requisitos[{i}]", ("nome", "itens")):
            for j, it in enumerate(g["itens"]):
                campos(it, f"requisitos[{i}].itens[{j}]", ("texto",))
    r = d["rotina"]
    for k in ("ferias", "normal"):
        campos(r.get(k), f"rotina.{k}", ("titulo", "itens", "nota"))
    if not isinstance(r.get("sessao"), list):
        erros.append("rotina: falta a lista \"sessao\".")
    if erros:
        raise SystemExit(f"Erro: data/planner.json tem {len(erros)} problema(s). Nada foi gravado.\n"
                         + "\n".join(f"  - {e}" for e in erros))

    # Aviso, não erro: o registro de totais conferidos em meta.npp deve bater com as aulas.
    npp = d["meta"].get("npp")
    if isinstance(npp, dict) and isinstance(npp.get("totais"), dict):
        itens, vids, seg = video(d["modulos"])
        for k, v in (("itens", itens), ("videos", vids), ("video_s", seg)):
            if k in npp["totais"] and npp["totais"][k] != v:
                print(f"Aviso: meta.npp.totais.{k} vale {npp['totais'][k]}, mas as aulas somam {v}. "
                      "Confira a planilha e atualize o registro.", file=sys.stderr)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--url", help="endereço do painel publicado, se houver (sobrescreve meta.url)")
    ap.add_argument("--force", action="store_true", help="recria também notas de módulo e Requisitos")
    a = ap.parse_args()

    d = json.loads(SRC.read_text(encoding="utf-8"))
    if a.url:
        d["meta"]["url"] = a.url

    validate(d)   # para aqui, antes de gravar js/data.js ou qualquer nota

    js = ROOT / "js" / "data.js"
    conteudo = ("/* Gerado por scripts/build.py a partir de data/planner.json. Não edite à mão. */\n"
                "window.PLANNER = " + json.dumps(d, ensure_ascii=False, indent=1) + ";\n")
    try:
        igual = js.exists() and js.read_text(encoding="utf-8") == conteudo
    except (OSError, UnicodeDecodeError):
        igual = False
    if not igual:
        js.parent.mkdir(exist_ok=True)
        js.write_text(conteudo, encoding="utf-8", newline="\n")

    created = build_vault(d, d["meta"]["url"], a.force)
    print(f"js/data.js e Cofre/{FOLDER}/ atualizados ({created} notas de estudo novas).")


if __name__ == "__main__":
    main()
