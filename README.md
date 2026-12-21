# Zaiyan Zhang (张再筵)

*"Building AI for open-world Earth observation."*

[![Website](https://img.shields.io/badge/Website-zzaiyan.com-orange?style=flat-square&logo=googlechrome&logoColor=white)](https://zzaiyan.com)
[![Google Scholar](https://img.shields.io/badge/Google-Scholar-4285F4?style=flat-square&logo=googlescholar&logoColor=white)](https://scholar.google.com/citations?user=ZpxXejIAAAAJ&hl=en)
[![Email](https://img.shields.io/badge/Email-1%40zzaiyan.com-EA4335?style=flat-square&logo=gmail&logoColor=white)](mailto:1@zzaiyan.com)

---

这是我的学术个人主页源码，基于 Jekyll 构建，参考了 [Yi Ren](https://rayeren.github.io/) 等人的开源实现。主站部署于 [zzaiyan.com](https://zzaiyan.com)，[GitHub Pages](https://zzaiyan.github.io) 提供镜像访问。

## 从这里开始

首次使用模板时，先设置 [站点地址与仓库](_config.yml)，替换或清空 `visitor_trace` 的配置，再按下表替换示例资料。第一次推送前请检查[部署目标](docs/deployment.md)。

| 想改什么 | 编辑位置 |
| --- | --- |
| 个人资料、头像路径、邮件、社交链接、SEO | [content/profile.yml](content/profile.yml) |
| 双语介绍、研究方向、公告 | [content/about.yml](content/about.yml) |
| 导航、动态 | [navigation.yml](content/navigation.yml)、[news.json](content/news.json) |
| 论文、期刊与会议 | [publications.json](content/publications.json)、[venues.json](content/venues.json) |
| 教育、实习、荣誉、服务 | [education](content/education.json)、[internship](content/internship.json)、[honors](content/honors.json)、[services](content/services.json) |
| 合作者、开源工具 | [collaborators](content/collaborators.json)、[tools](content/tools.json) |
| 头像、机构标识、论文图片与 PDF、站点图标 | [media/](media/) |
| 独立论文项目页 | [projects/](projects/) |

日常主要编辑 `content/` 和 `media/`。引用由脚本写入 `content/generated/`，统计任务维护 `content/metrics/`。模板复用时请检查论文和统计快照是否属于自己的账号。修改布局或构建流程可参考[工程结构](docs/architecture.md)。

## ✨ 特性

- **学术展示**：论文、教育与实习经历、荣誉、学术服务及开源项目。
- **阅读体验**：中英文切换、深浅色主题，以及适配桌面和移动端的布局。
- **论文引用**：支持 BibTeX、IEEE、APA、GB/T 7714、RIS 和 CSL-JSON 的展示、复制与下载。
- **统计信息**：展示 Google Scholar 引用量、GitHub stars 和访客统计。
- **内容管理**：通过结构化数据维护论文、新闻和个人经历等内容。
- **自动部署**：通过 GitHub Actions 发布到 GitHub Pages 和 SSH 站点。

## 📖 使用向导

| 语言 | 链接 |
|------|------|
| 中文 | [docs/guide_zh.md](docs/guide_zh.md) |
| English | [docs/guide.md](docs/guide.md) |

## 🛠️ 快速开始

准备 Ruby 3.2 和 Node.js 24：

```bash
# 安装依赖
bundle install
npm ci

# 启动本地预览
npm run serve
```

访问 http://127.0.0.1:4000。内容更新、统计刷新和发布步骤见使用向导。
