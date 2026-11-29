import type { Linker } from 'clientlinker';
import httpAction = require('./http_action');
import reqUniqKey = require('./req_uniq_key');
import type { ExpressResponse, KoaContext, Next, RouteOutput, RouteRequest } from './types';

function HttpProxyRoute(linker: Linker) {
	return function HttpProxyRouteHandle(req: any, res: any, next?: Next): Promise<any> {
		const serverRouterTime = new Date();
		res.set('XH-Httpproxy-RequestTime', +serverRouterTime);

		if (arguments.length >= 3)
			return routeExpress(linker, serverRouterTime, req, res, next as Next);
		else return routeKoa(linker, serverRouterTime, req, res);
	};
}

function routeKoa(linker: Linker, serverRouterTime: Date, ctx: KoaContext, next: Next): Promise<any> {
	if (!linker) return next();

	return cgihandler(linker, serverRouterTime, ctx.req).then(function(output) {
		const res = ctx.response;
		res.statusCode = output.statusCode || 200;
		res.type = 'json';
		res.body = output.data;
		res.set('XH-Httpproxy-ResponseTime', Date.now());
	});
}

function routeExpress(
	linker: Linker,
	serverRouterTime: Date,
	req: RouteRequest,
	res: ExpressResponse,
	next: Next
): Promise<any> {
	if (!linker) return next();

	return cgihandler(linker, serverRouterTime, req).then(function(output) {
		res.statusCode = output.statusCode || 200;
		res.set('XH-Httpproxy-ResponseTime', Date.now());
		res.json(output.data);
	});
}

function cgihandler(linker: Linker, serverRouterTime: Date, req: RouteRequest): Promise<RouteOutput> {
	if (req.query.cgi == 'req_uniq_key') {
		return reqUniqKey(linker, req);
	} else {
		return httpAction(linker, serverRouterTime, req);
	}
}

export = Object.assign(HttpProxyRoute, {
	express: routeExpress,
	koa: routeKoa
});