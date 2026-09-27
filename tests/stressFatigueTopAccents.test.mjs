import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const component = name => readFileSync(
  new URL(`../src/views/health/details/stressFatigue/components/${name}.vue`, import.meta.url),
  'utf8'
)

test('shared website and H5 cards have no decorative top indicator stripes', () => {
  const overview = component('ReportOverview')
  const spectrum = component('ResidentSpectrum')
  const story = component('ResidentStateStory')

  assert.doesNotMatch(overview, /width:\s*150px;\s*height:\s*3px;\s*top:\s*0/)
  assert.doesNotMatch(spectrum, /\.resident-spectrum::before\s*\{/)
  assert.doesNotMatch(story, /\.story-panel::before\s*\{/)
  for (const source of [overview, spectrum, story]) {
    assert.match(source, /border-radius:\s*\d+px/)
  }
})
