import fs from 'node:fs'
import { minify_sync } from 'terser'

let src = '{' + (
    fs.readFileSync('main.js').toString()
        .replace('let md5 =', 'var md5 =')
        .replace(/export default .+/, '')
) + '}'

const result = minify_sync(src, {
    format: {
        wrap_iife: false,
    },
    sourceMap: false,
})

let dst = Buffer.from(result.code)
const size = dst.byteLength
const code = dst.toString()

if (/<\/script|<!--/i.test(code)) throw new Error('browser.min.js cannot be inlined into HTML')

console.log(size, 'Bytes')

fs.writeFileSync('browser.min.js', dst)

function inject(file, rules) {
    let text = fs.readFileSync(file, 'utf8')
    for (const [pattern, replace] of rules) {
        let matched = false
        text = text.replace(pattern, (...args) => {
            matched = true
            return typeof replace === 'function' ? replace(...args) : replace
        })
        if (!matched) throw new Error(`${file}: no match for ${pattern}`)
    }
    fs.writeFileSync(file, text)
}

const sizeText = (_, before, after) => before + size + after

inject('README.md', [
    [/(\[`browser\.min\.js`\]\(browser\.min\.js\) is only \*\*)\d+( Bytes\*\*\.)/, sizeText],
])

inject('README-zh.md', [
    [/(\[`browser\.min\.js`\]\(browser\.min\.js\) 仅 \*\*)\d+( 字节\*\*。)/, sizeText],
])

inject('package.json', [
    [/(A tiny \()\d+( Bytes\))/, sizeText],
])

inject('website/index.html', [
    [/(<meta name="description" content=".*tinyhmacmd5, an? )\d+(-byte)/, sizeText],
    [/(<span class="size-line" data-zh="仅 )\d+( 字节">in )\d+( bytes<)/,
        (_, a, b, c) => a + size + b + size + c],
    [/((?:browser script is|and is) )\d+( bytes)/, sizeText],
    [/(压缩后的浏览器脚本只有 )\d+( 字节)/, sizeText],
    [/(<script id="browser-script">)[\s\S]*?(<\/script>)/, (_, open, close) => open + code + close],
])