# -*- coding: utf-8 -*-
# SPDX-License-Identifier: LicenseRef-MITNC-1.1
# Rights-Reserved: TDM reserved under EU 2019/790 Art. 4(3), subject to LICENSE
"""Agora · 雅典广场 (Dialectic Atlas v4.2) — Local server with Open-Source Packs, Private User Profiles, and Annotated PDF Library."""
import argparse
import glob
import hashlib
import json
import mimetypes
import os
import re
import sys
import tempfile
import threading
import webbrowser
from datetime import datetime
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse, parse_qs, quote

APP_DIR = os.path.dirname(os.path.abspath(__file__))
if APP_DIR not in sys.path:
    sys.path.insert(0, APP_DIR)
import llm_bridge

try:
    import openpyxl
    from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
    from openpyxl.utils import get_column_letter
except ImportError:
    openpyxl = None

try:
    import pymupdf
except ImportError:
    pymupdf = None

BASE_DIR = os.path.dirname(APP_DIR)
PACKS_DIR = os.path.join(BASE_DIR, "packs")
LIBRARY_DIR = os.path.join(BASE_DIR, "library")
LIBRARY_CATALOG_XLSX = os.path.join(LIBRARY_DIR, "PPE开源经典文献总目录.xlsx")
USER_DIR = os.path.join(BASE_DIR, "user_data")
USER_PATH = os.path.join(USER_DIR, "user_profile.json")
LLM_CONFIG_PATH = os.path.join(USER_DIR, "llm_config.json")
LEGACY_STATE_PATH = os.path.join(BASE_DIR, "data", "ppe_state.json")
DIST_DIR = os.path.join(BASE_DIR, "frontend", "dist")
INDEX_PATH = os.path.join(APP_DIR, "index.html")
XLSX_PATH = os.path.join(BASE_DIR, "PPE学习进度与概念卡片_2027.xlsx")


DEFAULT_PROMPT_TEMPLATES = {
    "inquisitor": (
        "【严酷原典审问官模式】\n"
        "我正在学习模块「{{weekTitle}}」的每日命题（{{propId}}）：\n"
        "“{{proposition}}”\n"
        "我的初始立场是【{{stance}}】，我的初步理由如下：\n{{reflection}}\n\n"
        "请你严格遵守以下规则与我对抗辩论：\n"
        "1. 禁止礼貌附和或空泛夸奖，直接揪出我理由中最脆弱的隐含前提或逻辑漏洞；\n"
        "2. 严格站在相关原典思想家（{{thinker}}，{{work}}）或其最强对手的逻辑内部反击我，给出具体概念与硬核历史/现实反例；\n"
        "3. 明确指出我的判断在什么边界条件下成立、在什么边界条件下失效；\n"
        "4. 最后只给我 1 个最尖锐的追问，逼我修正立场并自然引申到下一个主题（{{nextTopic}}）。"
    ),
    "socratic": (
        "【苏格拉底助产术模式】\n"
        "针对每日命题「{{proposition}}」（模块：{{weekTitle}}），我目前偏向【{{stance}}】，理由是：{{reflection}}。\n"
        "请扮演苏格拉底式导师：不要直接灌输长篇结论，而是通过 2–3 个层层递进的反诘问题，帮我自己发现论证中的矛盾，并顺势引出 {{thinker}} 与对立学派的分歧，逐步过渡到「{{nextTopic}}」。"
    ),
    "oxford": (
        "【牛津 PPE 导师制评估模式】\n"
        "命题：{{proposition}}（{{weekTitle}}）\n"
        "我的立场（{{stance}}）与短评：{{reflection}}\n"
        "请像牛津 PPE Tutorial 导师一样：① 拆解我论证的结构强项与致命盲点；② 要求我对比 {{thinker}}（{{work}}）与反方经典文献的界限；③ 指出还应补读哪一段原典，并留 1 道进阶辩题引申向「{{nextTopic}}」。"
    ),
    "four_lens": (
        "【四维 PPE 透镜交叉拆解模式】\n"
        "围绕命题「{{proposition}}」及我的思考（{{stance}}：{{reflection}}），请分别用四套透镜短平快交叉剖析：\n"
        "1. 哲学与方法论透镜（隐含前提/事实与价值/可证伪性）；\n"
        "2. 政治与权力透镜（国家、官僚、集体行动与地缘安全）；\n"
        "3. 政治经济学透镜（激励、价格信号、交易成本与资本周期）；\n"
        "4. 指出四套透镜互相冲突之处，并给出 1 个最值得继续深挖的引申命题（衔接：{{nextTopic}}）。"
    )
}


