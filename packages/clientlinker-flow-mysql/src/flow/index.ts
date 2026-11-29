import type { Flow } from 'clientlinker';
import { mysqlHandler, methods } from './mysql';

export function mysqlFlow(flow: Flow): void {
	flow.run = mysqlHandler;
	flow.methods = methods;
}
