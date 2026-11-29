import type { Flow } from 'clientlinker';
import * as mysqlFlow from './mysql';

export = function(flow: Flow): void {
	flow.run = mysqlFlow.flow;
	flow.methods = mysqlFlow.methods;
};
