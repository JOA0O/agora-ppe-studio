# -*- coding: utf-8 -*-
# SPDX-License-Identifier: LicenseRef-MITNC-1.1
# Rights-Reserved: TDM reserved under EU 2019/790 Art. 4(3), subject to LICENSE
"""Build and validate the Agora PPE Standard Curriculum Pack (packs/ppe_standard_v1.json)."""
import json
import os
import sys

PACKS_DIR = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, PACKS_DIR)

from vol1_2_data import VOLUMES_1_2, WEEKS_1_2
from vol3_4_data import VOLUMES_3_4, WEEKS_3_4

OUT_PATH = os.path.join(PACKS_DIR, "ppe_standard_v1.json")


def build_pack():
    volumes = VOLUMES_1_2 + VOLUMES_3_4
    weeks = WEEKS_1_2 + WEEKS_3_4

    # Cross-week bridge edges connecting the 12 weekly universes in Global Panorama view
    global_bridges = [
        {"id": "gb01", "source": "hume", "target": "bentham", "type": "extends", "label": "经验主义人性观启发功利主义计算"},
        {"id": "gb02", "source": "kant", "target": "kant_e", "type": "extends", "label": "纯粹理性批判 → 实践理性与绝对律令"},
        {"id": "gb03", "source": "kant_e", "target": "kant_ir", "type": "extends", "label": "道德自律 → 永久和平国际法构想"},
        {"id": "gb04", "source": "popper", "target": "popper_end", "type": "extends", "label": "科学证伪主义 → 开放社会与渐进工程"},
        {"id": "gb05", "source": "nietzsche", "target": "foucault", "type": "extends", "label": "道德谱系学 → 现代规训权力谱系"},
        {"id": "gb06", "source": "hegel", "target": "marx_c", "type": "extends", "label": "主奴辩证法 → 政治经济学资本矛盾"},
        {"id": "gb07", "source": "marx_y", "target": "marx_c", "type": "extends", "label": "早期劳动异化 → 成熟资本积累理论"},
        {"id": "gb08", "source": "marx_c", "target": "marx_m", "type": "extends", "label": "剩余价值理论 → 机器论一般智力预言"},
        {"id": "gb09", "source": "hobbes", "target": "weber", "type": "extends", "label": "主权契约 → 国家合法暴力垄断定义"},
        {"id": "gb10", "source": "hobbes", "target": "waltz", "type": "extends", "label": "自然状态战争 → 国际无政府安全困境"},
        {"id": "gb11", "source": "weber", "target": "weber_p", "type": "synthesizes", "label": "法理官僚铁笼 × 新教伦理扳道工"},
        {"id": "gb12", "source": "weber", "target": "weber_end", "type": "extends", "label": "政治责任伦理 → 除魅后的清明行动"},
        {"id": "gb13", "source": "smith", "target": "marx_c", "type": "opposes", "label": "古典劳动价值与分工 → 剩余价值批判"},
        {"id": "gb14", "source": "hayek", "target": "polanyi", "type": "opposes", "label": "1944 同年世纪对撞：分散知识市场 vs 社会双向运动"},
        {"id": "gb15", "source": "hayek", "target": "friedman", "type": "extends", "label": "奥地利自由市场 → 芝加哥货币主义"},
        {"id": "gb16", "source": "coase", "target": "north", "type": "extends", "label": "微观交易成本 → 宏观制度变迁与路径依赖"},
        {"id": "gb17", "source": "olson", "target": "acemoglu", "type": "synthesizes", "label": "利益小集团劫持 × 汲取性制度锁死"},
        {"id": "gb18", "source": "rawls", "target": "sen", "type": "synthesizes", "label": "公平正义原则 → 实质可行能力发展观"},
        {"id": "gb19", "source": "foucault", "target": "han", "type": "extends", "label": "外在规训社会 → 内在功绩倦怠社会"},
        {"id": "gb20", "source": "bourdieu", "target": "hirsch", "type": "synthesizes", "label": "文化资本区隔 × 位置商品稀缺门槛"},
        {"id": "gb21", "source": "polanyi", "target": "perez", "type": "synthesizes", "label": "市场重嵌社会 × 技术泡沫转折点制度重塑"},
        {"id": "gb22", "source": "acemoglu", "target": "acemoglu_ai", "type": "extends", "label": "包容性制度框架 → AI 技术方向权力博弈"}
    ]

    pack = {
        "packId": "ppe-standard-v1",
        "name": "PPE 政治·经济·哲学系统思辨课包（开源标准版）",
        "shortName": "PPE 标准课包 · 12 周",
        "version": "1.0.0",
        "license": "LicenseRef-MITNC-1.1",
        "author": "Agora Open Community",
        "description": "面向自学者的 4 卷 12 周政治·经济·哲学系统学习树：每天 1 个具体哲学/政经命题（共 84 个），通过不断反驳辩论自然引申出新主题；每周拥有独立的思想家星图、历史时间轴与命题辩论树。",
        "volumes": volumes,
        "weeks": weeks,
        "globalBridgeEdges": global_bridges
    }

    # Strict referential validation
    all_thinker_ids = set()
    week_ids = {w["id"] for w in weeks}
    total_props = 0
    for w in weeks:
        wid = w["id"]
        for pre in w["prereq"]:
            assert pre in week_ids, f"{wid}: invalid prereq {pre}"
        wt_ids = {t["id"] for t in w["thinkers"]}
        for tid in wt_ids:
            assert tid not in all_thinker_ids, f"Duplicate thinker id across weeks: {tid}"
            all_thinker_ids.add(tid)
        for e in w["edges"]:
            assert e["source"] in wt_ids and e["target"] in wt_ids, f"{wid}: bad edge {e}"
        assert len(w["dailyPropositions"]) == 7, f"{wid}: expected 7 daily propositions, got {len(w['dailyPropositions'])}"
        total_props += len(w["dailyPropositions"])
        for dp in w["dailyPropositions"]:
            assert dp["thinkerId"] in wt_ids, f"{wid} {dp['id']}: bad thinkerId {dp['thinkerId']}"
        dt_ids = {n["id"] for n in w["debateTree"]}
        for dn in w["debateTree"]:
            if dn["parentId"] is not None:
                assert dn["parentId"] in dt_ids, f"{wid} {dn['id']}: bad parentId {dn['parentId']}"
            for tid in dn["thinkers"]:
                assert tid in wt_ids, f"{wid} {dn['id']}: bad thinker ref {tid}"

    for ge in global_bridges:
        assert ge["source"] in all_thinker_ids and ge["target"] in all_thinker_ids, f"Bad global bridge: {ge}"

    with open(OUT_PATH, "w", encoding="utf-8") as f:
        json.dump(pack, f, ensure_ascii=False, indent=2)

    print(f"BUILT & VALIDATED: {OUT_PATH}")
    print(f"  Volumes: {len(volumes)} | Weeks: {len(weeks)} | Thinkers: {len(all_thinker_ids)} | Daily Propositions: {total_props} | Global Bridges: {len(global_bridges)}")


if __name__ == "__main__":
    build_pack()
