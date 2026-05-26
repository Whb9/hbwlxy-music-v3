# 湖北文理学院 音乐与舞蹈学院 课程建设网站

## 项目介绍

本项目是湖北文理学院音乐与舞蹈学院的课程建设展示网站，前台公开访问，后台密码保护，所有内容统一存储在 `data/site.json`。

---

## 技术栈

- **框架**：Next.js 14（Pages Router）
- **语言**：TypeScript
- **样式**：Tailwind CSS
- **存储**：本地 JSON 文件（`data/site.json`）
- **图片/视频**：`public/uploads/`

---

## 快速启动

### 1. 安装依赖

```bash
npm install
```

### 2. 启动开发服务器

```bash
npm run dev
```

访问 [http://localhost:3000](http://localhost:3000) 查看前台页面。

### 3. 访问后台

打开 [http://localhost:3000/admin](http://localhost:3000/admin)，输入密码 `hbwlxy123` 进入后台管理。

---

## 修改后台密码

编辑根目录下的 `.env.local` 文件：

```env
ADMIN_PASSWORD=你的新密码
SESSION_SECRET=随机安全字符串
```

修改后重启服务即可生效。

---

## 需要放置的图片文件

请将以下图片文件放入 `public/images/` 目录：

| 文件名 | 说明 |
|--------|------|
| `logo.png` | 学校图标（校徽），建议白色透明背景，高度约 60px |
| `campus.jpg` | 顶部横幅校园背景图，建议 1920×400px |
| `teacher.jpg` | 默认教师头像，建议 260×320px |
| `seal.png` | 半透明校徽水印（可选），PNG 透明背景 |
| `choir.jpg` | 合唱图片，建议 800×500px |

视频文件放入 `public/videos/` 目录：

| 文件名 | 说明 |
|--------|------|
| `demo.mp4` | 教学演示视频（可选） |

---

## 目录结构

```
hbwlxy-music/
├── data/
│   └── site.json          # 全站内容数据（可在后台编辑）
├── public/
│   ├── images/            # 图片资源（需手动放置）
│   │   ├── logo.png
│   │   ├── campus.jpg
│   │   ├── teacher.jpg
│   │   ├── seal.png
│   │   └── choir.jpg
│   ├── videos/            # 视频资源
│   └── uploads/           # 后台上传的素材
├── src/
│   ├── components/        # 公共组件
│   │   └── admin/         # 后台组件
│   ├── lib/               # 工具函数
│   ├── pages/             # 页面（含 API 路由）
│   │   ├── api/           # 后端 API
│   │   ├── admin/         # 后台页面
│   │   ├── course/        # 课程页面
│   │   └── teachers/      # 教师页面
│   └── types/             # TypeScript 类型定义
├── .env.local             # 环境变量（密码在这里）
├── next.config.js
├── tailwind.config.js
└── package.json
```

---

## 部署说明

### 本地部署

```bash
npm run build
npm run start
```

### Vercel 部署

1. 将项目上传到 GitHub
2. 在 Vercel 中导入项目
3. 在 Vercel 环境变量中设置 `ADMIN_PASSWORD` 和 `SESSION_SECRET`
4. 注意：Vercel 无状态环境下 `data/site.json` 的写入不会持久化，建议生产环境改用数据库

### 服务器部署（推荐）

```bash
# 安装 PM2
npm install -g pm2

# 构建项目
npm run build

# 使用 PM2 启动
pm2 start npm --name "hbwlxy-music" -- start

# 设置开机自启
pm2 startup
pm2 save
```

---

## 后台功能说明

| 模块 | 功能 |
|------|------|
| 网站基础信息 | 编辑学院名称、标题、导航、页脚、联系信息 |
| 课程管理 | 新增/编辑/删除课程、章节 |
| 教师管理 | 新增/编辑/删除教师信息 |
| 素材管理 | 上传/删除图片和视频 |
| 导入导出 | 支持 JSON/CSV/Excel 导入教师和课程信息 |

---

## 联系信息

学院地址：湖北省襄阳市隆中路296号  
联系电话：0710-3590216  
邮政编码：441053
