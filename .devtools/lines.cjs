const fs = require('node:fs')
const path = require('node:path')
const limit = 1000

function lineCount(text) {
  if (!text) return 0
  const lines = text.split(/\r\n?|\n/)
  return lines.length - Number(lines.at(-1) === '')
}

function checkLineLimit(pendingHtml) {
  const violations = []
  function check(file, text) {
    const count = lineCount(text)
    if (count > limit) violations.push(`${file} (${count})`)
  }
  function visit(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const file = path.join(dir, entry.name)
      if (entry.isDirectory()) {
        if (!['node_modules', '.git'].includes(entry.name)) visit(file)
      } else if (entry.isFile() && file !== 'index.html') {
        const data = fs.readFileSync(file)
        if (!data.includes(0)) check(file, data.toString('utf8'))
      }
    }
  }
  visit('.')
  check('index.html', pendingHtml ?? fs.readFileSync('index.html', 'utf8'))
  if (violations.length) throw new Error(`超过 ${limit} 行，请拆分文件\n${violations.join('\n')}`)
  console.log(`项目文本文件均未超过 ${limit} 行`)
}

if (require.main === module) checkLineLimit()
module.exports = { checkLineLimit, lineCount }
