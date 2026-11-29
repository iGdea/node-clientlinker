import PromiseMap from 'p-map';
import { promises as fs } from 'fs';
import createDebug from 'debug';
import type { Client } from 'clientlinker';

const debug = createDebug('clientlinker-flow-localfile:methods');

function methods(client: Client): Promise<string[] | undefined> | undefined {
	const pathdir: string = client.options.localfile;
	if (!pathdir) return;

	return fs.readdir(pathdir).then(
		function(dirs) {
			return PromiseMap(
				dirs,
				function(filename): Promise<string | undefined> | undefined {
					if (filename[0] == '.') return;

					const arr = filename.split('.');
					const extname = arr.pop();
					if (extname == 'json' || extname == 'js') {
						return fs.stat(pathdir + '/' + filename).then(
							function(stats) {
								if (stats.isFile()) return arr.join('.');
							},
							function() {
								return undefined;
							}
						);
					}
				},
				{
					concurrency: 5
				}
			).then(function(methods) {
				return methods.filter(function(method): method is string {
					return !!method;
				});
			});
		},
		function(err) {
			debug('readdir err, dir: %s, err: %o', pathdir, err);
			return undefined;
		}
	);
}

export = methods;
