Clientlinker-flow-logger
========================

[![NPM Version][npm-image]][npm-url]
[![NPM Downloads][downloads-image]][npm-url]
[![NPM License][license-image]][npm-url]
[![Install Size][install-size-image]][install-size-url]


# Install

Install `clientlinker` pkg

```shell
npm i clientlinker --save
```

Install flow pkg

```shell
npm i clientlinker-flow-logger --save
```


# Usage

```javascript
var { clientlinker } = require('clientlinker');
var linker = clientlinker({
  flows: ['logger', 'confighandler'],
  clients: {
    client: {
      logger: function(runtime, err, data){},
      confighandler: {
        clientHanlder: function(query, body, callback, options) {
          return Promise.resolve({result: {}});
        },
      }
    }
  }
});

linker.flow('confighandler', require('clientlinker-flow-confighandler').confighandlerFlow);
linker.flow('logger', require('clientlinker-flow-logger').loggerFlow);

// use
linker.run('client.clientHanlder', null, {id: 13})
  .then(function(){});
```


# Upgrade

## 6.x

* The package entry now exports `loggerFlow` instead of the installer function.

  ```javascript
  // before
  linker.flow('logger', require('clientlinker-flow-logger'));

  // after
  linker.flow('logger', require('clientlinker-flow-logger').loggerFlow);
  ```

* Deep imports are compiled to `dist/` (`flow/*` -> `dist/flow/*`). `dist/flow/logger` exports `logger` (was a callable module).

[npm-image]: https://img.shields.io/npm/v/clientlinker-flow-logger.svg
[downloads-image]: https://img.shields.io/npm/dm/clientlinker-flow-logger.svg
[npm-url]: https://www.npmjs.org/package/clientlinker-flow-logger
[license-image]: https://img.shields.io/npm/l/clientlinker-flow-logger.svg
[install-size-url]: https://packagephobia.now.sh/result?p=clientlinker-flow-logger
[install-size-image]: https://packagephobia.now.sh/badge?p=clientlinker-flow-logger
