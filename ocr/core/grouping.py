# grouping.py — Satır gruplama, formatlama ve ROI-içinde-digit filtreleme
import re
from typing import List, Dict, Any
from .config import ROW_GAP_MULTIPLIER, MIN_ROW_GAP


def group_rows(digits: List[Dict[str, Any]]) -> List[List[Dict[str, Any]]]:
    """Digit'leri Y koordinatına göre satırlara gruplar, her satırı X'e göre sıralar."""
    if not digits:
        return []
    centers_y = [(d["box"][1] + d["box"][3]) / 2.0 for d in digits]
    heights = [(d["box"][3] - d["box"][1]) for d in digits]
    median_h = max(1.0, sum(heights) / len(heights))
    row_gap = max(MIN_ROW_GAP, median_h * ROW_GAP_MULTIPLIER)

    order_y = sorted(range(len(digits)), key=lambda i: centers_y[i])
    used = [False] * len(digits)

    rows = []
    for i in order_y:
        if used[i]:
            continue
        cy_ref = centers_y[i]
        this_row_idx = [i]
        used[i] = True
        for j in order_y:
            if used[j]:
                continue
            if abs(centers_y[j] - cy_ref) <= row_gap:
                this_row_idx.append(j)
                used[j] = True
        row_digits = [digits[k] for k in this_row_idx]
        row_digits.sort(key=lambda d: (d["box"][0] + d["box"][2]) / 2.0)
        rows.append(row_digits)

    rows.sort(key=lambda row: sum((d["box"][1] + d["box"][3]) / 2.0 for d in row) / len(row))
    return rows


def format_two_rows_per_line(rows: List[List[Dict[str, Any]]]) -> str:
    """Satırları ikişer ikişer birleştirip boşlukla ayırır (örn: '123 456')."""
    row_texts = ["".join(str(int(d["cls"])) for d in row) for row in rows]
    lines = []
    for i in range(0, len(row_texts), 2):
        if i + 1 < len(row_texts):
            lines.append(f"{row_texts[i]} {row_texts[i+1]}")
        else:
            lines.append(row_texts[i])
    return " ".join(lines)


def digits_inside_roi(roi_box: tuple, digit_items: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
    """Merkezi ROI bbox'i içinde olan digit'leri döndürür."""
    rx1, ry1, rx2, ry2 = roi_box
    inside = []
    for it in digit_items:
        x1, y1, x2, y2 = it["box"]
        cx, cy = (x1 + x2) / 2, (y1 + y2) / 2
        if rx1 <= cx <= rx2 and ry1 <= cy <= ry2:
            inside.append(it)
    return inside


def clean_ocr_text(text: str) -> str:
    """Sadece rakam ve boşluk bırak, diğer karakterleri temizle."""
    return re.sub(r"[^\d\s]", "", text).strip()