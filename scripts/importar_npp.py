"""Importa as aulas da planilha oficial para data/planner.json.

Uso:  python scripts/importar_npp.py            grava data/planner.json, só se mudou
      python scripts/importar_npp.py --check    só compara, não grava nada
      Opções: --ods <arquivo .ods>  (padrão: fontes/Cronograma_Detalhado_NPP_DESEC-Aulas_v4.ods)

O que faz:
  - Lê o .ods como zip e o content.xml direto (há títulos com " | " dentro: nada de passar por texto).
  - Monta semanas -> blocos -> aulas. Cada aula vira {"t": título, "s": segundos de vídeo}; "-" vira 0
    (item sem vídeo, como material complementar).
  - Confere a soma de cada bloco (coluna E), de cada semana (coluna F) e o total geral com o que a
    planilha escreve. Se algo não bater, para com erro e não grava.
  - Casa cada bloco com o módulo do curso pelo campo "planilha" (número do bloco, como texto).
  - Troca, no texto de data/planner.json, SÓ o valor de "aulas" de cada módulo do curso que tem
    "planilha". O resto do arquivo (ordem das chaves, espaços, quebras de linha) fica como está.
    Depois da troca, relê o JSON e confere que nada além de "aulas" mudou.

Saída: 0 se o planner já está igual à planilha (ou foi atualizado), 1 com --check se difere,
2 em erro (arquivo ilegível, total que não bate, bloco sem módulo do curso ou o contrário).
Só biblioteca padrão. Rodar duas vezes seguidas não muda nada na segunda.
"""
import argparse
import json
import re
import sys
import zipfile
import xml.etree.ElementTree as ET
from json.decoder import scanstring
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PLANNER = ROOT / "data" / "planner.json"
ODS = ROOT / "fontes" / "Cronograma_Detalhado_NPP_DESEC-Aulas_v4.ods"

T = "{urn:oasis:names:tc:opendocument:xmlns:table:1.0}"
X = "{urn:oasis:names:tc:opendocument:xmlns:text:1.0}"
O = "{urn:oasis:names:tc:opendocument:xmlns:office:1.0}"


class Erro(Exception):
    pass


# ---------- leitura da planilha ----------

def linhas(content):
    """Cada linha da primeira tabela como lista de células {texto, valor}. Repetições enormes
    (o resto vazio da planilha) contam uma vez só."""
    raiz = ET.fromstring(content)
    tabela = next(raiz.iter(T + "table"), None)
    if tabela is None:
        raise Erro("a planilha não tem tabela.")
    for r in tabela.iter(T + "table-row"):
        cel = []
        for c in r:
            if c.tag not in (T + "table-cell", T + "covered-table-cell"):
                continue
            n = int(c.get(T + "number-columns-repeated", "1"))
            texto = " ".join("".join(p.itertext()) for p in c.findall(X + "p")).strip()
            cel.extend([(texto, c.get(O + "value"))] * (n if n < 50 else 1))
        cel += [("", None)] * (12 - len(cel))
        rep = int(r.get(T + "number-rows-repeated", "1"))
        for _ in range(rep if rep < 50 else 1):
            yield cel


def segundos(t):
    m = re.fullmatch(r"(\d+):(\d\d):(\d\d)", t.strip())
    return int(m[1]) * 3600 + int(m[2]) * 60 + int(m[3]) if m else None


def hms(s):
    return f"{s // 3600}:{s % 3600 // 60:02d}:{s % 60:02d}"


