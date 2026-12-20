# Host the exercise

The upstream needs to be a public, forkable GitHub repository named `dino-diner` with Issues enabled. Use the reviewed starter commit as the tip of `main`. Choose an organization or an account other than the one doing the tutorial. The learner needs a free same-name fork destination.

After reviewing and publishing the starter, set `upstream` to its actual GitHub name and check for an existing issue from the repository root.

```sh
upstream=OWNER/dino-diner
gh issue list --repo "$upstream" --state all --search 'in:title "Hungry only"'
```

If the issue already exists, use the existing one and reopen it if necessary. Otherwise, review the [issue body](hungry-only.md) and create it once.

```sh
gh issue create --repo "$upstream" \
  --title "Add a Hungry only filter to the diner" \
  --body-file tutorial/hungry-only.md
```

Share the returned URL with learners. Leave the issue open, stable and unassigned. Keep solutions on learners’ forks. An upstream PR mentioning the exercise can block another contributor's submission. Changing the issue or moving the base during a run can invalidate its review.

For a rehearsal, use a separate GitHub identity. Verify the new fork’s parent and the draft base on GitHub. A successful local run alone does not verify those public steps.
