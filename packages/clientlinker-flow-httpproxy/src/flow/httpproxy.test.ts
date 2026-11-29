import { post } from 'request';
import type { Options, Response } from 'request';
import { describe, it, expect } from '@jest/globals';
import type { ClientRuntime } from 'clientlinker';
import { appendRequestTimeHeader, appendUrl, getRequestBody, getRequestParams } from './httpproxy';
import { initLinker, initTestSvrLinker } from '../test_utils';
import type { RequestParams } from './types';
import { runClientHandler } from 'clientlinker-flow-confighandler-test';

interface PostResult {
	err: unknown;
	response: Response;
	body: string;
}

function postDataResolve(opts: RequestParams): Promise<PostResult> {
	return new Promise(resolve => {
		post(opts as Options, (err, response, body) => {
			resolve({ err, response, body });
		});
	});
}

function buildRequestParams(runtime: ClientRuntime): RequestParams {
	const body = getRequestBody(runtime);
	const opts = getRequestParams(runtime, body);
	appendRequestTimeHeader(runtime, opts);
	return opts;
}

describe('#httpproxy', () => {
	describe('#utils', () => {
		it('#appendUrl', () => {
			expect(appendUrl('http://127.0.0.1/', 'a=1')).toBe(
				'http://127.0.0.1/?a=1'
			);
			expect(appendUrl('http://127.0.0.1/?', 'a=1')).toBe(
				'http://127.0.0.1/?a=1'
			);
			expect(appendUrl('http://127.0.0.1/?b=1', 'a=1')).toBe(
				'http://127.0.0.1/?b=1&a=1'
			);
			expect(appendUrl('http://127.0.0.1/?b=1&', 'a=1')).toBe(
				'http://127.0.0.1/?b=1&a=1'
			);
		});
	});

	describe('#err statusCode', () => {
		describe('#5xx', () => {
			initTestSvrLinker();
			const linker = initLinker({
				flows: ['custom']
			});
			linker.flow('custom', flow => {
				flow.run = function(runtime) {
					return postDataResolve(buildRequestParams(runtime));
				};
			});

			const linker2 = initLinker();

			describe('#501', () => {
				function itKey(name: string, action: string) {
					it('#request:' + name, async () => {
						const data = await linker.run(action);
						expect(data.err).toBeNull();
						expect(data.response.statusCode).toBe(501);
					});

					it('#run:' + name, async () => {
						const retPromise = linker2.run(action);
						const runtime = linker2.lastRuntime!;

						const err = await retPromise.then(
							() => {
								throw new Error('should be rejected');
							},
							err => err
						);
						const responseError = runtime.debug('httpproxyResponseError') as Error;
						expect(responseError.message).toBe('httpproxy,response!200,501');
						expect(err.message.substr(0, 22)).toBe('CLIENTLINKER:NotFound,');
					});
				}

				itKey('method not exists', 'client_its.method_no_exists');
				itKey('no flows', 'client_svr_noflows.method');
				itKey('no client', 'client_svr_not_exists.method');
			});
		});

		describe('#5xx_parse', () => {
			initTestSvrLinker();
			const linker = initLinker({
				flows: ['custom']
			});
			linker.flow('custom', flow => {
				flow.run = function(runtime) {
					const opts = buildRequestParams(runtime);
					opts.body = '{dd';

					return postDataResolve(opts);
				};
			});

			it('#err', async () => {
				const data = await linker.run('client_its.method_promise_resolve');
				expect(data.err).toBeNull();
				expect(data.response.statusCode).toBe(500);
				const body = JSON.parse(data.body);
				expect(Array.isArray(body.httpproxy_msg)).toBe(true);
				expect(body.httpproxy_msg.join()).toContain('clientlinker run err:');
			});
		});
	});

	describe('#options', () => {
		describe('#httpproxyKey', () => {
			const httpproxyKey = 'xxfde&d023';
			initTestSvrLinker({
				defaults: {
					httpproxyKey
				}
			});

			describe('#run client', () => {
				runClientHandler(
					initLinker({
						defaults: {
							httpproxyKey
						}
					})
				);
			});

			describe('#err403', () => {
				function itKey(name: string, statusCode: number, key?: string | null) {
					it('#' + name, async () => {
						const linker = initLinker({
							flows: ['custom'],
							defaults: {
								httpproxyKey
							}
						});
						linker.flow('custom', flow => {
							flow.run = function(runtime) {
								const opts = buildRequestParams(runtime);

								if (key) {
									opts.headers['XH-Httpproxy-Key2'] = key;
								} else if (key === null) {
									delete opts.headers['XH-Httpproxy-Key'];
									delete opts.headers['XH-Httpproxy-Key2'];
								}

								return postDataResolve(opts);
							};
						});

						const data = await linker.run('client_its.method');
						expect(data.err).toBeNull();
						expect(data.response.statusCode).toBe(statusCode);
						expect(data.body).toContain('route catch:');
					});
				}

				itKey('normal', 200);
				itKey('err key', 403, 'dddd');
				itKey('no key', 403, null);
				itKey('direct', 403, httpproxyKey);

				it('#repeat', async () => {
					let firstOtps: RequestParams | null = null;
					const linker = initLinker({
						flows: ['custom'],
						defaults: {
							httpproxyKey
						}
					});
					linker.flow('custom', flow => {
						flow.run = function(runtime) {
							if (!firstOtps) firstOtps = buildRequestParams(runtime);

							return postDataResolve(firstOtps);
						};
					});

					const data1 = await linker.run('client_its.method');
					expect(data1.err).toBeNull();
					expect(data1.response.statusCode).toBe(200);
					expect(data1.body).toContain('route catch:');

					const data2 = await linker.run('client_its.method');
					expect(data2.err).toBeNull();
					expect(data2.response.statusCode).toBe(403);
					expect(data2.body).toContain('route catch:');
				});

				it('#check signa', async () => {
					const linker = initLinker({
						flows: ['custom'],
						defaults: {
							httpproxyKey
						}
					});
					linker.flow('custom', flow => {
						flow.run = function(runtime) {
							const opts = buildRequestParams(runtime);
							opts.body = opts.body.replace(/\t/g, '  ');

							return postDataResolve(opts);
						};
					});

					const data = await linker.run('client_its.method');
					expect(data.err).toBeNull();
					expect(data.response.statusCode).toBe(403);
					expect(data.body).toContain('route catch:');
				});
			});
		});

		describe('#httpproxyMaxLevel', () => {
			function itClientKey(clientLevel?: number) {
				it('#client run level:' + clientLevel, async () => {
					const linker = initLinker({
						defaults: {
							httpproxyMaxLevel: clientLevel
						}
					});
					const retPromise = linker.run('client_its.method_no_exists');
					const runtime = linker.lastRuntime!;

					const err = await retPromise.then(
						() => {
							throw new Error('should be rejected');
						},
						err => err
					);
					expect(err.CLIENTLINKER_TYPE).toBe('CLIENT FLOW OUT');
					expect(runtime.env.httpproxyLevel).toBeUndefined();

					if (clientLevel === 0) {
						const flowRuntime: any = runtime.retry[0].getFlowRuntime('httpproxy');
						expect(flowRuntime.httpproxyResponseError).toBeUndefined();
					} else {
						const responseError = runtime.debug('httpproxyResponseError') as Error;
						expect(responseError.message).toBe('httpproxy,response!200,501');
						expect(err.message.substr(0, 22)).toBe('CLIENTLINKER:NotFound,');
					}
				});
			}

			function descKey(svrLevel?: number) {
				describe('#svrLevel:' + svrLevel, () => {
					initTestSvrLinker({
						defaults: {
							httpproxyMaxLevel: svrLevel
						}
					});

					describe('#run new client', () => {
						runClientHandler(initLinker({}));
					});

					itClientKey(1);
					itClientKey(5);
					itClientKey();
					itClientKey(0);
					itClientKey(-1);
				});
			}

			descKey(3);
			descKey(1);
			descKey();
			descKey(0);
			descKey(-1);
		});
	});

	describe('#env', () => {
		describe('#httpproxyHeader', () => {
			const svrLinker = initTestSvrLinker({
				clients: {
					client_svr_customflow: {
						flows: ['it_customflow']
					}
				}
			});
			svrLinker.flow('it_customflow', flow => {
				flow.run = function(runtime) {
					return {
						httpproxyHeaders: runtime.env.httpproxyHeaders
					};
				};
			});

			it('#httpproxyHeader', async () => {
				const linker = initLinker({
					defaults: {
						httpproxyHeaders: {
							httpproxyCustomHeader: 'httpproxyCustomHeader'
						}
					},
					clients: {
						client_svr_customflow: {}
					}
				});

				const data = await linker.run('client_svr_customflow.method');
				expect(data.httpproxyHeaders.httpproxycustomheader).toBe(
					'httpproxyCustomHeader'
				);
			});
		});

		describe('#httpproxyQuery', () => {
			const svrLinker = initTestSvrLinker({
				clients: {
					client_svr_customflow: {
						flows: ['it_customflow']
					}
				}
			});
			svrLinker.flow('it_customflow', flow => {
				flow.run = function(runtime) {
					return {
						httpproxyQuery: runtime.env.httpproxyQuery
					};
				};
			});

			it('#httpproxyQuery', async () => {
				const linker = initLinker({
					httpproxyQuery: 'custom_query=xxxx',
					clients: {
						client_svr_customflow: {}
					}
				});

				const data = await linker.run('client_svr_customflow.method');
				expect(data.httpproxyQuery.custom_query).toBe('xxxx');
			});
		});
	});
});
