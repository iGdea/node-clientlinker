import type { Flow } from 'clientlinker';
import { confighandler } from './confighandler';
import { methods } from './methods';

export function confighandlerFlow(flow: Flow): void {
	flow.run = confighandler;
	flow.methods = methods;
}
