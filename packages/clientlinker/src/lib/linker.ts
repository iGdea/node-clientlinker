import { each, map } from 'lodash';
import createDebug from 'debug';
import { Client, ClientOptions } from './client';
import { Flow, FlowRunHandler, FlowMethodsHandler } from './flow';
import { ClientRuntime } from './runtime/client_runtime';
import { newNotFoundError, parseAction } from './utils';

const debug = createDebug('clientlinker:linker');
const pkg: { version: string } = require('../../package.json');

export type CustomFlowHandler = FlowRunHandler & { methods?: FlowMethodsHandler };

export interface LinkerOptions {
	flows?: string[];
	defaults?: ClientOptions;
	clientDefaultOptions?: ClientOptions;
	clients?: Record<string, ClientOptions>;
	customFlows?: Record<string, CustomFlowHandler>;
	[key: string]: any;
}

export type FlowHandler = (flow: Flow, linker: Linker) => void;

export interface ClientMethods {
	client: Client;
	methods: Record<string, Flow[]> | [];
}

export class Linker {
	_clients: Record<string, Client>;
	flows: Record<string, Flow>;
	options: LinkerOptions;
	lastRuntime: ClientRuntime | null;
	cache: Record<string, any>;

	constructor(options?: LinkerOptions) {
		this._clients = {};
		this.flows = {};
		// 包含初始化client的一些配置
		this.options = options || {};
		// 用来暴露最近一次执行runIn时，返回的runtime对象
		this.lastRuntime = null;

		// flow 可能会放一些缓存变量在这里
		this.cache = {};
	}

	client(clientName: string): Client | undefined;
	client(clientName: string, options: ClientOptions): Client;
	client(clientName: string, options?: ClientOptions): Client | undefined {
		if (typeof clientName != 'string') {
			throw new Error(
				`CLIENTLINKER:ClientNameMustBeString,${clientName}`
			);
		}
		if (arguments.length == 1) {
			return this._clients[clientName];
		}
		if (typeof options != 'object') {
			throw new Error(
				`CLIENTLINKER:ClientOptionsMustBeObject,${clientName}`
			);
		}

		options = {
			...this.options.defaults,
			...options
		};

		if (!options.flows) options.flows = [];
		else options.flows = options.flows.slice();

		const client = new Client(clientName, this, options);
		this._clients[clientName] = client;
		debug('add client:%s', clientName);

		return client;
	}

	/**
	 * 注册/获取flower
	 */
	flow(flowName: string): Flow | undefined;
	flow(flowName: string, handler: FlowHandler | Flow): Flow;
	flow(flowName: string, handler?: FlowHandler | Flow): Flow | undefined {
		if (typeof flowName != 'string') {
			throw new Error(
				`'CLIENTLINKER:FlowNameMustBeString,${flowName}`
			);
		} else if (arguments.length == 1) {
			return this.flows[flowName];
		}

		let flow: Flow;
		if (handler instanceof Flow) {
			flow = handler;
		} else if (typeof handler !== 'function') {
			throw new Error(
				`CLIENTLINKER:FlowHandlerMustBeFunction,${flowName}`
			);
		} else {
			flow = new Flow(flowName);
			handler(flow, this);
		}

		if (typeof flow.run != 'function') {
			throw new Error(
				`CLIENTLINKER:Flow.runMustBeFunction,${flowName}`
			);
		}

		if (flow.methods && typeof flow.methods != 'function') {
			throw new Error(
				`CLIENTLINKER:Flow.methodsMustBeFunction,${flowName}`
			);
		}

		this.flows[flowName] = flow;

		return flow;
	}

	// 标准输入参数
	run(action: string, query?: unknown, body?: unknown, options?: ClientRuntime['options']): Promise<any> {
		return this.runIn(action, query, body, options);
	}

	// 相比run，多了env
	runIn(
		action: string,
		query?: unknown,
		body?: unknown,
		options?: ClientRuntime['options'],
		env?: ClientRuntime['env']
	): Promise<any> {
		const runtime = this._runtime(action, query, body, options, env);
		if (!runtime.client) {
			return Promise.reject(newNotFoundError('NO CLIENT', runtime));
		}

		// 通过这种手段，同步情况下，暴露runtime
		// runtime保存着运行时的所有数据，方便进行调试
		this.lastRuntime = runtime;

		return runtime.run_();
	}

	runtime(...args: Parameters<Linker['_runtime']>): Promise<ClientRuntime> {
		const runtime = this._runtime(...args);

		// 直接使用Promise包裹，比async性能好
		return runtime.client
			? Promise.resolve(runtime)
			: Promise.reject(newNotFoundError('NO CLIENT', runtime));
	}

	_runtime(
		action: string,
		query?: unknown,
		body?: unknown,
		options?: ClientRuntime['options'],
		env?: ClientRuntime['env']
	): ClientRuntime {
		const data = this._parseAction(action);

		const runtime = new ClientRuntime(this, action, query, body, options);
		if (env) runtime.env = env;
		runtime.method = data.method;
		// 找不到 client 时，由调用方（runIn/runtime）负责 reject
		runtime.client = data.client as Client;

		return runtime;
	}

	// 解析action
	async parseAction(action: string): Promise<{ client: Client | undefined; method: string }> {
		return this._parseAction(action);
	}

	_parseAction(action: string): { client: Client | undefined; method: string } {
		const info = parseAction(action);

		return {
			client: this._clients[info.clientName],
			method: info.method
		};
	}

	// 罗列methods
	async methods(): Promise<Record<string, ClientMethods>> {
		const clients = this._clients;

		const promises = map(clients, async (client): Promise<ClientMethods> => {
			const methodList = await client.methods();
			return {
				client: client,
				methods: methodList
			};
		});

		const list = await Promise.all(promises);

		// 整理
		const result: Record<string, ClientMethods> = {};
		list.forEach(item => {
			result[item.client.name] = item;
		});

		return result;
	}

	async clients(): Promise<Record<string, Client>> {
		return this._clients;
	}

	async clearCache(clientName?: string): Promise<void> {
		if (!clientName) this.cache = {};

		const clients = this._clients;

		if (clientName) {
			const client = clients[clientName];
			if (client) client.cache = {};
		} else {
			each(clients, item => {
				item.cache = {};
			});
		}
	}
}

export interface Linker {
	version: string;
}

Linker.prototype.version = pkg.version;
