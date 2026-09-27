import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import postcss from 'postcss'
import { parse } from '@vue/compiler-sfc'

const coverSource = readFileSync(new URL('../src/views/health/report2/components/ReportCover.vue', import.meta.url), 'utf8')
const printSource = readFileSync(new URL('../src/assets/styles/print.css', import.meta.url), 'utf8')
const reportSource = readFileSync(new URL('../src/views/health/report2/Report.vue', import.meta.url), 'utf8')
const coverCss = postcss.parse(parse(coverSource).descriptor.styles[0].content)
const printCss = postcss.parse(printSource)

function declaration(rule, name) {
  return rule?.nodes.find(node => node.type === 'decl' && node.prop === name)?.value
}

function pixels(value) {
  const terms = String(value).replace(/^calc\(|\)$/g, '').match(/[+-]?\s*\d+(?:\.\d+)?(?:mm|px)/g) || []
  return terms.reduce((sum, term) => {
    const match = term.replace(/\s/g, '').match(/^([+-]?\d+(?:\.\d+)?)(mm|px)$/)
    return sum + Number(match[1]) * (match[2] === 'mm' ? 96 / 25.4 : 1)
  }, 0)
}

test('cover including margins fits the first printable A4 page', () => {
  const printHead = reportSource.match(/extraHead:\s*'(<style>[^']*<\/style>)'/)?.[1]
  assert.ok(printHead, 'report print settings must specify a page format')
  const pageCss = postcss.parse(printHead.replace(/<\/?style>/g, ''))
  const pageSize = declaration(pageCss.nodes.find(node => node.type === 'atrule' && node.name === 'page'), 'size')
  assert.equal(pageSize, 'A4', 'the cover must not be printed on the browser default Letter paper')

  const rules = []
  coverCss.walkRules('.report-container', rule => rules.push(rule))
  const base = rules.find(rule => rule.parent.type === 'root')
  const print = rules.find(rule => rule.parent.type === 'atrule' && rule.parent.name === 'media' && rule.parent.params === 'print')
  const page = printCss.nodes.find(node => node.type === 'atrule' && node.name === 'media')
    .nodes.find(node => node.type === 'atrule' && node.name === 'page')
  const height = pixels(declaration(print, 'height') || declaration(base, 'height'))
  const margin = pixels(declaration(print, 'margin') || declaration(base, 'margin'))
  const printableHeight = pixels('297mm') - pixels(declaration(page, 'margin-top')) - pixels(declaration(page, 'margin-bottom'))
  assert.ok(height + margin * 2 <= printableHeight + 1,
    `cover takes ${(height + margin * 2).toFixed(1)}px, but A4 printable area is ${printableHeight.toFixed(1)}px`)
})
