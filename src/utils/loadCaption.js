// src/utils/loadCaption.js
/**
 * 从 .txt 文件加载说明文字（纯文本）
 * @param {string} imgPath - 图片路径，例如 '/assets/images/hero/home-photography.jpg'
 * @param {function} callback - 加载完成后的回调函数 (text) => void
 *
 * 使用示例：
 * loadCaption('/assets/images/hero/home-photography.jpg', (text) => {
 *     console.log('说明文字:', text);
 * });
 *
 * 注意：返回的是纯文本，换行靠 CSS 的 white-space: pre-wrap 渲染
 */
export function loadCaption(imgPath, callback) {
    if (!imgPath) {
        callback('');
        return;
    }

    // 把图片路径后缀换成 .txt
    const txtPath = imgPath.replace(/\.(jpg|jpeg|png|gif|webp|avif)$/i, '.txt');

    fetch(txtPath)
        .then(response => {
            if (!response.ok) {
                throw new Error(`找不到文件: ${txtPath}`);
            }
            return response.text();
        })
        .then(text => {
            // 纯文本，保留原始换行符（由 CSS pre-wrap 渲染）
            callback(text.trim() || '');
        })
        .catch(() => {
            // 后备：用文件名兜底
            let fallback = '图片加载失败';
            try {
                const fileName = imgPath.split('/').pop();
                if (fileName) {
                    fallback = fileName.split('.').slice(0, -1).join('.') || '图片加载失败';
                }
            } catch (e) {
                fallback = '图片加载失败';
            }
            callback(fallback);
        });
}

/**
 * 批量加载多个图片的说明文字
 * @param {Array} slides - 图片数据数组，每个元素需要有 img 字段
 * @param {function} onComplete - 所有加载完成后的回调 (results) => void
 */
export function loadAllCaptions(slides, onComplete) {
    let completed = 0;
    const total = slides.length;
    const results = slides.map(() => '');

    if (total === 0) {
        onComplete(results);
        return;
    }

    slides.forEach((slide, index) => {
        loadCaption(slide.img, (text) => {
            results[index] = text;
            completed++;
            if (completed === total) {
                onComplete(results);
            }
        });
    });
}