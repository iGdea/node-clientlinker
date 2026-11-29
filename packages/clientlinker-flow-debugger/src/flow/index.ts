import type { Flow } from 'clientlinker';
import { debuggerHandler } from './debugger';

export function debuggerFlow(flow: Flow): void {
	flow.run = debuggerHandler;
}
