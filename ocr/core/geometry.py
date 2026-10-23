# geometry.py — IOU ve NMS yardımcıları
from typing import List, Dict, Any


def iou_xyxy(a: tuple, b: tuple) -> float:
    """İki bbox (x1, y1, x2, y2) arasındaki IoU'yu hesaplar."""
    ax1, ay1, ax2, ay2 = a
    bx1, by1, bx2, by2 = b
    ix1, iy1 = max(ax1, bx1), max(ay1, by1)
    ix2, iy2 = min(ax2, bx2), min(ay2, by2)
    iw, ih = max(0.0, ix2 - ix1), max(0.0, iy2 - iy1)
    inter = iw * ih
    if inter <= 0:
        return 0.0
    area_a = max(0.0, ax2 - ax1) * max(0.0, ay2 - ay1)
    area_b = max(0.0, bx2 - bx1) * max(0.0, by2 - by1)
    union = area_a + area_b - inter
    return inter / union if union > 0 else 0.0


def nms_agnostic_keep_best(items: List[Dict[str, Any]], iou_thr: float) -> List[Dict[str, Any]]:
    """Class-agnostic NMS: en yüksek confidence'lı box'ı tut, IoU > threshold olanları bastır."""
    if not items:
        return []
    items = sorted(items, key=lambda d: d["conf"], reverse=True)
    keep = []
    suppressed = [False] * len(items)
    for i in range(len(items)):
        if suppressed[i]:
            continue
        keep.append(items[i])
        for j in range(i + 1, len(items)):
            if suppressed[j]:
                continue
            if iou_xyxy(items[i]["box"], items[j]["box"]) >= iou_thr:
                suppressed[j] = True
    return keep