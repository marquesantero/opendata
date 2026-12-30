## What belongs in the notebook?

The delivery job needs to identify itself to the source. Connect the environment, service identity and vault. Switch between development and production. Everything here is fictional.

:::step-1

A shared notebook can refer to a secret in its configuration. Check that the value stays protected while the code runs, including in the output. If the platform offers a suitable managed identity, do you still need a static secret?

## What remained in the cell output?

A notebook was saved after a failure. Review the cell output, log and support message. Select the parts that must be removed. All markers are fictional.

:::step-2

Editing a notebook cannot fix an already shared copy. For a real exposure, restrict access, invoke incident response, treat the secret as exposed and preserve controlled evidence.

## How can we rotate without downtime?

The vault team prepared a new version for planned rotation. Test the candidate, switch the active reference and verify a load before retiring the previous version. Simulate a failed check.

:::step-3

Gradual rotation assumes two versions can coexist. In a compromise use the containment plan. Keeping an exposed credential active may be unacceptable.

## Will the new field enter the log?

A diagnostic program copied every input field. Return only the three names listed in fields. The test adds an unexpected field.

:::step-4

An allowlist limits exposure when the schema changes. Validate the contents of each allowed field too. Free-form errors may still include sensitive data.
