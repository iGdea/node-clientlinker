import createDebug from 'debug';
import type { ClientRuntime, FlowRuntime } from 'clientlinker';

const debug = createDebug('clientlinker-flow-debugger');

type DebuggerRuntime = ClientRuntime & { originalReturn?: unknown };

function debuggerFlow(runtime: DebuggerRuntime, callback: FlowRuntime): Promise<unknown> {
	const client = runtime.client;
	const options = client.options;

	return callback
		.next()
		.then(function(data) {
			if (options.debuggerRuntime) {
				debug('return runtime!!');
				runtime.originalReturn = data;
				return runtime;
			} else {
				if (data) data.__runtime__ = runtime;
				return data;
			}
		})
		.catch(function(err) {
			if (options.debuggerRuntime) {
				debug('return runtime!!');
				runtime.originalReturn = err;
				throw runtime;
			} else {
				if (err && typeof err == 'object') err.__runtime__ = runtime;
				throw err;
			}
		});
}

export = debuggerFlow;
