# ordering.py — ROI sıralama ve digit-den ROI oluşturma
import numpy as np
from typing import List, Dict, Any, Optional, Tuple
from .config import LINK_RATIO, MIN_CLUSTER


def rois_from_digits(
    digit_items: List[Dict[str, Any]],
    img_shape: tuple,
    link_ratio: float = LINK_RATIO,
    min_cluster: int = MIN_CLUSTER,
) -> List[Dict[str, Any]]:
    """Digit merkezlerini kümeleyerek ROI bbox'ları oluşturur."""
    if not digit_items:
        return []
    H, W = img_shape[:2]
    pts = np.array(
        [[(d["box"][0] + d["box"][2]) / 2.0, (d["box"][1] + d["box"][3]) / 2.0] for d in digit_items],
        dtype=np.float32,
    )
    thr = max(8.0, link_ratio * max(H, W))

    N = len(pts)
    adj = [[] for _ in range(N)]
    for i in range(N):
        for j in range(i + 1, N):
            if np.linalg.norm(pts[i] - pts[j]) <= thr:
                adj[i].append(j)
                adj[j].append(i)

    seen = [False] * N
    clusters = []
    for i in range(N):
        if seen[i]:
            continue
        q = [i]
        seen[i] = True
        comp = [i]
        while q:
            u = q.pop()
            for v in adj[u]:
                if not seen[v]:
                    seen[v] = True
                    q.append(v)
                    comp.append(v)
        if len(comp) >= min_cluster:
            clusters.append(comp)

    rois = []
    if clusters:
        for comp in clusters:
            xs = []
            ys = []
            for k in comp:
                x1, y1, x2, y2 = digit_items[k]["box"]
                xs += [x1, x2]
                ys += [y1, y2]
            rois.append({"cls": None, "conf": 1.0, "box": (min(xs), min(ys), max(xs), max(ys))})
    else:
        xs = [d["box"][0] for d in digit_items] + [d["box"][2] for d in digit_items]
        ys = [d["box"][1] for d in digit_items] + [d["box"][3] for d in digit_items]
        rois = [{"cls": None, "conf": 1.0, "box": (min(xs), min(ys), max(xs), max(ys))}]
    return rois


def order_rois_pca(
    rois: List[Dict[str, Any]], prefer_top_first: bool = True
) -> Tuple[List[Dict[str, Any]], Optional[np.ndarray], Optional[np.ndarray]]:
    """ROI'leri PCA eksenine göre (yukarıdan aşağıya) sıralar."""
    if not rois:
        return [], None, None
    if len(rois) == 1:
        box = rois[0]["box"]
        c = np.array([[(box[0] + box[2]) / 2.0, (box[1] + box[3]) / 2.0]], dtype=np.float32)
        v = np.array([0.0, -1.0], dtype=np.float32)
        return rois, c.mean(axis=0), v

    centers = np.array(
        [[(r["box"][0] + r["box"][2]) / 2.0, (r["box"][1] + r["box"][3]) / 2.0] for r in rois],
        dtype=np.float32,
    )
    mean = centers.mean(axis=0)
    X = centers - mean
    _, _, Vh = np.linalg.svd(X, full_matrices=False)
    v = Vh[0].astype(np.float32)

    if prefer_top_first:
        if v[1] > 0:
            v = -v
    else:
        if v[1] < 0:
            v = -v

    order = np.argsort(centers[:, 1]) if prefer_top_first else np.argsort(-centers[:, 1])
    ordered = [rois[i] for i in order.tolist()]
    return ordered, mean, v


def draw_axis(img: np.ndarray, origin: np.ndarray, vec: np.ndarray, scale: float = 120) -> None:
    """Debug için PCA eksenini çizer."""
    if img is None or origin is None or vec is None:
        return
    ox, oy = float(origin[0]), float(origin[1])
    ex, ey = ox + float(vec[0]) * scale, oy + float(vec[1]) * scale
    p0 = (int(round(ox)), int(round(oy)))
    p1 = (int(round(ex)), int(round(ey)))
    import cv2
    from .config import COLOR_AXIS
    cv2.arrowedLine(img, p0, p1, COLOR_AXIS, 2, tipLength=0.25)
    cv2.putText(img, "PCA axis", (p0[0] + 5, p0[1] - 5), cv2.FONT_HERSHEY_SIMPLEX, 0.6, COLOR_AXIS, 2)