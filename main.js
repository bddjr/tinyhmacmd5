// tinyhmacmd5 (The Unlicense)

let $Int32Array = Int32Array

let $Uint8Array = Uint8Array

// Multiples of this word supply both the MD5 initial state and the HMAC masks.
let unit = 0x02020202

// K[0..63]: negated MD5 constants. ~i is -(i + 1), and sine is odd.
// K[64..127]: signed word offset from the block center in the high 4 bits, rotation count in the low 5.
// JS shifts use only the low 5 bits, so the packed value works as a shift count.
let K = new $Int32Array(128).map((round, i) => (
  (round = i >> 4) < 4
    ? 2 ** 32 * Math.sin(~i % Math.PI)
    // The final OR truncates 7 + (i % 4) * 5.4 to the column maxima 7, 12, 17, 23.
    // Divide by 4..7 and read the low 2 bits of each byte to get the corrections
    // to subtract in each round: 0001, 2333, 3110, 1222.
    : 7 - (7331865331 / round >> 8 * i & 3) + i % 4 * 5.4
    // ~round gives divisors -5..-8, so 311 % ~round gives multipliers 1, 5, 3, 7.
    // Before shifting, the sum is positive and truncates toward zero. The floors of
    // -(932 / round % 9) are -8, -7, -3, -8: the MD5 offsets 0, 1, 5, 0 minus 8.
    | (311 % ~round * i - 932 / round % 9) << 28
))

// K[10] is 0x0000a44f: byte 40 is 0x4f on little-endian systems and 0 on big-endian ones.
/** @type {<T extends { reverse(): T }>(a: T) => T} */
let reverseOnBE = new $Uint8Array(K.buffer)[40] ? a => a : a => a.reverse()

// Reversing both views swaps the bytes within each word on big-endian systems.
/** @type {<T extends { reverse(): T }>(T: new (buffer: ArrayBuffer) => T, a: Int32Array<ArrayBuffer> | Uint8Array<ArrayBuffer>, _?: void) => T} */
let toLE = (T, a) => reverseOnBE(new T(reverseOnBE(a).buffer))

/**
 * Calculate the MD5 of an Int32Array of little-endian words, and a byte length.
 *
 * @type {(x: Int32Array<ArrayBuffer>, l: number) => Int32Array<ArrayBuffer>}
 * @param x words
 * @param l Byte length
 */
let wordsMD5 = ((
  x,
  l,
  // var:
  // The signed high nibble of step selects -8..7 from the middle of each block.
  i = 8,
  // 121 * unit / 15 is 0x10325476 + 8/15. XOR, NOT and Int32Array.of truncate it.
  step = 121 * unit / 15,
  // 0x88888888 ^ 0x10325476 gives 0x98badcfe; the first two words are complements.
  j = 68 * unit ^ step,
  output = $Int32Array.of(~j, ~step, j, step),
  xLen = x.length,
) => {
  // append padding
  // `l` may be >= 2**32, so cannot use `>>>` as a replacement for `floor`.
  // `l << 3` cannot be changed to `l * 8`, as it would trigger JIT deoptimization on large inputs.
  x[xLen - 1] = l / 2 ** 29;
  x[(l - l % 4) / 4] |= 0x80 << (x[xLen - 2] = l << 3);

  for (; i < xLen; i += 16) {
    // Avoid array destructuring, as invoking the iterator protocol hurts performance.
    let { 0: a, 1: b, 2: c, 3: d } = output
    for (
      j = 0; j < 64;
      // Keep 32 - step so JS engines can recognize left rotation (ROL).
      b = 0 | (a << step | a >>> 32 - step) + (a = d, d = c, c = b)
    ) {
      step = K[64 + j]
      // Subtract the negated constant and both negated terms. j then counts from 1.
      a -= K[j++] - (c ^ (
        j > 32
          ? j > 48
            ? b | ~d       // Round 4: I
            : b ^ d        // Round 3: H
          : j > 16
            ? d & (b ^ c)  // Round 2: G
            : ~b & (c ^ d) // Round 1: F
      )) - x[i + (step >> 28)]
    }
    output[0] += a
    output[1] += b
    output[2] += c
    output[3] += d
  }
  return output
})

