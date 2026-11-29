Clientlinker-flow-pkghandler
============================

[![NPM Version][npm-image]][npm-url]
[![NPM Downloads][downloads-image]][npm-url]
[![NPM License][license-image]][npm-url]


# Install

Install `clientlinker` pkg

```shell
npm i clientlinker --save
```

Install flow pkg

```shell
npm i clientlinker-flow-pkghandler --save
```


# Usage

```javascript
var { clientlinker } = require('clientlinker');
var linker = clientlinker({
  flows: ['pkghandler'],
  clients: {
    client: {
      pkghandler: 'clientlinker-flow-confighandler-test/dist/lib/methods'
    }
  }
});

linker.flow('pkghandler', require('clientlinker-flow-pkghandler').pkghandlerFlow);

// use
linker.run('client.method', null, {id: 13})
  .then(function(){});
```


# Upgrade

## 5.x

* The package entry now exports `pkghandlerFlow` instead of the installer function.

  ```javascript
  // before
  linker.flow('pkghandler', require('clientlinker-flow-pkghandler'));

  // after
  linker.flow('pkghandler', require('clientlinker-flow-pkghandler').pkghandlerFlow);
  ```

* Deep imports are compiled to `dist/` and use named exports: `dist/flow/pkghandler` exports `pkghandler` and `initClient` (was a callable module).

[npm-image]: https://img.shields.io/npm/v/clientlinker-flow-pkghandler.svg
[downloads-image]: https://img.shields.io/npm/dm/clientlinker-flow-pkghandler.svg
[npm-url]: https://www.npmjs.org/package/clientlinker-flow-pkghandler
[license-image]: https://img.shields.io/npm/l/clientlinker-flow-pkghandler.svg
