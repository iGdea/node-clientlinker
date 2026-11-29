import { describe, it, expect } from '@jest/globals';
import { clientlinker } from 'clientlinker';
import { confighandlerFlow } from 'clientlinker-flow-confighandler';
import { loggerHandler } from './logger';
import { loggerFlow } from './index';

type LoggerHandler = typeof loggerHandler;
type LoggerType = 'run' | 'error';

describe('#logger', () => {
	it('#param', async () => {
		const runDeffer = PromiseDeffer();
		const errorDeffer = PromiseDeffer();
		const linker = simpleLinker(type => (runtime, err, data) => {
			try {
				if (type == 'error') {
					expect((err as Error).message).toBe('error');
					expect(data).toBeNull();
					errorDeffer.resolve();
				} else {
					expect(err).toBeNull();
					expect(data).toBe('success');
					runDeffer.resolve();
				}
			} catch (err) {
				type == 'error' ? errorDeffer.reject(err) : runDeffer.reject(err);
			}
		});

		await Promise.all([
			linker.run('client_run.method'),
			expect(linker.run('client_error.method')).rejects.toThrow('error'),
			runDeffer.promise,
			errorDeffer.promise
		]);
	});

	it('#defaultLoggerHander', async () => {
		const runDeffer = PromiseDeffer();
		const errorDeffer = PromiseDeffer();
		const linker = simpleLinker(type => (...args) => {
			try {
				loggerHandler(...args);
				if (type == 'error') errorDeffer.resolve();
				else runDeffer.resolve();
			} catch (err) {
				if (type == 'error') errorDeffer.reject(err);
				else runDeffer.reject(err);
			}
		});

		await Promise.all([
			linker.run('client_run.method'),
			expect(linker.run('client_error.method')).rejects.toThrow('error'),
			runDeffer.promise,
			errorDeffer.promise
		]);
	});
});

function simpleLinker(genLoggerHander: (type: LoggerType) => LoggerHandler) {
	const linker = clientlinker({
		flows: ['logger', 'confighandler'],
		clients: {
			client_run: {
				logger: genLoggerHander('run'),
				confighandler: {
					method: function() {
						return Promise.resolve('success');
					}
				}
			},
			client_error: {
				logger: genLoggerHander('error'),
				confighandler: {
					method: function() {
						return Promise.reject(new Error('error'));
					}
				}
			}
		}
	});

	linker.flow('confighandler', confighandlerFlow);
	linker.flow('logger', loggerFlow);

	return linker;
}

function PromiseDeffer() {
	let resolve!: () => void;
	let reject!: (err: unknown) => void;
	const promise = new Promise<void>((resolve0, reject0) => {
		resolve = resolve0;
		reject = reject0;
	});

	return { promise, resolve, reject };
}
