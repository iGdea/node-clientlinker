import createDebug from 'debug';
import { it, expect } from '@jest/globals';
import type { LinkerLike } from '../types';

const debug = createDebug('clientlinker-flow-confighandler-test');

type TestHandler = (linker: LinkerLike, clientName?: string) => Promise<unknown>;

async function testRunParam(linker: LinkerLike, clientName = 'client_its'): Promise<void> {
	const data = await linker.run(
		clientName + '.method_params',
		123,
		{ name: 'bb', buffer: Buffer.from('buffer') },
		{ timeout: 1000 }
	);
	expect(data).toBe(334);
}

async function testReturnPromiseData(linker: LinkerLike, clientName = 'client_its'): Promise<void> {
	const data = await linker.run(clientName + '.method_promise_resolve', null, null, 3);
	expect(data).toBe(789);
}

async function testReturnPromiseError(linker: LinkerLike, clientName = 'client_its'): Promise<void> {
	await Promise.all([
		expect(linker.run(clientName + '.method_promise_reject_number')).rejects.toBe(123),
		expect(linker.run(clientName + '.method_promise_reject_error')).rejects.toEqual(
			new Error('err123')
		)
	]);
}

async function testMethodNotExists(linker: LinkerLike, clientName = 'client_its'): Promise<void> {
	await expect(linker.run(clientName + '.method_not_exists')).rejects.toMatchObject({
		message: expect.stringContaining('CLIENTLINKER:NotFound'),
		CLIENTLINKER_TYPE: 'CLIENT FLOW OUT'
	});
}

async function testClentNotExists(linker: LinkerLike): Promise<void> {
	await expect(linker.run('client_not_exists.method')).rejects.toMatchObject({
		message: expect.stringContaining('CLIENTLINKER:NotFound')
	});
}

const tests: TestHandler[] = [
	testRunParam,
	testReturnPromiseData,
	testReturnPromiseError,
	testMethodNotExists,
	testClentNotExists
];

function runClientHandler(linker: LinkerLike, clientName = 'client_its'): void {
	debug('client name:%s', clientName);

	tests.forEach(handler => {
		debug('add it:%s', handler.name);
		it('#' + handler.name, () => handler(linker, clientName));
	});
}

export = Object.assign(runClientHandler, { tests });
