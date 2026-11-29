Clientlinker-flow-confighandler-test
====================================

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
npm i clientlinker-flow-confighandler --save
npm i clientlinker-flow-confighandler-test jest @jest/globals --save-dev
```




# Usage

```typescript
import { describe } from '@jest/globals';
import { clientlinker } from 'clientlinker';
import { confighandlerFlow } from 'clientlinker-flow-confighandler';
import { methods, runClientHandler } from 'clientlinker-flow-confighandler-test';

const linker = clientlinker({
  flows: ['confighandler'],
  clients: {
    client: {
      confighandler: methods
    }
  }
});

linker.flow('confighandler', confighandlerFlow);

describe('#test', () => {
  runClientHandler(linker, 'client');
});
```

包入口依赖 `@jest/globals`，只能在 jest 中使用；非 jest 环境可单独引入 flows：

```typescript
import { confighandlerFlow } from 'clientlinker-flow-confighandler-test/dist/flows/confighandler';
import { pkghandlerFlow } from 'clientlinker-flow-confighandler-test/dist/flows/pkghandler';
```


# Upgrade

## 4.x

* Entry exports changed:

  * `run` -> `runClientHandler`
  * `run.tests` -> `tests`
  * `flows.confighandler` -> `confighandlerFlow`
  * `flows.pkghandler` -> `pkghandlerFlow`

  ```javascript
  // before
  var test = require('clientlinker-flow-confighandler-test');
  test.run(linker);

  // after
  var { runClientHandler } = require('clientlinker-flow-confighandler-test');
  runClientHandler(linker);
  ```

* The entry requires `@jest/globals` and can only be loaded in a Jest environment. Outside Jest, import `dist/flows/*` directly.

* Deep imports are compiled to `dist/` (`flows/*` -> `dist/flows/*`, `lib/*` -> `dist/lib/*`); `dist/lib/methods` uses named method exports, and the old methods object is `dist/lib/confighandler_methods`.

[npm-image]: https://img.shields.io/npm/v/clientlinker-flow-confighandler-test.svg
[downloads-image]: https://img.shields.io/npm/dm/clientlinker-flow-confighandler-test.svg
[npm-url]: https://www.npmjs.org/package/clientlinker-flow-confighandler-test
[license-image]: https://img.shields.io/npm/l/clientlinker-flow-confighandler-test.svg
[install-size-url]: https://packagephobia.now.sh/result?p=clientlinker-flow-confighandler-test
[install-size-image]: https://packagephobia.now.sh/badge?p=clientlinker-flow-confighandler-test