/** @typedef {string | Uint8Array | Uint8ClampedArray | Int8Array | number[]} Input */

/**
 * Return little-endian words and the byte length including the optional HMAC prefix.
 *
 * @type {(input: Input, padLen: number) => [Int32Array<ArrayBuffer>, number]}
 * @param padLen pad byte-length (0 or 64)
 */
let inputToWords = ((
  input,
  padLen,
  // var:
  byteLen = padLen + (
    // Encode only primitive strings, including "". JS callers can pass values outside Input.
    // `typeof input > 's'` also matches symbols and undefined. Adding `input &&`
    // still sends symbols to TextEncoder (which throws) and skips the empty string.
    // Property checks like `input.big` can match arrays with custom properties.
    // Only 'string' has a third letter after 'o': string (r), boolean (o), function (n),
    // number/symbol (m), object (j), bigint (g), undefined (d). Index the tag, never input.
    (typeof input)[2] > 'o'
      ? input = new TextEncoder().encode(/** @type {string} */(input))
      : input
  ).length,
  outputBytes = new $Uint8Array(byteLen + 72 - (byteLen + 8 & 63)),
) =>
  [
    toLE(
      $Int32Array,
      outputBytes,
      // Arguments are evaluated before toLE converts the populated buffer.
      outputBytes.set(/** @type {Exclude<Input, string>} */(input), padLen)
    ),
    byteLen
  ]
)

/**
 * Computes the MD5 hash of the input data.  
 * If a key is provided, computes HMAC-MD5.  
 * By default, returns the hash as a lowercase hexadecimal string.  
 * If `raw` is true, returns a Uint8Array.  
 *
 * @type {(data: Input, key?: Input | null, raw?: boolean) => string | Uint8Array<ArrayBuffer>}
 * @param data The input data to hash. Strings are UTF‑8 encoded.
 * @param [key] Optional HMAC key. When given, HMAC‑MD5 is calculated instead of plain MD5.
 * @param [raw] If true, the hash is returned as raw bytes (Uint8Array); otherwise, as a hex string.
 * @returns {string | Uint8Array<ArrayBuffer>} The MD5 (or HMAC‑MD5) digest, either as a hex string or a Uint8Array.
 */
let md5 = (
  /**
   * @param {Input | number} data
   * @param {Input | Int32Array<ArrayBuffer> | null} [key]
   * @param {boolean} [raw]
   */
  (data, key, raw) => {
    // Do not use parameter defaults to declare variables in public functions.
    // A function-scoped var starts as undefined, so key != temp is equivalent to key != null here.
    /** @type {undefined | boolean | Int32Array<ArrayBuffer> | Uint8Array<ArrayBuffer>} */
    var temp = key != temp
      , [bdata, dataByteLen] = inputToWords(/** @type {Input} */(data), /** @type {*} */(temp) * 64)

    if (temp) {
      // Reuse data for the key length and pad index, and temp for the outer pad.
      [key, data] = inputToWords(/** @type {Input} */(key), 0)
      temp = new $Int32Array(32)
      // Zero-pad the four-word digest of a long key before reading all 16 words.
      temp.set(data > 64 ? wordsMD5(key, data) : key)
      for (data = 16; data;) {
        // 46 * unit gives opad; 53 * unit gives ipad ^ opad (0x36 ^ 0x5c = 0x6a per byte).
        bdata[--data] = 53 * unit ^ (temp[data] ^= 46 * unit)
      }
      temp.set(wordsMD5(bdata, dataByteLen), 16)
      dataByteLen = 80
    }

    temp = toLE($Uint8Array, wordsMD5(/** @type {false | Int32Array<ArrayBuffer>} */(temp) || bdata, dataByteLen))
    return raw
      ? temp
      : temp.reduce((p, v) => (v < 16 ? p + 0 : p) + v.toString(16), "")
  })

export default md5
