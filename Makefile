.PHONY: check format-check browser-check browser-test site-check adapter-check

check: format-check
	gleam format --check src test examples/catalogue/src
	npm run check:icons
	npm run check:icon-packs
	npm run check:versions
	gleam check
	gleam test
	node --test test/*_test.mjs
	npm run check:engines
	$(MAKE) adapter-check
	npm run build:site -- --built
	npm run test:site

format-check:
	npm exec --yes --package=prettier@3.9.10 -- prettier --check --ignore-path .gitignore --ignore-path .prettierignore .

browser-check: check
	npm run build:adapter-examples -- --built
	$(MAKE) browser-test

browser-test:
	node --test test/browser/select-appearance.mjs test/browser/select-control.mjs test/browser/scrollbar-hover.mjs
	node --test test/browser/tree-interactions.mjs test/browser/tab-appearance.mjs
	node --test --test-concurrency=1 test/browser/tree-table-appearance.mjs test/browser/tree-table-motion.mjs
	node --test test/browser/table-header-style.mjs
	node --test test/browser/column-order.mjs
	node --test test/browser/frozen-columns.mjs
	node --test test/browser/table-empty.mjs
	node --test test/browser/tree-activation.mjs
	node --test test/browser/context-menu.mjs
	npm run test:browser
	npm run test:site:browser
	npm run test:adapters:browser
	node --test test/adapters/dialog-drag-browser.mjs test/adapters/dialog-viewport-browser.mjs
	npm run test:views:browser
	npm run test:code-editor:browser
	npm run test:catalogue-views
	npm run test:site:technologies

site-check:
	npm run build:site
	npm run test:site

adapter-check:
	npm run typecheck:adapters
	npm run test:adapters
