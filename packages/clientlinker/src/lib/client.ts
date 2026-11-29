import createDebug from 'debug';
import type { Linker } from './linker';
import type { Flow } from './flow';

const debug = createDebug('clientlinker:client');

export interface ClientOptions {
	flows?: string[];
	retry?: number;
	// 各个 flow 的自定义配置
	[key: string]: any;
}

export class Client {
	name: string;
	linker: Linker;
	options: ClientOptions;
	cache: Record<string, any>;

	constructor(name: string, linker: Linker, options?: ClientOptions) {
		this.name = name;
		this.linker = linker;
		this.options = options || {};
		// flow 会放一些cache在这里
		this.cache = {};
	}

	run(runtime: { run(): Promise<unknown> }): Promise<unknown> {
		return runtime.run();
	}

	async methods(): Promise<Record<string, Flow[]> | []> {
		const clientFlows = this.options.flows;
		if (!clientFlows) return [];

		const promises = clientFlows.map(async flowName => {
			const flow = this.linker.flow(flowName);
			if (!flow) return;

			const list = await flow.methods(this);

			if (!list) {
				debug('no method inifo: %s', flowName);
				return;
			}

			return {
				flow: flow,
				methods: list
			};
		});

		const methodList = await Promise.all(promises);
		const map: Record<string, Flow[]> = {};
		methodList.forEach(item => {
			if (!item) return;
			item.methods.forEach(method => {
				const methodInfo = map[method] || (map[method] = []);
				methodInfo.push(item.flow);
			});
		});

		return map;
	}
}