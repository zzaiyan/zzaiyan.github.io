# 构建与发布

工作流位于 [deploy.yml](../.github/workflows/deploy.yml)。推送到 `main` 或手动调度该分支的工作流都会触发生产部署。使用模板前，请配置自己的站点 URL、仓库、统计服务和部署目标。只使用 Pages 时应先移除 SSH 发布作业及其专用的产物上传步骤。

## 本地预检

在仓库根目录准备好 Ruby 3.2、Node.js 24 和 Python 3，安装项目依赖后运行以下命令。这里的统计校验只读本地快照。

```bash
npm run citations:check
python3 scripts/metrics/refresh-site-data.py --check
python3 -m unittest discover -s scripts/tests
output=$(mktemp -d)
JEKYLL_ENV=production bundle exec jekyll build --destination "$output"
node scripts/build/version-assets.mjs "$output"
```

修改论文后先运行 `npm run data:build`。检查首页和项目页、`media/` 下的图片与 PDF，以及 `theme/` 下的脚本、样式、图标和字体。输出中不应包含个人源数据、布局、模板、脚本源码目录或私有文件。

## 发布目标

Pages 使用 GitHub Actions 作为构建来源。SSH 发布使用 `server-production` 环境，密钥、主机、部署路径和公开 URL 见[使用向导](guide_zh.md#6-提交并发布)。两个作业共享同一次构建。SSH 将产物放入按提交 SHA 命名的目录，通过 `current` 符号链接切换版本。

发布前确认提交和目标。完成后分别核对两站 `deploy-version.json` 的 `commit` 与预期 SHA。重试应基于最新的 `main` 重新执行完整工作流。

## 外部任务

外部采集任务需从同一版本读取 `content/publications.json`、`content/tools.json` 和 `content/metrics/`。脚本和 Python 依赖位于 `scripts/metrics/`。更新调用路径、导入路径、快照读写位置和 Git 暂存清单后，再按原调度运行。仓库不提供旧路径别名。
