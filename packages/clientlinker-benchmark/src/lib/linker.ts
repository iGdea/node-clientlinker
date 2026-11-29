// 非 jest 环境，只能单独引入 flows
import { confighandlerFlow } from 'clientlinker-flow-confighandler-test/dist/flows/confighandler';

declare global {
	// 由 versions/<version>/index.js 通过 --require 注入不同版本的 clientlinker
	// eslint-disable-next-line no-var
	var clientlinker: typeof import('clientlinker').clientlinker;
}

function methodHandler(): Promise<void> {
	return Promise.resolve();
}

export const linker = clientlinker({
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

linker.flow('next', flow => {
	flow.run = (runtime, callback) => callback.next();
});
linker.flow('confighandler', confighandlerFlow);
