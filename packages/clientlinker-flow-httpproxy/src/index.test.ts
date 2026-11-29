import { describe, it, expect } from '@jest/globals';
import { initLinker, initTestSvrLinker } from './test_utils';

const confighandlerTest = require('clientlinker-flow-confighandler-test');

describe('#base', () => {
	initTestSvrLinker({});

	describe('#run new client', () => {
		confighandlerTest.run(initLinker({}));
	});

	it('#no client', async () => {
		const linker = initLinker({});
		linker.client('client_not_exists', {});

		// 注意：不是NO CLIENT
		await expect(linker.run('client_not_exists.method')).rejects.toMatchObject({
			message: expect.stringContaining(
				'CLIENTLINKER:NotFound,client_not_exists.method'
			),
			CLIENTLINKER_TYPE: 'CLIENT FLOW OUT'
		});
	});
});
