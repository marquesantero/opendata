## Could a test change the store dashboard?

In the simulator, the team wants to test the build headed for production. Try pointing `dev` at the `prod` folder in the simulation and inspect the plan. What could the test overwrite? Separate the destinations and compare the identities.

:::step-1

Suppose a test gets the store dashboard path by mistake. A path check can flag the mix-up. The destination enforces the write restriction, so give each environment its own identity with write access only to its assigned destination.

## What survives the container?

The container packages Python and the program. Try a run without an output mount. Connect an external directory and simulate removing the container. Inspect the kit’s Dockerfile.

:::step-2

With a read-only filesystem, writing without a mount fails. The digest pins the base image. This job uses the standard library. Review the image periodically and supply secrets through the environment’s secret manager.

## What will the plan create?

Compare the two resources in main.tf. Trigger a path collision and identify the condition that blocks it. The panel models a plan. The kit includes the file to try in Terraform.

:::step-3

The terraform_data resources track metadata in local state. A real job needs platform resources and permissions. Review the plan before applying and protect the state.

## What if someone types prdo?

The program rejects unknown environments but always writes to production. Use env to separate the paths and run the tests.

:::step-4

A typo should stop the run before writing. Avoid production as a default.
