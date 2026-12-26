# Deploying aniruben.org

[Project overview](../README.md) · [Testing](TESTING.md) · [Changelog](../CHANGELOG.md)

Cloudflare Workers Builds connects the [GitHub repository](https://github.com/jeysmithch/ani-ruben-website) to the `ani-ruben-website` Worker. A change to the [production branch](https://developers.cloudflare.com/workers/ci-cd/builds/build-branches/) (`main`) can publish to [aniruben.org](https://aniruben.org/). The site has no frontend compilation step.

**Treat a merge or push to `main` as a release.** The [browser workflow](../.github/workflows/quality.yml) runs on pull requests and manual triggers. A successful Cloudflare build alone gives no browser test result.

## Before publishing

1. Review the proposed changes on a working branch. When preparing a release, move the relevant [changelog](../CHANGELOG.md) entries from Unreleased to a dated heading. Check that [sitemap dates](../sitemap.xml) match the pages and PDFs that changed.
2. Run the [browser and manual checks](TESTING.md). Review the Chromium, Firefox and WebKit results for the proposed revision. Record any gaps, including skipped manual checks.
3. Inspect [wrangler.jsonc](../wrangler.jsonc) and [.assetsignore](../.assetsignore). Wrangler serves the repository root. Add exclusions for new development files and documentation. A Git ignore rule alone does not define the [published asset set](https://developers.cloudflare.com/workers/static-assets/binding/).
4. In Cloudflare, open **Workers & Pages → ani-ruben-website → Deployments**. Record the current working version ID and corresponding Git commit so you can restore them. Keep account details and credentials out of this public repository.

### Check the asset set locally

Use this step after changing publication rules, adding files or moving assets. With Node.js 24 and npm, run Wrangler from the repository root. The first command checks packaging without deploying. The second starts a local Worker.

```sh
npx wrangler@4 deploy --dry-run
npx wrangler@4 dev --local --ip 127.0.0.1 --port 8787
```

Open [the local Worker](http://127.0.0.1:8787/). Check `/privacy`, `/learning.js`, `/sitemap.xml` and a worksheet download. Expect HTTP 404 for `/README.md`, `/CHANGELOG.md`, `/docs/TESTING.md`, `/tests/contact.spec.js` and `/wrangler.jsonc`. The Python preview ignores these exclusions. Stop Wrangler with Ctrl+C.

## Publish and verify

1. Merge the reviewed change into `main` when ready to publish. Note the resulting commit SHA. Avoid starting a second manual deployment while Workers Builds runs.
2. On that commit, open **Workers Builds: ani-ruben-website**. Check that the production build succeeded and the deployed Worker version matches it. Save the build link, commit, version ID and deployment time with the release record.
3. Open [the homepage](https://aniruben.org/) in a fresh browser session. Check something specific to the release. For a sitemap change, inspect [the live XML](https://aniruben.org/sitemap.xml). For a visible change, compare the relevant section on desktop and mobile.
4. Check **Programs → Request a Free Trial**, the [privacy page](https://aniruben.org/privacy) and its link back home. Open **Resources**, filter the worksheets and download one PDF. Try a Practice round. Check that the displayed email link works without sending a message.
5. Record which checks passed and any you could not perform. Use the [delivery procedure](TESTING.md#email-delivery) for authorized inbox checks. Ordinary release checks do not require submitting a live inquiry.

If the build fails, inspect the failed step and confirm which version is serving traffic before taking action. If the page looks old, compare the active version with the intended commit and check a fresh page load. A search result may reflect an earlier crawl.

## Restore a working version

Use this procedure for a production regression. A failed build with the previous working version still active can usually be corrected on a branch.

1. Identify the affected release and the last known working **Worker version ID**. Check the version against the release record. A Git SHA and a Cloudflare build ID identify different things.
2. In **Workers & Pages → ani-ruben-website → Deployments**, open the menu beside the working version and select **Rollback**. Confirm the selected version and production target. [Cloudflare’s rollback guide](https://developers.cloudflare.com/workers/versions-and-deployments/rollbacks/) covers version availability and restrictions.
3. Verify that traffic is on the restored version. Reload the affected page in a fresh session and repeat the live checks above, including the action that failed.
4. Record the incident and restored version. A rollback leaves GitHub `main` unchanged. Revert or fix the faulty change in a reviewed pull request before the next release so a later push cannot reintroduce it.

If the desired version is unavailable, restore the working files through a reviewed Git change, run the checks and publish through the usual branch workflow.
