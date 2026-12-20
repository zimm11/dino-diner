# Pax’s Dino Diner

Serve lunch to Pax, Kincaid, Cole and Mars. Then give DinoLine [issue #1, Add a Hungry only filter to the diner](https://github.com/zimm11/dino-diner/issues/1).

**Push your work and open your draft PR on your own fork.** This starter has pull requests disabled. Leave the exercise open for the next tester.

![Four hungry guests waiting for lunch at Pax's Dino Diner](tutorial/diner.webp)

## 1. Fork and clone with DinoLine

Use Bash or Zsh on macOS with Git, DinoLine, DinoPax, Docker Sandboxes (`sbx`) and GitHub CLI (`gh`). Sign into a personal GitHub account that can fork the public upstream. The upstream owner needs a different account for this walkthrough.

Use the original repository below even if you are reading this on a fork. Keep this terminal open for the later steps.

```sh
upstream=zimm11/dino-diner
gh auth status
dinoline project clone "$upstream" --relationship external --fork new --plan-only
```

Check the proposed GitHub account and destination. To create the **public fork**, run the interactive command and review both prompts.

```sh
dinoline project clone "$upstream" --relationship external --fork new
```

Check that `origin` is your same-name personal fork and `upstream` is the original repo. Keep the checkout untrusted. If you already have a fork, substitute `--fork YOUR_LOGIN/dino-diner` for `--fork new`. If GitHub is still creating the fork, verify it there before retrying.

**Just trying DinoPax?** Use `dinopax project clone "$upstream" --relationship external --local` instead. For an existing local checkout, use `dinopax project add . dino-diner --relationship external` once. Either product can see the registration. You can stop after step 2.

## 2. Run lunch service with DinoPax

```sh
dinopax vm dino-diner --isolated
```

Review the checkout and commit. Inside the **VM** run the following command from the project root.

```sh
docker compose up --build -d --wait
```

The first build needs the official `node:22-alpine` image. If a pull is blocked, inspect the specific destinations with `dinopax network review dino-diner` on the Mac before retrying. The build runs the tests offline. There are no packages to install.

Keep the guest open. In another **Mac terminal**, inspect the service and expose its port.

```sh
dinopax vm services dino-diner
dinopax expose dino-diner 3000
```

Open the printed localhost address. Click **Serve steak** for Pax, then reload. You should see **1 of 4 served** and all four tables. Open **REST API** to see Pax’s `fed` value. The starter deliberately shows everyone.

## 3. Give DinoLine the upstream issue

Back in the first Mac terminal, run `dinoline init` once if you have not initialized a factory. Check the account and enable private work for the external checkout.

```sh
dinoline project local dino-diner --repo "$upstream"
```

Review the source and check command, then run the printed command with its exact `--apply` digest. Use [worker setup](tutorial/workers.md) if this project lacks a private planner or offline check. No board is needed.

```sh
dinoline workers status --project dino-diner --private
gh issue view 1 --repo "$upstream"
```

Read the [acceptance criteria](https://github.com/zimm11/dino-diner/issues/1), then pass the upstream issue URL to DinoLine.

```sh
dinoline plan dino-diner --issue https://github.com/zimm11/dino-diner/issues/1
```

Verify the base commit and what goes to the model. Check that the plan covers the API, toggle and tests. Choose **Approve & build** when ready. Keep the approving terminal open for a hosted run.

## 4. Review the draft on your fork

Use your actual run ID in place of `R-0001`.

```sh
dinoline runs show R-0001 --diff
dinoline review R-0001
dinoline submit R-0001
```

Inspect the local checks, findings and public diff. The last command previews publication. You can stop here. To publish, verify that pull requests are enabled on your fork, **both branches are on your fork**, and its default branch still matches the upstream base.

```sh
dinoline submit R-0001 --yes
dinoline submit R-0001 --status
```

Open the returned draft. Leave the upstream issue open for the next person. To try the result in a separate environment, accept the reviewed head with `dinoline runs accept R-0001 --head SHA`, preview `dinoline runs handoff R-0001`, then repeat with `--yes`. Register the returned directory under a fresh name in DinoPax and repeat step 2 with that name. Serve Pax and turn on **Hungry only**. Kincaid, Cole and Mars should remain.

## Stop and restart

Run `docker compose down` inside the guest. The `orders` volume holds this diner's SQLite database across restarts. **Reset tables** clears the orders. To retire the whole guest and its data, save any edits first and review `dinopax vm delete dino-diner --plan-only` on the Mac.

## Inside the diner

[server.js](server.js) serves the [frontend](public/) and a JSON API on one port. The diner is a local demo. All visitors to one instance share its orders.

| Request | Result |
| --- | --- |
| `GET /api/dinosaurs` | All guests in table order with their food and `fed` state |
| `PUT /api/dinosaurs/pax/meal` | Mark Pax fed and return all guests. Repeating the request is safe. Substitute any guest ID |
| `DELETE /api/meals` | Clear all meals and return all guests |
| `GET /healthz` | Check that the service can read SQLite |

The write requests take no body. Unknown diners return 404, wrong methods return 405 and unsupported query parameters on API routes return 400. [Tests](server.test.js) run with `/usr/local/bin/node --test` in the offline check image.

[Maintainer setup](tutorial/maintainer.md) · [Artwork](tutorial/artwork.md) · [MIT license](LICENSE)
