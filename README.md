English | [简体中文](README-zh.md)

# tinyhmacmd5

A tiny, fast and reliable implementation of MD5 and HMAC-MD5 for JavaScript.

[Website](https://bddjr.github.io/tinyhmacmd5/) · [Quick start](#quick-start) · [API](#api) · [Benchmarks](#benchmark) · [npm](https://www.npmjs.com/package/tinyhmacmd5)

- **Tiny**: [`browser.min.js`](browser.min.js) is only **899 Bytes**. No runtime dependencies. Embed it directly in your script.
- **Fast**: In our [benchmark](#benchmark), hashing 100 MiB of text took **303.09 ms**, 36.7%–92.1% less time than the four other pure JavaScript libraries tested.
- **Reliable**: Input lengths start at 0 bytes, with a theoretical maximum of **2⁵³ − 137 bytes**. On a **513 MiB** input, both MD5 and HMAC-MD5 matched `node:crypto`.

> [!WARNING]
> MD5 is cryptographically broken. Do not use it for password storage, digital signatures or certificate verification.

## Quick start

### ES module

```sh
npm i tinyhmacmd5@latest
```

```js
import md5 from "tinyhmacmd5";

md5("abc");         // "900150983cd24fb0d6963f7d28e17f72"
md5("abc", "key");  // "d2fe98063f876b03193afb49b4979591"
```

<details>
<summary>pnpm · Yarn · Bun</summary>

| Package manager | Install command |
| --- | --- |
| pnpm | `pnpm add tinyhmacmd5@latest` |
| Yarn | `yarn add tinyhmacmd5@latest` |
| Bun | `bun add tinyhmacmd5@latest` |

</details>

### Choose a build

Both builds ship in the same package and share the same API and TypeScript declarations. Import just one:

| Build | Module specifier | Browser script | Size |
| --- | --- | --- | ---: |
| ES2016 (default) | `tinyhmacmd5` | [browser.min.js](browser.min.js) | 899 B |
| ES2026 | `tinyhmacmd5/es2026` | [es2026/browser.min.js](es2026/browser.min.js) | 861 B |

For runtimes with `Uint8Array.prototype.toHex()`, replace the default import with:

```js
import md5 from "tinyhmacmd5/es2026";
```

### Browser

Load the script from UNPKG to use `md5` as a global function.

```html
<script src="https://unpkg.com/tinyhmacmd5"></script>
<script>
  console.log(md5("abc")); // 900150983cd24fb0d6963f7d28e17f72
</script>
```

Alternatively, replace the first line with the [jsDelivr](https://www.jsdelivr.com/package/npm/tinyhmacmd5) tag below or choose a version on [cdnjs](https://cdnjs.com/libraries/tinyhmacmd5).

```html
<script src="https://cdn.jsdelivr.net/npm/tinyhmacmd5"></script>
```

For ES2026, use the explicit script path on [UNPKG](https://unpkg.com/tinyhmacmd5/es2026/browser.min.js) or [jsDelivr](https://cdn.jsdelivr.net/npm/tinyhmacmd5/es2026/browser.min.js):

```html
<script src="https://unpkg.com/tinyhmacmd5/es2026/browser.min.js"></script>
```

### Inline

Paste the contents of either browser script at the start of your script. It declares `md5` with `var`, so no import is needed. You can put this optional source comment above it:

```js
// https://npmjs.com/tinyhmacmd5
```

## API

### `md5(data, key?, raw?)`

[TypeScript declarations](main.d.ts) are included. Both `data` and `key` accept a `string` (encoded as UTF-8), `Uint8Array`, `Uint8ClampedArray`, `Int8Array` or `number[]`.

| Parameter | Behavior |
| --- | --- |
| `data` | The message to hash. Each element of a `number[]` is converted to a byte. |
| `key` | Omit the key or pass `null` or `undefined` for MD5. Any valid key, including an empty string, selects HMAC-MD5. |
| `raw` | Returns a 32-character lowercase hex string by default. Pass `true` for a 16-byte `Uint8Array`. |

```js
md5("abc", null, true);   // MD5 → Uint8Array(16)
md5("abc", "key", true);  // HMAC-MD5 → Uint8Array(16)
md5("abc", "");           // HMAC-MD5 → "dd2701993d29fdd0b032c233cec63403"
```

### Byte arrays and ArrayBuffer

**Do not pass an `ArrayBuffer` directly**: it produces an incorrect digest. Create a byte view with `new Uint8Array(buffer)` first.

```js
const buffer = Uint8Array.of(1, 2, 3).buffer;
const data = new Uint8Array(buffer);
const key = Uint8Array.of(4, 5, 6);

md5(data);       // "5289df737df57326fcdd22597afb1fac"
md5(data, key);  // "f881235eccf71ab49b937753a72ac673"
md5(data, key, true); // Uint8Array(16)
```

<details>
<summary>More examples: UTF-8, Uint8ClampedArray, Int8Array and number[]</summary>

```js
md5("Hello world!👋");                // "3ac851eecf9e37be7565bf073a73c9dc"
md5("Hello world!👋", "HMAC key 🔑"); // "c87fdc912df24da05a6e3fed927e9d89"
md5(Uint8ClampedArray.of(1, 2, 3));    // "5289df737df57326fcdd22597afb1fac"
md5(Int8Array.of(1, -2, 3, -4));       // "915273adf4c4b9b384bc5550b54d6319"
md5([0, 1, 127, 255, -9]);             // "47e3385934cd3e9abefb2f87c3bd4288"
```

</details>

### Input length

The theoretical range is 0 to 2⁵³ − 137 bytes. Available memory and runtime array limits determine the practical maximum. The [large-input test](scripts/test-513MiB.mjs) uses 513 MiB of random data to check both algorithms beyond the 512 MiB boundary.

## Benchmark

These measurements use the default ES2016 build. Lower times are better. The native Node.js implementation, `node:crypto`, is shown for reference and excluded from the pure JavaScript comparison.

### 100 MiB text · MD5

| Implementation | Time (ms) |
| --- | ---: |
| **tinyhmacmd5** | **303.09** |
| js-md5 | 478.65 |
| spark-md5 | 522.01 |
| crypto-js | 1730.93 |
| blueimp-md5 | 3830.48 |
| node:crypto | 130.03 |

### 513 MiB byte array

| Implementation | MD5 (ms) | HMAC-MD5 (ms) |
| --- | ---: | ---: |
| **tinyhmacmd5** | **1434** | **1432** |
| node:crypto | 550.555 | 548.082 |

To balance size and speed, tinyhmacmd5 precomputes the word indices and rotation counts for all 64 MD5 steps at startup. Each 64-byte block reuses the same table.

### Test environment

| Component | Configuration |
| --- | --- |
| CPU | i5-10600KF |
| Memory | 64 GiB DDR4 3333 MT/s |
| OS | Windows 11 Pro for Workstations 25H2 26200.9974 |
| Node.js | v26.15.1 |

<details>
<summary>View the original pnpm benchmark output</summary>

```text
> pnpm benchmark
$ node scripts/benchmark.mjs && node scripts/test-513MiB.mjs
Data length: 104857600 chars (100MiB)
--------------------------------------------------
tinyhmacmd5     : 303.09 ms
spark-md5       : 522.01 ms
js-md5          : 478.65 ms
crypto-js       : 1730.93 ms
blueimp-md5     : 3830.48 ms
node:crypto     : 130.03 ms
--------------------------------------------------
✅ All pure JS implementations match node:crypto result.

--- Pure 513MiB Test (No prior small tests) ---
tinyhmacmd5 HMAC-MD5 timer: 1.432s
node:crypto HMAC-MD5 timer: 548.082ms
tinyhmacmd5 MD5 timer: 1.434s
node:crypto MD5 timer: 550.555ms
```

</details>

## Runtime support

The default build uses ES2016 syntax, including the [exponentiation operator (`**`)](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Operators/Exponentiation). String inputs require [`TextEncoder`](https://developer.mozilla.org/docs/Web/API/TextEncoder).

The [ES2026 entry](#choose-a-build) uses `Uint8Array.prototype.toHex()` for hex output. In Node.js, prefer the built-in `node:crypto` module.

### Browser compatibility

Minimum browser versions and their release dates for each build, estimated from [MDN Browser Compatibility Data](https://github.com/mdn/browser-compat-data) 8.1.14.

#### Desktop

| Browser | ES2016 | Release date | ES2026 | Release date |
| --- | ---: | --- | ---: | --- |
| Chrome | 52 | 2016-07-20 | 140 | 2025-09-02 |
| Edge | 79 | 2020-01-15 | 140 | 2025-09-05 |
| Firefox | 52 | 2017-03-07 | 133 | 2024-11-26 |
| Opera | 39 | 2016-08-02 | 124 | 2025-11-13 |
| Safari | 10.1 | 2017-03-27 | 18.2 | 2024-12-11 |

#### Mobile

| Browser | ES2016 | Release date | ES2026 | Release date |
| --- | ---: | --- | ---: | --- |
| Chrome Android | 52 | 2016-07-27 | 140 | 2025-09-02 |
| Firefox Android | 52 | 2017-03-07 | 133 | 2024-11-26 |
| Opera Android | 41 | 2016-10-25 | 92 | 2025-10-08 |
| Safari iOS | 10.3 | 2017-03-27 | 18.2 | 2024-12-11 |
| Samsung Internet | 6 | 2017-08-23 | 30 | 2026-05-11 |
| WebView Android | 51 | 2016-06-08 | 140 | 2025-09-02 |
| WebView iOS | 10.3 | 2017-03-27 | 18.2 | 2024-12-11 |

## Development

```sh
git clone https://github.com/bddjr/tinyhmacmd5
cd tinyhmacmd5
pnpm i
pnpm test
pnpm benchmark
```

Edit [main.js](main.js) and run `pnpm build` to regenerate both browser scripts and `es2026/main.js`. `pnpm test` builds and tests both versions. Run `pnpm build:unchanged` to check that rebuilding reproduces the committed files.

## License

This project is released into the public domain under the [Unlicense](https://unlicense.org).

---

**INVINCIBLE EXPERIMENT!**
