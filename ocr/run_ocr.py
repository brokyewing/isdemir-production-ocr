import sys
import json
import os
import cv2
import numpy as np
from pathlib import Path
from ultralytics import YOLO
import re

# Model paths and constants
CURRENT_DIR = Path(__file__).resolve().parent
ROI_MODEL_PATH = CURRENT_DIR / "roi_best.pt"
DIGIT_MODEL_PATH = CURRENT_DIR / "digit.pt"
CONF_ROI = 0.25
CONF_DIGIT = 0.1
MERGE_IOU  = 0.35

# Suppress Ultralytics logs
import logging
logging.getLogger("ultralytics").setLevel(logging.WARNING)

def iou_xyxy(a, b):
    ax1, ay1, ax2, ay2 = a
    bx1, by1, bx2, by2 = b
    ix1, iy1 = max(ax1, bx1), max(ay1, by1)
    ix2, iy2 = min(ax2, bx2), min(ay2, by2)
    iw, ih = max(0.0, ix2 - ix1), max(0.0, iy2 - iy1)
    inter = iw * ih
    if inter <= 0: return 0.0
    area_a = max(0.0, ax2 - ax1) * max(0.0, ay2 - ay1)
    area_b = max(0.0, bx2 - bx1) * max(0.0, by2 - by1)
    union = area_a + area_b - inter
    return inter / union if union > 0 else 0.0

def nms_agnostic_keep_best(items, iou_thr):
    if not items: return []
    items = sorted(items, key=lambda d: d["conf"], reverse=True)
    keep = []
    suppressed = [False] * len(items)
    for i in range(len(items)):
        if suppressed[i]: continue
        keep.append(items[i])
        for j in range(i+1, len(items)):
            if suppressed[j]: continue
            if iou_xyxy(items[i]["box"], items[j]["box"]) >= iou_thr:
                suppressed[j] = True
    return keep

def rois_from_digits(digit_items, img_shape, link_ratio=0.12, min_cluster=1):
    if not digit_items:
        return []
    H, W = img_shape[:2]
    pts = np.array([[(d["box"][0]+d["box"][2])/2.0, (d["box"][1]+d["box"][3])/2.0] for d in digit_items], dtype=np.float32)
    thr = max(8.0, link_ratio * max(H, W))

    N = len(pts)
    adj = [[] for _ in range(N)]
    for i in range(N):
        for j in range(i+1, N):
            if np.linalg.norm(pts[i]-pts[j]) <= thr:
                adj[i].append(j); adj[j].append(i)

    seen = [False]*N
    clusters = []
    for i in range(N):
        if seen[i]: continue
        q=[i]; seen[i]=True; comp=[i]
        while q:
            u=q.pop()
            for v in adj[u]:
                if not seen[v]:
                    seen[v]=True; q.append(v); comp.append(v)
        if len(comp) >= min_cluster:
            clusters.append(comp)

    rois = []
    if clusters:
        for comp in clusters:
            xs = []; ys = []
            for k in comp:
                x1,y1,x2,y2 = digit_items[k]["box"]
                xs += [x1, x2]; ys += [y1, y2]
            rois.append({"cls": None, "conf": 1.0, "box": (min(xs), min(ys), max(xs), max(ys))})
    else:
        xs = [d["box"][0] for d in digit_items] + [d["box"][2] for d in digit_items]
        ys = [d["box"][1] for d in digit_items] + [d["box"][3] for d in digit_items]
        rois = [{"cls": None, "conf": 1.0, "box": (min(xs), min(ys), max(xs), max(ys))}]
    return rois

def order_rois_pca(rois, prefer_top_first=True):
    if not rois:
        return [], None, None
    if len(rois) == 1:
        box = rois[0]["box"]
        c = np.array([[(box[0]+box[2])/2.0, (box[1]+box[3])/2.0]], dtype=np.float32)
        v = np.array([0.0, -1.0], dtype=np.float32)
        return rois, c.mean(axis=0), v

    centers = np.array(
        [[(r["box"][0]+r["box"][2])/2.0, (r["box"][1]+r["box"][3])/2.0] for r in rois],
        dtype=np.float32
    )
    mean = centers.mean(axis=0)
    X = centers - mean
    _, _, Vh = np.linalg.svd(X, full_matrices=False)
    v = Vh[0].astype(np.float32)

    if prefer_top_first:
        if v[1] > 0: v = -v
    else:
        if v[1] < 0: v = -v

    order = np.argsort(centers[:, 1]) if prefer_top_first else np.argsort(-centers[:, 1])
    ordered = [rois[i] for i in order.tolist()]
    return ordered, mean, v

