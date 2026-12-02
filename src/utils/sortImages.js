// src/utils/sortImages.js
// 图片文件名排序：取前 6 位作为日期（如 20240115xxx.jpg），按日期倒序
// 无 6 位日期前缀的，用整个文件名比较，仍排在后面

export function sortImagesByDate(list) {
  return [...list].sort((a, b) => {
    const dateA = a.match(/^(\d{6})/)?.[1] || a;
    const dateB = b.match(/^(\d{6})/)?.[1] || b;
    return dateB.localeCompare(dateA);
  });
}