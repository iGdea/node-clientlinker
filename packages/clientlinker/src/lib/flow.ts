import createDebug from 'debug';
import type { Client } from './client';
import type { ClientRuntime } from './runtime/client_runtime';
import type { FlowRuntime } from './runtime/flow_runtime';

const debug = createDebug('clientlinker:flow');

export type FlowRunHandler = (runtime: ClientRuntime, callback: FlowRuntime) => any;
export type FlowMethodsHandler = (
	client: Client
) => string[] | undefined | void | Promise<string[] | undefined | void>;

export class Flow {
	name: string;

	constructor(name: string) {
		this.name = name;
	}

	run(runtime: ClientRuntime, callback: FlowRuntime): ReturnType<FlowRunHandler> {
		debug('skip by no handler: %s', this.name);
		return callback.next();
	}

	methods(client: Client): ReturnType<FlowMethodsHandler> {
		debug('skip by no handler: %s', this.name);
		return Promise.resolve([]);
	}
}