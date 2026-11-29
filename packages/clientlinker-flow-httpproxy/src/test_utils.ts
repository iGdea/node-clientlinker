import { createServer, globalAgent } from 'http';
import type { Server } from 'http';
import createDebug from 'debug';
import { beforeAll, afterAll } from '@jest/globals';
import { clientlinker } from 'clientlinker';
import type { Linker, LinkerOptions } from 'clientlinker';
import { confighandlerFlow } from 'clientlinker-flow-confighandler';
import { httpproxyFlow } from './flow/index';
import { httpproxyRoute } from './route/index';
import { methods } from 'clientlinker-flow-confighandler-test';

const express = require('express');
const debug = createDebug('clientlinker-flow-httpproxy:test_utils');

// jest 会并行执行多个测试文件，按 worker 区分端口，避免冲突
export const PORT = 3423 + Number(process.env.JEST_WORKER_ID || 0);

export function initLinker(options: LinkerOptions = {}): Linker {
	options.flows || (options.flows = ['httpproxy']);

	const httpproxyQuery = options.httpproxyQuery
		? '?' + options.httpproxyQuery
		: '';
	(options.defaults || (options.defaults = {})).httpproxy =
		'http://127.0.0.1:' + PORT + '/route_proxy' + httpproxyQuery;

	options.clients || (options.clients = {});
	options.clients.client_its = {
		confighandler: methods
	};
	options.clients.client_svr_noflows = {};
	options.clients.client_svr_not_exists = {};

	const linker = clientlinker(options);
	linker.flow('httpproxy', httpproxyFlow);
	linker.flow('confighandler', confighandlerFlow);

	return linker;
}

export function initSvrLinker(options: LinkerOptions = {}) {
	options.flows || (options.flows = ['custom', 'confighandler', 'httpproxy']);
	(options.defaults || (options.defaults = {})).httpproxy =
		'http://127.0.0.1:' + PORT + '/route_proxy';

	options.clients || (options.clients = {});
	options.clients.client_svr_not_exists = null as any;
	options.clients.client_svr_noflows = { flows: [] };
	options.clients.client_its = {
		confighandler: methods
	};
	options.customFlows || (options.customFlows = {});
	options.customFlows.custom = function(runtime, callback) {
		return callback.next();
	};

	let svr: Server;
	const linker = clientlinker(options);
	linker.flow('httpproxy', httpproxyFlow);
	linker.flow('confighandler', confighandlerFlow);

	return {
		linker,
		start(): Promise<void> {
			const app = express();
			app.use('/route_proxy', httpproxyRoute(linker));
			svr = createServer(app);

			return new Promise(resolve => {
				svr.listen(PORT, () => {
					debug('proxy ok:http://127.0.0.1:%d/route_proxy', PORT);
					resolve();
				});
			});
		},
		close(): Promise<void> {
			return new Promise((resolve, reject) => {
				svr.close(err => (err ? reject(err) : resolve()));
				svr.closeAllConnections();
				// Node.js 19+ 的 globalAgent 默认 keepAlive，
				// 需清理客户端的空闲连接，避免下一个 server 启动后复用到已关闭的 socket
				globalAgent.destroy();
			});
		}
	};
}

export function initTestSvrLinker(options?: LinkerOptions): Linker {
	const svr = initSvrLinker(options);

	beforeAll(svr.start);
	afterAll(svr.close);

	return svr.linker;
}
