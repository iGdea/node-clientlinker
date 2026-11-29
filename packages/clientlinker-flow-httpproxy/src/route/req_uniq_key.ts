import { promisify } from 'util';
import getRawBody from 'raw-body';
import aesid from 'aesid';
import type { IncomingMessage } from 'http';
import type { Client, Linker } from 'clientlinker';
import type { AesObj, RouteOutput } from './types';

const rawBody = promisify(getRawBody) as (req: IncomingMessage) => Promise<Buffer>;

function reqUniqKey(linker: Linker, req: IncomingMessage): Promise<RouteOutput> {
	return rawBody(req)
		.then(function(buf) {
			const data = JSON.parse(buf.toString());
			const action = data.action;

			return linker.parseAction(action);
		})
		.then(function(methodInfo) {
			if (!methodInfo.client) return { statusCode: 501 };

			const aesObj = getAesObj(methodInfo.client);
			const content = [
				Date.now(),
				process.pid,
				(Math.random() * 100000000) | 0
			].join(',');

			return {
				statusCode: 200,
				data: { uniq_key: aesObj.encrypt(content) }
			};
		});
}

function getAesObj(client: Client): AesObj {
	let aesObj: AesObj = client.cache.httpproxyAesObj;

	if (!aesObj) {
		aesObj = client.cache.httpproxyAesObj = aesid(
			client.options.httpproxyKey || 'httpproxy@key',
			{ userid: false }
		);
	}

	return aesObj;
}

export = Object.assign(reqUniqKey, { getAesObj });