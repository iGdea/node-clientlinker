import { each } from 'lodash';
import createDebug from 'debug';
import depd from 'depd';
import { Linker, LinkerOptions } from './linker';

const debug = createDebug('clientlinker');
const deprecate = depd('clientlinker');

/**
 * [options]
 * 	flows
 * 	httpproxy
 * 	clients
 * 	defaults
 */
export function clientlinker(options?: LinkerOptions): Linker {
	options || (options = {});
	const defaults =
		options.defaults ||
		options.clientDefaultOptions ||
		(options.defaults = {});
	!defaults.flows &&
		options.flows &&
		(defaults.flows = options.flows.slice());

	const linker = new Linker(options);
	// client options
	if (options.clients) {
		each(options.clients, (handler, name) => {
			linker.client(name, handler);
		});
	}

	if (options.customFlows) {
		deprecate('`options.customFlows` will not be supported.');

		each(options.customFlows, (handler, name) => {
			linker.flow(name, flow => {
				flow.run = handler;
				if (handler.methods) flow.methods = handler.methods;
			});
		});
	}

	linker.clients().then(clients => {
		debug('init clients:%s', Object.keys(clients));
	});

	return linker;
}
