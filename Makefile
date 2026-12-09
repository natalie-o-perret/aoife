.PHONY: check format-check browser-check site-check adapter-check

check: format-check
	gleam format --check src test examples/catalogue/src
	npm run check:icons
	npm run check:icon-packs
	gleam check
	gleam test
	node --test test/*_test.mjs
	npm run check:engines
	$(MAKE) adapter-check
	$(MAKE) site-check

format-check:
	npm exec --yes --package=prettier@3.9.10 -- prettier --check --ignore-path .gitignore --ignore-path .prettierignore .

browser-check:
	gleam test
	node --test test/browser/tree-interactions.mjs test/browser/tab-appearance.mjs
	npm run test:browser
	npm run build:site
	npm run test:site:browser
	npm run build:adapter-examples
	npm run test:adapters:browser
	npm run test:views:browser
	npm run test:catalogue-views
	npm run test:site:technologies

site-check:
	npm run build:site
	npm run test:site

adapter-check:
	npm run typecheck:adapters
	npm run test:adapters
