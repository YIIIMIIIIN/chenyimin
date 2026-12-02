// src/utils/gallery.ts
import Masonry from "masonry-layout";
import imagesLoaded from "imagesloaded";
import { loadCaption } from "./loadCaption.js";

// ============================================================
// 类型定义
// ============================================================
type OnImageClickCallback = (index: number, allImages: string[], folder: string) => void;

// ============================================================
// 配置
// ============================================================
const IMAGE_FOLDER_BASE = "/assets/images/portfolio/";
const CAPTION_FALLBACK = "作品";

// ============================================================
// 主函数
// ============================================================
export function initGallery(
    containerId: string,
    folder: string,
    onImageClick: OnImageClickCallback
) {
    const container = document.getElementById(containerId) as HTMLDivElement;
    if (!container) {
        console.error(`容器 ${containerId} 不存在`);
        return { init: () => {} };
    }

    const IMAGE_FOLDER = IMAGE_FOLDER_BASE + folder + "/";
    let allImages: string[] = [];
    let loadedCount: number = 0;
    const BATCH_SIZE: number = 12;
    let isLoadingMore: boolean = false;
    let msnry: any = null;

    // ---- 获取图片列表 ----
 // src/utils/gallery.ts
async function fetchImageList(): Promise<string[]> {
    try {
        // ✅ 动态路由：/api/images/photograph 或 /api/images/sketch
        const response = await fetch(`/api/images/${folder}`);
        if (response.ok) {
            const data = await response.json();
            return data.files || [];
        }
        return [];
    } catch (error) {
        console.warn("获取图片列表失败:", error);
        return [];
    }
}

    // ---- 创建占位图 ----
    function createPlaceholder(fileName: string, index: number): HTMLElement {
        const imgPath = IMAGE_FOLDER + fileName;
        const webpFileName = fileName.replace(/\.jpg$/i, ".webp");
        const thumbnailPath = IMAGE_FOLDER + "thumbnails/" + webpFileName;
        const captionId = fileName.replace(/\.jpg$/i, "");
        const captionPath = IMAGE_FOLDER + captionId + ".txt";

        const item = document.createElement("div");
        item.className = "gallery-item";
        item.dataset.img = imgPath;
        item.dataset.index = String(index);

        const img = document.createElement("img");
        img.alt = captionId;
        img.loading = "lazy";
        img.decoding = "async";
        img.dataset.src = thumbnailPath;
        img.dataset.full = imgPath;
        img.style.cssText = `
            width: 100%;
            height: auto;
            display: block;
            border-radius: 4px;
            background: #e8e8e8;
            min-height: 200px;
            transition: opacity 0.4s ease, box-shadow 0.3s ease;
            opacity: 0;
            box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
        `;

        function handleImageLoaded(): void {
            img.style.opacity = "1";
            img.style.boxShadow = "0 4px 16px rgba(0, 0, 0, 0.08)";
            if (msnry) {
                setTimeout(() => {
                    msnry.reloadItems?.();
                    msnry.layout?.();
                }, 50);
            }
        }

        img.onload = handleImageLoaded;
        img.onerror = function () {
            this.alt = "图片加载失败";
            this.style.opacity = "0.5";
            handleImageLoaded();
        };

        // 使用 div 替代 pre
const caption = document.createElement("div");
caption.className = "caption";
caption.textContent = "加载中...";

        if (captionPath) {
            loadCaption(captionPath, (text: string) => {
                caption.innerHTML = text || CAPTION_FALLBACK;
            });
        }

        item.appendChild(img);
        item.appendChild(caption);

        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        const imgEl = entry.target.querySelector("img") as HTMLImageElement;
                        if (imgEl && imgEl.dataset.src) {
                            imgEl.src = imgEl.dataset.src;
                            delete imgEl.dataset.src;
                        }
                        observer.unobserve(entry.target);
                    }
                });
            },
            { root: null, rootMargin: "200px", threshold: 0.01 }
        );

        observer.observe(item);
        return item;
    }

    // ---- 批量加载 ----
    function loadBatch(startIndex: number, count: number): void {
        const endIndex = Math.min(startIndex + count, allImages.length);
        const fragment = document.createDocumentFragment();

        for (let i = startIndex; i < endIndex; i++) {
            const item = createPlaceholder(allImages[i], i);
            fragment.appendChild(item);
        }

        container.appendChild(fragment);
        loadedCount = endIndex;

        setTimeout(() => {
            if (msnry && typeof msnry.reloadItems === "function") {
                msnry.reloadItems();
                msnry.layout();
            }
        }, 300);
    }

    // ---- 创建返回顶部按钮 ----
    function createBackToTopButton(): void {
        let btn = document.getElementById("backToTopBtn") as HTMLButtonElement | null;
        if (!btn) {
            btn = document.createElement("button");
            btn.className = "back-to-top";
            btn.id = "backToTopBtn";
            btn.setAttribute("aria-label", "返回顶部");
            document.body.appendChild(btn);
        }

        window.addEventListener("scroll", function () {
            if (window.scrollY > 400) {
                btn?.classList.add("visible");
            } else {
                btn?.classList.remove("visible");
            }
        });

        btn.addEventListener("click", function () {
            window.scrollTo({ top: 0, behavior: "smooth" });
        });
    }

    // ---- 初始化 ----
    async function init(): Promise<void> {
        createBackToTopButton();

        const imageFiles = await fetchImageList();
        if (!imageFiles || imageFiles.length === 0) {
            container.innerHTML = `<div class="error-text">暂无作品</div>`;
            return;
        }

        allImages = [...imageFiles].sort((a, b) => {
            const dateA = a.match(/^(\d{6})/)?.[1] || a;
            const dateB = b.match(/^(\d{6})/)?.[1] || b;
            return dateB.localeCompare(dateA);
        });

        container.innerHTML = "";
        loadedCount = 0;
        loadBatch(0, BATCH_SIZE);

        const scrollObserver = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting && !isLoadingMore && loadedCount < allImages.length) {
                        isLoadingMore = true;
                        const nextBatch = Math.min(BATCH_SIZE, allImages.length - loadedCount);
                        loadBatch(loadedCount, nextBatch);
                        isLoadingMore = false;
                    }
                });
            },
            { root: null, rootMargin: "100px", threshold: 0.1 }
        );

        function observeLastItem(): void {
            const items = container.querySelectorAll(".gallery-item");
            if (items.length > 0) {
                scrollObserver.observe(items[items.length - 1]);
            }
        }

        const mutationObserver = new MutationObserver(() => observeLastItem());
        mutationObserver.observe(container, { childList: true, subtree: false });
        setTimeout(observeLastItem, 200);

        setTimeout(() => {
            msnry = new Masonry(container, {
                itemSelector: ".gallery-item",
                columnWidth: ".gallery-item",
                percentPosition: true,
                gutter: 24,
                transitionDuration: 0,
            });

            imagesLoaded(container, function () {
                msnry.layout?.();
                console.log(`✅ ${folder} 页面 Masonry 布局完成`);
            });
        }, 100);

        container.addEventListener("click", function (e) {
            const target = e.target as HTMLElement;
            let imgElement: HTMLImageElement | null = null;

            if (target.tagName === "IMG") {
                imgElement = target as HTMLImageElement;
            }
            if (target.classList.contains("caption")) {
                const item = target.closest(".gallery-item");
                if (item) {
                    imgElement = item.querySelector("img") as HTMLImageElement;
                }
            }

            if (imgElement) {
                const index = Array.from(container.querySelectorAll(".gallery-item img")).indexOf(imgElement);
                if (index !== -1 && onImageClick) {
                    onImageClick(index, allImages, folder);
                }
            }
        });

        console.log(`✅ ${folder} 页面已加载 ${allImages.length} 张图片`);
    }

    return { init };
}