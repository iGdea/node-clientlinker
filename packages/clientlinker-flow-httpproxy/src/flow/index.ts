import type { Flow } from 'clientlinker';
import { httpproxy } from './httpproxy';
import { methods } from './methods';

export function httpproxyFlow(flow: Flow): void {
	flow.run = httpproxy;
	flow.methods = methods;
}
