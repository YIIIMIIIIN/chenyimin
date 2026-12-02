// scripts/generate-thumbnails.js
import fs from 'fs';
import path from 'path';
import sharp from 'sharp';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ============================================================
// 配置
// ============================================================
const SOURCES_DIR = path.join(__dirname, '..', 'sources', 'images', 'portfolio');
const PORTFOLIO_DIR = path.join(__dirname, '..', 'public', 'assets', 'images', 'portfolio');

const GALLERY_TYPES = ['photograph', 'sketch'];
const PROJECT_TYPES = ['design', 'artwork'];
const ALL_FOLDERS = [...GALLERY_TYPES, ...PROJECT_TYPES];

const THUMB_WIDTH = 800;
const LIGHTBOX_SIZE = 2560;
const QUALITY = 85;

// ============================================================
// 辅助函数
// ============================================================
function getImageOrientation(width, height) {
    if (width > height) return 'landscape';
    if (height > width) return 'portrait';
    return 'square';
}

function ensureDir(dir) {
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

function copyTxtFlat(srcDir, outDir) {
    if (!fs.existsSync(srcDir)) return 0;
    const txts = fs.readdirSync(srcDir).filter(f => f.toLowerCase().endsWith('.txt'));
    for (const t of txts) {
        fs.copyFileSync(path.join(srcDir, t), path.join(outDir, t));
    }
    return txts.length;
}

// ============================================================
// 1. 处理 Gallery 类型（photograph, sketch）
//    返回 Promise，全部 sharp 任务结束后 resolve 统计数字
// ============================================================
async function processGalleryType(folderName) {
    const SOURCE_DIR = path.join(SOURCES_DIR, folderName);
    const OUT_DIR = path.join(PORTFOLIO_DIR, folderName);
    const THUMB_DIR = path.join(OUT_DIR, 'thumbnails');
    const LIGHTBOX_DIR = path.join(OUT_DIR, 'lightbox');

    const stats = { thumb: 0, lightbox: 0, txt: 0 };

    if (!fs.existsSync(SOURCE_DIR)) {
        console.log(`⚠️ 跳过 ${folderName}: 源目录不存在`);
        return stats;
    }

    ensureDir(OUT_DIR);
    ensureDir(THUMB_DIR);
    ensureDir(LIGHTBOX_DIR);

    const files = fs.readdirSync(SOURCE_DIR);
    const jpgFiles = files.filter(f => f.toLowerCase().endsWith('.jpg'));

    stats.txt = copyTxtFlat(SOURCE_DIR, OUT_DIR);
    if (stats.txt > 0) console.log(`📄 ${folderName}: 复制 ${stats.txt} 个 txt 到 public`);

    if (jpgFiles.length === 0) {
        console.log(`⚠️ ${folderName}: 没有找到 JPG 文件`);
        return stats;
    }

    console.log(`\n📁 === ${folderName} (Gallery 类型) ===`);
    console.log(`📷 找到 ${jpgFiles.length} 张图片`);

    const tasks = [];

    for (const fileName of jpgFiles) {
        const sourcePath = path.join(SOURCE_DIR, fileName);
        const webpFileName = fileName.replace(/\.jpg$/i, '.webp');
        const thumbPath = path.join(THUMB_DIR, webpFileName);
        const lightboxPath = path.join(LIGHTBOX_DIR, webpFileName);

        // 缩略图
        tasks.push(
            sharp(sourcePath)
                .resize(THUMB_WIDTH, null, { withoutEnlargement: true, fit: 'inside' })
                .webp({ quality: QUALITY, effort: 6 })
                .toFile(thumbPath)
                .then(() => { stats.thumb++; console.log(`  ✅ 缩略图: ${webpFileName}`); })
                .catch((err) => console.error(`  ❌ 缩略图失败: ${fileName}`, err.message))
        );

        // 灯箱图（先读 metadata 判方向）
        tasks.push(
            sharp(sourcePath)
                .metadata()
                .then((metadata) => {
                    const width = metadata.width || 0;
                    const height = metadata.height || 0;
                    const orientation = getImageOrientation(width, height);

                    let resizeOptions;
                    if (orientation === 'landscape') {
                        resizeOptions = { width: LIGHTBOX_SIZE, height: null, withoutEnlargement: true, fit: 'inside' };
                    } else if (orientation === 'portrait') {
                        resizeOptions = { width: null, height: LIGHTBOX_SIZE, withoutEnlargement: true, fit: 'inside' };
                    } else {
                        resizeOptions = { width: LIGHTBOX_SIZE, height: null, withoutEnlargement: true, fit: 'inside' };
                    }

                    return sharp(sourcePath)
                        .resize(resizeOptions)
                        .webp({ quality: QUALITY, effort: 6 })
                        .toFile(lightboxPath);
                })
                .then(() => { stats.lightbox++; console.log(`  ✅ 灯箱图: ${webpFileName}`); })
                .catch((err) => console.error(`  ❌ 灯箱图失败: ${fileName}`, err.message))
        );
    }

    await Promise.all(tasks);
    console.log(`📊 ${folderName} 完成: 缩略图 ${stats.thumb} 张, 灯箱图 ${stats.lightbox} 张`);
    return stats;
}

// ============================================================
// 2. 处理 Project 类型（design, artwork）
// ============================================================
async function processProjectType(folderName) {
    const SOURCE_DIR = path.join(SOURCES_DIR, folderName);
    const OUT_DIR = path.join(PORTFOLIO_DIR, folderName);

    const stats = { generated: 0, skipped: 0, txt: 0 };

    if (!fs.existsSync(SOURCE_DIR)) {
        console.log(`⚠️ 跳过 ${folderName}: 源目录不存在`);
        return stats;
    }
    ensureDir(OUT_DIR);

    console.log(`\n📁 === ${folderName} (Project 类型) ===`);

    function getAllJpgFiles(dir) {
        const results = [];
        for (const item of fs.readdirSync(dir)) {
            const fullPath = path.join(dir, item);
            const stat = fs.statSync(fullPath);
            if (stat.isDirectory()) {
                if (item === 'thumbnails' || item === 'lightbox') continue;
                results.push(...getAllJpgFiles(fullPath));
            } else if (item.toLowerCase().endsWith('.jpg')) {
                results.push(fullPath);
            }
        }
        return results;
    }

    function copyTxtRecursive(dir, relBase) {
        let count = 0;
        for (const item of fs.readdirSync(dir, { withFileTypes: true })) {
            const abs = path.join(dir, item.name);
            const rel = path.join(relBase, item.name);
            if (item.isDirectory()) {
                count += copyTxtRecursive(abs, rel);
            } else if (item.name.toLowerCase().endsWith('.txt')) {
                const outPath = path.join(OUT_DIR, rel);
                ensureDir(path.dirname(outPath));
                fs.copyFileSync(abs, outPath);
                count++;
            }
        }
        return count;
    }

    stats.txt = copyTxtRecursive(SOURCE_DIR, '');
    if (stats.txt > 0) console.log(`📄 ${folderName}: 复制 ${stats.txt} 个 txt 到 public`);

    const jpgFiles = getAllJpgFiles(SOURCE_DIR);
    if (jpgFiles.length === 0) {
        console.log(`⚠️ ${folderName}: 没有找到 JPG 文件`);
        return stats;
    }

    console.log(`📷 找到 ${jpgFiles.length} 张 JPG 图片`);

    const tasks = [];

    for (const sourcePath of jpgFiles) {
        const fileName = path.basename(sourcePath);
        const relativePath = path.relative(SOURCE_DIR, sourcePath);
        const webpRelPath = relativePath.replace(/\.jpg$/i, '.webp');
        const webpPath = path.join(OUT_DIR, webpRelPath);
        ensureDir(path.dirname(webpPath));

        const isCover = fileName.toLowerCase().includes('cover');
        const isInGallery = relativePath.includes('gallery');
        const isHero = fileName.toLowerCase().includes('hero');

        if (isCover) {
            console.log(`  📐 ${relativePath}: cover → 800px 宽`);
            tasks.push(
                sharp(sourcePath)
                    .resize({ width: 800, height: null, withoutEnlargement: true, fit: 'inside' })
                    .webp({ quality: QUALITY, effort: 6 })
                    .toFile(webpPath)
                    .then(() => { stats.generated++; console.log(`  ✅ 生成: ${relativePath} → ${path.basename(webpPath)}`); })
                    .catch((err) => console.error(`  ❌ 失败: ${fileName}`, err.message))
            );
            continue;
        }

        if (isHero) {
            console.log(`  📐 ${relativePath}: hero → 2560px 宽`);
            tasks.push(
                sharp(sourcePath)
                    .resize({ width: 2560, height: null, withoutEnlargement: true, fit: 'inside' })
                    .webp({ quality: QUALITY, effort: 6 })
                    .toFile(webpPath)
                    .then(() => { stats.generated++; console.log(`  ✅ 生成: ${relativePath} → ${path.basename(webpPath)}`); })
                    .catch((err) => console.error(`  ❌ 失败: ${fileName}`, err.message))
            );
            continue;
        }

        if (isInGallery) {
            tasks.push(
                sharp(sourcePath)
                    .metadata()
                    .then((metadata) => {
                        const width = metadata.width || 0;
                        const height = metadata.height || 0;
                        const orientation = width > height ? 'landscape' : (height > width ? 'portrait' : 'square');

                        let resizeOpts;
                        if (orientation === 'landscape') {
                            resizeOpts = { width: 2560, height: null, withoutEnlargement: true, fit: 'inside' };
                            console.log(`  📐 ${relativePath}: 横板 → 2560px 宽`);
                        } else if (orientation === 'portrait') {
                            resizeOpts = { width: null, height: 2560, withoutEnlargement: true, fit: 'inside' };
                            console.log(`  📐 ${relativePath}: 竖板 → 2560px 高`);
                        } else {
                            resizeOpts = { width: 2560, height: null, withoutEnlargement: true, fit: 'inside' };
                            console.log(`  📐 ${relativePath}: 正方形 → 2560px 宽`);
                        }

                        return sharp(sourcePath)
                            .resize(resizeOpts)
                            .webp({ quality: QUALITY, effort: 6 })
                            .toFile(webpPath);
                    })
                    .then(() => { stats.generated++; console.log(`  ✅ 生成: ${relativePath} → ${path.basename(webpPath)}`); })
                    .catch((err) => console.error(`  ❌ 失败: ${fileName}`, err.message))
            );
            continue;
        }

        console.log(`  📐 ${relativePath}: 保持原尺寸`);
        tasks.push(
            sharp(sourcePath)
                .webp({ quality: QUALITY, effort: 6 })
                .toFile(webpPath)
                .then(() => { stats.generated++; console.log(`  ✅ 生成: ${relativePath} → ${path.basename(webpPath)}`); })
                .catch((err) => console.error(`  ❌ 失败: ${fileName}`, err.message))
        );
    }

    await Promise.all(tasks);
    console.log(`📊 ${folderName} 完成: 生成 ${stats.generated} 张, 跳过 ${stats.skipped} 张`);
    return stats;
}

// ============================================================
// 主程序：顺序处理，全部 await 完再汇总
// ============================================================
console.log('🚀 开始生成 WebP 图片...');
console.log(`📁 源目录: ${SOURCES_DIR}`);
console.log(`📁 输出目录: ${PORTFOLIO_DIR}`);
console.log(`📁 Gallery 类型 (缩略图+灯箱): ${GALLERY_TYPES.join(', ')}`);
console.log(`📁 Project 类型 (仅转换格式): ${PROJECT_TYPES.join(', ')}`);
console.log('');

const summary = { thumb: 0, lightbox: 0, projectGenerated: 0, txt: 0 };

for (const folder of GALLERY_TYPES) {
    const s = await processGalleryType(folder);
    summary.thumb += s.thumb;
    summary.lightbox += s.lightbox;
    summary.txt += s.txt;
}
for (const folder of PROJECT_TYPES) {
    const s = await processProjectType(folder);
    summary.projectGenerated += s.generated;
    summary.txt += s.txt;
}

console.log('\n📊 ===== 全部完成 =====');
console.log(`📐 WebP 质量: ${QUALITY}%`);
console.log(`📐 缩略图尺寸: ${THUMB_WIDTH}px 宽`);
console.log(`📐 灯箱图尺寸: 长边 ${LIGHTBOX_SIZE}px`);
console.log(`📁 处理的文件夹: ${ALL_FOLDERS.join(', ')}`);
console.log(`📊 合计: 缩略图 ${summary.thumb} 张, 灯箱图 ${summary.lightbox} 张, Project 转换 ${summary.projectGenerated} 张, 复制 txt ${summary.txt} 个`);