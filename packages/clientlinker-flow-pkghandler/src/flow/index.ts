import type { Flow } from 'clientlinker';
import pkghandler = require('./pkghandler');
import methods = require('./methods');

export = function(flow: Flow): void {
	flow.run = pkghandler;
	flow.methods = methods;
};
