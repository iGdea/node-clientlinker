import type { Flow } from 'clientlinker';
import localfile = require('./localfile');
import methods = require('./methods');

export = function(flow: Flow): void {
	flow.run = localfile;
	flow.methods = methods;
};
