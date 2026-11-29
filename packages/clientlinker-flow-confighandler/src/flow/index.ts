import type { Flow } from 'clientlinker';
import confighandler = require('./confighandler');
import methods = require('./methods');

export = function(flow: Flow): void {
	flow.run = confighandler;
	flow.methods = methods;
};
