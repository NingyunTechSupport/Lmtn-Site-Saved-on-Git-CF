# 柠檬镇 · Lemon Town

> 一个已经落幕的 Minecraft 原版生存小镇。这个页面用来记住它来过。

单文件静态站，暗色排版风格，**零图片、零外部依赖、零构建步骤**。

---

## 这是新站

这个仓库取代了原来两个版本：

| 旧版本 | 问题 |
|--------|------|
| `lmtn`（fullPage 模板） | jQuery + fullPage + vegas + knob，4.4 MB 素材，满屏滚动，手机上体验差 |
| `lmtnn`（像素风） | 像素描边 + 等宽字体，信息层级弱，风格偏旧 |

新版只保留真正有用的信息：它是什么、为什么停下、地址留档、怎么联系。视觉上换成排版驱动——
柠檬金点缀 + 大量留白 + 细线分隔，不堆特效。

---

## 文件结构

```
.
├── index.html      # 全部内容（HTML + CSS + JS 内联）
├── 404.html        # 404 页（not_found_handling 使用）
├── wrangler.jsonc  # Cloudflare Workers 部署配置
├── _headers        # 安全响应头
├── .assetsignore   # 部署时排除的文件
└── .gitignore
```

发布出去的实际只有 `index.html` 和 `404.html` 两个文件，总共约 30 KB。

---

## 部署（Cloudflare Workers）

1. 把仓库连到 Cloudflare：**Workers & Pages → Create → Workers → Connect to Git**，选本仓库。
2. 构建设置：

   | 项目 | 填什么 |
   |------|--------|
   | Root directory | 仓库根目录就是本站 → 留空 |
   | Build command | 留空 |
   | Deploy command | `npx wrangler deploy`（默认） |

3. 部署完成后先访问 `*.workers.dev` 验证，再绑自定义域名。

### 自定义域名

正式地址：**`https://lmtn.ningyun.sd.cn`**

Worker → **Settings → Domains & Routes → Add → Custom domain** → 填 `lmtn.ningyun.sd.cn`。
Cloudflare 会自动建 DNS 记录并签发证书，不用手填 CNAME。

想保住老站的旧地址，可以再绑一条 `www.lmtn.ningyun.sd.cn`，然后加一条 Redirect Rule 301 到 `lmtn`：

```
匹配：http.host eq "www.lmtn.ningyun.sd.cn"
目标：concat("https://lmtn.ningyun.sd.cn", http.request.uri.path)
状态码：301，保留查询串
```

> Custom Domain 是精确匹配，`lmtn` 和 `www.lmtn` 是两条独立记录，不含通配符。

本地预览：

```bash
npx wrangler dev        # http://localhost:8787
```

> 也可以直接双击 `index.html`，只是本地 `file://` 下复制按钮会走 `execCommand` 兜底路径。

---

## 改内容

### 文案

全在 `index.html` 里，搜索关键词即可：

| 要改的 | 搜索 |
|--------|------|
| 浏览器标题 / 分享标题 | `<title>`、`og:title` |
| 首屏大标题 | `<h1>柠檬镇</h1>` |
| 首屏引言 | `class="lede"` |
| 状态标签（无限期存档 / Paper 1.18.2…） | `class="status"` |
| 关于段落 | `id="about"` |
| 玩法三栏 | `class="traits"` |
| 服务器地址 | `class="addr"` |
| 联系方式 | `class="contact-list"` |

### 服务器地址

每条地址是「名称 + 地址 + 复制按钮」，复制的是 `data-copy` 的值：

```html
<div class="addr__row">
  <span class="addr__name">电信</span>
  <code class="addr__host">dx.ningyun.top</code>
  <button class="copy" type="button" data-copy="dx.ningyun.top">复制</button>
</div>
```

改 `addr__host` 的显示文字和 `data-copy` 的值就够，两处要保持一致。
增删条目直接复制/删除整个 `.addr__row`。

### 配色

`index.html` 顶部 `:root` 里改这几个：

```css
--bg: #0B0B0C;      /* 底色 */
--text: #F3F0EA;    /* 正文 */
--dim: #9A958D;     /* 次要文字 */
--lemon: #E7C368;   /* 柠檬金，主强调色 */
--leaf: #86B96B;    /* 叶片绿，复制成功提示 */
```

首屏大标题的渐变在 `.hero h1` 的 `background` 里。

---

## 技术要点

- **零外部请求**：没有字体文件、没有图片、没有 CDN，首屏就是一份 HTML。
- **禁 JS 也能读**：入场动效只在 JS 运行时生效（`<html class="js">` 控制），脚本挂了内容照常显示。
- **尊重系统偏好**：`prefers-reduced-motion` 下关闭所有动效与平滑滚动。
- **可访问性**：语义化结构、跳转链接、`:focus-visible` 焦点环、复制结果用 `aria-live` 播报、
  正文对比度 ≥ 5:1、地址行在窄屏自动换行。
- **复制按钮**：优先 `navigator.clipboard`，`file://` 等非安全上下文回退到 `execCommand`。
- **无横向溢出**：320–1920px 实测 `scrollWidth === innerWidth`。

---

## 许可证

本项目仅供柠檬镇 / 寧雲技术支持中心使用，保留所有权利。

---

© 2025 柠檬镇服务器 · 由 寧雲技术支持中心 维护
