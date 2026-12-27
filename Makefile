.PHONY: setup browser online check kits runtimes reproduce verify
setup:
	npm ci --prefix tools/python-web
	npm ci --prefix tools/sql-web
	node tools/sql-web/node_modules/playwright-core/cli.js install chromium --only-shell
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
reproduce: runtimes
	git diff --exit-code --stat HEAD -- docs/python docs/sql
verify: check reproduce browser
