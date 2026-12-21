# Academic Homepage User Guide

[中文](guide_zh.md) · [README](../README.md)

For your first update, follow these six steps through to publication. For routine edits, start with the step you need.

## 1. Start the local preview

Prepare Ruby 3.2 and Node.js 24, then run these commands from the repository root:

```bash
bundle install
npm ci
npm run serve -- --livereload
```

Open http://127.0.0.1:4000. Once the homepage appears, leave this terminal running and continue editing files in your editor.

## 2. Update your profile and homepage content

Set your domain, repository and visitor tracking in [site settings](../_config.yml), then restart the preview. Edit your name, avatar, contact details, academic profiles, sharing and SEO in [profile.yml](../content/profile.yml). Use [about.yml](../content/about.yml) for your bio, research interests and announcement. Set `announcement.enabled` to `false` to hide it.

To update a section, open its file and add or edit records following the existing entries:

| What to update | File to open |
|----------------|--------------|
| News | [`content/news.json`](../content/news.json) |
| Education and internships | [`content/education.json`](../content/education.json), [`internship.json`](../content/internship.json) |
| Honors and services | [`content/honors.json`](../content/honors.json), [`services.json`](../content/services.json) |
| Venue rankings and impact factors | [`content/venues.json`](../content/venues.json) |
| Collaborators and tools | [`content/collaborators.json`](../content/collaborators.json), [`tools.json`](../content/tools.json) |
| Navigation | [`content/navigation.yml`](../content/navigation.yml) |

The introduction uses `en` and `zh`. Other records use the `_zh` suffix for Chinese text. You can use Markdown links in the introduction. The contact line uses `[emails]` for addresses from your profile.

Set each project's `repo` to `owner/repo` for automatic star updates. In news, link to a visible paper with `[Paper name](#paper-id)`.

Replace `media/site/share.png` with your own 1200 × 630 preview image, or set `share_image` in `content/profile.yml` to another image path.

## 3. Add a paper

Put the paper image and PDF in `media/publications/`. Open [`content/publications.json`](../content/publications.json) and add a record to the `journal`, `conference`, or `preprint` array.

For a journal paper, replace this example with your paper's details and choose a new, unique `id`:

```json
{
  "id": "zhang2026example",
  "citation": {
    "type": "article-journal",
    "title": "Example paper",
    "author": [
      ["Zhang", "Zaiyan"],
      ["Li", "Jie"]
    ],
    "container-title": "Journal Name",
    "issued": {"date-parts": [[2026]]},
    "URL": "https://example.com/paper"
  },
  "display": {
    "venue_key": "Journal",
    "badge": "Journal",
    "image": "media/publications/example.webp",
    "tags": ["Image Restoration"],
    "author_roles": {"corresponding": [2]},
    "links": [
      {"name": "PDF", "url": "media/publications/example.pdf"}
    ]
  }
}
```

Complete these fields:

1. Enter authors as `[family, given]` pairs in publication order. The example's `corresponding: [2]` marks the second author as corresponding; use `equal_contribution` for equal contributions.
2. Replace the example's `URL` field with `"DOI": "10.…"` if available; otherwise, fill in the paper's page URL. Conference papers use `type: "paper-conference"`.
3. Update the image and PDF paths, badge, and tags. To show venue metrics, set `venue_key` to the matching name in `venues.json`.
4. If the paper has a Scholar ID, add `scholar_id: "authorID:paperID"` at the record's top level to display its citation count.

For an accepted paper awaiting publication, set `display.accepted` to `true` and remove it when the paper appears. For an imageless card, set `layout: "compact"` in `display`. To keep a paper hidden, set `visible: false`.

Save, then run these commands in another terminal:

```bash
npm run data:build
npm run citations:check
```

Return to the preview. Confirm that the paper appears in the correct category, check author order and corresponding-author markers, and click **Cite** to review the generated citation.

## 4. Statistics and offline checks

For routine edits, use `python3 scripts/metrics/refresh-site-data.py --check` for offline validation. The collection instructions below are for template users setting up their own statistics.

Deployments validate the two committed snapshots in `content/metrics` offline. A separate local job collects complete daily observations. Only an absolute change of at least five in total Scholar citations since the last verified deployment triggers a metrics commit. It includes the per-paper counts and repository stars. A decrease requires a second matching response.

Check the `updated` and `updated_at` fields for collection times. If a deployment fails, retry all jobs for the latest main commit. A deployment-only retry cannot reuse an old artifact.

For a local preview with Python 3.12, run the following command.

```bash
bash scripts/metrics/fetch-google-scholar.sh
```

On Windows, double-click `scripts\metrics\fetch-google-scholar.bat`. The first run prepares the Python environment and dependencies.

Keep locally refreshed snapshots out of content commits. The total comes from the Scholar profile, including papers not displayed here.

To also refresh GitHub stars locally, run:

```bash
python -m pip install -r scripts/metrics/requirements-scholar.txt
npm run data:refresh
```

You can authenticate GitHub requests with `GITHUB_TOKEN` or `GH_TOKEN`.

## 5. Review the preview

Switch between English and Chinese and between light and dark themes. Check the updated text, images, paper buttons, and **Cite** dialog. After editing papers again during preview, rerun `npm run data:build`.

For layout changes, start with the relevant styles in `theme/styles/`; edit page structure in `theme/components/` and `theme/layouts/`. Save and confirm the result in the preview.

To adjust colors, edit the base families in [`theme/styles/base/_palette.scss`](../theme/styles/base/_palette.scss) and light/dark color roles in [`theme/styles/base/_theme.scss`](../theme/styles/base/_theme.scss). Cards use a consistent surface, with a fixed violet–cyan–teal gradient edge and shadow on hover; publication images retain their blurred image fill. Check both themes after saving.

## 6. Commit and publish

For the first deployment, select **GitHub Actions** as the GitHub Pages build source in the repository settings and configure SSH deployment in the `server-production` environment. If deployment is already configured, proceed to the commit.

| Type | Settings |
|------|----------|
| Secrets | `SSH_HOST`, `SSH_USER`, `SSH_PRIVATE_KEY`, `SSH_KNOWN_HOSTS`; optional `SSH_PORT` (default 22) |
| Variables | `SSH_DEPLOY_PATH`, `SSH_SITE_URL` |

Point the server's web root to `<SSH_DEPLOY_PATH>/current`.

Review and commit your changes:

```bash
git diff
git add content/about.yml   # Example. Stage only the files you edited.
git commit -m "Update homepage"
```

After confirming the commit and both targets, push to `main`. See [Deployment](deployment.md).

Open **Actions → Deploy website** on GitHub and wait for the build, GitHub Pages, and SSH deployment jobs to succeed. Visit both sites to confirm the update. The `commit` in `deploy-version.json` should match your new commit.

If a job fails, open the failed step's logs, correct the problem, and push the fix.
