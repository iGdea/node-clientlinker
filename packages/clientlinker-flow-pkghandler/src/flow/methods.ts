import type { Client } from 'clientlinker';
import { initClient } from './pkghandler';

export function methods(client: Client): string[] | undefined {
	const mod = initClient(client);
	if (mod) return Object.keys(mod);
}
