import createDebug from 'debug';
import type { ClientRuntime, FlowRuntime } from 'clientlinker';

const debug = createDebug('clientlinker-flow-confighandler');

function confighandler(runtime: ClientRuntime, callback: FlowRuntime): unknown {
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

export = confighandler;
