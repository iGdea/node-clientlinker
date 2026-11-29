import confighandler = require('./flows/confighandler');
import pkghandler = require('./flows/pkghandler');

// run / methods 依赖 @jest/globals，只能在 jest 环境中加载
// 这里延迟加载，保证在非 jest 环境（如 benchmark）中也可以单独使用 flows
const confighandlerTest = {
	flows: {
		confighandler,
		pkghandler
	},
	get run(): typeof import('./lib/run') {
		return require('./lib/run');
	},
	get methods(): typeof import('./lib/methods') {
		return require('./lib/methods');
	}
};

export = confighandlerTest;
