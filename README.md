# Allenge 的个人网站

[主站](https://www.allenge.me/) 使用 Astro 静态构建。项目、文章和笔记在生成 HTML 时就已可读。浏览器在支持 WebGL 2 且允许动态效果时增强首页与项目插图。

## 本地预览

使用与 CI 相同的 Node.js 24。

```sh
npm ci
npm run dev
```

改动 `src/content.config.ts` 之后重启开发预览，让内容集合按新字段重新加载。搜索索引、历史附件和自定义域名文件会在完整构建时生成。可以用下面的命令核对最终产物。

```sh
npm run verify
python3 -m http.server 4380 --bind 127.0.0.1 --directory dist
```

预览地址为 [http://127.0.0.1:4380/](http://127.0.0.1:4380/)。修改源码后，重新构建并刷新静态预览。

## 在首页展示一个项目

在 `src/content/projects/` 找到项目文件，将 `featured` 设为 `true`。每个入选项目占一幕，按 `order` 从小到大排列。以下字段可以加到现有项目的 frontmatter 中。

```yaml
featured: true
order: 3
illustration: notebook
focus: { zh: 开发工具, en: Developer tools }
introduction:
  zh: 在这里补充一个说明使用场景的短段落。
  en: Add a short example of how you use it.
```

- 新建项目时，可以复制一份常规项目文件，如 `deepseek-cli.md`，换掉 `slug` 和内容。每个项目使用唯一的英文短名。
- 首页先显示 `summary`，可选的 `introduction` 补充具体例子。中英文分别写在 `zh` 和 `en` 中。长文留在 Markdown 正文里。
- 项目标题可以写成“项目名：一句说明”或 “Project name: A short description”。首页和推荐区会将说明放到小标题里，`focus` 可以单独指定这一行。撤下推荐时，项目详情仍可访问。
- `illustration` 可以是 `notebook`（默认笔记本）、`fold`（工作台）或 `network`（书与记忆网络）。静态插图和动态绘制共用 `src/lib/ink/plates.ts` 的点坐标。新项目可以直接使用默认图。
- `caseStudy` 和 `chapters` 供两篇定制报告使用。章节文案在项目文件内，案例和设计取舍在 `src/components/FeaturedReport.astro`，案例图在 `StudioCase.astro` 与 `InfraCase.astro`。普通项目使用 Markdown 正文，英文页从 `problem`、`work`、`outcome` 生成。
- `shareImage` 可选，使用 `public/` 下 1200 × 630 的 PNG，路径从网站根目录算起。默认分享封面为 `/og.png`。

## 更新日常内容

| 需要修改的内容 | 位置 |
| --- | --- |
| 个人资料、导航、开场白 | `site.config.ts` |
| 近况 | `src/data/updates.ts`，新记录放在前面，前三条直接显示 |
| 文章和随笔 | `src/content/posts/`，未完成的文章保留 `draft: true` |
| 相册 | `src/assets/photos/` 与 `src/data/photos.ts` |
| 课程笔记与章节标题 | `src/content/notes/` 和 `notes.config.ts` |
| 笔记搜索中的不同译名 | `notes.config.ts` 的 `searchAliases`，用同一组收录两种写法，如“傅里叶”和“傅立叶” |
| 广州长卷及生成提示 | [插图记录](src/assets/plates/README.md) |

## 原地搜索

点击导航栏的放大镜，或按 `/`、`⌘ K`、`Ctrl K`。用上下键选择，回车打开结果，按 `Esc` 返回阅读位置。课程页上的“搜索笔记”会默认选中笔记范围。旧的独立搜索地址仍可使用。

项目、文章和公开笔记自动生成中英文标题索引。需要增加别名时编辑 `src/data/search-index.ts`。开发预览支持标题和关键词检索，完整构建会用 Pagefind 补充正文和段落链接。浏览器在打开搜索时才请求索引。

## 校验与历史兼容

`npm run verify` 覆盖 Astro 检查、构建、Pagefind 索引、站内链接、笔记、双语内容、历史地址和滚动场景。直接运行各项 `test:*` 前先生成 `dist/`。

- 项目中的时间窗、排队演示均使用示例数据。滚动会改变示例状态，手动操作后则保持选择。减少动态效果时保留静态图和原生控件。
- 修改滚动布局时，在桌面和手机上分别试一次正向滚动、反向滚动、Tab 键和带片段的直达链接。重点检查晚霞底部消散时能看到近况，深色模式下广州长卷收尾时色彩连续。
- `npm run test:journal` 从项目文件读取推荐顺序，逐幕检查中英文页面、配图和项目链接。没有推荐时，开场直接进入校园随笔。字号过大、屏幕过矮或 WebGL 不可用时，页面会按顺序显示静态插图和正文。
- 兼容入口由 `src/lib/legacy-paths.ts`、`src/pages/My_Blog/` 和各旧路径页面生成。旧页面标为 `noindex`，保留查询参数和片段。不要把旧地址加入站点地图。
- 历史媒体和两项源文件下载由 `tests/fixtures/legacy-media.json` 记录，构建时核对 SHA-256 并复制到对应路径。替换文章配图时请同时保留历史文件。
- `docs/CNAME` 在构建时复制到 `dist/CNAME`。本地构建不会修改线上设置。
