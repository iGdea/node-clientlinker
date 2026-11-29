import type { Flow } from 'clientlinker';
import logger = require('./logger');

export = function(flow: Flow): void {
	flow.run = logger;
};
