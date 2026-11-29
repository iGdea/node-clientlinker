import createDebug from 'debug';
import type { ClientRuntime, FlowRuntime } from 'clientlinker';

const debug = createDebug('clientlinker-flow-logger');

type LoggerHandler = (runtime: ClientRuntime, err: unknown, data: unknown) => void;

function logger(runtime: ClientRuntime, callback: FlowRuntime): Promise<unknown> {
	const client = runtime.client;
	const options = client.options;

	if (!options.logger) return callback.next();
	const logger: LoggerHandler = typeof options.logger == 'function' ? options.logger : loggerHandler;
	const promise = callback.next();

	promise.then(function(data) {
		logger(runtime, null, data);
	}, function(err) {
		logger(runtime, err || 'CLIENT_LINKER_DEFERT_ERROR', null);
	});

	return promise;
}

function loggerHandler(runtime: ClientRuntime, err: unknown, data: unknown): void {
	if (err) {
		debug(
			'client action err <%s> retry:%d query:%o, body:%o, err:%o, data:%o, options:%o',
			runtime.action,
			runtime.retry.length,
			runtime.query,
			runtime.body,
			err,
			data,
			runtime.options
		);
	} else {
		debug(
			'client action <%s> retry:%d query:%o, body:%o, data:%o, options:%o',
			runtime.action,
			runtime.retry.length,
			runtime.query,
			runtime.body,
			data,
			runtime.options
		);
	}
}

export = Object.assign(logger, { loggerHandler });
