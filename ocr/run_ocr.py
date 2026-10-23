import sys
import json
import os
import cv2
import numpy as np
from pathlib import Path
from ultralytics import YOLO

# Core modülünden tüm yardımcıları import et
from core import (
    DIGIT_MODEL_PATH,
    ROI_MODEL_PATH,
    CONF_DIGIT,
    CONF_ROI,
    MERGE_IOU,
    nms_agnostic_keep_best,
    order_rois_pca,
    digits_inside_roi,
    group_rows,
    format_two_rows_per_line,
    clean_ocr_text,
)

# Suppress Ultralytics logs
import logging
logging.getLogger("ultralytics").setLevel(logging.WARNING)


def process_image(img_path: str) -> dict:
    """Görseli işle, tespit edilen slab numaralarını döndür."""
    # Modelleri yükle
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

    # ASAMA 1: Tüm görseldeki rakamları bul
    det_digits = digit_model.predict(img, conf=CONF_DIGIT, verbose=False)[0]
    raw_digits = []
    if det_digits.boxes is not None:
        for box in det_digits.boxes:
            x1, y1, x2, y2 = [float(v) for v in box.xyxy[0].cpu().numpy()]
            cls = int(box.cls[0].cpu().numpy())
            conf = float(box.conf[0].cpu().numpy())
            raw_digits.append({"cls": cls, "conf": conf, "box": (x1, y1, x2, y2)})

    digit_items = nms_agnostic_keep_best(raw_digits, MERGE_IOU)

    # ASAMA 2: Tüm görseldeki kütükleri (ROIs) bul
    det_rois = roi_model.predict(img, conf=CONF_ROI, verbose=False)[0]
    roi_items = []
    if det_rois.boxes is not None:
        for box in det_rois.boxes:
            x1, y1, x2, y2 = [float(v) for v in box.xyxy[0].cpu().numpy()]
            conf = float(box.conf[0].cpu().numpy())
            roi_items.append({"cls": None, "conf": conf, "box": (x1, y1, x2, y2)})

    roi_items = nms_agnostic_keep_best(roi_items, MERGE_IOU)
    roi_items, origin, axis_vec = order_rois_pca(roi_items, prefer_top_first=True)

    if not roi_items:
        return {"error": "Görselde okunabilecek bir alan (kütük/slab) bulunamadı."}

    results = []

    # ASAMA 3: Kütüklerin içinde kalan rakamları grupla
    for idx, roi in enumerate(roi_items):
        dins = digits_inside_roi(roi["box"], digit_items)
        rows = group_rows(dins)
        text_multi = format_two_rows_per_line(rows)
        if text_multi:
            clean_text = clean_ocr_text(text_multi)
            if clean_text:
                results.append(clean_text)

    # Sonuçları JSON olarak döndür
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