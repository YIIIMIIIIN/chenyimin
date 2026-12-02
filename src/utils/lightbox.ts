// src/utils/lightbox.ts
import { loadCaption } from "./loadCaption.js";

const CAPTION_FALLBACK = "作品";
const SWIPE_THRESHOLD = 50;
const TOUCH_BREAKPOINT = 1024;

let allImages: string[] = [];
let currentIndex: number = 0;
let isOpen: boolean = false;
let currentFolder: string = "";
let isDetailMode: boolean = false;
let detailImages: string[] = [];
let showCaption: boolean = true;

let overlay: HTMLDivElement | null = null;
let img: HTMLImageElement | null = null;
let imgWrap: HTMLDivElement | null = null;
let hintLeft: HTMLDivElement | null = null;
let hintRight: HTMLDivElement | null = null;
let caption: HTMLDivElement | null = null;
let closeBtn: HTMLDivElement | null = null;
let arrowLeft: HTMLButtonElement | null = null;
let arrowRight: HTMLButtonElement | null = null;

let decodeToken: number = 0;

function cacheElements(): void {
  overlay = document.getElementById("lightboxOverlay") as HTMLDivElement | null;
  img = document.getElementById("lightboxImg") as HTMLImageElement | null;
  imgWrap = document.getElementById("lightboxImgWrap") as HTMLDivElement | null;
  hintLeft = document.getElementById("hintLeft") as HTMLDivElement | null;
  hintRight = document.getElementById("hintRight") as HTMLDivElement | null;
  caption = document.getElementById("lightboxCaption") as HTMLDivElement | null;
  closeBtn = document.getElementById("lightboxClose") as HTMLDivElement | null;
  arrowLeft = document.getElementById("lightboxArrowLeft") as HTMLButtonElement | null;
  arrowRight = document.getElementById("lightboxArrowRight") as HTMLButtonElement | null;
}

export function initLightbox(folder: string): void {
  currentFolder = folder;

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
      cacheElements();
      bindEvents();
    });
  } else {
    cacheElements();
    bindEvents();
  }
}

function bindEvents(): void {
  if (closeBtn) {
    closeBtn.addEventListener("click", function (e: MouseEvent) {
      e.stopPropagation();
      closeLightbox();
    });
  }
  if (overlay) {
    overlay.addEventListener("click", function (e: MouseEvent) {
      const target = e.target as Node;
      if (target === img) return;
      closeLightbox();
    });
  }
  document.addEventListener("keydown", function (e: KeyboardEvent) {
    if (!isOpen) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") navigate(-1);
    if (e.key === "ArrowRight") navigate(1);
  });
  if (arrowLeft) {
    arrowLeft.addEventListener("click", function (e: MouseEvent) {
      e.stopPropagation();
      navigate(-1);
    });
  }
  if (arrowRight) {
    arrowRight.addEventListener("click", function (e: MouseEvent) {
      e.stopPropagation();
      navigate(1);
    });
  }
  bindTouch();
}

function isTouchMode(): boolean {
  return window.innerWidth <= TOUCH_BREAKPOINT;
}

function getList(): string[] {
  return isDetailMode ? detailImages : allImages;
}

function getLightboxUrl(fileName: string): string {
  if (isDetailMode) return fileName;
  const webpFileName = fileName.replace(/\.jpg$/i, ".webp");
  return "/assets/images/portfolio/" + currentFolder + "/lightbox/" + webpFileName;
}

function preload(fileName: string | undefined) {
  if (!fileName) return;
  const im = new Image();
  im.src = getLightboxUrl(fileName);
}

function decodeImage(url: string): Promise<void> {
  return new Promise((resolve) => {
    const im = new Image();
    im.src = url;
    if (typeof im.decode === "function") {
      im.decode().then(() => resolve()).catch(() => resolve());
    } else if (im.complete) {
      resolve();
    } else {
      im.onload = () => resolve();
      im.onerror = () => resolve();
    }
  });
}

function updateCaption() {
  if (!caption || !showCaption) return;
  const list = getList();
  const fileName = list[currentIndex];
  if (!fileName) {
    caption.textContent = CAPTION_FALLBACK;
    return;
  }

  if (isDetailMode) {
    caption.textContent = "";
    return;
  }

  const captionId = fileName.replace(/\.jpg$/i, "");
  const captionPath = "/assets/images/portfolio/" + currentFolder + "/" + captionId + ".txt";
  loadCaption(captionPath, (text: string) => {
    if (caption && showCaption) {
      caption.textContent = text || CAPTION_FALLBACK;
    }
  });
}

function updateArrows() {
  const total = getList().length;
  if (arrowLeft) arrowLeft.classList.toggle("hidden", currentIndex === 0);
  if (arrowRight) arrowRight.classList.toggle("hidden", currentIndex === total - 1);
}

function applyImage(onDone?: () => void) {
  const list = getList();
  const fileName = list[currentIndex];
  const url = fileName ? getLightboxUrl(fileName) : null;

  const apply = () => {
    if (img && url) img.src = url;
    updateArrows();
    updateCaption();
    if (onDone) onDone();
  };

  if (!url) {
    apply();
    return;
  }

  const token = ++decodeToken;
  decodeImage(url).then(() => {
    if (token !== decodeToken) return;
    apply();
  });
}

