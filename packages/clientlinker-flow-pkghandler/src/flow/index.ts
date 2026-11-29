import type { Flow } from 'clientlinker';
import { pkghandler } from './pkghandler';
import { methods } from './methods';

export function pkghandlerFlow(flow: Flow): void {
	flow.run = pkghandler;
	flow.methods = methods;
}
