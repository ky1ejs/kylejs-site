# Decision records

One file per settled choice: the context, the choice, the reason, the date and what would reopen it. A changed decision gets a new record that supersedes the old one; the old one stays.

- [0001 Project status from GitHub activity and dependents](0001-project-status.md): a project is active with a commit in six months, in use when an active repo depends on it, parked otherwise; frontmatter overrides the edge cases.
- [0002 External links get their own colour](0002-external-link-colour.md): links that leave the site are blue (`link-external`), links within it stay purple; chosen by `href` in CSS; components follow it through `--ks-link`, and both kinds get the same underline weight.
- [0003 GitHub data lives outside git](0003-github-data-outside-git.md): a job publishes the data file on the `github-data` release and has Cloudflare rebuild `main`; builds download it, need no token, and fail rather than show blank stats. Until March 2027 they use the last copy committed to git while nothing is published.
