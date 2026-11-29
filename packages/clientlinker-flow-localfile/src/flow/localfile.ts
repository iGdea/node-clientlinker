import PromiseMap from 'p-map';
import { promises as fs } from 'fs';
import vm from 'vm';
import createDebug from 'debug';
import type { ClientRuntime, FlowRuntime, Linker } from 'clientlinker';

const debug = createDebug('clientlinker-flow-localfile');

interface FileInfo {
	extname: string;
	file: string;
}

function localfile(runtime: ClientRuntime, callback: FlowRuntime): Promise<unknown> {
	const client = runtime.client;
	const options = client.options;

	if (!options.localfile) return callback.next();

	const file = options.localfile + '/' + runtime.method;

	return checkExists(file, ['js', 'json']).then(function(exists) {
		const fileInfo = exists[0];
		if (!fileInfo) return callback.next();

		return fs.readFile(fileInfo.file, { encoding: 'utf8' })
			.then(function(content) {
				return parseContent(client.linker, content, fileInfo.extname);
			})
			.then(function(data) {
				if (!data) throw data;
				else if (data.result) throw data.result;
				else return data.data;
			});
	});
}

function checkExists(file: string, extnames: string[]): Promise<FileInfo[]> {
	return PromiseMap(
		extnames,
		function(extname) {
			const thisFile = file + '.' + extname;


			return fs.stat(thisFile).then(
				function(stats): FileInfo | undefined {
					if (stats.isFile())
						return { extname: extname, file: thisFile };
				},
				function(err) {
					debug('file stat err, file: %s, err: %o', thisFile, err);
				}
			);
		},
		{
			concurrency: 5
		}
	).then(function(exists) {
		return exists.filter(function(item): item is FileInfo {
			return !!item;
		});
	});
}

function parseContent(linker: Linker, content: string, extname: string): any {
	if (extname == 'json') {
		return JSON.parse(content);
	} else {
		const data = { module: { exports: {} } };
		vm.runInNewContext(content, data);
		return data.module.exports;
	}
}

export = Object.assign(localfile, { parseContent });
