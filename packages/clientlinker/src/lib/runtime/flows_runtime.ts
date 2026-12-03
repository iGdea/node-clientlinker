import createDebug from 'debug';
import { FlowRuntime } from './flow_runtime';
import { newNotFoundError } from '../utils';
import type { Flow } from '../flow';
import type { ClientRuntime } from './client_runtime';

const debug = createDebug('clientlinker:flows_runtime');

export class FlowsRuntime {
	runtime: ClientRuntime;
	// 未注册的 flow 会以 null 占位
	runned: Array<FlowRuntime | null>;
	lastRunner: FlowRuntime | null;

	constructor(runtime: ClientRuntime) {
		this.runtime = runtime;
		this.runned = [];
		this.lastRunner = null;
	}

	getFlowRuntime(name: string): FlowRuntime | undefined {
		const list = this.runned;
		let index = list.length;
		while (index--) {
			const item = list[index];
			if (
				item &&
				item.flow &&
				item.flow.name == name
			) {
				return item;
			}
		}
	}

	run(): Promise<any> {
		const runner = this.nextRunner();

		if (!runner) {
			const runtime = this.runtime;
			debug('flow out: %s', runtime.action);
			return Promise.reject(newNotFoundError('CLIENT NO FLOWS', runtime));
		}

		return runner.run();
	}

	nextRunner(): FlowRuntime | undefined {
		let flow: Flow | undefined;
		const client = this.runtime.client;
		const clientFlows = client.options.flows as string[];

		for (
			let flowName: string, index = this.runned.length;
			(flowName = clientFlows[index]);
			index++
		) {
			flow = client.linker.flows[flowName];
			if (flow) break;
			this.runned.push(null);
		}

		if (!flow) return;

		const runner = new FlowRuntime(flow, this);
		this.runned.push(runner);
		this.lastRunner = runner;

		return runner;
	}

	toJSON(): { runned: Array<{ name: string }> } {
		const runned: Array<{ name: string }> = [];
		this.runned.forEach(item => {
			if (item) {
				runned.push(item.toJSON());
			}
		});

		return { runned };
	}
}