def ler_planilha(caminho):
    try:
        with zipfile.ZipFile(caminho) as z:
            content = z.read("content.xml")
    except (OSError, KeyError, zipfile.BadZipFile) as e:
        raise Erro(f"não consegui ler {caminho}: {e}")
    try:
        rows = list(linhas(content))
    except ET.ParseError as e:
        raise Erro(f"content.xml inválido em {caminho}: {e}")

    semanas, sem, bloco, total_geral, flags = [], None, None, None, 0
    for i, c in enumerate(rows, 1):
        A, B, C, D, E, F, G, H = (x[0] for x in c[:8])
        e_total = not B and not C and all(segundos(x) is not None for x in (D, E, F))
        if H and re.fullmatch(r"\d+", H) and not e_total:
            flags += int(H)       # a planilha soma a coluna # inteira, inclusive linhas de bloco
        if B.upper().startswith("SEMANA"):
            n = re.search(r"\d+", B)
            if not n or segundos(F) is None:
                raise Erro(f"linha {i}: semana sem número ou sem total na coluna F ({B!r}, {F!r}).")
            sem = {"semana": int(n[0]), "total": F, "blocos": []}
            semanas.append(sem)
            bloco = None
        elif re.fullmatch(r"\d+(\.\w+)?", B) and C:
            if sem is None:
                raise Erro(f"linha {i}: bloco {B} antes da primeira semana.")
            if segundos(E) is None:
                raise Erro(f"linha {i}: bloco {B} sem total na coluna E ({E!r}).")
            bloco = {"n": B, "titulo": C, "total": E, "aulas": []}
            sem["blocos"].append(bloco)
        elif C and not B and (segundos(D) is not None or D == "-"):
            if bloco is None:
                raise Erro(f"linha {i}: aula {C!r} fora de um bloco.")
            bloco["aulas"].append({"t": C, "s": segundos(D) or 0})
        elif e_total:
            total_geral = {"D": D, "E": E, "F": F, "H": H}
    if not semanas:
        raise Erro("nenhuma semana encontrada na planilha.")
    if total_geral is None:
        raise Erro("não achei a linha do total geral (colunas D, E e F com duração, sem título).")

    # conferência com o que a planilha escreve
    erros, vistos = [], set()
    soma_geral = 0
    for s in semanas:
        ss = 0
        for b in s["blocos"]:
            if b["n"] in vistos:
                erros.append(f"bloco {b['n']} repetido.")
            vistos.add(b["n"])
            bs = sum(a["s"] for a in b["aulas"])
            ss += bs
            if hms(bs) != b["total"]:
                erros.append(f"bloco {b['n']} ({b['titulo']}): a planilha diz {b['total']}, a soma das aulas dá {hms(bs)}.")
        soma_geral += ss
        if hms(ss) != s["total"]:
            erros.append(f"semana {s['semana']:02d}: a planilha diz {s['total']}, a soma dos blocos dá {hms(ss)}.")
    for col in ("D", "E", "F"):
        if total_geral[col] != hms(soma_geral):
            erros.append(f"total geral (coluna {col}): a planilha diz {total_geral[col]}, a soma dá {hms(soma_geral)}.")
    if erros:
        raise Erro("a planilha não confere:\n" + "\n".join(f"  - {e}" for e in erros))

    itens = [a for s in semanas for b in s["blocos"] for a in b["aulas"]]
    resumo = {
        "semanas": len(semanas),
        "blocos": sum(len(s["blocos"]) for s in semanas),
        "itens": len(itens),
        "videos": sum(1 for a in itens if a["s"] > 0),
        "video_s": soma_geral,
        "videos_segundo_a_planilha": int(total_geral["H"]) if re.fullmatch(r"\d+", total_geral["H"] or "") else None,
        "soma_da_coluna_numero": flags,
    }
    return semanas, resumo


# ---------- localizar os valores de "aulas" no texto do JSON ----------

_NUM = re.compile(r"-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][-+]?\d+)?")
_WS = re.compile(r"[ \t\n\r]*")


def spans_de_aulas(texto):
    """Devolve {índice do módulo do curso: (início, fim)} do valor de modulos[i].aulas no texto."""
    spans = {}

    def ws(i):
        return _WS.match(texto, i).end()

    def valor(i, caminho):
        i = ws(i)
        ini = i
        ch = texto[i:i + 1]
        if ch == "{":
            i = ws(i + 1)
            if texto[i] == "}":
                fim = i + 1
            else:
                while True:
                    if texto[i] != '"':
                        raise Erro(f"JSON: chave esperada na posição {i}.")
                    chave, i = scanstring(texto, i + 1)
                    i = ws(i)
                    if texto[i] != ":":
                        raise Erro(f"JSON: ':' esperado na posição {i}.")
                    i = valor(i + 1, caminho + (chave,))
                    i = ws(i)
                    if texto[i] == ",":
                        i = ws(i + 1)
                        continue
                    if texto[i] == "}":
                        fim = i + 1
                        break
                    raise Erro(f"JSON: ',' ou '}}' esperado na posição {i}.")
        elif ch == "[":
            i = ws(i + 1)
            k = 0
            if texto[i] == "]":
                fim = i + 1
            else:
                while True:
                    i = valor(i, caminho + (k,))
                    k += 1
                    i = ws(i)
                    if texto[i] == ",":
                        i += 1
                        continue
                    if texto[i] == "]":
                        fim = i + 1
                        break
                    raise Erro(f"JSON: ',' ou ']' esperado na posição {i}.")
        elif ch == '"':
            _, fim = scanstring(texto, i + 1)
        else:
            m = _NUM.match(texto, i)
            if m:
                fim = m.end()
            else:
                for lit in ("true", "false", "null"):
                    if texto.startswith(lit, i):
                        fim = i + len(lit)
                        break
                else:
                    raise Erro(f"JSON: valor inválido na posição {i}.")
        if len(caminho) == 3 and caminho[0] == "modulos" and caminho[2] == "aulas":
            spans[caminho[1]] = (ini, fim)
        return fim

    fim = valor(0, ())
    if texto[ws(fim):].strip():
        raise Erro("JSON: texto sobrando depois do objeto.")
    return spans


def render_aulas(aulas, recuo):
    if not aulas:
        return "[]"
    dentro = recuo + "  "
    itens = [f'{dentro}{{ "t": {json.dumps(a["t"], ensure_ascii=False)}, "s": {a["s"]} }}' for a in aulas]
    return "[\n" + ",\n".join(itens) + "\n" + recuo + "]"


def recuo_da_linha(texto, pos):
    ini = texto.rfind("\n", 0, pos) + 1
    linha = texto[ini:pos]
    return linha[: len(linha) - len(linha.lstrip(" \t"))]


