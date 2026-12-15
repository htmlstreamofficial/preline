const assert = require('node:assert/strict');
const { mkdtemp, readFile, rm } = require('node:fs/promises');
const { tmpdir } = require('node:os');
const { join, resolve } = require('node:path');
const test = require('node:test');
const { promisify } = require('node:util');
const { createContext, runInContext } = require('node:vm');
const webpack = require('webpack');
const config = require('../webpack.config.js');

test('the standalone collapse bundle leaves the accordion global alone', async (t) => {
	const output = await mkdtemp(join(tmpdir(), 'preline-collapse-'));
	t.after(() => rm(output, { recursive: true }));
	const stats = await promisify(webpack)({
		...config,
		context: resolve(__dirname, '..'),
		entry: {
			accordion: config.entry.accordion,
			collapse: config.entry.collapse,
		},
		output: { ...config.output, path: output },
	});
	assert.equal(stats.hasErrors(), false, stats.toString('errors-only'));

	const accordion = await readFile(join(output, 'accordion.js'), 'utf8');
	const collapse = await readFile(join(output, 'collapse.js'), 'utf8');
	const window = new EventTarget();
	const browser = createContext({ window, self: window });

	runInContext(accordion, browser);
	const accordionClass = window.HSAccordion;
	assert.equal(typeof accordionClass, 'function');

	runInContext(collapse, browser);
	assert.equal(typeof window.HSCollapse, 'function');
	assert.equal(window.HSAccordion, accordionClass);
});
