import createDebug from 'debug';
import type { Client, ClientRuntime, FlowRuntime } from 'clientlinker';

const debug = createDebug('clientlinker-flow-pkghandler');

type PkgModule = Record<string, (query: unknown, body: unknown, options: unknown) => unknown>;
type PkgClient = Client & {
	pkghandlerModule?: PkgModule;
	pkghandlerModuleLoaded?: boolean;
};

function pkghandler(runtime: ClientRuntime, callback: FlowRuntime): unknown {
	const client = runtime.client;
	const mod = initClient(client);

	if (!mod) return callback.next();
	const handler = mod[runtime.method];

	if (handler) {
		return handler(runtime.query, runtime.body, runtime.options);
	} else {
		debug('pkg no handler:%s', runtime.method);
		return callback.next();
	}
}

function initClient(client: PkgClient): PkgModule | undefined {
	const options = client.options;
	if (!options.pkghandler) return;

	if (!client.pkghandlerModuleLoaded) {
		client.pkghandlerModule = require(options.pkghandler);
		client.pkghandlerModuleLoaded = true;
	}

	return client.pkghandlerModule;
}

export = Object.assign(pkghandler, { initClient });
