.PHONY: preview continuity setup browser online check kits runtimes reproduce verify
setup:
	npm ci --prefix tools/python-web
	npm ci --prefix tools/sql-web
	python3 tools/prepare_browser.py
browser:
	python3 tools/browser.py
online:
	python3 tools/browser.py --online
check:
	bash tools/check.sh
kits:
	@set -e; for item in aula sql ingestao entrega qualidade seguranca infra arquitetura produto zips_en; do python3 "tools/dados_$$item.py" --write; done
runtimes:
	node tools/python-web/build.mjs
	node tools/sql-web/build.mjs
	node tools/check-runtimes.cjs
reproduce:
	node tools/reproduce.mjs
verify: lint-all check reproduce browser

preview:
	python3 tools/architecture/preview.py
continuity:
	node tools/architecture/check-continuity.mjs
	python3 tools/architecture/check_rls.py
	python3 tools/architecture/check_stack.py "$(EMULATORS)/firestore.jar" "$(EMULATORS)/postgrest"

.PHONY: enrollment-setup enrollment-check enrollment-preview
enrollment-setup:
	npm ci --ignore-scripts --prefix tools/architecture/sql-connect
	firebase setup:emulators:dataconnect
	firebase setup:emulators:firestore
enrollment-check:
	python3 tools/architecture/check_live_pair.py
	python3 tools/architecture/check_restore.py
	python3 tools/architecture/check_sync_devices.py
	node tools/architecture/sql-connect/check-collision.mjs
	python3 tools/architecture/sql-connect/check.py
enrollment-preview:
	python3 tools/architecture/sql-connect/check.py --preview

.PHONY: auth-check auth-preview
auth-check:
	node tools/architecture/sql-connect/check-autosave.mjs
	python3 tools/architecture/sql-connect/check.py --auth-check
auth-preview:
	python3 tools/architecture/sql-connect/check.py --auth-preview

.PHONY: recovery-check
recovery-check:
	python3 tools/architecture/snapshot.py demo

.PHONY: device-link
device-link:
	python3 tools/architecture/android_preview.py

.PHONY: giro-setup giro-check
giro-setup:
	python3 docs/field/cluster/lab.py setup
giro-check:
	python3 docs/field/cluster/lab.py all

.PHONY: porto-setup porto-check
porto-setup:
	python3 docs/field/porto/lab.py setup
porto-check:
	.venv/porto/py/bin/python -I -B tools/check_porto.py
	python3 docs/field/porto/lab.py all
	python3 docs/field/porto/lab.py mismatch
	python3 docs/field/porto/lab.py incident
	python3 docs/field/porto/lab.py continuous
	python3 docs/field/porto/lab.py recovery
	python3 docs/field/porto/lab.py identity

.PHONY: labs-real labs-vm
labs-real:
	python3 tools/check_labs_local.py
labs-vm:
	python3 tools/check_labs_local.py --kvm

.PHONY: labs-weekly
labs-weekly:
	python3 tools/check_labs_local.py --weekly

.PHONY: lint-setup lint lint-all
lint-setup:
	npm ci --prefix tools/lint --ignore-scripts --no-audit --no-fund
	python3 -m venv .venv/lint
	.venv/lint/bin/python -m pip install --disable-pip-version-check --only-binary=:all: -r tools/lint/requirements.txt
lint:
	python3 tools/lint/run.py
lint-all:
	python3 tools/lint/run.py --all

.PHONY: pilot pilot-check
.PHONY: logic-pilot logic-pilot-check
logic-pilot:
	python3 tools/pilot/serve.py --logic
logic-pilot-check:
	python3 tools/pilot/serve.py --logic --check --staged

pilot:
	python3 tools/pilot/serve.py
pilot-check:
	python3 tools/pilot/serve.py --check --staged

.PHONY: course-preview course-check course-content-check
course-preview:
	python3 tools/courses/serve.py
course-content-check:
	node tools/courses/check-orders.mjs
	node tools/courses/check-programming.mjs
	node tools/courses/check-queries.mjs
	node tools/courses/check-modeling.mjs
	node tools/courses/check-ingestion.mjs
	node tools/courses/check-engineering.mjs
	node tools/courses/check-foundations.mjs
	python3 -B tools/courses/check-terminal.py
	python3 -B tools/courses/check-loans.py
	python3 -B tools/courses/bikes.py
	node tools/courses/check-collections.mjs
	node tools/courses/check-algorithm.mjs
	node tools/courses/check-logic.mjs
	node tools/courses/check-progress.mjs
	node tools/courses/check-learning.mjs
	node tools/courses/check.mjs
course-check: course-content-check
	python3 tools/courses/serve.py --check

.PHONY: course-emulators
course-emulators:
	python3 tools/architecture/sql-connect/check.py --courses
