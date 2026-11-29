import path from 'path';
import domain from 'domain';
import { describe, it, expect } from '@jest/globals';
import clientlinker = require('../index');
import confighandlerTest = require('clientlinker-flow-confighandler-test');

const statistic = require('async-statistic');

describe('#base', () => {
	it('#addClient', async () => {
		const linker = clientlinker();

		linker.client('client1', {});
		expect(Object.keys(await linker.clients())).toHaveLength(1);

		linker.client('client2', {});
		linker.client('client3', {});
		expect(Object.keys(await linker.clients())).toHaveLength(3);
	});

	describe('#bindFlow', () => {
		it('#function', () => {
			const linker = clientlinker();
			linker.flow('flow1', flow => {
				flow.run = function() {};
			});
			expect(Object.keys(linker.flows)).toHaveLength(1);
		});

		it('#same', () => {
			const linker = clientlinker();
			linker.flow('flow1', flow => {
				flow.run = function() {};
			});
			linker.flow('flow1', flow => {
				flow.run = function() {};
			});
			expect(Object.keys(linker.flows)).toHaveLength(1);
		});
	});

	it('#custom flow', () => {
		const linker = clientlinker({
			flows: ['custom', 'custom2'],
			customFlows: {
				custom: function custom() {}
			}
		});

		expect(Object.keys(linker.flows)).toHaveLength(1);
	});

	it('#pkg clients', async () => {
		const linker1 = clientlinker({
			flows: ['pkghandler'],
			clients: {
				client1: null as any
			}
		});

		const linker2 = clientlinker({
			flows: ['pkghandler'],
			clients: {
				client1: null as any,
				client_its: {
					pkghandler: 'clientlinker-flow-pkghandler/lib/methods'
				}
			}
		});

		linker1.flow('pkghandler', confighandlerTest.flows.pkghandler);
		linker2.flow('pkghandler', confighandlerTest.flows.pkghandler);

		const [clients1, clients2] = await Promise.all([
			linker1.clients(),
			linker2.clients()
		]);

		expect(Object.keys(clients1)).toEqual(['client1']);
		expect(Object.keys(clients2)).toHaveLength(2);
	});

	it('#client options override', async () => {
		const linker = clientlinker({
			flows: ['confighandler', 'pkghandler'],
			clients: {
				client: {
					flows: ['pkghandler']
				},
				client_its: {
					pkghandler: path.join(__dirname, 'pkghandler/client_its')
				}
			}
		});

		const clients = await linker.clients();
		expect(clients.client.options.flows?.[0]).toBe('pkghandler');
	});

	it('#clientrun', async () => {
		let runned = false;
		const linker = clientlinker({
			flows: ['custom'],
			customFlows: {
				custom: function custom() {
					runned = true;
				}
			}
		});

		linker.client('client', { flows: ['custom'] });
		await linker.run('client.xxxx');
		expect(runned).toBe(true);
	});

	it('#getRunnedFlowByName', async () => {
		const linker = clientlinker({
			flows: ['pkghandler', 'confighandler'],
			clients: {
				client: {
					confighandler: {
						method: function() {
							return Promise.resolve('heihei');
						}
					}
				}
			}
		});

		linker.flow('pkghandler', confighandlerTest.flows.pkghandler);
		linker.flow('confighandler', confighandlerTest.flows.confighandler);

		const retPromise = linker.run('client.method');
		const runtime = linker.lastRuntime!;
		await retPromise;

		const flowsRun = runtime.retry[0];
		const configCallback = flowsRun.getFlowRuntime('confighandler')!;
		const configCallback2 = flowsRun.runned[1]!;

		expect(configCallback.flow.name).toBe('confighandler');
		expect(configCallback.flow).toEqual(configCallback2.flow);
	});
});