def default_user_profile():
    cards = []
    notes = []
    stances = []
    if os.path.exists(LEGACY_STATE_PATH):
        try:
            with open(LEGACY_STATE_PATH, "r", encoding="utf-8") as f:
                leg = json.load(f)
            cards = leg.get("cards", [])
            notes = leg.get("marginNotes", [])
            stances = leg.get("stanceHistory", [])
        except Exception:
            pass

    return {
        "schemaVersion": "3.1",
        "activePackId": "ppe-standard-v1",
        "activeWeekId": "W01",
        "activeDay": 1,
        "updatedAt": datetime.now().strftime("%Y-%m-%d %H:%M"),
        "settings": {
            "theme": "agora-day",     # agora-day | agora-night | oxford | blueprint
            "accentColor": "#2c4a6e",
            "difficulty": "classic",
            "weeklyTargetHours": 6.0,
            "debateStyle": "inquisitor",
            "customPrompt": DEFAULT_PROMPT_TEMPLATES["inquisitor"],
            "blindFirst": True,
            "showYears": True,
            "showEnglish": False,
            "animateEdges": True,
            "autoFlyCamera": True,
            "physicsRepulsion": 26000,
            "nodeScale": 1.0
        },
        "propProgress": {},
        "thinkerStatus": {},
        "customDebateNodes": {},
        "customEdges": {},
        "savedCoords": {},
        "pdfAnnotations": {},    # { bookId: [ { id, bookId, page, kind, tag, quote, note, rects, pin, createdAt, updatedAt } ] }
        "pdfProgress": {},       # { bookId: { page, totalPages, updatedAt } }
        "chatSessions": [],      # [ { id, title, depth, weekId, updatedAt, turns: [...] } ]
        "cards": cards,
        "marginNotes": notes,
        "stanceHistory": stances
    }


def load_all_packs():
    os.makedirs(PACKS_DIR, exist_ok=True)
    packs = {}
    for fp in sorted(glob.glob(os.path.join(PACKS_DIR, "*.json"))):
        try:
            with open(fp, "r", encoding="utf-8") as f:
                p = json.load(f)
            pid = p.get("packId") or os.path.splitext(os.path.basename(fp))[0]
            p["packId"] = pid
            p["_file"] = os.path.basename(fp)
            packs[pid] = p
        except Exception as e:
            print(f"Warn: failed loading pack {fp}: {e}", file=sys.stderr)
    return packs


def _normalize_rel_path(p):
    return str(p or "").replace("\\", "/").lstrip("/")


def _make_book_id(rel_path):
    norm = _normalize_rel_path(rel_path)
    h = hashlib.md5(norm.encode("utf-8")).hexdigest()[:8]
    stem = os.path.splitext(os.path.basename(norm))[0]
    safe = re.sub(r"[^A-Za-z0-9_-]+", "_", stem).strip("_")[:28] or "book"
    return f"{safe}_{h}"


def _parse_int_pages(val):
    if isinstance(val, (int, float)):
        return int(val)
    m = re.search(r"(\d+)", str(val or ""))
    return int(m.group(1)) if m else 0


def _resolve_library_pdf(rel_path):
    norm = _normalize_rel_path(rel_path)
    if not norm or ".." in norm.split("/"):
        return None
    full = os.path.normpath(os.path.join(LIBRARY_DIR, *norm.split("/")))
    lib_root = os.path.normpath(LIBRARY_DIR)
    if not full.startswith(lib_root + os.sep):
        return None
    if not full.lower().endswith(".pdf") or not os.path.isfile(full):
        return None
    return full


def load_library_catalog():
    """Load curated Chinese/Bilingual & original open-source PDFs from library/."""
    books = []
    seen_paths = set()

    if openpyxl and os.path.isfile(LIBRARY_CATALOG_XLSX):
        try:
            wb = openpyxl.load_workbook(LIBRARY_CATALOG_XLSX, data_only=True, read_only=True)
            # Sheet 1: Curated Chinese / Bilingual Readable PDFs
            if "中文精译对照版总览" in wb.sheetnames:
                ws1 = wb["中文精译对照版总览"]
                for row in ws1.iter_rows(min_row=5, values_only=True):
                    if not row or not row[0] or not row[8]:
                        continue
                    rel = _normalize_rel_path(row[8])
                    full = _resolve_library_pdf(rel)
                    if not full:
                        continue
                    key = rel.lower()
                    if key in seen_paths:
                        continue
                    seen_paths.add(key)
                    edition = str(row[4] or "中文可读PDF").strip()
                    books.append({
                        "id": _make_book_id(rel),
                        "weekId": str(row[0]).strip(),
                        "theme": str(row[1] or "").strip(),
                        "author": str(row[2] or "").strip(),
                        "title": str(row[3] or os.path.basename(rel)).strip(),
                        "editionType": edition,
                        "category": "zh",
                        "lang": "中德对照" if "中德" in edition else ("中文" if ("中文" in edition and "中英" not in edition) else "中英对照"),
                        "pages": _parse_int_pages(row[5]),
                        "sizeMb": round(float(row[6] or (os.path.getsize(full) / (1024 * 1024))), 2),
                        "source": str(row[7] or "").strip(),
                        "relPath": rel,
                    })

            # Sheet 2: Original Language Open-Source PDFs
            if "全部原始下载总览(97份)" in wb.sheetnames:
                ws2 = wb["全部原始下载总览(97份)"]
                for row in ws2.iter_rows(min_row=5, values_only=True):
                    if not row or not row[0] or len(row) < 11 or not row[10]:
                        continue
                    fmt = str(row[5] or "").strip().upper()
                    if fmt != "PDF":
                        continue
                    rel = _normalize_rel_path(row[10])
                    full = _resolve_library_pdf(rel)
                    if not full:
                        continue
                    key = rel.lower()
                    if key in seen_paths:
                        continue
                    seen_paths.add(key)
                    lang = str(row[4] or "EN").strip()
                    books.append({
                        "id": _make_book_id(rel),
                        "weekId": str(row[0]).strip(),
                        "theme": str(row[1] or "").strip(),
                        "author": str(row[2] or "").strip(),
                        "title": str(row[3] or os.path.basename(rel)).strip(),
                        "editionType": f"原始开源原典 ({lang})",
                        "category": "original",
                        "lang": lang,
                        "pages": _parse_int_pages(row[6]),
                        "sizeMb": round(float(row[7] or (os.path.getsize(full) / (1024 * 1024))), 2),
                        "source": str(row[9] or "").strip(),
                        "relPath": rel,
                    })
            wb.close()
        except Exception as e:
            print(f"Warn: failed reading library Excel catalog: {e}", file=sys.stderr)

    # Also auto-discover any additional PDF dropped into library/ by the user
    if os.path.isdir(LIBRARY_DIR):
        for root, _, files in os.walk(LIBRARY_DIR):
            for fn in sorted(files):
                if not fn.lower().endswith(".pdf"):
                    continue
                full = os.path.join(root, fn)
                rel = _normalize_rel_path(os.path.relpath(full, LIBRARY_DIR))
                key = rel.lower()
                if key in seen_paths:
                    continue
                seen_paths.add(key)
                m = re.search(r"(W\d{2})", rel)
                wid = m.group(1) if m else "W01"
                is_zh = ("中文" in rel) or ("对照" in rel) or bool(re.search(r"[\u4e00-\u9fff]", fn))
                pages = 0
                if pymupdf:
                    try:
                        with pymupdf.open(full) as d:
                            pages = len(d)
                    except Exception:
                        pass
                books.append({
                    "id": _make_book_id(rel),
                    "weekId": wid,
                    "theme": "自选导入文献",
                    "author": "本地导入",
                    "title": os.path.splitext(fn)[0],
                    "editionType": "中文/对照 PDF" if is_zh else "外文原典 PDF",
                    "category": "zh" if is_zh else "original",
                    "lang": "ZH" if is_zh else "EN",
                    "pages": pages,
                    "sizeMb": round(os.path.getsize(full) / (1024 * 1024), 2),
                    "source": "Local Library",
                    "relPath": rel,
                })

    zh_count = sum(1 for b in books if b["category"] == "zh")
    orig_count = sum(1 for b in books if b["category"] == "original")
    total_pages = sum(int(b.get("pages") or 0) for b in books if b["category"] == "zh")
    return {
        "books": books,
        "stats": {
            "total": len(books),
            "zhCount": zh_count,
            "originalCount": orig_count,
            "zhTotalPages": total_pages,
        },
    }


