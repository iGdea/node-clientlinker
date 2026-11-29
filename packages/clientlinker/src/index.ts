import { clientlinker as main } from './lib/main';
import { parseAction } from './lib/utils';
import type { Linker as LinkerClass, LinkerOptions as LinkerOptionsType } from './lib/linker';
import type {
	Client as ClientClass,
	ClientOptions as ClientOptionsType
} from './lib/client';
import type {
	Flow as FlowClass,
	FlowRunHandler as FlowRunHandlerType,
	FlowMethodsHandler as FlowMethodsHandlerType
} from './lib/flow';
import type { ClientRuntime as ClientRuntimeClass } from './lib/runtime/client_runtime';
import type { FlowsRuntime as FlowsRuntimeClass } from './lib/runtime/flows_runtime';
import type { FlowRuntime as FlowRuntimeClass } from './lib/runtime/flow_runtime';

const clientlinker = Object.assign(main, {
	util: {
		parseAction: parseAction
	}
});

declare namespace clientlinker {
	type Linker = LinkerClass;
	type LinkerOptions = LinkerOptionsType;
	type Client = ClientClass;
	type ClientOptions = ClientOptionsType;
	type Flow = FlowClass;
	type FlowRunHandler = FlowRunHandlerType;
	type FlowMethodsHandler = FlowMethodsHandlerType;
	type ClientRuntime = ClientRuntimeClass;
	type FlowsRuntime = FlowsRuntimeClass;
	type FlowRuntime = FlowRuntimeClass;
}

export = clientlinker;