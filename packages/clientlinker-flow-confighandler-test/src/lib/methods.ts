import { expect } from '@jest/globals';

const methods = {
	method: function(): void {},
	method_params: function(req: unknown, body: any, options: any): number {
		expect(req).toBe(123);
		expect(body.name).toBe('bb');
		expect(body.buffer).toBeInstanceOf(Buffer);
		expect(body.buffer.toString()).toBe('buffer');
		expect(body.buffer.toString('base64')).toBe('YnVmZmVy');
		expect(options.timeout).toBe(1000);

		return 334;
	},
	method_promise_resolve: function(): Promise<number> {
		return Promise.resolve(789);
	},
	method_promise_reject_number: function(): Promise<never> {
		return Promise.reject(123);
	},
	method_promise_reject_error: function(): Promise<never> {
		return Promise.reject(new Error('err123'));
	}
};

export = methods;
