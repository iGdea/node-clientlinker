import confighandlerTest = require('clientlinker-flow-confighandler-test');

declare global {
	// 由 versions/<version>/index.js 通过 --require 注入不同版本的 clientlinker
	// eslint-disable-next-line no-var
	var clientlinker: typeof import('clientlinker');
}

function methodHandler(): Promise<void> {
	return Promise.resolve();
}

const linker = clientlinker({
	customFlows: {
		next(runtime, callback) {
			return callback.next();
		}
	},
	clients: {
		client: {
			flows: ['confighandler'],
			confighandler: {
				method: methodHandler
			}
		},
		client2: {
			flows: ['next', 'confighandler'],
			confighandler: {
				method: methodHandler
			}
		}
	}
});

linker.flow('confighandler', confighandlerTest.flows.confighandler);

export = linker;
