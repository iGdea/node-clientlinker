import { describe, it, expect } from '@jest/globals';
import clientlinker = require('clientlinker');
import confighandlerFlow = require('clientlinker-flow-confighandler');
import debuggerFlow = require('./index');

describe('#debugger', () => {
	const linker = clientlinker({
		flows: ['debugger', 'confighandler'],
		clients: {
			client1: {
				confighandler: {
					method1: function() {
						return { string: 'string1' };
					}
				}
			},
			client2: {
				debuggerRuntime: true,
				confighandler: {
					method1: function() {
						return { string: 'string1' };
					}
				}
			}
		}
	});

	linker.flow('debugger', debuggerFlow);
	linker.flow('confighandler', confighandlerFlow);

	it('#run', async () => {
		const promise1 = linker.run('client1.method');
		await expect(promise1).rejects.toBeInstanceOf(Error);
		await expect(promise1).rejects.toMatchObject({
			CLIENTLINKER_TYPE: 'CLIENT FLOW OUT',
			__runtime__: { action: 'client1.method' }
		});

		const data = await linker.run('client1.method1');
		expect(data.string).toBe('string1');
		expect(data.__runtime__).toMatchObject({ action: 'client1.method1' });
	});

	it('#runtime', async () => {
		const promise1 = linker.run('client2.method');
		await expect(promise1).rejects.toMatchObject({
			action: 'client2.method',
			originalReturn: expect.any(Error)
		});
		await expect(promise1).rejects.toHaveProperty(
			'originalReturn.CLIENTLINKER_TYPE',
			'CLIENT FLOW OUT'
		);

		const runtime = await linker.run('client2.method1');
		expect(runtime).toMatchObject({ action: 'client2.method1' });
		expect(runtime.originalReturn.string).toBe('string1');
	});
});
