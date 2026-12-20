# Set up a private DinoLine check

The Compose VM runs the interactive site. DinoLine checks each candidate independently, in an offline container in a dedicated Docker Sandbox. The check needs only an official Node image with built-in SQLite enabled by default (Node 22.13 or later in the 22 series). The SQLite experimental warning on Node 22 is expected.

1. On the Mac, use `dinoline isolation` to confirm dedicated sandboxes. Run `dinoline doctor --sandbox` to test that backend. Review any backend change separately.
2. Prepare the six role image IDs from your trusted DinoLine installation. With a trusted DinoLine source build, run the following from the **DinoLine source directory**. Keep the output outside the diner checkout.

   ```sh
   roles=$(mktemp)
   bin/worker-images builder reviewer qa security planner foreman > "$roles"
   printf '%s\n' "$roles"
   ```

3. Stage the official Node image in the Mac Docker image cache and inspect its immutable ID. This step stages the toolchain. Project code runs inside dedicated guests.

   ```sh
   docker pull node:22-alpine
   docker image inspect node:22-alpine --format '{{.Id}}'
   ```

4. Run `dinoline workers setup --project dino-diner`. Confirm **Private goals** for the upstream project. Choose the providers, sign-in method, billing and models you intend to use. Hosted inference can send selected source and issue text to those providers. Enter the role file path, the Node image ID including `sha256:`, and this exact [check](../.dinoline/policy.yml) when prompted.

   ```text
   /usr/local/bin/node --test
   ```

5. Review and save the profile. Confirm the private planner and check with `dinoline workers status --project dino-diner --private`. Return to [step 3](../README.md#3-give-dinoline-the-upstream-issue).

The check needs no setup command, Compose service, credentials or network access. An unavailable model or missing image should be resolved before the run.
