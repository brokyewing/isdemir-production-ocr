# core/__init__.py — Public API
from .geometry import iou_xyxy, nms_agnostic_keep_best
from .ordering import rois_from_digits, order_rois_pca, draw_axis
from .grouping import group_rows, format_two_rows_per_line, digits_inside_roi, clean_ocr_text
from .config import (
    # Backward compat paths
    DIGIT_MODEL_PATH,
    ROI_MODEL_PATH,
    # New helper functions
    get_model_dir,
    get_digit_model_path,
    get_roi_model_path,
    # Model names
    DIGIT_MODEL_NAME,
    DIGIT_MODEL_NAME_V2,
    ROI_MODEL_NAME,
    # Thresholds & settings
    CONF_DIGIT,
    CONF_ROI,
    MERGE_IOU,
    LINK_RATIO,
    MIN_CLUSTER,
    ROW_GAP_MULTIPLIER,
    MIN_ROW_GAP,
    DEBUG_DRAW_AXIS,
    DEBUG_DRAW_INDEX,
    COLOR_ROI_BOX,
    COLOR_TEXT,
    COLOR_INDEX,
    COLOR_AXIS,
)

__all__ = [
    # geometry
    "iou_xyxy",
    "nms_agnostic_keep_best",
    # ordering
    "rois_from_digits",
    "order_rois_pca",
    "draw_axis",
    # grouping
    "group_rows",
    "format_two_rows_per_line",
    "digits_inside_roi",
    "clean_ocr_text",
    # config - paths
    "DIGIT_MODEL_PATH",
    "ROI_MODEL_PATH",
    "get_model_dir",
    "get_digit_model_path",
    "get_roi_model_path",
    "DIGIT_MODEL_NAME",
    "DIGIT_MODEL_NAME_V2",
    "ROI_MODEL_NAME",
    # config - thresholds
    "CONF_DIGIT",
    "CONF_ROI",
    "MERGE_IOU",
    "LINK_RATIO",
    "MIN_CLUSTER",
    "ROW_GAP_MULTIPLIER",
    "MIN_ROW_GAP",
    "DEBUG_DRAW_AXIS",
    "DEBUG_DRAW_INDEX",
    "COLOR_ROI_BOX",
    "COLOR_TEXT",
    "COLOR_INDEX",
    "COLOR_AXIS",
]