[English](README.md) | 简体中文

# tinyhmacmd5

用纯 JavaScript 实现 MD5 和 HMAC-MD5，小巧、快速、可靠。

[项目网站](https://bddjr.github.io/tinyhmacmd5/) · [快速上手](#快速上手) · [API](#api) · [基准测试](#benchmark) · [npm](https://www.npmjs.com/package/tinyhmacmd5)

- **小巧**：[`browser.min.js`](browser.min.js) 仅 **899 字节**。零运行时依赖，可直接嵌入脚本。
- **快速**：在[基准测试](#benchmark)中，计算 100 MiB 文本的 MD5 用时 **303.09 ms**，比另外四款参测的纯 JavaScript 库节省 36.7%–92.1% 的时间。
- **可靠**：输入长度从 0 字节起，理论上限为 **2⁵³ − 137 字节**。实测 **513 MiB** 输入，MD5 和 HMAC-MD5 的结果均与 `node:crypto` 一致。

> [!WARNING]
> MD5 已不适合安全敏感场景。请勿用于存储密码、数字签名或证书验证。

## 快速上手

### ES 模块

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

| 包管理器 | 安装命令 |
| --- | --- |
| pnpm | `pnpm add tinyhmacmd5@latest` |
| Yarn | `yarn add tinyhmacmd5@latest` |
| Bun | `bun add tinyhmacmd5@latest` |

</details>

### 选择版本

一次安装即可使用两个版本。它们共用相同的 API 和 TypeScript 类型声明，按需导入其中一个即可。

| 版本 | 导入路径 | 浏览器脚本 | 体积 |
| --- | --- | --- | ---: |
| ES2016（默认） | `tinyhmacmd5` | [browser.min.js](browser.min.js) | 899 B |
| ES2026 | `tinyhmacmd5/es2026` | [es2026/browser.min.js](es2026/browser.min.js) | 861 B |

如果运行环境支持 `Uint8Array.prototype.toHex()`，可将默认导入替换为：

```js
import md5 from "tinyhmacmd5/es2026";
```

### 浏览器

通过 UNPKG 加载脚本后，即可调用全局函数 `md5`。

```html
<script src="https://unpkg.com/tinyhmacmd5"></script>
<script>
  console.log(md5("abc")); // 900150983cd24fb0d6963f7d28e17f72
</script>
```

也可以将第一行替换为 [jsDelivr](https://www.jsdelivr.com/package/npm/tinyhmacmd5) 的脚本标签，或从 [cdnjs](https://cdnjs.com/libraries/tinyhmacmd5) 选择版本。

```html
<script src="https://cdn.jsdelivr.net/npm/tinyhmacmd5"></script>
```

使用 ES2026 版时，请在 [UNPKG](https://unpkg.com/tinyhmacmd5/es2026/browser.min.js) 或 [jsDelivr](https://cdn.jsdelivr.net/npm/tinyhmacmd5/es2026/browser.min.js) 上指定完整脚本路径：

```html
<script src="https://unpkg.com/tinyhmacmd5/es2026/browser.min.js"></script>
```

### 直接嵌入

任选上表中的一个浏览器脚本，把完整内容放在脚本开头。它通过 `var` 定义 `md5`，无需导入。可在前面加一行来源注释：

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

以下为默认 ES2016 版在项目测试机上的结果，耗时越短越好。`node:crypto` 是 Node.js 原生实现，单独作为对照，不计入纯 JavaScript 库的比较。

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

默认版本使用 ES2016 语法，包括[幂运算符（`**`）](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Operators/Exponentiation)。字符串输入需要 [`TextEncoder`](https://developer.mozilla.org/docs/Web/API/TextEncoder)。

[ES2026 入口](#选择版本) 使用 `Uint8Array.prototype.toHex()` 输出十六进制字符串。在 Node.js 中，优先使用内置的 `node:crypto`。

### 浏览器兼容性

下表列出两个浏览器脚本的最低支持版本及其发布日期，依据 [MDN 浏览器兼容性数据](https://github.com/mdn/browser-compat-data) 8.1.14 推算。

#### 桌面端

| 浏览器 | ES2016 | 发布日期 | ES2026 | 发布日期 |
| --- | ---: | --- | ---: | --- |
| Chrome | 52 | 2016-07-20 | 140 | 2025-09-02 |
| Edge | 79 | 2020-01-15 | 140 | 2025-09-05 |
| Firefox | 52 | 2017-03-07 | 133 | 2024-11-26 |
| Opera | 39 | 2016-08-02 | 124 | 2025-11-13 |
| Safari | 10.1 | 2017-03-27 | 18.2 | 2024-12-11 |

#### 移动端

| 浏览器 | ES2016 | 发布日期 | ES2026 | 发布日期 |
| --- | ---: | --- | ---: | --- |
| Chrome Android | 52 | 2016-07-27 | 140 | 2025-09-02 |
| Firefox Android | 52 | 2017-03-07 | 133 | 2024-11-26 |
| Opera Android | 41 | 2016-10-25 | 92 | 2025-10-08 |
| Safari iOS | 10.3 | 2017-03-27 | 18.2 | 2024-12-11 |
| Samsung Internet | 6 | 2017-08-23 | 30 | 2026-05-11 |
| WebView Android | 51 | 2016-06-08 | 140 | 2025-09-02 |
| WebView iOS | 10.3 | 2017-03-27 | 18.2 | 2024-12-11 |

## 本地开发

```sh
git clone https://github.com/bddjr/tinyhmacmd5
cd tinyhmacmd5
pnpm i
pnpm test
pnpm benchmark
```

修改 [main.js](main.js) 后，运行 `pnpm build` 即可生成两个版本的浏览器脚本和 `es2026/main.js`。用 `pnpm test` 构建并测试两个版本，用 `pnpm build:unchanged` 检查构建产物与仓库是否一致。

## 许可证

本项目通过 [Unlicense](https://unlicense.org) 发布到公共领域。

---

**无敌实验！**
