import { describe, it, expect } from '@jest/globals';
import clientlinker = require('clientlinker');
import confighandlerFlow = require('./index');
import confighandlerTest = require('clientlinker-flow-confighandler-test');

describe('#confighandler', () => {
	const linker = clientlinker({
		flows: ['confighandler'],
		clients: {
			client: {
				confighandler: confighandlerTest.methods
			}
		}
	});

	linker.flow('confighandler', confighandlerFlow);

	confighandlerTest.run(linker, 'client');

	it('#methods', async () => {
		const map = await linker.methods();
		expect(map.client).toBeInstanceOf(Object);
		expect(Object.keys(map.client.methods)).toEqual([
			'method',
			'method_params',
			'method_promise_resolve',
			'method_promise_reject_number',
			'method_promise_reject_error'
		]);
	});
});
