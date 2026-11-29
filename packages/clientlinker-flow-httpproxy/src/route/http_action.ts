import createDebug from 'debug';
import { promisify } from 'util';
import getRawBody from 'raw-body';
import type { IncomingMessage } from 'http';
import type { Linker } from 'clientlinker';
import { CONST_KEY, jsonParse, jsonStringify } from '../lib/json';
import { formatLogTime } from '../lib/utils';
import { checkHttpproxyTime } from './check_httpproxytime';
import { checkHttpproxyKey } from './check_httpproxykey';
import { checkHttpproxyUniqKey } from './check_httpproxyuniqkey';
import type { CheckOptions, RouteOutput, RouteRequest } from './types';

const debug = createDebug('clientlinker-flow-httpproxy:route');
const rawBody = promisify(getRawBody) as (req: IncomingMessage) => Promise<Buffer>;

export function httpAction(linker: Linker, serverRouterTime: Date, req: RouteRequest): Promise<RouteOutput> {
	const client_msg: string[] = [];

	const logmsg = 'route catch:' + formatLogTime(serverRouterTime);
	debug(logmsg);
	client_msg.push(logmsg);

	return rawBody(req)
		.then(function(buf) {
			const originalRaw = buf.toString();
			const originalBody = JSON.parse(originalRaw);
			const action = originalBody.action;
			const body = jsonParse(originalBody.data, originalBody.CONST_KEY);

			return runAction(
				linker,
				action,
				serverRouterTime,
				body,
				req.headers,
				req.query,
				originalRaw
			)
				.catch(function(err): RouteOutput {
					debug('[%s] linker run err:%o', action, err);
					return {
						statusCode: 500,
						data: { result: err }
					};
				})
				.then(function(output) {
					const endTime = new Date();
					const logmsg =
						'clientlinker run end:' +
						formatLogTime(endTime) +
						' ' +
						(+endTime - +serverRouterTime) +
						'ms';
					debug(logmsg);
					client_msg.push(logmsg);

					return output;
				});
		})
		.catch(function(err): RouteOutput {
			const endTime = new Date();
			const logmsg =
				'clientlinker run err:' +
				' ' +
				formatLogTime(endTime) +
				' ' +
				(+endTime - +serverRouterTime) +
				'ms' +
				' msg=' +
				((err && err.message) || err);
			debug(logmsg);
			client_msg.push(logmsg);

			return {
				statusCode: 500,
				data: { result: err }
			};
		})
		.then(function(output) {
			let data = output.data || (output.data = {});

			if (client_msg.length) data.httpproxy_msg = client_msg;

			data = jsonStringify(data);
			data.CONST_KEY = CONST_KEY;
			output.data = data;

			return output;
		});
}

function runAction(
	linker: Linker,
	action: string,
	serverRouterTime: Date,
	body: any,
	headers: Record<string, any>,
	query: Record<string, any>,
	originalRaw: string
): Promise<RouteOutput> {
	return linker.parseAction(action)
		.then(function(methodInfo): RouteOutput | Promise<RouteOutput> {
			if (!methodInfo.client) return { statusCode: 501 };

			const checkOptions: CheckOptions = {
				linker: linker,
				client: methodInfo.client,
				action: action,
				serverRouterTime: serverRouterTime,
				headers: headers,
				body: body,
				query: query,
				originalRaw: originalRaw
			};

			const httpproxyUniqKeyRet = checkHttpproxyUniqKey(checkOptions);
			if (
				httpproxyUniqKeyRet === false ||
				(!httpproxyUniqKeyRet &&
					checkHttpproxyTime(checkOptions) === false) ||
				checkHttpproxyKey(checkOptions) === false
			) {
				return { statusCode: 403 };
			}

			debug('[%s] catch proxy route', action);

			const env = {
				...body.env,
				httpproxyHeaders: headers,
				httpproxyQuery: query
			};
			const retPromise = linker.runIn(action, body.query, body.body, body.options, env);
			const runtime = linker.lastRuntime!;

			return retPromise
				.then(
					function(data): Record<string, any> {
						return { data: data };
					},
					function(err): Record<string, any> {
						return { result: err };
					}
				)
				.then(function(data) {
					// 返回env，仅仅做调试用，不会覆盖
					data.env = runtime.env;

					if (
						data.result &&
						data.result.message &&
						data.result.message.substr(0, 21) == 'CLIENTLINKER:NotFound'
					) {
						debug('[%s] %s', action, data.result);
						return {
							statusCode: 501,
							data: data
						};
					} else {
						return {
							statusCode: 200,
							data: data
						};
					}
				});
		});
}
