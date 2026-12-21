# Pax’s DinoDiner

Serve lunch with **PaxBox** in an isolated developer VM. Then ask **PaxLine** to build [issue #1, Add a Hungry only filter to the diner](https://github.com/zimm11/dino-diner/issues/1). You can run the diner and its tests without a factory, a model account or a fork.

**If you publish, keep both branches of the draft on your own fork.** This starter has pull requests disabled. Leave the exercise open for the next tester.

![Four hungry guests waiting for lunch at Pax's DinoDiner](tutorial/diner.webp)

## 1. Register the diner once

Use Git and Bash or Zsh on macOS. For the VM, start Docker Desktop with Docker Sandboxes (`sbx`) and run `paxbox doctor`. Choose **one** starting point. Both products share the registration. Keep this external checkout untrusted.

**Run the starter with PaxBox.** From an existing checkout, use `paxbox project add . dino-diner --relationship external`. To clone instead, use GitHub CLI (`gh`) and run the following on the Mac. Continue to step 2.

```sh
paxbox project clone zimm11/dino-diner --relationship external --local
```

**Try the full fork exercise.** Use PaxLine to clone instead. Sign in to `gh` with a personal account that can fork the public upstream. The upstream owner needs a different account. Use the original repository even if reading this on a fork.

```sh
upstream=zimm11/dino-diner
gh auth status
paxline project clone "$upstream" --relationship external --fork new --plan-only
```

Check the proposed GitHub account and destination. To create the **public fork**, run the interactive command and review both prompts.

```sh
paxline project clone "$upstream" --relationship external --fork new
```

Check that `origin` is your same-name personal fork and `upstream` is the original repo. Keep the checkout untrusted. If you already have a fork, substitute `--fork YOUR_LOGIN/dino-diner` for `--fork new`. If GitHub is still creating the fork, verify it there before retrying.

## 2. Run lunch service with PaxBox

```sh
paxbox vm dino-diner --isolated --plan-only
paxbox vm dino-diner --isolated
```

Compare the checkout and commit in the preview before running the second command. This VM copies committed files, including any tracked secrets. Uncommitted changes on your Mac stay out. Inside the **VM** run the following command from the project root.

```sh
docker compose up --build -d --wait
```

The first build needs the official `node:22-alpine` image. If a pull is blocked, inspect the specific destinations with `paxbox network review dino-diner` on the Mac before retrying. The Dockerfile runs the Node suite offline. There are no packages to install. To see a fresh test run even if Docker cached the build, run this **inside the VM**.

```sh
docker compose --progress plain build --no-cache diner
```

Expect four passing starter tests covering the page and assets, meals and reset, SQLite persistence and invalid requests. They use temporary databases. The running diner keeps its own orders. After changing guest code, rerun the Compose startup command to serve the new image.

Keep the guest open. In another **Mac terminal**, inspect the service and expose its port.

```sh
paxbox vm services dino-diner
paxbox expose dino-diner 3000
```

Check that `diner` is healthy, then open the printed localhost address. A port mapping alone does not verify the app. Click **Serve steak** for Pax, then reload. You should see **1 of 4 served** and all four tables. Open **REST API** to see Pax’s `fed` value. The starter deliberately shows everyone. Try **Reset tables** to restore **0 of 4 served**. To finish here, [stop the service](#stop-and-restart).

## 3. Give PaxLine the upstream issue

Use a **Mac terminal** with the fork registration from step 1. Run `paxline init` once if you have not initialized a factory. Check the account and enable private work for the external checkout.

```sh
paxline project local dino-diner --repo zimm11/dino-diner
```

Review the source and check command, then run the printed command with its exact `--apply` digest. Use [worker setup](tutorial/workers.md) if this project lacks a private planner or offline check. No board is needed.

```sh
paxline workers status --project dino-diner --private
gh issue view 1 --repo zimm11/dino-diner
```

Compare the issue with the [saved acceptance criteria](tutorial/hungry-only.md), then give Planner the upstream issue.

```sh
paxline plan dino-diner --issue 1
```

Verify the base commit and what goes to the model. Check that the plan covers the API, toggle and tests. Choose **Approve & build** when ready. Keep the approving terminal open for a hosted run.

## 4. Test the proposed change privately

Use your actual run ID in place of `R-0001`.

```sh
paxline runs show R-0001 --diff
paxline review R-0001
```

Match the diff, test output and any review, QA or security findings to the same candidate commit. Look for new tests covering filtered, unfiltered, empty and invalid queries. Request another attempt with `paxline runs revise R-0001 "Cover repeated hungry parameters"` if needed. Review the resulting head again.

To try an accepted change locally, replace `SHA` with the full reviewed commit. Preview the independent checkout before creating it.

```sh
paxline runs accept R-0001 --head SHA
paxline runs handoff R-0001
paxline runs handoff R-0001 --yes
paxline takeover R-0001 --open
```

Review registration in PaxBox under a fresh name. Repeat step 2 with that name in a **new VM**. Check the new address before testing.

- Serve Pax. Toggle **Hungry only** with the keyboard. Expect Kincaid, Cole and Mars at tables 02–04 and **1 of 4 served**. Uncheck it to see all four.
- Turn it back on and serve the remaining guests. Each should disappear immediately. Check the empty state and reset to four hungry guests.
- Compare `/api/dinosaurs` with `/api/dinosaurs?hungry=true` on the new address. Invalid or repeated parameters must return 400.

After committing any edits in the returned checkout, preview `paxline recheck R-0001`. Apply the printed digest only after reviewing the new revision and offline Check. The original review still describes the original candidate.

## 5. Optional draft on your fork

```sh
paxline submit R-0001
```

Inspect the proposed public diff and destination for the original run. Edits in a handoff stay separate. You can stop at this preview. To publish, verify that pull requests are enabled on your fork, **both branches are on your fork**, and its default branch still matches the upstream base.

```sh
paxline submit R-0001 --yes
paxline submit R-0001 --status
```

Open the returned draft. Leave the upstream issue open for the next person.

## Stop and restart

Run `docker compose down` inside each guest, then `exit`. Exiting alone leaves the VM in place. Reconnect from the Mac with `paxbox vm enter dino-diner` and repeat the Compose startup command. The `orders` volume holds this diner's SQLite database across restarts. **Reset tables** clears the orders. To retire the whole guest and its data, save any edits first and review `paxbox vm delete dino-diner --plan-only` on the Mac.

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
