import type { Flow } from 'clientlinker';
import { localfile } from './localfile';
import { methods } from './methods';

export function localfileFlow(flow: Flow): void {
	flow.run = localfile;
	flow.methods = methods;
}