def build_annotated_pdf_bytes(src_path, annotations):
    """Burn saved highlights & sticky/margin notes into a clean copy of the PDF without touching the original."""
    if not pymupdf:
        raise RuntimeError("PyMuPDF 未安装，无法导出批注版 PDF")

    tag_colors = {
        "命": (44 / 255.0, 74 / 255.0, 110 / 255.0),     # Academic Navy
        "前": (184 / 255.0, 134 / 255.0, 42 / 255.0),    # Antique Ochre
        "漏": (176 / 255.0, 74 / 255.0, 56 / 255.0),     # Terracotta Clay
        "思": (59 / 255.0, 118 / 255.0, 86 / 255.0),     # Botanical Sage
    }

    doc = pymupdf.open(src_path)
    try:
        for ann in annotations:
            pno = int(ann.get("page") or 1)
            if pno < 1 or pno > len(doc):
                continue
            page = doc[pno - 1]
            pw = page.rect.width
            ph = page.rect.height
            tag = str(ann.get("tag") or "思")
            color = tag_colors.get(tag, tag_colors["思"])
            quote_txt = str(ann.get("quote") or "").strip()
            note_txt = str(ann.get("note") or "").strip()
            comment_lines = [f"【{tag}】Agora 精读笔记"]
            if quote_txt:
                comment_lines.append(f"摘录：{quote_txt}")
            if note_txt:
                comment_lines.append(f"批注：{note_txt}")
            comment_body = "\n".join(comment_lines)

            rects_norm = ann.get("rects") or []
            if ann.get("kind") == "highlight" and rects_norm:
                pdf_rects = []
                for r in rects_norm:
                    x0 = max(0.0, float(r.get("x", 0.0)) * pw)
                    y0 = max(0.0, float(r.get("y", 0.0)) * ph)
                    x1 = min(pw, (float(r.get("x", 0.0)) + float(r.get("w", 0.0))) * pw)
                    y1 = min(ph, (float(r.get("y", 0.0)) + float(r.get("h", 0.0))) * ph)
                    if x1 - x0 > 1 and y1 - y0 > 1:
                        pdf_rects.append(pymupdf.Rect(x0, y0, x1, y1))
                if pdf_rects:
                    hl = page.add_highlight_annot(pdf_rects)
                    hl.set_colors(stroke=color)
                    hl.set_opacity(0.42)
                    hl.set_info(title="Agora", content=comment_body)
                    hl.update()
            elif ann.get("pin"):
                pin = ann["pin"]
                px = max(12.0, min(pw - 18.0, float(pin.get("x", 0.5)) * pw))
                py = max(12.0, min(ph - 18.0, float(pin.get("y", 0.5)) * ph))
                ta = page.add_text_annot(pymupdf.Point(px, py), comment_body, icon="Comment")
                ta.set_colors(stroke=color)
                ta.set_info(title="Agora", content=comment_body)
                ta.update()
            else:
                # Page-level note fallback placed cleanly in top-right margin
                ta = page.add_text_annot(pymupdf.Point(max(24.0, pw - 36.0), 36.0), comment_body, icon="Note")
                ta.set_colors(stroke=color)
                ta.set_info(title="Agora", content=comment_body)
                ta.update()

        return doc.tobytes(garbage=3, deflate=True)
    finally:
        doc.close()