function preloadNeighbors() {
  const list = getList();
  preload(list[currentIndex - 1]);
  preload(list[currentIndex + 1]);
  preload(list[currentIndex - 2]);
  preload(list[currentIndex + 2]);
}

export function openDetailLightbox(images: string[], index: number): void {
  if (!overlay || !images || images.length === 0) return;

  isDetailMode = true;
  showCaption = false;
  detailImages = images;
  allImages = [];
  currentIndex = index;
  isOpen = true;

  if (caption) caption.style.display = "none";
  if (img) img.removeAttribute("src");

  overlay.classList.remove("active");
  document.body.style.overflow = "hidden";

  applyImage(() => {
    preloadNeighbors();
    overlay!.classList.add("active");
  });
}

export function openLightbox(index: number, images: string[], folder: string): void {
  if (!overlay || !images || images.length === 0) return;

  isDetailMode = false;
  showCaption = true;
  allImages = images;
  currentIndex = index;
  isOpen = true;

  if (caption) caption.style.display = "";
  if (img) img.removeAttribute("src");

  overlay.classList.remove("active");
  document.body.style.overflow = "hidden";

  applyImage(() => {
    preloadNeighbors();
    overlay!.classList.add("active");
  });
}

function closeLightbox(): void {
  if (!overlay) return;
  isOpen = false;
  overlay.classList.remove("active");
  document.body.style.overflow = "";
  hideHints();
}

function navigate(direction: number): void {
  const list = getList();
  const newIndex = currentIndex + direction;
  if (newIndex < 0 || newIndex >= list.length) return;
  currentIndex = newIndex;
  applyImage(preloadNeighbors);
}

// ------------------------------------------------------------
// 滑动提示渐变
// ------------------------------------------------------------
function hideHints() {
  if (hintLeft) hintLeft.style.opacity = "0";
  if (hintRight) hintRight.style.opacity = "0";
}

function showHint(direction: number, progress: number) {
  const p = Math.min(1, Math.max(0, progress));
  if (direction < 0) {
    if (hintRight) hintRight.style.opacity = String(p);
    if (hintLeft) hintLeft.style.opacity = "0";
  } else if (direction > 0) {
    if (hintLeft) hintLeft.style.opacity = String(p);
    if (hintRight) hintRight.style.opacity = "0";
  } else {
    hideHints();
  }
}

// ------------------------------------------------------------
// 触摸：方向渐变提示 + 松手过阈值才切
// ------------------------------------------------------------
let touchStartX = 0;
let touchStartY = 0;
let lastDx = 0;
let isTouching = false;
let isHorizontal = false;
let currentDir = 0; // -1 左滑, 1 右滑, 0 未定

function bindTouch(): void {
  if (!overlay) return;

  overlay.addEventListener(
    "touchstart",
    (e: TouchEvent) => {
      if (!isOpen) return;
      if (!isTouchMode()) return;
      const t = e.touches[0];
      touchStartX = t.clientX;
      touchStartY = t.clientY;
      lastDx = 0;
      isTouching = true;
      isHorizontal = false;
      currentDir = 0;
      hideHints();
    },
    { passive: true }
  );

  overlay.addEventListener(
    "touchmove",
    (e: TouchEvent) => {
      if (!isTouching) return;
      const t = e.touches[0];
      const dx = t.clientX - touchStartX;
      const dy = t.clientY - touchStartY;

      if (!isHorizontal) {
        if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
        if (Math.abs(dx) > Math.abs(dy)) {
          isHorizontal = true;
        } else {
          isTouching = false;
          return;
        }
      }
      if (!isHorizontal) return;

      lastDx = dx;

      const total = getList().length;
      if (dx < 0) {
        currentDir = currentIndex >= total - 1 ? 0 : -1;
      } else if (dx > 0) {
        currentDir = currentIndex <= 0 ? 0 : 1;
      } else {
        currentDir = 0;
      }

      const progress = Math.abs(dx) / SWIPE_THRESHOLD;
      showHint(currentDir, progress);

      if (e.cancelable) e.preventDefault();
    },
    { passive: false }
  );

  function endTouch() {
    if (!isTouching) {
      isTouching = false;
      isHorizontal = false;
      currentDir = 0;
      lastDx = 0;
      return;
    }

    const wasHorizontal = isHorizontal;
    isTouching = false;
    isHorizontal = false;
    hideHints();

    if (!wasHorizontal || currentDir === 0) {
      currentDir = 0;
      lastDx = 0;
      return;
    }

    // ✅ 必须滑够阈值才切
    if (Math.abs(lastDx) < SWIPE_THRESHOLD) {
      currentDir = 0;
      lastDx = 0;
      return;
    }

    const list = getList();
    const target = currentIndex + (currentDir < 0 ? 1 : -1);
    if (target >= 0 && target < list.length) {
      currentIndex = target;
      applyImage(preloadNeighbors);
    }

    currentDir = 0;
    lastDx = 0;
  }

  overlay.addEventListener("touchend", endTouch, { passive: true });
  overlay.addEventListener("touchcancel", endTouch, { passive: true });
}