def group_rows(digits):
    if not digits:
        return []
    centers_y = [ (d["box"][1] + d["box"][3]) / 2.0 for d in digits ]
    heights   = [ (d["box"][3] - d["box"][1]) for d in digits ]
    median_h  = max(1.0, sum(heights) / len(heights))
    row_gap   = max(10.0, median_h * 0.60)

    order_y = sorted(range(len(digits)), key=lambda i: centers_y[i])
    used = [False]*len(digits)

    rows = []
    for i in order_y:
        if used[i]: continue
        cy_ref = centers_y[i]
        this_row_idx = [i]
        used[i] = True
        for j in order_y:
            if used[j]: continue
            if abs(centers_y[j] - cy_ref) <= row_gap:
                this_row_idx.append(j)
                used[j] = True
        row_digits = [digits[k] for k in this_row_idx]
        row_digits.sort(key=lambda d: (d["box"][0] + d["box"][2]) / 2.0)
        rows.append(row_digits)

    rows.sort(key=lambda row: sum((d["box"][1] + d["box"][3]) / 2.0 for d in row) / len(row))
    return rows

def format_two_rows_per_line(rows):
    row_texts = ["".join(str(int(d["cls"])) for d in row) for row in rows]
    lines = []
    for i in range(0, len(row_texts), 2):
        if i+1 < len(row_texts):
            lines.append(f"{row_texts[i]} {row_texts[i+1]}")
        else:
            lines.append(row_texts[i])
    return " ".join(lines) # Changed to space separated instead of newline for easier parsing

def digits_inside_roi(roi_box, digit_items):
    rx1, ry1, rx2, ry2 = roi_box
    inside = []
    for it in digit_items:
        x1,y1,x2,y2 = it["box"]
        cx, cy = (x1+x2)/2, (y1+y2)/2
        if rx1 <= cx <= rx2 and ry1 <= cy <= ry2:
            inside.append(it)
    return inside

def process_image(img_path):
    # Load models lazily
    try:
        if not os.path.exists(ROI_MODEL_PATH):
            return {"error": f"Lütfen roi_best.pt dosyasını {ROI_MODEL_PATH} dizinine kopyalayın."}
            
        roi_model = YOLO(ROI_MODEL_PATH)
        digit_model = YOLO(DIGIT_MODEL_PATH)
    except Exception as e:
        return {"error": f"Modeller yüklenemedi: {str(e)}"}

    img = cv2.imread(img_path)
    if img is None:
        return {"error": f"Görsel okunamadı: {img_path}"}

    # ASAMA 1: Tum Gorseldeki Rakamlari Bul
    det_digits = digit_model.predict(img, conf=CONF_DIGIT, verbose=False)[0]
    raw_digits = []
    if det_digits.boxes is not None:
        for box in det_digits.boxes:
            x1,y1,x2,y2 = [float(v) for v in box.xyxy[0].cpu().numpy()]
            cls  = int(box.cls[0].cpu().numpy())
            conf = float(box.conf[0].cpu().numpy())
            raw_digits.append({"cls": cls, "conf": conf, "box": (x1,y1,x2,y2)})

    digit_items = nms_agnostic_keep_best(raw_digits, MERGE_IOU)

    # ASAMA 2: Tum Gorseldeki Kutukleri (ROIs) Bul
    det_rois = roi_model.predict(img, conf=CONF_ROI, verbose=False)[0]
    roi_items = []
    if det_rois.boxes is not None:
        for box in det_rois.boxes:
            x1,y1,x2,y2 = [float(v) for v in box.xyxy[0].cpu().numpy()]
            conf = float(box.conf[0].cpu().numpy())
            roi_items.append({"cls": None, "conf": conf, "box": (x1,y1,x2,y2)})
    
    roi_items = nms_agnostic_keep_best(roi_items, MERGE_IOU)
    roi_items, origin, axis_vec = order_rois_pca(roi_items, prefer_top_first=True)

    if not roi_items:
        return {"error": "Görselde okunabilecek bir alan (kütük/slab) bulunamadı."}

    results = []

    # ASAMA 3: Kutuklerin Icinde Kalan Rakamlari Grupla
    for idx, roi in enumerate(roi_items):
        dins = digits_inside_roi(roi["box"], digit_items)
        rows = group_rows(dins)
        text_multi = format_two_rows_per_line(rows)
        if text_multi:
            # Sadece sayilari ve bosluklari alalim
            clean_text = re.sub(r'[^\d\s]', '', text_multi).strip()
            if clean_text:
                results.append(clean_text)

    # Return results as JSON
    if results:
         return {"success": True, "results": results}
    else:
         return {"success": False, "error": "Kütük bulundu ama üzerinde anlaşılabilir rakam tespit edilemedi."}

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print(json.dumps({"error": "Resim yolu belirtilmedi. Kullanım: python run_ocr.py <resim_yolu>"}))
        sys.exit(1)
        
    img_path = sys.argv[1]
    
    if not os.path.exists(img_path):
        print(json.dumps({"error": f"Resim bulunamadı: {img_path}"}))
        sys.exit(1)
        
    try:
        result = process_image(img_path)
        print(json.dumps(result))
    except Exception as e:
        print(json.dumps({"error": f"İşlem sırasında beklenmedik hata: {str(e)}"}))
        sys.exit(1)