# ---------- principal ----------

def main():
    ap = argparse.ArgumentParser(description="Importa as aulas da planilha oficial para data/planner.json.")
    ap.add_argument("--check", action="store_true", help="só compara; sai 0 se igual, 1 se difere, sem gravar")
    ap.add_argument("--ods", default=str(ODS), help="planilha .ods (padrão: fontes/ do módulo)")
    a = ap.parse_args()

    try:
        semanas, resumo = ler_planilha(Path(a.ods))
        try:
            texto = PLANNER.read_text(encoding="utf-8")
            d = json.loads(texto)
        except (OSError, UnicodeDecodeError, json.JSONDecodeError) as e:
            raise Erro(f"não consegui ler {PLANNER}: {e}")
        mods = d.get("modulos") if isinstance(d, dict) else None
        if not isinstance(mods, list):
            raise Erro("data/planner.json não tem a lista \"modulos\".")

        blocos = {b["n"]: b for s in semanas for b in s["blocos"]}
        por_bloco, erros = {}, []
        for i, m in enumerate(mods):
            n = m.get("planilha") if isinstance(m, dict) else None
            if n is None:
                continue
            if not isinstance(n, str):
                erros.append(f"{m.get('id')}: \"planilha\" deve ser texto, como \"15.a\".")
            elif n in por_bloco:
                erros.append(f"{m.get('id')}: bloco {n} já está ligado a {mods[por_bloco[n]].get('id')}.")
            elif n not in blocos:
                erros.append(f"{m.get('id')}: bloco {n} não existe na planilha.")
            else:
                por_bloco[n] = i
        for n, b in blocos.items():
            if n not in por_bloco:
                erros.append(f"bloco {n} ({b['titulo']}) da planilha não está ligado a nenhum módulo do curso (campo \"planilha\").")
        if erros:
            raise Erro("planilha e planner não casam:\n" + "\n".join(f"  - {e}" for e in erros))

        spans = spans_de_aulas(texto)
        faltam = [mods[i].get("id") for i in por_bloco.values() if i not in spans]
        if faltam:
            raise Erro(f"módulos do curso com \"planilha\" mas sem a chave \"aulas\": {faltam}. Acrescente \"aulas\": [] e rode de novo.")

        novo, mudou, ult = [], [], 0
        for n, i in sorted(por_bloco.items(), key=lambda kv: spans[kv[1]][0]):
            ini, fim = spans[i]
            r = render_aulas(blocos[n]["aulas"], recuo_da_linha(texto, ini))
            if texto[ini:fim] != r:
                mudou.append(mods[i].get("id"))
            novo += [texto[ult:ini], r]
            ult = fim
        novo.append(texto[ult:])
        novo = "".join(novo)

        # conferência: só "aulas" pode ter mudado, e com o conteúdo da planilha
        d2 = json.loads(novo)
        for n, i in por_bloco.items():
            if d2["modulos"][i]["aulas"] != blocos[n]["aulas"]:
                raise Erro(f"conferência falhou em {mods[i].get('id')}: as aulas gravadas não são as da planilha.")
            d2["modulos"][i]["aulas"] = d["modulos"][i]["aulas"]
        if d2 != d:
            raise Erro("conferência falhou: a troca mexeu em algo além de \"aulas\". Nada foi gravado.")
    except Erro as e:
        print(f"Erro: {e}", file=sys.stderr)
        return 2

    r = resumo
    print(f"Planilha: {r['semanas']} semanas, {r['blocos']} blocos, {r['itens']} itens, {r['videos']} vídeos, "
          f"{hms(r['video_s'])} de vídeo ({r['video_s']} s). Somas conferidas com os totais da planilha.")
    meta = d.get("meta") if isinstance(d.get("meta"), dict) else {}
    npp = meta.get("npp") if isinstance(meta.get("npp"), dict) else {}
    meta_t = npp.get("totais") if isinstance(npp.get("totais"), dict) else {}
    vp = r["videos_segundo_a_planilha"]
    if vp is not None and vp != r["videos"] and meta_t.get("videos_segundo_a_planilha") != vp:
        print(f"Aviso: a planilha diz {vp} vídeos, a contagem real é {r['videos']}. "
              f"A fórmula soma a coluna # inteira ({r['soma_da_coluna_numero']}), inclusive marcas em linhas de bloco.")
    for k in ("itens", "videos", "video_s"):
        if k in meta_t and meta_t[k] != r[k]:
            print(f"Aviso: meta.npp.totais.{k} vale {meta_t[k]}, a planilha dá {r[k]}. Atualize à mão depois de conferir.")

    if not mudou:
        print("data/planner.json já está igual à planilha. Nada foi gravado.")
        return 0
    if a.check:
        print(f"data/planner.json difere da planilha em {len(mudou)} módulo(s) do curso: {', '.join(mudou)}. Nada foi gravado (--check).")
        return 1
    PLANNER.write_text(novo, encoding="utf-8", newline="\n")
    print(f"data/planner.json: aulas atualizadas em {len(mudou)} módulo(s) do curso: {', '.join(mudou)}.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
