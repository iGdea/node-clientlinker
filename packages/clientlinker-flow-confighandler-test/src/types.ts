// 只描述用到的结构，避免依赖 clientlinker（clientlinker 的测试依赖本包，直接依赖会形成循环）

export interface ClientLike {
	options: Record<string, any>;
	[key: string]: any;
}

export interface RuntimeLike {
	client: ClientLike;
	method: string;
	query?: any;
	body?: any;
	options?: any;
}

export interface CallbackLike {
	next(): Promise<any>;
}

export interface FlowLike {
	run(runtime: RuntimeLike, callback: CallbackLike): any;
	methods(client: ClientLike): string[] | undefined | void | Promise<string[] | undefined | void>;
}

export interface LinkerLike {
	run(action: string, query?: any, body?: any, options?: any): Promise<any>;
}
