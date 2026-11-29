import createDebug from 'debug';
import { newNotFoundError } from '../utils';
import type { Flow } from '../flow';
import type { FlowsRuntime } from './flows_runtime';
import type { ClientRuntime } from './client_runtime';

const debug = createDebug('clientlinker:flow_runtime');

export class FlowRuntime {
	flow: Flow;
	onetry: FlowsRuntime;
	runtime: ClientRuntime;
	_nextRunnerPromise: Promise<any> | null;

	constructor(flow: Flow, onetry: FlowsRuntime) {
		this.flow = flow;
		this.onetry = onetry;
		this.runtime = onetry.runtime;

		this._nextRunnerPromise = null;
	}

	async run(): Promise<any> {
		return this.flow.run(this.runtime, this);
	}

	next(): Promise<any> {
		if (!this._nextRunnerPromise) {
			const nextRunner = this.onetry.nextRunner();
			if (nextRunner) {
				debug('nextRunner:%s', nextRunner.flow.name);
				this._nextRunnerPromise = nextRunner.run();
			} else {
				const runtime = this.runtime;
				debug('flow out: %s', runtime.action);
				return Promise.reject(newNotFoundError('CLIENT FLOW OUT', runtime));
			}
		} else {
			debug('next handler run twice');
		}

		return this._nextRunnerPromise;
	}

	toJSON(): { name: string } {
		return {
			name: this.flow.name,
		};
	}
}
