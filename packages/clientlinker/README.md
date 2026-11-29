ClientLinker
==================

Linker all clients whether rpc, addon, http request, mock data, local file ...

A solution to break out of network and OS.

[![NPM Version][npm-image]][npm-url]
[![NPM Downloads][downloads-image]][npm-url]
[![NPM License][license-image]][npm-url]
[![Install Size][install-size-image]][install-size-url]

# Install

```shell
npm install clientlinker --save
```

# Usage

## Options


```javascript
{
  flows: ['logger', 'pkghandler', 'httpproxy'],
  defaults: {
    timeout: 4000
  },
  clients: {
    mail: {
      // modify defaults flows
      flows: ['confighandler', 'httpproxy'],
      confighandler: {
        read: function(query, body, callback, options) {
          callback(null, {content: 'hi,'});
        },
        send: function(query, body, callback, options) {
          return Promise.resolve({id: 'xxxx'});
        }
      }
    },

    // use defaults
    profile: {
      pkghandler: __dirname+'/clients/profile.js'
    }
  }
}
```

## Initialize

```javascript
// `clientlinker.conf.js` file content

var { clientlinker } = require('clientlinker');
var linker = clientlinker(options);

// Register flows
linker.flow('confighandler', require('clientlinker-flow-confighandler').confighandlerFlow);
linker.flow('logger', require('clientlinker-flow-logger').loggerFlow);
linker.flow('httpproxy', require('clientlinker-flow-httpproxy').httpproxyFlow);
linker.flow('pkghandler', require('clientlinker-flow-pkghandler').pkghandlerFlow);

// Add clients outsid of config step
linker.client(name, clientOptions);

module.exports = linker;
```

## Run

### Run in Server

```javascript
var linker = require('./clientlinker.conf.js');

linker.run('mail.read', userid, {mailid: 'xxxx'}, options)
  .then(function(data){});
```

## Upgrade

### 14.x

* `clientlinker` no longer exports a callable factory; the entry is now an object with named exports, and `clientlinker.util` is removed.
* Flow packages no longer export the installer function as the module itself; the old default export is replaced by named `*Flow` exports.
* `clientlinker-flow-httpproxy` no longer exports `.route`, `.route.express` or `.route.koa`; route helpers are named exports now.
* `clientlinker-flow-confighandler-test` no longer exports `.run` or `.flows.*`; `run` is now `runClientHandler` and the flows are named exports. Its entry requires `@jest/globals`.
* All packages now build to `dist/`; old deep paths such as `flow/*`, `lib/*` and `route/*` no longer exist, and deep modules are named exports.
* `src` is not published; packages include compiled JavaScript and `.d.ts` files.
* `options.customFlows` is removed; custom flows are only supported through `linker.flow`.
* `options.clientDefaultOptions` is removed; `options.defaults` is the only default-options key.

### 13.x

 * remove `callback` param of `clientlinker.run` and `clientlinker.runIn`
 * `clientlinker.runIn` signature changed to `runIn(action, query, body, options, env)`; the old `runIn([action, query, body, callback, options], source, env)` is removed
 * remove `retry` event
 * remove `runtime.tmp`

### 12.x

 * remove `anyToError` option and `linker.anyToError`
 * remove ext errinfo of `expandError`

### 11.x

Remove deps handlers

`runtime.runOptions` `runtime.methodKey` `runtime.lastFlow`
`flow.register`
`runtime.getRunnedFlowByName` `runtime.runnedFlows` `runtime.isFinished` `runtime.isStarted`
`linker.add` `linker.addClient` `linker.parseMethodKey` `linker.getFlow` `linker.runByKey` `linker.bindFlow` `linker.loadFlow`
`linker.onInit` `linker.runInShell`

Remove attrs
`runtime.promise`

Remove options
`option.clientDefaultOptions`

Flow not support `init` callback.

Remove callback handlers of `flow.run(runtime, callback)`

`callback.toFuncCallback`
`callback.reject` `callback.resolve` `callback.callback` `callback.nextAndResolve` `callback.promise` `callback.nextRunner`

`flow.run` ret switch to Promise always.

Remove `retry` event of `runtime`. Add `retry` event of `linker`.

### 10.x

 * remove timing: `runtime.timing`, `runtime.navigationStart`, `runner.startTime`, `runner.endTime`, and `timing` in `toJSON()`

### 7.x

 * Remove all sys flow: `httpproxy` `confighandler` `pkghandler` `debugger` `localfile` `logger` are no longer built in.
 * Move `proxyRoute` of `linker` to `clientlinker-flow-httpproxy` pkg.
 * `anyToError` second argument changed from `runtime` to `runner`.
 * `err.fromClient`/`err.fromClientMethod` replace `err.CLIENTLINKER_CLIENT`/`err.CLIENTLINKER_ACTION`.
 * Remove `linker.run().runtime` and `linker.run().runtimePromise`.


### 6.x

 * A flow handler returning a Promise binds the callback automatically.
 * `callback.next` now needs `callback.next(true)`; `callback.nextAndResolve()` is removed.
 * `callback.next()` without `true` in a custom flow causes the rpc to time out.


### 5.x

 * The `httpproxy` protocol changed; server and client must be upgraded together.


[npm-image]: https://img.shields.io/npm/v/clientlinker.svg
[downloads-image]: https://img.shields.io/npm/dm/clientlinker.svg
[npm-url]: https://www.npmjs.org/package/clientlinker
[license-image]: https://img.shields.io/npm/l/clientlinker.svg
[install-size-url]: https://packagephobia.now.sh/result?p=clientlinker
[install-size-image]: https://packagephobia.now.sh/badge?p=clientlinker
