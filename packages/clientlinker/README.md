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

All packages are rewritten in TypeScript and now use named exports.

* `clientlinker` no longer exports the factory function directly:

  ```javascript
  // before
  var clientlinker = require('clientlinker');

  // after
  var { clientlinker, parseAction } = require('clientlinker');
  ```

  `clientlinker.util` is removed; `parseAction` is a named export.

* Flow packages no longer export the installer function directly. Use `confighandlerFlow`, `debuggerFlow`, `httpproxyFlow`, `localfileFlow`, `loggerFlow`, `mysqlFlow` or `pkghandlerFlow`:

  ```javascript
  // before
  linker.flow('httpproxy', require('clientlinker-flow-httpproxy'));

  // after
  linker.flow('httpproxy', require('clientlinker-flow-httpproxy').httpproxyFlow);
  ```

* `clientlinker-flow-httpproxy` route exports are now `httpproxyRoute`, `routeExpress` and `routeKoa` (was `.route`, `.route.express` and `.route.koa`).

* `clientlinker-flow-confighandler-test` exports `runClientHandler`, `confighandlerFlow` and `pkghandlerFlow` (was `.run` and `.flows.*`). Its entry requires `@jest/globals`; outside Jest import `dist/flows/*` directly.

* All packages compile to `dist/`. Add the `dist/` prefix to deep imports, such as `clientlinker/lib/*` -> `clientlinker/dist/lib/*`. Deep modules use named exports instead of a callable module, `src` is not published, and `.d.ts` files are included.

* All packages require a major version bump.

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

 * Remove all sys flow. Please install and loadFlow for
  `httpproxy` `confighandler` `pkghandler` `debugger` `localfile` `logger`
 * Move `proxyRoute` of `linker` to `clientlinker-flow-httpproxy` pkg.
 * `anyToError(err, runner)` instead of `anyToError(err, runtime)`. You can get `runtime` with `runner.runtime`.
 * `err.fromClient` instead of `err.CLIENTLINKER_CLIENT`. `err.fromClientMethod` install of `err.CLIENTLINKER_ACTION`.
 * Remove `linker.run().runtime` & `linker.run().runtimePromise`. You can get `runtime` width `linker.lastRuntime` after `linker.run`.


### 6.x

 * If flow handler return a Promise, it bind callback auto.
 * Running `callback.next` like `callback.next(true)`. Use `callback.nextAndResolve()` instead of previous caller.

If you do not modify custom flow and use `callback.next` in flow, the rpc will timeout.


### 5.x

 * Please upgrade server first, if you are using `httpproxy` flow


[npm-image]: https://img.shields.io/npm/v/clientlinker.svg
[downloads-image]: https://img.shields.io/npm/dm/clientlinker.svg
[npm-url]: https://www.npmjs.org/package/clientlinker
[license-image]: https://img.shields.io/npm/l/clientlinker.svg
[install-size-url]: https://packagephobia.now.sh/result?p=clientlinker
[install-size-image]: https://packagephobia.now.sh/badge?p=clientlinker
