// src/utils/loadCaption.js
/**
 * 从 .txt 文件加载说明文字（纯文本）
 * @param {string} imgPath - 图片路径，例如 '/assets/images/hero/home-photography.jpg'
 * @param {function} callback - 加载完成后的回调函数 (text) => void
 */
export function loadCaption(imgPath, callback) {
    if (!imgPath) {
        callback('');
        return;
    }

    // 把图片路径后缀换成 .txt
    const txtPath = imgPath.replace(/\.(jpg|jpeg|png|gif|webp|avif)$/i, '.txt');

    // 统一的兜底逻辑：用文件名代替
    const useFallback = () => {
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
    };

    fetch(txtPath)
        .then(response => {
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return response.text();
        })
        .then(text => {
            // ✅ 关键修复：如果返回的内容是一段 HTML（说明 404 页面被当成了纯文本），或者内容为空
            // 只要包含 "<!DOCTYPE html>" 或 "<html" 等标志，就当作加载失败处理
            if (!text || text.includes('<html') || text.includes('<!DOCTYPE')) {
                useFallback();
                return;
            }
            
            // 正常的纯文本，保留原始换行符
            callback(text.trim() || '');
        })
        .catch(() => {
            // 网络错误或 404 都会走到这里
            useFallback();
        });
}

/**
 * 批量加载多个图片的说明文字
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