import type { Flow } from 'clientlinker';
import debuggerFlow = require('./debugger');

export = function(flow: Flow): void {
	flow.run = debuggerFlow;
};
