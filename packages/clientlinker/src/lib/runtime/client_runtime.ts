import { each } from 'lodash';
import { FlowsRuntime } from './flows_runtime';
import type { Linker } from '../linker';
import type { Client } from '../client';
import type { FlowRuntime } from './flow_runtime';

export class ClientRuntime {
	linker: Linker;
	action: string;
	// 由 Linker._runtime 赋值；找不到 client 时，runIn/runtime 会直接 reject
	client: Client;
	method: string;

	// 如果使用httpproxy，必须是可以被序列化的
	query: any;
	// 如果使用httpproxy，必须是可以被序列化的
	body: any;
	// 如果使用httpproxy，必须是可以被序列化的
	options: Record<string, any> | undefined;
	// 保存框架运行过程中的数据
	// 如果使用httpproxy，必须是可以被序列化的
	env: Record<string, any>;

	// 执行过程中额外生成的一些数据
	_debugData: Record<string, DebugData[]> | null;

	// 运行中的状态
	retry: FlowsRuntime[];
	lastTry: FlowsRuntime | null;

	constructor(
		linker: Linker,
		action: string,
		query?: any,
		body?: any,
		options?: Record<string, any>
	) {
		this.linker = linker;
		this.action = action;
		this.client = null as unknown as Client;
		this.method = null as unknown as string;

		this.query = query;
		this.body = body;
		this.options = options;
		this.env = {};

		this._debugData = null;

		this.retry = [];
		this.lastTry = null;
	}

	run(): Promise<any> {
		if (this.lastTry) this.retry = [];
		return this.run_();
	}

	run_(err?: unknown): Promise<any> {
		const onetry = new FlowsRuntime(this);
		this.lastTry = onetry;

		this.retry.push(onetry);

		// 减少client linker的逻辑，将retry放到linker
		// 否则要绑定removeAllListner
		// this.linker.emit('retry', { runtime: this, error: err });

		let promise = onetry.run();
		const retry = this.options && this.options.retry || this.client.options.retry;
		if (this.retry.length < retry) {
			promise = promise.catch(() => this.run_(err));
		}

		return promise;
	}

	debug(): Record<string, DebugData[]>;
	debug(key: string): unknown;
	debug(key: string, val: unknown): void;
	debug(key?: string, val?: unknown): unknown {
		const data = this._debugData || (this._debugData = {});
		switch (arguments.length) {
			case 0:
				return data;

			case 1: {
				const arr = data[key as string];
				return arr && arr[arr.length - 1].value;
			}

			case 2:
			default: {
				const arr = data[key as string] || (data[key as string] = []);
				arr.push(new DebugData(val, this));
			}
		}
	}

	getLastRunner(): FlowRuntime | null {
		return this.lastTry && this.lastTry.lastRunner;
	}

	getFirstRunner(): FlowRuntime | null | undefined {
		const firstTry = this.retry[0];
		return firstTry && firstTry.runned[0];
	}

	toJSON(): Record<string, any> {
		const debugData: Record<string, ReturnType<DebugData['toJSON']>[]> = {};
		each(this._debugData, (vals, key) => {
			debugData[key] = vals.map(item => {
				return item.toJSON();
			});
		});

		return {
			action: this.action,
			query: this.query,
			body: this.body,
			options: this.options,

			client: this.client && this.client.name,
			env: this.env,
			debugData: debugData,

			retry: this.retry.map(item => {
				return item.toJSON();
			}),
		};
	}
}

export class DebugData {
	value: unknown;
	retry: number;
	runner: FlowRuntime | null;

	constructor(value: unknown, runtime: ClientRuntime) {
		this.value = value;
		this.retry = runtime.retry.length;
		this.runner = runtime.getLastRunner();
	}

	toJSON(): { value: unknown; retry: number; flow: string } {
		return {
			value: this.value,
			retry: this.retry,
			flow: this.runner!.flow.name
		};
	}
}
