# Homepage maintenance

Check the repository root, branch and working tree before editing. Preserve unrelated changes and ignored local files. Keep private résumés and source templates outside public media.

## Find the source

- Start with `content/profile.yml` for identity, links and SEO. Use `content/about.yml` for bilingual prose, research directions and the announcement.
- Edit section records in `content/`, public files in `media/`, and section order in `index.html`. Keep navigation anchors in sync.
- Edit Liquid in `theme/components/{common,home,publications,project}/`, styles in `theme/styles/`, and behavior in `theme/js/`.
- Keep page-specific work in `projects/<slug>/`. Check shared component and publication ID dependencies before changing cross-page paths.
- See [architecture](docs/architecture.md) for data flow and [deployment](docs/deployment.md) for build checks.

## Verify

- After editing papers, run `npm run data:build` and `npm run citations:check`. Keep generated citations in sync with their source.
- Leave `content/metrics/` to the statistics job. Offline check with `python3 scripts/metrics/refresh-site-data.py --check`.
- Reuse a running preview when possible. Check the affected features in both languages and themes. Keep generated output in `_site/` or a temporary directory.
- Review the diff and stage only intended files. Pushing main triggers both deployments. Confirm the exact release and targets with the owner before publishing.
