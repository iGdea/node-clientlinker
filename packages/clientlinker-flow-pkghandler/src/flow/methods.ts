import type { Client } from 'clientlinker';
import pkghandler = require('./pkghandler');

function methods(client: Client): string[] | undefined {
	const mod = pkghandler.initClient(client);
	if (mod) return Object.keys(mod);
}

export = methods;
