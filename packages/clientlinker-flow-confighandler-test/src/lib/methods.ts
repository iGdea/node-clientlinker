import { expect } from '@jest/globals';

// 本模块可直接作为 pkghandler 加载的模块：模块的导出即为 methods
export function method(): void {}

export function method_params(req: unknown, body: any, options: any): number {
	expect(req).toBe(123);
	expect(body.name).toBe('bb');
	expect(body.buffer).toBeInstanceOf(Buffer);
	expect(body.buffer.toString()).toBe('buffer');
	expect(body.buffer.toString('base64')).toBe('YnVmZmVy');
	expect(options.timeout).toBe(1000);

	return 334;
}

export function method_promise_resolve(): Promise<number> {
	return Promise.resolve(789);
}

export function method_promise_reject_number(): Promise<never> {
	return Promise.reject(123);
}

export function method_promise_reject_error(): Promise<never> {
	return Promise.reject(new Error('err123'));
}
