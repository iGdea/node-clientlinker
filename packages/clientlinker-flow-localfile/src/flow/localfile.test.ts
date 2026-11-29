import path from 'path';
import { describe, it, expect } from '@jest/globals';
import clientlinker = require('clientlinker');
import localfileFlow = require('./index');

const FIXTURES_DIR = path.join(__dirname, '__fixtures__/localfile');

describe('#localfile', () => {
	it('#base', async () => {
		const linker = clientlinker({
			flows: ['localfile'],
			defaults: {
				opt: 'myOpt'
			},
			clients: {
				client: {
					localfile: path.join(FIXTURES_DIR, 'client')
				},
				client2: {
					localfile: path.join(FIXTURES_DIR, 'not_exsits')
				}
			}
		});

		linker.flow('localfile', localfileFlow);

		await expect(linker.run('client.js')).rejects.toHaveProperty(
			'message',
			'local file errmsg'
		);

		const data = await linker.run('client.json');
		expect(data.string).toBe('string');

		const map = await linker.methods();
		expect(map.client).toBeInstanceOf(Object);
		expect(map.client.client.options.opt).toBe('myOpt');
		expect(map.client.client.options.localfile).toContain(__dirname);
		expect(map.client2.client.options.localfile).toContain(
			'localfile/not_exsits'
		);
		expect(Object.keys(map.client.methods)).toEqual(['js', 'json']);
	});

	it('#localfile2', async () => {
		const linker = clientlinker({
			flows: ['localfile'],
			clients: {
				client: {
					localfile: path.join(FIXTURES_DIR, 'client')
				},
				client2: {
					localfile: path.join(FIXTURES_DIR, 'not_exsits')
				}
			}
		});

		linker.flow('localfile', localfileFlow);

		await linker.methods();
	});
});
