本文档记录了从本地修改素材、生成 WebP、构建项目到最终同步 GitHub 并上传至 Cloudflare Pages 的完整标准流程。

一、 核心原则
源码与素材隔离：sources/ 存放原图（jpg）和说明（txt），public/ 存放生成的产物（webp）和最终上线文件。

GitHub 只存代码：GitHub 仓库（YIIIMIIIIN/chenyimin）里不包含任何图片和视频，只用于备份代码和历史记录。

本地生产，云端托管：本地负责生成最终静态文件（dist），Cloudflare Pages 只负责存放和展示。

二、 日常更新流程（新增作品/修改图片）
当你需要往网站里添加新照片或修改现有照片时，请按以下步骤操作：

第 1 步：放源文件（在 sources 里操作）
将新的 .jpg 原图放入 D:\HTML\Mysite\sources\images\portfolio\... 对应目录中。

如果有说明文字，在同一个目录下新建同名的 .txt 文件。

（可选）如果新增了首页/关于页大图，放入 sources\images\hero\ 或 sources\images\about\。

第 2 步：生成 WebP（开新终端运行）
在 VS Code 中，新开一个终端（右上角 + 号），确保在项目根目录下，运行：

powershell
npm run thumbnails
说明：脚本会自动读取 sources 里的 jpg，生成 webp 到 public，并把 txt 复制过去。如果已有对应的 webp，会自动跳过以节省时间。

第 3 步：本地预览确认（可选）
如果你原本就在跑 npm run dev，此时浏览器 Ctrl + F5 强制刷新，新图应该已经出现了。

三、 构建并上线流程
当你在本地确认所有素材、代码、排版都没问题后，准备发布到线上。

第 4 步：构建项目
在终端中运行：

powershell
npm run build
说明：这会生成全新的 dist 文件夹（此时包含所有的 html、css、js 和 webp 图片）。

第 5 步：打包 dist
打开电脑里的 D:\HTML\Mysite\dist 文件夹。

进入 dist 文件夹里面，选中里面所有的内容（index.html、assets 文件夹等）。

右键点击它们，选择 “发送到” -> “压缩(zipped)文件夹”。

把生成的 zip 文件命名为 site.zip（或者其他的名字）。

第 6 步：上传至 Cloudflare
登录 Cloudflare 后台，进入 Workers & Pages。

点击你的项目 chenyimin。

点击右上角的蓝色按钮 Create deployment（创建新部署）。

将刚才准备好的 site.zip 拖拽进去。

等待上传并部署完成（约 1~2 分钟），刷新你的网址，即可看到最新版本。

四、 GitHub 代码备份与同步流程
如果你在本地修改了代码（比如 .astro、.ts、.css 等），或者 .gitignore 有变动，建议同步到 GitHub 仓库。

首次配置（如果你换了新电脑）
在终端确保在 D:\HTML\Mysite 目录下。

初始化并绑定远程仓库：

powershell
git init
git remote add origin https://github.com/YIIIMIIIIN/chenyimin.git
git branch -M main
日常提交与推送（改了代码后）
在终端中依次运行以下三条命令：

powershell
git add .
git commit -m "这里写你改了什么，比如：增加暗黑模式、修复导航栏"
git push
注意：因为 .gitignore 排除了 public/assets/images/ 和 sources/，所以即使你本地加了几百兆图片，git push 也只会瞬间完成（只推代码）。

五、 常见问题排查
终端提示 Another astro dev server is already running？

说明你之前开的 npm run dev 还在后台。如果只是看网页效果，直接在浏览器输入 localhost:4321 即可。

如果要强行重启，点终端面板右上角的垃圾桶图标杀掉进程，再重新跑 npm run dev。

本地出现一张图裂了？

检查 sources 里有没有这张图，以及有没有同名 .txt。

如果修改了 txt，需要重新跑一次 npm run build 并上传。

上传 Cloudflare 报错“files larger than 25 MiB”？

说明 dist 里有超过 25MB 的单个文件（通常是视频）。需要用 HandBrake 等工具把该视频压到 25MB 以下，重新替换到 sources（或 public），重新 npm run build 并打包。

网站上的文字说明显示了代码（比如 <!DOCTYPE html>）？

说明有图片漏了 .txt 说明文件。因为 loadCaption.js 已经加了修复，现在会显示图片文件名。补上 txt 后重新 build 上传即可。

GitHub 提示没有权限推送（403）？

可能是因为密码验证过期。运行 git push 时，如果弹出浏览器授权，重新登录 GitHub 账号并授权即可。