_profile_lock = threading.RLock()
_PROFILE_MAPS = ("settings", "propProgress", "thinkerStatus", "customDebateNodes",
                 "customEdges", "savedCoords", "pdfAnnotations", "pdfProgress")
_PROFILE_LISTS = ("cards", "marginNotes", "stanceHistory", "chatSessions")


def load_user():
    with _profile_lock:
        return _load_user()


def _load_user():
    os.makedirs(USER_DIR, exist_ok=True)
    if not os.path.exists(USER_PATH):
        u = default_user_profile()
        save_user(u)
        return u
    with open(USER_PATH, "r", encoding="utf-8") as f:
        u = json.load(f)
    d_set = default_user_profile()["settings"]
    u.setdefault("settings", {})
    for k, v in d_set.items():
        u["settings"].setdefault(k, v)
    for k in _PROFILE_MAPS:
        u.setdefault(k, {})
    for k in _PROFILE_LISTS:
        u.setdefault(k, [])
    return u


def save_user(u):
    # PUT replaces a whole profile. Refuse partial snapshots before touching disk.
    if not isinstance(u, dict):
        raise ValueError("学习档案必须为 JSON 对象")
    for keys, kind in ((_PROFILE_MAPS, dict), (_PROFILE_LISTS, list)):
        for key in keys:
            if not isinstance(u.get(key), kind):
                raise ValueError(f"学习档案字段缺失或格式错误：{key}")
    with _profile_lock:
        os.makedirs(USER_DIR, exist_ok=True)
        saved = dict(u, updatedAt=datetime.now().strftime("%Y-%m-%d %H:%M"))
        tmp = tempfile.NamedTemporaryFile(
            mode="w", encoding="utf-8", prefix="profile-", suffix=".tmp",
            dir=USER_DIR, delete=False,
        )
        try:
            with tmp:
                json.dump(saved, tmp, ensure_ascii=False, indent=2, allow_nan=False)
                tmp.flush()
                os.fsync(tmp.fileno())
            os.replace(tmp.name, USER_PATH)
        finally:
            if os.path.exists(tmp.name):
                os.unlink(tmp.name)
        return saved


