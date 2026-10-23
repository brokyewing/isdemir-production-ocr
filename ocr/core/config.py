# config.py — Merkezi yapılandırma
from pathlib import Path

# ============================================================
# BASE PATHS — Her proje kendi kökünden MODEL_DIR'i override edebilir
# ============================================================
# Varsayılan: Isdemir-JSP/ocr/ klasörü (run_ocr.py için)
DEFAULT_MODEL_DIR = Path(__file__).resolve().parent.parent

# Model dosyası isimleri (dosya adı değişse bile buradan güncellenir)
DIGIT_MODEL_NAME = "digit.pt"
DIGIT_MODEL_NAME_V2 = "digit2.pt"
ROI_MODEL_NAME = "roi_best.pt"

# ============================================================
# Helper: Proje köküne göre model yolu çözümle
# ============================================================
def get_model_dir(project_root: Path = None) -> Path:
    """
    Proje kök dizinine göre model klasörünü döndürür.
    - project_root verilmezse: Isdemir-JSP/ocr/ (varsayılan)
    - Veriler/Yolov8+Roi/ için: project_root / "weights"
    - Isdemir-Computer-Vision/ için: project_root
    """
    if project_root is None:
        return DEFAULT_MODEL_DIR
    # Veriler/Yolov8+Roi/weights/ klasörü kontrolü
    weights_dir = project_root / "weights"
    if weights_dir.exists():
        return weights_dir
    return project_root


def get_digit_model_path(project_root: Path = None, use_v2: bool = False) -> Path:
    """Digit model yolunu döndürür (v2: digit2.pt)."""
    model_dir = get_model_dir(project_root)
    name = DIGIT_MODEL_NAME_V2 if use_v2 else DIGIT_MODEL_NAME
    return model_dir / name


def get_roi_model_path(project_root: Path = None) -> Path:
    """ROI model yolunu döndürür."""
    model_dir = get_model_dir(project_root)
    return model_dir / ROI_MODEL_NAME


# ============================================================
# BACKWARD COMPATIBILITY — Eski import'lar çalışmaya devam etsin
# ============================================================
CURRENT_DIR = DEFAULT_MODEL_DIR
MODEL_DIR = DEFAULT_MODEL_DIR
DIGIT_MODEL_PATH = DEFAULT_MODEL_DIR / DIGIT_MODEL_NAME
ROI_MODEL_PATH = DEFAULT_MODEL_DIR / ROI_MODEL_NAME

# Threshold'lar
CONF_DIGIT = 0.1
CONF_ROI = 0.25
MERGE_IOU = 0.35

# ROI clustering
LINK_RATIO = 0.12
MIN_CLUSTER = 1

# Satır gruplama
ROW_GAP_MULTIPLIER = 0.60
MIN_ROW_GAP = 10.0

# Debug
DEBUG_DRAW_AXIS = False
DEBUG_DRAW_INDEX = True

# Çizim renkleri (BGR)
COLOR_ROI_BOX = (0, 255, 0)      # yeşil
COLOR_TEXT = (0, 0, 255)         # kırmızı
COLOR_INDEX = (128, 0, 0)        # lacivert
COLOR_AXIS = (0, 255, 255)       # sarı