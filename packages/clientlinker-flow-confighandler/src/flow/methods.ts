import type { Client } from 'clientlinker';

function methods(client: Client): string[] | undefined {
	const options = client.options;
	if (typeof options.confighandler == 'object') {
		return Object.keys(options.confighandler);
	}
}

export = methods;
