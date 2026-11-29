// runClientHandler / methods 依赖 @jest/globals，只能在 jest 环境中加载
// 非 jest 环境（如 benchmark）请直接引入 flows：clientlinker-flow-confighandler-test/dist/flows/*
export { confighandlerFlow } from './flows/confighandler';
export { pkghandlerFlow } from './flows/pkghandler';
export { runClientHandler, tests } from './lib/run';
export { methods } from './lib/confighandler_methods';