describe('#run_error', () => {
	it('#flow run Error', async () => {
		const linker = clientlinker({
			flows: ['confighandler'],
			clients: {
				client: {
					confighandler: {
						method: function() {
							throw 333;
						},
						method2: function() {
							throw new Error('errmsg');
						}
					}
				},
				client2: {
					flows: []
				}
			}
		});

		linker.flow('confighandler', confighandlerTest.flows.confighandler);

		const notExistsMethodPromise = linker.run('client.not_exit_method');

		await Promise.all([
			expect(linker.run('client.method')).rejects.toBe(333),
			expect(notExistsMethodPromise).rejects.toBeInstanceOf(Error),
			expect(notExistsMethodPromise).rejects.toMatchObject({
				message: expect.stringContaining('CLIENTLINKER:NotFound'),
				CLIENTLINKER_TYPE: 'CLIENT FLOW OUT'
			}),
			expect(linker.run('client1.method')).rejects.toMatchObject({
				message: expect.stringContaining('CLIENTLINKER:NotFound'),
				CLIENTLINKER_TYPE: 'NO CLIENT'
			}),
			expect(linker.run('client2.method')).rejects.toMatchObject({
				message: expect.stringContaining('CLIENTLINKER:NotFound'),
				CLIENTLINKER_TYPE: 'CLIENT NO FLOWS'
			}),
			expect(linker.run('client.method2')).rejects.toEqual(new Error('errmsg'))
		]);
	});

	it('#not exportErrorInfo', async () => {
		const linker = clientlinker({
			flows: ['confighandler'],
			defaults: {
				exportErrorInfo: false
			},
			clients: {
				client: {
					confighandler: {
						method: function() {
							throw new Error('errmsg');
						}
					}
				}
			}
		});

		linker.flow('confighandler', confighandlerTest.flows.confighandler);

		const promise = linker.run('client.method');
		await expect(promise).rejects.toEqual(new Error('errmsg'));

		const err = await promise.catch(err => err);
		expect(err.fromClient).toBeUndefined();
		expect(err.fromClientFlow).toBeUndefined();
		expect(err.fromClientMethod).toBeUndefined();
	});

	it('#from flow run', async () => {
		const linker = clientlinker({
			flows: ['custom'],
			customFlows: {
				custom: function() {
					throw new Error('from flow run');
				}
			},
			clients: {
				client: null as any
			}
		});
		linker.flow('confighandler', confighandlerTest.flows.confighandler);

		await expect(linker.run('client.method')).rejects.toHaveProperty(
			'message',
			'from flow run'
		);
	});

	describe('#retry', () => {
		it('#in defualts', async () => {
			let runTimes = 0;
			const linker = clientlinker({
				flows: ['timingCheck', 'confighandler'],
				customFlows: {
					timingCheck: function(runtime, callback) {
						runTimes++;
						return callback.next();
					}
				},
				defaults: {
					retry: 5
				},
				clients: {
					client: {
						confighandler: {
							method: function() {
								if (runTimes === 1) throw 333;
								else return 555;
							}
						}
					}
				}
			});
			linker.flow('confighandler', confighandlerTest.flows.confighandler);

			const data = await linker.run('client.method');
			expect(data).toBe(555);
			expect(runTimes).toBe(2);
		});

		it('#runOptions', async () => {
			let runTimes = 0;
			const linker = clientlinker({
				flows: ['timingCheck', 'confighandler'],
				customFlows: {
					timingCheck: function(runtime, callback) {
						runTimes++;
						return callback.next();
					}
				},
				clients: {
					client: {
						confighandler: {
							method: function() {
								if (runTimes < 4) {
									throw 333;
								} else {
									return 555;
								}
							}
						}
					}
				}
			});
			linker.flow('confighandler', confighandlerTest.flows.confighandler);

			const data = await linker.run('client.method', null, null, { retry: 5 });
			expect(data).toBe(555);
			expect(runTimes).toBe(4);
		});
	});

	it('#throw null err', async () => {
		const linker = clientlinker({
			flows: ['confighandler'],
			clients: {
				client: {
					confighandler: {
						method: function() {
							return Promise.reject();
						}
					}
				}
			}
		});
		linker.flow('confighandler', confighandlerTest.flows.confighandler);

		await expect(linker.run('client.method')).rejects.toBeUndefined();
	});
});

describe('#domain', () => {
	it('#promise', () => {
		const linker = clientlinker({
			flows: ['confighandler'],
			clients: {
				client: {
					confighandler: {
						method1: function() {
							return Promise.resolve(111);
						},
						method2: function() {
							return Promise.resolve(222);
						},
						method3: function() {
							return Promise.reject(333);
						}
					}
				}
			}
		});

		linker.flow('confighandler', confighandlerTest.flows.confighandler);

		type MarkedDomain = domain.Domain & { _mark_assert?: number };
		const dm: MarkedDomain = domain.create();
		dm._mark_assert = 234;

		const expectActiveDomain = () => {
			const active = (domain as unknown as { active?: MarkedDomain }).active;
			expect(active).toBeTruthy();
			expect(active!._mark_assert).toBe(234);
		};

		return new Promise<void>((resolve, reject) => {
			dm.on('error', reject);
			dm.run(() => {
				linker
					.run('client.method1')
					.then(data => {
						expectActiveDomain();
						expect(data).toBe(111);
						return linker.run('client.method2');
					})
					.then(data => {
						expectActiveDomain();
						expect(data).toBe(222);
						return linker.run('client.method3').then(
							() => {
								throw new Error('client.method3 should be rejected');
							},
							err => {
								expect(err).toBe(333);
								resolve();
							}
						);
					})
					.catch(reject);
			});
		});
	});
});

describe('#statistic', () => {
	it('#base', async () => {
		const linker = clientlinker({
			flows: ['confighandler'],
			clients: {
				client: {
					confighandler: {
						method: function() {}
					}
				}
			}
		});

		linker.flow('confighandler', confighandlerTest.flows.confighandler);

		const data = await statistic(() => linker.run('client.method'), { stack: true });

		// 注意：debug也会加入，所以这里需要特别留意
		// async会生成两个promise
		expect(data.inRun).toHaveLength(2);
	});
});
