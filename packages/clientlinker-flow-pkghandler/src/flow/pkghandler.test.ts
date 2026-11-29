import path from 'path';
import { describe, it, expect } from '@jest/globals';
import clientlinker = require('clientlinker');
import pkghandlerFlow = require('./index');
import confighandlerTest = require('clientlinker-flow-confighandler-test');

describe('#pkghandler', () => {
	const pkghandlerFile = 'clientlinker-flow-confighandler-test/dist/lib/methods';
	const linker = clientlinker({
		flows: ['pkghandler'],
		defaults: {
			opt: 'myOpt'
		},
		clients: {
			client_its: {
				pkghandler: pkghandlerFile
			}
		}
	});

	linker.flow('pkghandler', pkghandlerFlow);

	confighandlerTest.run(linker, 'client_its');

	it('#methods', async () => {
		const map = await linker.methods();
		expect(map.client_its).toBeInstanceOf(Object);
		expect(map.client_its.client.options.opt).toBe('myOpt');
		expect(map.client_its.client.options.pkghandler).toBe(pkghandlerFile);

		expect(Object.keys(map.client_its.methods)).toEqual([
			'method',
			'method_params',
			'method_promise_resolve',
			'method_promise_reject_number',
			'method_promise_reject_error'
		]);
	});

	it('#not_exsits', async () => {
		linker.client('client2', {
			pkghandler: path.join(__dirname, 'pkghandler/not_exsits')
		});

		await expect(linker.methods()).rejects.toThrow('Cannot find module');
	});
});
