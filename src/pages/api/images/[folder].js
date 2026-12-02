// src/pages/api/images/[folder].js
import fs from 'fs';
import path from 'path';

export function getStaticPaths() {
  return [
    { params: { folder: 'photograph' } },
    { params: { folder: 'sketch' } },
  ];
}

export async function GET({ params }) {
  const folder = params.folder;
  if (!folder) {
    return new Response(JSON.stringify({ error: '缺少 folder 参数' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  // 扫 thumbnails 目录下的 webp（public 里已无 jpg）
  const thumbDir = path.join(
    process.cwd(),
    'public', 'assets', 'images', 'portfolio', folder, 'thumbnails'
  );
  console.log('📁 动态路由请求文件夹:', folder);

  try {
    const files = fs.readdirSync(thumbDir);
    const webpFiles = files.filter(f => f.toLowerCase().endsWith('.webp'));

    // 关键：前端靠「.jpg → .webp」替换拼路径，所以这里返回 .jpg 逻辑名
    const logicalNames = webpFiles.map(f => f.replace(/\.webp$/i, '.jpg'));

    console.log(`📷 找到 ${logicalNames.length} 张图片（webp → 逻辑 jpg 名）`);

    return new Response(JSON.stringify({ files: logicalNames }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('❌ 错误:', error.message);
    return new Response(JSON.stringify({ files: [] }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}