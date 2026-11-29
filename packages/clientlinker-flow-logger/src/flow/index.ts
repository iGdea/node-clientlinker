import type { Flow } from 'clientlinker';
import { logger } from './logger';

export function loggerFlow(flow: Flow): void {
	flow.run = logger;
}
