import type { ClientRuntime } from './runtime/client_runtime';

export interface NotFoundError extends Error {
	CLIENTLINKER_TYPE?: string;
}

export interface ParsedAction {
	clientName: string;
	method: string;
}

export function newNotFoundError(type: string, runtime: ClientRuntime): NotFoundError {
	const err: NotFoundError = new Error('CLIENTLINKER:NotFound,' + runtime.action);
	err.CLIENTLINKER_TYPE = type;
	return err;
}

export const parseActionCache: Record<string, ParsedAction> = {};

export function parseAction(action: string): ParsedAction {
	let cache = parseActionCache[action];
	if (!cache) {
		const arr = action.split(/\.|:/);
		const clientName = arr.shift() as string;

		cache = parseActionCache[action] = {
			clientName: clientName,
			method: arr.join('.')
		};
	}

	return cache;
}
