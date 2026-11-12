import base64
import json
import logging
import os
import sys
from pathlib import Path

import cv2
import numpy as np
from ultralytics import YOLO

# Core modülünden tüm yardımcıları import et
from core import (
    COLOR_INDEX,
    COLOR_ROI_BOX,
    COLOR_TEXT,
    CONF_DIGIT,
    CONF_ROI,
    DEBUG_DRAW_INDEX,
    DIGIT_MODEL_PATH,
    MERGE_IOU,
    ROI_MODEL_PATH,
    clean_ocr_text,
    digits_inside_roi,
    format_two_rows_per_line,
    group_rows,
    nms_agnostic_keep_best,
    order_rois_pca,
)

# Suppress Ultralytics logs
logging.getLogger("ultralytics").setLevel(logging.WARNING)


def _encode_annotated_jpeg(img: np.ndarray, max_width: int = 1280) -> str | None:
    """İşaretlenmiş (bounding box çizilmiş) görseli base64 JPEG data URL olarak kodlar."""
    try:
        h, w = img.shape[:2]
        if w > max_width:
            scale = max_width / float(w)
            img = cv2.resize(img, (max_width, int(h * scale)), interpolation=cv2.INTER_AREA)
        ok, buf = cv2.imencode(".jpg", img, [int(cv2.IMWRITE_JPEG_QUALITY), 84])
        if not ok:
            return None
        b64 = base64.b64encode(buf.tobytes()).decode("ascii")
        return f"data:image/jpeg;base64,{b64}"
    except Exception:
        return None


def process_image(img_path: str) -> dict:
    """Görseli işle, tespit edilen slab numaralarını ve işaretlenmiş görseli döndür."""
    try:
        if not os.path.exists(ROI_MODEL_PATH):
            return {"error": f"Lütfen roi_best.pt dosyasını {ROI_MODEL_PATH} dizinine kopyalayın."}
        if not os.path.exists(DIGIT_MODEL_PATH):
            return {"error": f"Lütfen digit.pt dosyasını {DIGIT_MODEL_PATH} dizinine kopyalayın."}

        roi_model = YOLO(str(ROI_MODEL_PATH))
        digit_model = YOLO(str(DIGIT_MODEL_PATH))
    except Exception as e:
        return {"error": f"Modeller yüklenemedi: {str(e)}"}

    img = cv2.imread(img_path)
    if img is None:
        return {"error": f"Görsel okunamadı: {img_path}"}

    # AŞAMA 1: Tüm görseldeki rakamları bul
    det_digits = digit_model.predict(img, conf=CONF_DIGIT, verbose=False)[0]
    raw_digits = []
    if det_digits.boxes is not None:
        for box in det_digits.boxes:
            x1, y1, x2, y2 = [float(v) for v in box.xyxy[0].cpu().numpy()]
            cls = int(box.cls[0].cpu().numpy())
            conf = float(box.conf[0].cpu().numpy())
            raw_digits.append({"cls": cls, "conf": conf, "box": (x1, y1, x2, y2)})

    digit_items = nms_agnostic_keep_best(raw_digits, MERGE_IOU)

    # AŞAMA 2: Tüm görseldeki kütükleri (ROIs) bul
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

    annotated = img.copy()
    results = []

    # AŞAMA 3: Kütüklerin içinde kalan rakamları grupla ve kutuları çiz
    for idx, roi in enumerate(roi_items):
        rx1, ry1, rx2, ry2 = roi["box"]
        dins = digits_inside_roi(roi["box"], digit_items)
        rows = group_rows(dins)
        text_multi = format_two_rows_per_line(rows)
        clean_text = clean_ocr_text(text_multi) if text_multi else ""

        cv2.rectangle(annotated, (int(rx1), int(ry1)), (int(rx2), int(ry2)), COLOR_ROI_BOX, 2)
        cv2.putText(
            annotated,
            clean_text if clean_text else "-",
            (int(rx1), max(18, int(ry1) - 6)),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.65,
            COLOR_TEXT,
            2,
        )
        if DEBUG_DRAW_INDEX:
            cv2.putText(
                annotated,
                f"#{idx + 1}",
                (int(rx1) + 4, int(ry1) + 22),
                cv2.FONT_HERSHEY_SIMPLEX,
                0.65,
                COLOR_INDEX,
                2,
            )

        if clean_text:
            results.append(clean_text)

    if results:
        return {
            "success": True,
            "results": results,
            "roiCount": len(roi_items),
            "digitCount": len(digit_items),
            "annotatedImage": _encode_annotated_jpeg(annotated),
        }
    return {
        "success": False,
        "error": "Kütük bulundu ama üzerinde anlaşılabilir rakam tespit edilemedi.",
    }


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
