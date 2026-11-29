import createDebug from 'debug';
import type { CallbackLike, ClientLike, FlowLike, RuntimeLike } from '../types';

const debug = createDebug('clientlinker-flow-confighandler-test:flows/confighandler');

function methods(client: ClientLike): string[] | undefined {
	const options = client.options;
	if (typeof options.confighandler == 'object') {
		return Object.keys(options.confighandler);
	}
}

function confighandler(runtime: RuntimeLike, callback: CallbackLike): unknown {
	const client = runtime.client;
	const options = client.options;
	if (!options.confighandler) return callback.next();

	const handler = options.confighandler[runtime.method];

	if (typeof handler == 'function') {
		return handler(runtime.query, runtime.body, runtime.options);
	} else {
		debug('config no handler:%s', runtime.method);
		return callback.next();
	}
}

export function confighandlerFlow(flow: FlowLike): void {
	flow.run = confighandler;
	flow.methods = methods;
}