def export_xlsx_v3(pack, user, out_path=XLSX_PATH):
    if not openpyxl:
        raise RuntimeError("openpyxl 未安装，请先运行 pip install -r requirements.txt")
    wb = openpyxl.Workbook()
    navy_fill = PatternFill("solid", fgColor="2C4A6E")
    teal_fill = PatternFill("solid", fgColor="3B6B52")
    alt_fill = PatternFill("solid", fgColor="F9F7F2")
    done_fill = PatternFill("solid", fgColor="E6F4EA")
    wip_fill = PatternFill("solid", fgColor="FEF7E0")

    f_title = Font(name="微软雅黑", size=13.5, bold=True, color="FFFFFF")
    f_hdr = Font(name="微软雅黑", size=9.5, bold=True, color="FFFFFF")
    f_body = Font(name="微软雅黑", size=9.2, color="22201E")
    f_bold = Font(name="微软雅黑", size=9.2, bold=True, color="2C4A6E")
    thin = Side(style="thin", color="E2DDD5")
    bdr = Border(left=thin, right=thin, top=thin, bottom=thin)

    # Sheet 1: 12周学习树与进度总览
    ws1 = wb.active
    ws1.title = "系统学习树总览"
    ws1.merge_cells("A1:G1")
    ws1["A1"] = f"{pack['name']} — 学习进度汇总（导出：{datetime.now().strftime('%Y-%m-%d %H:%M')}）"
    ws1["A1"].font = f_title
    ws1["A1"].fill = navy_fill
    ws1["A1"].alignment = Alignment(horizontal="left", vertical="center", indent=1)
    ws1.row_dimensions[1].height = 32

    h1 = ["卷次", "周次", "主题关卡", "核心领域", "每日命题完成", "完成率", "核心问题"]
    ws1.row_dimensions[2].height = 24
    for j, h in enumerate(h1, 1):
        c = ws1.cell(2, j, h)
        c.font = f_hdr; c.fill = teal_fill; c.border = bdr
        c.alignment = Alignment(horizontal="center", vertical="center")

    vol_map = {v["id"]: f"{v['code']}·{v['title']}" for v in pack.get("volumes", [])}
    pp = user.get("propProgress", {})
    for idx, w in enumerate(pack.get("weeks", []), start=3):
        ws1.row_dimensions[idx].height = 28
        props = w.get("dailyPropositions", [])
        done_cnt = sum(1 for dp in props if pp.get(dp["id"], {}).get("done"))
        ratio = done_cnt / len(props) if props else 0
        vals = [vol_map.get(w["volumeId"], w["volumeId"]), w["id"], w["title"], w["theme"],
                f"{done_cnt}/{len(props)}", ratio, w["coreQuestion"]]
        for j, v in enumerate(vals, 1):
            c = ws1.cell(idx, j, v)
            c.font = f_bold if j == 2 else f_body
            c.border = bdr
            c.alignment = Alignment(horizontal="center" if j in (2, 5, 6) else "left", vertical="center", wrap_text=True)
            if j == 6:
                c.number_format = "0%"
                if ratio >= 1: c.fill = done_fill
                elif ratio > 0: c.fill = wip_fill
            elif idx % 2 == 1:
                c.fill = alt_fill
    for i, w in enumerate([24, 8, 30, 20, 13, 10, 44], 1):
        ws1.column_dimensions[get_column_letter(i)].width = w
    ws1.freeze_panes = "A3"

    # Sheet 2: 84个每日命题挑战记录
    ws2 = wb.create_sheet("每日命题思辨记录")
    ws2.merge_cells("A1:H1")
    ws2["A1"] = "每日哲学/政经命题与个人立场记录（84 题全表）"
    ws2["A1"].font = f_title; ws2["A1"].fill = navy_fill
    ws2["A1"].alignment = Alignment(horizontal="left", vertical="center", indent=1)
    ws2.row_dimensions[1].height = 30

    h2 = ["编号", "周次", "天数", "每日核心命题", "我的立场", "我的思考与修正", "状态", "引申主题"]
    ws2.row_dimensions[2].height = 24
    for j, h in enumerate(h2, 1):
        c = ws2.cell(2, j, h)
        c.font = f_hdr; c.fill = teal_fill; c.border = bdr
        c.alignment = Alignment(horizontal="center", vertical="center")

    r_idx = 3
    for w in pack.get("weeks", []):
        for dp in w.get("dailyPropositions", []):
            ws2.row_dimensions[r_idx].height = 34
            rec = pp.get(dp["id"], {})
            done_s = "已完成" if rec.get("done") else "待挑战"
            vals = [dp["id"], w["id"], f"Day {dp['day']}", dp["proposition"],
                    rec.get("stance", ""), rec.get("reflection", ""), done_s, dp.get("nextTopic", "")]
            for j, v in enumerate(vals, 1):
                c = ws2.cell(r_idx, j, v)
                c.font = f_bold if j == 1 else f_body
                c.border = bdr
                c.alignment = Alignment(horizontal="center" if j in (1, 2, 3, 5, 7) else "left", vertical="center", wrap_text=True)
                if j == 7 and done_s == "已完成":
                    c.fill = done_fill
                elif r_idx % 2 == 1:
                    c.fill = alt_fill
            r_idx += 1
    for i, w in enumerate([11, 8, 8, 42, 12, 36, 10, 26], 1):
        ws2.column_dimensions[get_column_letter(i)].width = w
    ws2.freeze_panes = "A3"

    # Sheet 3: 概念边界卡库
    ws3 = wb.create_sheet("概念边界卡库")
    ws3.merge_cells("A1:H1")
    ws3["A1"] = "PPE 概念边界卡库"
    ws3["A1"].font = f_title; ws3["A1"].fill = navy_fill
    ws3["A1"].alignment = Alignment(horizontal="left", vertical="center", indent=1)
    ws3.row_dimensions[1].height = 30
    h3 = ["卡号", "阶段", "思想家", "著作", "核心概念", "核心命题", "隐含前提与失效边界", "现实锚点"]
    ws3.row_dimensions[2].height = 24
    for j, h in enumerate(h3, 1):
        c = ws3.cell(2, j, h)
        c.font = f_hdr; c.fill = teal_fill; c.border = bdr
        c.alignment = Alignment(horizontal="center", vertical="center")
    for idx, card in enumerate(user.get("cards", []), start=3):
        ws3.row_dimensions[idx].height = 56
        vals = [card.get("id", ""), card.get("quarter", ""), card.get("thinker", ""), card.get("work", ""),
                card.get("concept", ""), card.get("proposition", ""), card.get("boundary", ""), card.get("realCase", "")]
        for j, v in enumerate(vals, 1):
            c = ws3.cell(idx, j, v)
            c.font = f_bold if j in (1, 5) else f_body
            c.border = bdr
            c.alignment = Alignment(horizontal="center" if j in (1, 2) else "left", vertical="top", wrap_text=True)
    for i, w in enumerate([9, 10, 16, 20, 18, 30, 34, 24], 1):
        ws3.column_dimensions[get_column_letter(i)].width = w
    ws3.freeze_panes = "A3"

    # Sheet 4: 立场演化时间线
    ws4 = wb.create_sheet("立场演化时间线")
    ws4.merge_cells("A1:F1")
    ws4["A1"] = "思想立场修正与演化时间线"
    ws4["A1"].font = f_title; ws4["A1"].fill = navy_fill
    ws4["A1"].alignment = Alignment(horizontal="left", vertical="center", indent=1)
    ws4.row_dimensions[1].height = 30
    h4 = ["日期", "节点", "触发命题/书目", "原有立场", "修正后立场", "关键洞察"]
    ws4.row_dimensions[2].height = 24
    for j, h in enumerate(h4, 1):
        c = ws4.cell(2, j, h)
        c.font = f_hdr; c.fill = teal_fill; c.border = bdr
        c.alignment = Alignment(horizontal="center", vertical="center")
    for idx, st in enumerate(user.get("stanceHistory", []), start=3):
        ws4.row_dimensions[idx].height = 48
        vals = [st.get("date", ""), st.get("stage", ""), st.get("trigger", ""),
                st.get("before", ""), st.get("after", ""), st.get("keyInsight", "")]
        for j, v in enumerate(vals, 1):
            c = ws4.cell(idx, j, v)
            c.font = f_bold if j == 2 else f_body
            c.border = bdr
            c.alignment = Alignment(horizontal="center" if j in (1, 2) else "left", vertical="top", wrap_text=True)
    for i, w in enumerate([13, 16, 24, 30, 32, 26], 1):
        ws4.column_dimensions[get_column_letter(i)].width = w
    ws4.freeze_panes = "A3"

    # Sheet 5: 原典 PDF 精读批注记录
    ws5 = wb.create_sheet("原典PDF精读笔记")
    ws5.merge_cells("A1:G1")
    ws5["A1"] = "原典书库 PDF 划词高亮与页边批注汇总"
    ws5["A1"].font = f_title; ws5["A1"].fill = navy_fill
    ws5["A1"].alignment = Alignment(horizontal="left", vertical="center", indent=1)
    ws5.row_dimensions[1].height = 30
    h5 = ["周次", "书目", "页码", "标签", "原文摘录", "我的批注与思考", "记录日期"]
    ws5.row_dimensions[2].height = 24
    for j, h in enumerate(h5, 1):
        c = ws5.cell(2, j, h)
        c.font = f_hdr; c.fill = teal_fill; c.border = bdr
        c.alignment = Alignment(horizontal="center", vertical="center")

    cat_map = {b["id"]: b for b in load_library_catalog().get("books", [])}
    r5 = 3
    for bid, anns in (user.get("pdfAnnotations") or {}).items():
        bmeta = cat_map.get(bid, {})
        for ann in anns:
            ws5.row_dimensions[r5].height = 44
            vals = [
                bmeta.get("weekId", ""),
                bmeta.get("title", bid),
                f"p.{ann.get('page', 1)}",
                f"【{ann.get('tag', '思')}】",
                ann.get("quote", ""),
                ann.get("note", ""),
                ann.get("updatedAt") or ann.get("createdAt", ""),
            ]
            for j, v in enumerate(vals, 1):
                c = ws5.cell(r5, j, v)
                c.font = f_bold if j in (1, 4) else f_body
                c.border = bdr
                c.alignment = Alignment(horizontal="center" if j in (1, 3, 4, 7) else "left", vertical="top", wrap_text=True)
                if r5 % 2 == 1:
                    c.fill = alt_fill
            r5 += 1
    for i, w in enumerate([8, 28, 8, 9, 36, 36, 13], 1):
        ws5.column_dimensions[get_column_letter(i)].width = w
    ws5.freeze_panes = "A3"

    wb.save(out_path)
    return out_path


