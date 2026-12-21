# 工程结构

## 内容从哪里来

`index.html` 定义首页的区块顺序、标题与锚点。`content/navigation.yml` 决定顶部导航，导航中的片段应与区块 ID 对应。Jekyll 通过 `data_dir: content` 将 YAML 和 JSON 暴露给 Liquid，例如 `site.data.news`。

| 维护任务 | 数据入口 | 渲染与交互 |
| --- | --- | --- |
| 姓名、社交链接、头像、SEO | `content/profile.yml` | `home/profile.html`、`common/seo.html` |
| 研究方向、公告、联系方式 | `content/about.yml` | `home/about.html` |
| 章节标题与图标 | `index.html`、`theme/icons/` | `theme/styles/home/_homepage-sections.scss` |
| 论文展示与筛选 | `content/publications.json`、`content/venues.json` | `publications/list.html`、`card.html`、`filters.html`、`theme/js/publications.js` |
| 教育与实习 | `content/education.json`、`content/internship.json` | `home/experience.html` |
| 开源工具与合作者 | `content/tools.json`、`content/collaborators.json` | `home/misc.html` |

表内组件路径相对 `theme/components/`。`theme/layouts/default.html` 提供首页布局。`theme/styles/main.scss` 按顺序加载样式模块。基础颜色、语义配色和字体定义集中在 `theme/styles/base/`。各项目页自行定义布局，并复用 `common/`、`project/` 下的组件。

## 数据关联

- `scripts/build/profile.rb` 在 Jekyll 读取数据后将个人资料字段提供给页面和订阅源。署名匹配依赖 `author.citation_name`。个人所属机构根据教育和实习记录中含 `Present` 的英文时间段推导。
- 论文的 `id` 同时用于新闻锚点、引用索引和项目页查询。变更分类时检查项目页的 `where` 查询。作者位置从 1 开始计数。
- 修改论文后运行 `npm run data:build`，再用 `npm run citations:check` 比对 `content/generated/citations.json`。六种格式由 `scripts/citations/` 生成。MS²TAN 和 SciOVS 还在项目页中定义部分 BibTeX 字段。
- `content/metrics/` 存放独立任务写入的快照。Scholar 以 `scholar_id` 关联，GitHub 星数以 `tools.json` 中的 `repo` 关联。部署只离线检查。
- `media/` 存放公开资源。项目页在 `projects/<slug>/` 内维护，通过页面的 permalink 和 `scripts/build/project_paths.rb` 发布到 `/<slug>/`。删除示例项目时同步清理论文的 `display.project`。
- Jekyll 的排除规则保留内容目录和组件目录的文件监听，阻止源文件进入公开产物。修改 `_config.yml` 或 Ruby 构建钩子后重启预览。

## 验证改动

预览用 `npm run serve -- --livereload`。只调整界面时可直接运行 `bundle exec jekyll serve --livereload`。离线校验和生产构建详见[部署指南](deployment.md)。本地预览运行期间使用独立的临时输出目录进行生产构建，避免覆盖预览文件。
