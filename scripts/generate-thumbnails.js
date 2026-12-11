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
const PUBLIC_DIR = path.join(__dirname, '..', 'public', 'assets', 'images', 'portfolio');

// 专门处理首页和关于页的目录
const HERO_SRC = path.join(__dirname, '..', 'sources', 'images', 'hero');
const ABOUT_SRC = path.join(__dirname, '..', 'sources', 'images', 'about');
const HERO_OUT = path.join(__dirname, '..', 'public', 'assets', 'images', 'hero');
const ABOUT_OUT = path.join(__dirname, '..', 'public', 'assets', 'images', 'about');

const GALLERY_TYPES = ['photograph', 'sketch'];
const PROJECT_TYPES = ['design', 'artwork'];
const ALL_FOLDERS = [...GALLERY_TYPES, ...PROJECT_TYPES];

const THUMB_WIDTH = 800;
const LIGHTBOX_SIZE = 2560;
const HERO_WIDTH = 1920; 
const QUALITY = 80;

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
// 1. 处理首页和关于页（hero, about）
// ============================================================
async function processStaticImages() {
    console.log(`\n📁 === 处理 Hero / About 图片 ===`);
    let count = 0;
    let skipped = 0;

    const processDir = async (srcDir, outDir, folderName) => {
        ensureDir(outDir);
        if (!fs.existsSync(srcDir)) return;

        const files = fs.readdirSync(srcDir).filter(f => f.toLowerCase().endsWith('.jpg'));
        const tasks = files.map(async (f) => {
            const srcPath = path.join(srcDir, f);
            const destPath = path.join(outDir, f.replace(/\.jpg$/i, '.webp'));
            
            // ✅ 核心检测：如果 webp 已存在，直接跳过
            if (fs.existsSync(destPath)) {
                skipped++;
                return;
            }

            await sharp(srcPath)
                .resize({ width: HERO_WIDTH, withoutEnlargement: true })
                .webp({ quality: QUALITY, effort: 6 })
                .toFile(destPath);
            
            count++;
            console.log(`  ✅ 生成: ${folderName}/${f} → ${path.basename(destPath)}`);
        });
        await Promise.all(tasks);
    };

    await processDir(HERO_SRC, HERO_OUT, 'hero');
    await processDir(ABOUT_SRC, ABOUT_OUT, 'about');
    console.log(`📊 Hero/About 完成: 生成 ${count} 张, 跳过 ${skipped} 张`);
}

// ============================================================
// 2. 处理 Gallery 类型（photograph, sketch）
// ============================================================
async function processGalleryType(folderName) {
    const SOURCE_DIR = path.join(SOURCES_DIR, folderName);
    const OUT_DIR = path.join(PUBLIC_DIR, folderName);
    const THUMB_DIR = path.join(OUT_DIR, 'thumbnails');
    const LIGHTBOX_DIR = path.join(OUT_DIR, 'lightbox');

    const stats = { thumb: 0, lightbox: 0, skipped: 0, txt: 0 };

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

    if (jpgFiles.length === 0) return stats;

    console.log(`\n📁 === ${folderName} (Gallery 类型) ===`);
    console.log(`📷 找到 ${jpgFiles.length} 张图片`);

    const tasks = [];

    for (const fileName of jpgFiles) {
        const sourcePath = path.join(SOURCE_DIR, fileName);
        const webpFileName = fileName.replace(/\.jpg$/i, '.webp');
        const thumbPath = path.join(THUMB_DIR, webpFileName);
        const lightboxPath = path.join(LIGHTBOX_DIR, webpFileName);

        // ✅ 检测：如果缩略图和灯箱图都存在，直接跳过
        if (fs.existsSync(thumbPath) && fs.existsSync(lightboxPath)) {
            stats.skipped++;
            continue;
        }

        // 生成缩略图（如果不存在）
        if (!fs.existsSync(thumbPath)) {
            tasks.push(
                sharp(sourcePath)
                    .resize(THUMB_WIDTH, null, { withoutEnlargement: true, fit: 'inside' })
                    .webp({ quality: QUALITY, effort: 6 })
                    .toFile(thumbPath)
                    .then(() => { stats.thumb++; console.log(`  ✅ 缩略图: ${webpFileName}`); })
                    .catch((err) => console.error(`  ❌ 缩略图失败: ${fileName}`, err.message))
            );
        }

        // 生成灯箱图（如果不存在）
        if (!fs.existsSync(lightboxPath)) {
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
    }

    await Promise.all(tasks);
    console.log(`📊 ${folderName} 完成: 生成缩略图 ${stats.thumb} 张, 灯箱图 ${stats.lightbox} 张, 跳过 ${stats.skipped} 张`);
    return stats;
}

// ============================================================
// 3. 处理 Project 类型（design, artwork）
// ============================================================
async function processProjectType(folderName) {
    const SOURCE_DIR = path.join(SOURCES_DIR, folderName);
    const OUT_DIR = path.join(PUBLIC_DIR, folderName);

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
    if (jpgFiles.length === 0) return stats;

    console.log(`📷 找到 ${jpgFiles.length} 张 JPG 图片`);

    const tasks = [];

    for (const sourcePath of jpgFiles) {
        const fileName = path.basename(sourcePath);
        const relativePath = path.relative(SOURCE_DIR, sourcePath);
        const webpRelPath = relativePath.replace(/\.jpg$/i, '.webp');
        const webpPath = path.join(OUT_DIR, webpRelPath);
        ensureDir(path.dirname(webpPath));

        // ✅ 检测：如果对应的 webp 已存在，直接跳过
        if (fs.existsSync(webpPath)) {
            stats.skipped++;
            continue;
        }

        const isCover = fileName.toLowerCase().includes('cover');
        const isInGallery = relativePath.includes('gallery');
        const isHero = fileName.toLowerCase().includes('hero');

        if (isCover) {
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
                        } else if (orientation === 'portrait') {
                            resizeOpts = { width: null, height: 2560, withoutEnlargement: true, fit: 'inside' };
                        } else {
                            resizeOpts = { width: 2560, height: null, withoutEnlargement: true, fit: 'inside' };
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
// 主程序
// ============================================================
(async () => {
    console.log('🚀 开始处理图片...');
    console.log(`💡 提示：已生成过的图片会自动跳过，只处理新增的图片`);
    
    // 1. 处理首页和关于页
    await processStaticImages();

    // 2. 处理摄影和草图
    const gallerySummary = [];
    for (const folder of GALLERY_TYPES) {
        gallerySummary.push(await processGalleryType(folder));
    }

    // 3. 处理设计和艺术
    const projectSummary = [];
    for (const folder of PROJECT_TYPES) {
        projectSummary.push(await processProjectType(folder));
    }

    console.log('\n📊 ===== 全部完成 =====');
})();