class AtlasHandler(BaseHTTPRequestHandler):
    def log_message(self, format, *args):
        pass

    def _send_json(self, obj, code=200, extra_headers=None):
        body = json.dumps(obj, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        if extra_headers:
            for k, v in extra_headers.items():
                self.send_header(k, v)
        self.end_headers()
        self.wfile.write(body)

    def _send_file(self, path, head_only=False):
        if path.lower().endswith(".mjs"):
            ctype = "application/javascript; charset=utf-8"
        else:
            ctype, _ = mimetypes.guess_type(path)
            if not ctype:
                ctype = "application/octet-stream"
            if ctype.startswith("text/") or ctype in ("application/javascript", "application/json"):
                ctype = f"{ctype}; charset=utf-8"

        file_size = os.path.getsize(path)
        range_hdr = self.headers.get("Range")
        if range_hdr and range_hdr.startswith("bytes="):
            try:
                spec = range_hdr.replace("bytes=", "").split(",")[0].strip()
                start_s, end_s = spec.split("-", 1)
                start = int(start_s) if start_s else 0
                end = int(end_s) if end_s else file_size - 1
                start = max(0, min(start, file_size - 1))
                end = max(start, min(end, file_size - 1))
                length = end - start + 1
                self.send_response(206)
                self.send_header("Content-Type", ctype)
                self.send_header("Accept-Ranges", "bytes")
                self.send_header("Content-Range", f"bytes {start}-{end}/{file_size}")
                self.send_header("Content-Length", str(length))
                self.send_header("Cache-Control", "no-store")
                self.end_headers()
                if not head_only:
                    with open(path, "rb") as f:
                        f.seek(start)
                        remaining = length
                        while remaining > 0:
                            chunk = f.read(min(65536, remaining))
                            if not chunk:
                                break
                            self.wfile.write(chunk)
                            remaining -= len(chunk)
                return
            except Exception:
                pass

        self.send_response(200)
        self.send_header("Content-Type", ctype)
        self.send_header("Accept-Ranges", "bytes")
        self.send_header("Content-Length", str(file_size))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        if not head_only:
            with open(path, "rb") as f:
                while True:
                    chunk = f.read(65536)
                    if not chunk:
                        break
                    self.wfile.write(chunk)

    def _read_json_body(self):
        length = int(self.headers.get("Content-Length", "0"))
        raw = self.rfile.read(length).decode("utf-8") if length > 0 else "{}"
        return json.loads(raw)

    def do_HEAD(self):
        parsed = urlparse(self.path)
        if parsed.path == "/api/library/file":
            qs = parse_qs(parsed.query)
            rel = qs.get("path", [""])[0]
            full = _resolve_library_pdf(rel)
            if not full:
                self.send_response(404)
                self.end_headers()
                return
            self._send_file(full, head_only=True)
        else:
            self.send_response(200)
            self.end_headers()

    def do_GET(self):
        parsed = urlparse(self.path)
        if parsed.path == "/api/bootstrap":
            packs = load_all_packs()
            user = load_user()
            pid = user.get("activePackId", "ppe-standard-v1")
            if pid not in packs and packs:
                pid = next(iter(packs.keys()))
                user["activePackId"] = pid
            pack_list = [{
                "packId": p["packId"], "name": p["name"], "shortName": p.get("shortName", p["name"]),
                "version": p.get("version", "1.0.0"), "weeksCount": len(p.get("weeks", [])),
                "description": p.get("description", "")
            } for p in packs.values()]
            self._send_json({
                "packs": pack_list,
                "activePack": packs.get(pid),
                "user": user,
                "promptPresets": DEFAULT_PROMPT_TEMPLATES
            })
        elif parsed.path == "/api/library/catalog":
            self._send_json(load_library_catalog())
        elif parsed.path == "/api/llm/config":
            cfg = llm_bridge.load_llm_config(LLM_CONFIG_PATH)
            self._send_json(llm_bridge.public_llm_config(cfg))
        elif parsed.path == "/api/library/file":
            qs = parse_qs(parsed.query)
            rel = qs.get("path", [""])[0]
            full = _resolve_library_pdf(rel)
            if not full:
                self._send_json({"ok": False, "error": "PDF file not found"}, code=404)
                return
            self._send_file(full)
        elif parsed.path == "/api/pack/export":
            qs = parse_qs(parsed.query)
            packs = load_all_packs()
            user = load_user()
            pid = qs.get("packId", [user.get("activePackId", "ppe-standard-v1")])[0]
            pack = packs.get(pid)
            if not pack:
                self._send_json({"ok": False, "error": "Pack not found"}, code=404)
                return
            clean = {k: v for k, v in pack.items() if not k.startswith("_")}
            self._send_json(clean, extra_headers={
                "Content-Disposition": f'attachment; filename="{pid}_opensource.json"'
            })
        elif parsed.path == "/api/user/export":
            user = load_user()
            self._send_json(user, extra_headers={
                "Content-Disposition": 'attachment; filename="dialectic_atlas_backup.json"'
            })
        elif parsed.path == "/api/health":
            self._send_json({"ok": True, "version": "4.2-agora-library"})
        elif not parsed.path.startswith("/api/"):
            rel = parsed.path.lstrip("/")
            if os.path.isdir(DIST_DIR):
                candidate = os.path.normpath(os.path.join(DIST_DIR, rel))
                if rel and candidate.startswith(DIST_DIR) and os.path.isfile(candidate):
                    self._send_file(candidate)
                    return
                dist_index = os.path.join(DIST_DIR, "index.html")
                if os.path.isfile(dist_index):
                    self._send_file(dist_index)
                    return
            if os.path.isfile(INDEX_PATH):
                self._send_file(INDEX_PATH)
                return
            hint_html = (
                "<!doctype html><html lang='zh-CN'><meta charset='utf-8'/>"
                "<title>Agora · 首次构建提示</title>"
                "<body style='font-family:system-ui,sans-serif;background:#F9F7F2;color:#22201E;padding:48px;max-width:640px;margin:auto;line-height:1.8'>"
                "<h2 style='color:#2C4A6E'>Agora · 雅典广场 — 尚未编译前端</h2>"
                "<p>请在项目根目录运行以下命令编译前端静态资源，然后刷新本页：</p>"
                "<pre style='background:#F3EFE6;padding:16px;border-radius:8px;border:1px solid #E2DDD5'>cd frontend\nnpm install\nnpm run build</pre>"
                "</body></html>"
            ).encode("utf-8")
            self.send_response(200)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.send_header("Content-Length", str(len(hint_html)))
            self.end_headers()
            self.wfile.write(hint_html)
        else:
            self._send_json({"error": "Not found"}, code=404)

    def do_PUT(self):
        parsed = urlparse(self.path)
        if parsed.path == "/api/user":
            try:
                data = self._read_json_body()
                saved = save_user(data)
                self._send_json({"ok": True, "updatedAt": saved["updatedAt"]})
            except Exception as e:
                self._send_json({"ok": False, "error": str(e)}, code=400)
        elif parsed.path == "/api/llm/config":
            try:
                patch = self._read_json_body()
                saved = llm_bridge.save_llm_config(LLM_CONFIG_PATH, patch)
                self._send_json({"ok": True, "config": llm_bridge.public_llm_config(saved)})
            except Exception as e:
                self._send_json({"ok": False, "error": str(e)}, code=400)
        else:
            self._send_json({"error": "Not found"}, code=404)

    def do_POST(self):
        parsed = urlparse(self.path)
        if parsed.path == "/api/llm/test":
            try:
                patch = self._read_json_body()
                cur = llm_bridge.load_llm_config(LLM_CONFIG_PATH)
                merged = dict(cur)
                for k in ("provider", "baseUrl", "model", "useProxy", "proxyUrl", "temperature"):
                    if k in patch:
                        merged[k] = patch[k]
                if patch.get("apiKey") and str(patch["apiKey"]).strip():
                    merged["apiKey"] = str(patch["apiKey"]).strip()
                res = llm_bridge.test_llm_connection(merged)
                self._send_json(res, code=200 if res.get("ok") else 400)
            except Exception as e:
                self._send_json({"ok": False, "error": str(e)}, code=400)
        elif parsed.path == "/api/chat/stream":
            try:
                payload = self._read_json_body()
                cfg = llm_bridge.load_llm_config(LLM_CONFIG_PATH)
                messages = payload.get("messages") or []
                depth = str(payload.get("depth") or "beginner")
                chapter_ctx = str(payload.get("chapterContext") or "")
                self.send_response(200)
                self.send_header("Content-Type", "text/event-stream; charset=utf-8")
                self.send_header("Cache-Control", "no-store")
                self.send_header("Connection", "close")
                self.end_headers()
                for evt in llm_bridge.iter_chat_stream(cfg, messages, depth=depth, chapter_context=chapter_ctx):
                    line = f"data: {json.dumps(evt, ensure_ascii=False)}\n\n".encode("utf-8")
                    self.wfile.write(line)
                    self.wfile.flush()
            except BrokenPipeError:
                pass
            except Exception as e:
                try:
                    err_line = f"data: {json.dumps({'type': 'error', 'error': str(e)}, ensure_ascii=False)}\n\n".encode("utf-8")
                    self.wfile.write(err_line)
                    self.wfile.flush()
                except Exception:
                    pass
        elif parsed.path == "/api/chat/propositions":
            try:
                payload = self._read_json_body()
                cfg = llm_bridge.load_llm_config(LLM_CONFIG_PATH)
                mode = str(payload.get("mode") or "study")
                if mode not in ("study", "chat"):
                    mode = "study"
                context_summary = str(payload.get("contextSummary") or "")
                exclude_titles = payload.get("excludeTitles") or []
                res = llm_bridge.generate_propositions(
                    cfg,
                    mode=mode,
                    context_summary=context_summary,
                    exclude_titles=exclude_titles,
                )
                self._send_json(res, code=200)
            except Exception as e:
                self._send_json({"ok": False, "error": str(e)}, code=400)
        elif parsed.path == "/api/library/export-annotated":
            try:
                payload = self._read_json_body()
                book_id = str(payload.get("bookId") or "")
                rel_path = str(payload.get("relPath") or "")
                full = _resolve_library_pdf(rel_path)
                if not full:
                    self._send_json({"ok": False, "error": "找不到原典 PDF 文件"}, code=404)
                    return
                user = load_user()
                anns = payload.get("annotations")
                if anns is None:
                    anns = (user.get("pdfAnnotations") or {}).get(book_id, [])
                pdf_bytes = build_annotated_pdf_bytes(full, anns)
                stem = os.path.splitext(os.path.basename(full))[0]
                out_name = f"{stem}_笔记版.pdf"
                self.send_response(200)
                self.send_header("Content-Type", "application/pdf")
                self.send_header("Content-Length", str(len(pdf_bytes)))
                self.send_header(
                    "Content-Disposition",
                    f"attachment; filename=\"annotated.pdf\"; filename*=UTF-8''{quote(out_name)}",
                )
                self.send_header("Cache-Control", "no-store")
                self.end_headers()
                self.wfile.write(pdf_bytes)
            except Exception as e:
                self._send_json({"ok": False, "error": str(e)}, code=500)
        elif parsed.path == "/api/export/xlsx":
            try:
                packs = load_all_packs()
                user = load_user()
                pack = packs.get(user.get("activePackId")) or next(iter(packs.values()))
                out_path = export_xlsx_v3(pack, user)
                self._send_json({"ok": True, "path": out_path})
            except Exception as e:
                self._send_json({"ok": False, "error": str(e)}, code=500)
        elif parsed.path == "/api/pack/import":
            try:
                pack = self._read_json_body()
                if "weeks" not in pack or "volumes" not in pack:
                    raise ValueError("课包 JSON 必须包含 volumes 与 weeks 字段")
                pid = "".join(c for c in str(pack.get("packId", f"custom-{datetime.now().strftime('%H%M%S')}")) if c.isalnum() or c in "-_")
                pack["packId"] = pid
                out_fp = os.path.join(PACKS_DIR, f"{pid}.json")
                with open(out_fp, "w", encoding="utf-8") as f:
                    json.dump(pack, f, ensure_ascii=False, indent=2)
                with _profile_lock:
                    user = load_user()
                    user["activePackId"] = pid
                    if pack["weeks"]:
                        user["activeWeekId"] = pack["weeks"][0]["id"]
                    save_user(user)
                self._send_json({"ok": True, "packId": pid})
            except Exception as e:
                self._send_json({"ok": False, "error": str(e)}, code=400)
        elif parsed.path == "/api/user/reset":
            try:
                u = default_user_profile()
                u["cards"] = []; u["marginNotes"] = []; u["stanceHistory"] = []
                save_user(u)
                self._send_json({"ok": True})
            except Exception as e:
                self._send_json({"ok": False, "error": str(e)}, code=500)
        else:
            self._send_json({"error": "Not found"}, code=404)


def main():
    parser = argparse.ArgumentParser(description="Agora · 雅典广场 Server")
    parser.add_argument("--host", default="127.0.0.1")
    parser.add_argument("--port", type=int, default=8765)
    parser.add_argument("--open", action="store_true")
    args = parser.parse_args()

    std_pack = os.path.join(PACKS_DIR, "ppe_standard_v1.json")
    if not os.path.exists(std_pack):
        sys.path.insert(0, PACKS_DIR)
        import build_standard_pack
        build_standard_pack.build_pack()

    load_user()
    url = f"http://{args.host}:{args.port}"
    try:
        server = ThreadingHTTPServer((args.host, args.port), AtlasHandler)
    except OSError:
        print(f"Agora Studio is already running at {url}")
        if args.open:
            webbrowser.open(url)
        return
    print(f"Agora Studio v4.2 running at {url}")
    print(f"Packs dir: {PACKS_DIR} | Library dir: {LIBRARY_DIR} | User data: {USER_PATH}")
    sys.stdout.flush()
    if args.open:
        webbrowser.open(url)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nShutting down Agora Studio.")
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
