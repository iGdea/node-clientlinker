import type { Flow } from 'clientlinker';
import httpproxy = require('./httpproxy');
import methods = require('./methods');

export = function(flow: Flow): void {
	flow.run = httpproxy;
	flow.methods = methods;
};
