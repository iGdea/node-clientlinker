import { describe, it, expect } from '@jest/globals';
import { clientlinker } from '../main';
import { ClientRuntime } from './client_runtime';

describe('#runtime', () => {
	it('#get runtime', async () => {
		const linker = clientlinker();
		linker.client('client', {});

		const retPromise = linker.run('client.method');
		const runtime = linker.lastRuntime;

		await expect(retPromise).rejects.toBeInstanceOf(Error);
		expect(runtime).toBeInstanceOf(ClientRuntime);
	});

	it('#debug', async () => {
		const linker = clientlinker({
			flows: ['custom1'],
			clients: {
				client: null as any
			}
		});
		linker.flow('custom1', flow => {
			flow.run = runtime => {
				runtime.debug('key1', 21);
			};
		});

		const promise = linker.run('client.method');
		const runtime = linker.lastRuntime!;
		await promise;

		expect(runtime.debug('key1')).toBe(21);
		const alldata = runtime.debug();
		expect(Object.keys(alldata)).toEqual(['key1']);
		expect(Array.isArray(alldata.key1)).toBe(true);
		expect(alldata.key1).toHaveLength(1);

		expect(alldata.key1[0].toJSON()).toEqual({
			retry: 1,
			value: 21,
			flow: 'custom1'
		});
	});

	it('#toJSON', async () => {
		const linker = clientlinker({
			flows: ['custom1', 'custom2'],
			clients: {
				client: null as any
			}
		});
		linker.flow('custom1', flow => {
			flow.run = (runtime, callback) => callback.next();
		});
		linker.flow('custom2', flow => {
			flow.run = function() {};
		});

		const promise = linker.run(
			'client.method',
			'query',
			'body',
			'run_options' as any
		);
		const runtime = linker.lastRuntime!;
		await promise;

		const data = runtime.toJSON();
		const retry = data.retry;
		delete data.retry;
		expect(Array.isArray(retry)).toBe(true);
		expect(retry).toHaveLength(1);

		const runned = retry[0].runned;
		delete retry[0].runned;
		expect(Array.isArray(runned)).toBe(true);
		expect(runned.map((item: { name: string }) => item.name)).toEqual([
			'custom1',
			'custom2'
		]);

		expect(data).toEqual({
			action: 'client.method',
			query: 'query',
			body: 'body',
			options: 'run_options',
			client: 'client',
			env: {},
			debugData: {}
		});
	});
});
