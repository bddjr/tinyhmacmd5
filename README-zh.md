[English](README.md) | 简体中文

# tinyhmacmd5 (ES2026)

用纯 JavaScript 实现 MD5 和 HMAC-MD5，小巧、快速、可靠。

[在线试用](https://bddjr.github.io/tinyhmacmd5/#demo) · [快速上手](#快速上手) · [API](#api) · [基准测试](#benchmark) · [npm](https://www.npmjs.com/package/tinyhmacmd5)

- **小巧**：[`browser.min.js`](browser.min.js) 仅 **861 字节**。零运行时依赖，可直接嵌入脚本。
- **快速**：在 `main` 分支的[基准测试](#benchmark)中，计算 100 MiB 文本的 MD5 用时 **303.09 ms**，比另外四款参测的纯 JavaScript 库节省 36.7%–92.1% 的时间。
- **可靠**：从空输入到 **513 MiB** 字节数组，MD5 和 HMAC-MD5 的测试结果均与 `node:crypto` 一致。

> [!WARNING]
> MD5 已不适合安全敏感场景。请勿用于存储密码、数字签名或证书验证。

## 快速上手

### ES 模块

```sh
npm i tinyhmacmd5@es2026
```

```js
import md5 from "tinyhmacmd5";

md5("abc");         // "900150983cd24fb0d6963f7d28e17f72"
md5("abc", "key");  // "d2fe98063f876b03193afb49b4979591"
```

<details>
<summary>pnpm · Yarn · Bun</summary>

| 包管理器 | 安装命令 |
| --- | --- |
| pnpm | `pnpm add tinyhmacmd5@es2026` |
| Yarn | `yarn add tinyhmacmd5@es2026` |
| Bun | `bun add tinyhmacmd5@es2026` |

</details>

### 浏览器

通过 UNPKG 加载脚本后，即可调用全局函数 `md5`。

```html
<script src="https://unpkg.com/tinyhmacmd5@es2026"></script>
<script>
  console.log(md5("abc")); // 900150983cd24fb0d6963f7d28e17f72
</script>
```

也可以将第一行替换为 [jsDelivr](https://www.jsdelivr.com/package/npm/tinyhmacmd5) 的脚本标签，或从 [cdnjs](https://cdnjs.com/libraries/tinyhmacmd5) 选择版本。

```html
<script src="https://cdn.jsdelivr.net/npm/tinyhmacmd5@es2026"></script>
```

### 直接嵌入

把 [`browser.min.js`](browser.min.js) 的完整内容放在脚本开头。它通过 `var` 定义 `md5`，无需导入。可在前面加一行来源注释：

```js
// https://npmjs.com/tinyhmacmd5
```

## API

### `md5(data, key?, raw?)`

内置 [TypeScript 类型声明](main.d.ts)。`data` 和 `key` 都接受 UTF-8 字符串、`Uint8Array`、`Uint8ClampedArray`、`Int8Array` 或 `number[]`。

| 参数 | 行为 |
| --- | --- |
| `data` | 要计算摘要的内容。`number[]` 中的每个元素会转换为一个字节。 |
| `key` | 省略、传入 `null` 或 `undefined` 时计算 MD5。其他有效密钥（包括空字符串）均计算 HMAC-MD5。 |
| `raw` | 默认返回 32 个小写十六进制字符。传入 `true` 时返回 16 字节的 `Uint8Array`。 |

```js
md5("abc", null, true);   // MD5 → Uint8Array(16)
md5("abc", "key", true);  // HMAC-MD5 → Uint8Array(16)
md5("abc", "");           // HMAC-MD5 → "dd2701993d29fdd0b032c233cec63403"
```

### 字节数组与 ArrayBuffer

**不要直接传入 `ArrayBuffer`**，否则会得到错误的摘要。先用 `new Uint8Array(buffer)` 创建字节视图。

```js
const buffer = Uint8Array.of(1, 2, 3).buffer;
const data = new Uint8Array(buffer);
const key = Uint8Array.of(4, 5, 6);

md5(data);       // "5289df737df57326fcdd22597afb1fac"
md5(data, key);  // "f881235eccf71ab49b937753a72ac673"
md5(data, key, true); // Uint8Array(16)
```

<details>
<summary>更多示例：UTF-8、Uint8ClampedArray、Int8Array 和 number[]</summary>

```js
md5("Hello world!👋");                // "3ac851eecf9e37be7565bf073a73c9dc"
md5("Hello world!👋", "HMAC key 🔑"); // "c87fdc912df24da05a6e3fed927e9d89"
md5(Uint8ClampedArray.of(1, 2, 3));    // "5289df737df57326fcdd22597afb1fac"
md5(Int8Array.of(1, -2, 3, -4));       // "915273adf4c4b9b384bc5550b54d6319"
md5([0, 1, 127, 255, -9]);             // "47e3385934cd3e9abefb2f87c3bd4288"
```

</details>

### 输入长度

理论输入范围为 0 到 2⁵³ − 137 字节。实际可处理的大小受运行环境的数组长度限制和可用内存影响。[大输入测试](scripts/test-513MiB.mjs) 使用 513 MiB 随机数据，覆盖 512 MiB 边界以上的情况。

## Benchmark

以下结果来自 [`main` 分支](https://github.com/bddjr/tinyhmacmd5/blob/main/README-zh.md#benchmark)。运行 `pnpm benchmark` 即可在本地测试当前 ES2026 版本。

以下为项目测试机上的结果，耗时越短越好。`node:crypto` 是 Node.js 原生实现，单独作为对照，不计入纯 JavaScript 库的比较。

### 100 MiB 文本 · MD5

| 实现 | 耗时（毫秒） |
| --- | ---: |
| **tinyhmacmd5** | **303.09** |
| js-md5 | 478.65 |
| spark-md5 | 522.01 |
| crypto-js | 1730.93 |
| blueimp-md5 | 3830.48 |
| node:crypto | 130.03 |

### 513 MiB 字节数组

| 实现 | MD5（毫秒） | HMAC-MD5（毫秒） |
| --- | ---: | ---: |
| **tinyhmacmd5** | **1434** | **1432** |
| node:crypto | 550.555 | 548.082 |

为兼顾体积与速度，库在初始化时预计算 MD5 全部 64 步的消息字索引和移位量。每处理一个 64 字节的数据块，都能复用同一张表。

### 测试环境

| 项目 | 配置 |
| --- | --- |
| CPU | i5-10600KF |
| 内存 | 64 GiB DDR4 3333 MT/s |
| 操作系统 | Windows 11 专业工作站版 25H2 26200.9974 |
| Node.js | v26.15.1 |

<details>
<summary>查看 pnpm benchmark 原始输出</summary>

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

## 运行环境

此版本使用 [`Uint8Array.prototype.toHex()`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Uint8Array/toHex) 输出十六进制字符串。字符串输入需要 `TextEncoder`。兼容较旧的运行环境请使用 [`main` 分支](https://github.com/bddjr/tinyhmacmd5/tree/main)。在 Node.js 中，优先使用内置的 `node:crypto`。

<details>
<summary>浏览器版本参考</summary>

- 桌面端
  - Chrome ≥ 140 (2025-09-02)
  - Edge ≥ 140 (2025-09-05)
  - Firefox ≥ 133 (2024-11-26)
  - Opera ≥ 124 (2025-11-13)
  - Safari ≥ 18.2 (2024-12-11)
- 移动端
  - Chrome Android ≥ 140 (2025-09-02)
  - Firefox for Android ≥ 133 (2024-11-26)
  - Opera Android ≥ 92 (2025-10-08)
  - Safari on iOS ≥ 18.2 (2024-12-11)
  - Samsung Browser ×
  - WebView Android ≥ 140 (2025-09-02)
  - WebView on iOS ≥ 18.2 (2024-12-11)

</details>

## 本地开发

```sh
git clone --branch es2026 https://github.com/bddjr/tinyhmacmd5
cd tinyhmacmd5
pnpm i
pnpm test
pnpm benchmark
```

`pnpm test` 会重新构建并运行正确性测试。只想检查构建产物与仓库是否一致时，可运行 `pnpm build:unchanged`。

## 许可证

本项目通过 [Unlicense](https://unlicense.org) 发布到公共领域。

---

**无敌实验！**
