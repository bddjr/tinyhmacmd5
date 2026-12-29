[English](README.md) | 中文

# Tiny HMAC MD5

小巧、快速、可靠的 MD5 与 HMAC-MD5 的 JavaScript 实现。

[`browser.min.js`](browser.min.js) 仅 **861 字节**。

- **输入类型**：`string`（UTF‑8）、`Uint8Array`、`Uint8ClampedArray`、`Int8Array` 或 `number[]`
- **输出类型**：16进制 `string` 或 字节数组 `Uint8Array`
- **支持 ≥ 512 MiB 的输入**：输入长度理论上支持 0 到 2⁵³-137
- **TypeScript 就绪**：[`main.d.ts`](main.d.ts)
- **0 依赖**

**在线演示**：https://bddjr.github.io/tinyhmacmd5/

本版本使用 `Uint8Array.prototype.toHex()`。如果需要兼容较旧的运行环境，请参阅 [`main`](https://github.com/bddjr/tinyhmacmd5/tree/main) 分支。

> [!WARNING]  
> MD5 在密码学上已被攻破，对于安全敏感的应用而言并不安全。  
> 请勿依赖它进行密码哈希、数字签名或证书验证。

---

## Benchmark

以下结果来自 [`main` 分支](https://github.com/bddjr/tinyhmacmd5/blob/main/README-zh.md#benchmark)。运行 `pnpm benchmark` 即可在本地测试当前 ES2026 版本。

```
> pnpm benchmark
$ node scripts/benchmark.mjs && node scripts/test-513MiB.mjs
Data length: 104857600 chars (100MiB)
--------------------------------------------------
tinyhmacmd5     : 314.72 ms
spark-md5       : 517.96 ms
js-md5          : 477.58 ms
crypto-js       : 1741.24 ms
blueimp-md5     : 3765.08 ms
node:crypto     : 128.03 ms
--------------------------------------------------
✅ All pure JS implementations match node:crypto result.

--- Pure 513MiB Test (No prior small tests) ---
tinyhmacmd5 HMAC-MD5 timer: 1.485s
node:crypto HMAC-MD5 timer: 549.492ms
tinyhmacmd5 MD5 timer: 1.497s
node:crypto MD5 timer: 551.134ms
```

CPU: i5-10600KF  
DRAM: 64GiB DDR4 3333MT/s  
OS: Windows 11 专业工作站版 25H2 26200.9974  
Node.js: v26.15.1

`tinyhmacmd5` 并不是单纯追求“越小越好”。  
它的目标是在代码体积和运行性能之间取得平衡，因此会主动保留一些对性能有帮助的实现，最终体积不是理论上最小的。

---

## 安装

### npm

```
npm i tinyhmacmd5@es2026
```

```js
import md5 from "tinyhmacmd5";
```

### 其它包管理器

你也可以使用其它包管理器（例如 `pnpm` 或 `yarn`）代替 `npm` 。

### UNPKG

```html
<script src="https://unpkg.com/tinyhmacmd5@es2026"></script>
```

### jsDelivr

详见 https://www.jsdelivr.com/package/npm/tinyhmacmd5

```html
<script src="https://cdn.jsdelivr.net/npm/tinyhmacmd5@es2026"></script>
```

### cdnjs

详见 https://cdnjs.com/libraries/tinyhmacmd5  

### 嵌入

你可以将 [`browser.min.js`](browser.min.js) 直接嵌入到你的脚本。  
它将使用 `var` 定义 `md5` 函数。  
如果你担心别人认不出这是什么，你可以添加以下注释：

```js
// https://npmjs.com/tinyhmacmd5
```

---

## 示范

HMAC-MD5:

```js
// 字符串 (UTF-8) 到 16进制
// 返回 "c87fdc912df24da05a6e3fed927e9d89"
md5("Hello world!👋", "HMAC key 🔑")

// 字符串 (UTF-8) 到 字节数组
// 返回 Uint8Array(16)
md5("Hello world!👋", "HMAC key 🔑", true)

// 字节数组 到 16进制
// 返回 "f881235eccf71ab49b937753a72ac673"
md5(Uint8Array.of(1, 2, 3), Uint8Array.of(4, 5, 6))

// 字节数组 到 字节数组
// 返回 Uint8Array(16)
md5(Uint8Array.of(1, 2, 3), Uint8Array.of(4, 5, 6), true)
```

MD5:（当 `key` 为 `null` 或 `undefined`）

```js
// 字符串 (UTF-8) 到 16进制
// 返回 "3ac851eecf9e37be7565bf073a73c9dc"
md5("Hello world!👋")

// 字符串 (UTF-8) 到 字节数组
// 返回 Uint8Array(16)
md5("Hello world!👋", null, true)

// 字节数组 到 16进制
// 返回 "5289df737df57326fcdd22597afb1fac"
md5(Uint8Array.of(1, 2, 3))

// 字节数组 到 字节数组
// 返回 Uint8Array(16)
md5(Uint8Array.of(1, 2, 3), null, true)
```

`ArrayBuffer` 需包装成 `Uint8Array` 再输入，否则会返回错误的 MD5 哈希值 `"0123456789abcdeffedcba9876543210"`。

```js
let data = new ArrayBuffer(8)

// MD5: 字节数组 到 16进制
md5(new Uint8Array(data))
```

你也可以输入 `Uint8ClampedArray` 或 `Int8Array` 。

```js
// MD5: 字节数组 到 16进制
// 返回 "5289df737df57326fcdd22597afb1fac"
md5(Uint8ClampedArray.of(1, 2, 3))

// MD5: 字节数组 到 16进制
// 返回 "915273adf4c4b9b384bc5550b54d6319"
md5(Int8Array.of(1, -2, 3, -4))
```

你也可以输入 `number[]` ，内部会自动把每一项都转成字节。

```js
// MD5: 字节数组 到 16进制
// 返回 "47e3385934cd3e9abefb2f87c3bd4288"
md5([0, 1, 127, 255, -9])
```

---

## 运行环境

支持 [`Uint8Array.prototype.toHex()`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Uint8Array/toHex) 的运行环境：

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

不建议在支持 `node:crypto` 的环境使用本库，因为 `node:crypto` 已内置 HMAC-MD5 。

---

## 许可证

该项目使用 [Unlicense](https://unlicense.org) 发布到公共领域。

---

## 克隆

```
git clone https://github.com/bddjr/tinyhmacmd5
cd tinyhmacmd5
pnpm i
pnpm test
```

---

## 

无敌实验！
