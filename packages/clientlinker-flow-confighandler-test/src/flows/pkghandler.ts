import createDebug from 'debug';
import type { CallbackLike, ClientLike, FlowLike, RuntimeLike } from '../types';

const debug = createDebug('clientlinker-flow-confighandler-test:flows/pkghandler');

function pkghandler(runtime: RuntimeLike, callback: CallbackLike): unknown {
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

function methods(client: ClientLike): string[] | undefined {
	const mod = initClient(client);
	if (mod) return Object.keys(mod);
}

function initClient(client: ClientLike): Record<string, any> | undefined {
	const options = client.options;
	if (!options.pkghandler) return;

	if (!client.pkghandlerModuleLoaded) {
		client.pkghandlerModule = require(options.pkghandler);
		client.pkghandlerModuleLoaded = true;
	}

	return client.pkghandlerModule;
}

export function pkghandlerFlow(flow: FlowLike): void {
	flow.run = pkghandler;
	flow.methods = methods;
}
