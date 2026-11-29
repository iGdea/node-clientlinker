import { each } from 'lodash';
import createDebug from 'debug';
import { Linker, LinkerOptions } from './linker';

const debug = createDebug('clientlinker');

/**
 * [options]
 * 	flows
 * 	httpproxy
 * 	clients
 * 	defaults
 */
export function clientlinker(options?: LinkerOptions): Linker {
	options || (options = {});
	const defaults = options.defaults || (options.defaults = {});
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

	linker.clients().then(clients => {
		debug('init clients:%s', Object.keys(clients));
	});

	return linker;
}
