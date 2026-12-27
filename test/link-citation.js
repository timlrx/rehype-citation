import { suite } from 'uvu'
import * as assert from 'uvu/assert'
import { rehype } from 'rehype'
import dedent from 'dedent'
import rehypeCitation from '../index.js'

const bibliography = './test/references-data.bib'

const processHtml = (html, options, input = bibliography) => {
  return rehype()
    .data('settings', { fragment: true })
    .use(rehypeCitation, { bibliography: input, ...options })
    .process(html)
    .then((file) => String(file))
}

const rehypeCitationTest = suite('link-citations')

rehypeCitationTest('supports link citation for numeric citation format', async () => {
  const result = await processHtml(dedent`<div>[@Nash1950]</div>`, {
    csl: 'vancouver',
    suppressBibliography: true,
    linkCitations: true,
  })
  const expected = dedent`<div><span class="" id="citation--nash1950--1">(<a href="#bib-nash1950">1</a>)</span></div>`
  assert.is(result, expected)
})

rehypeCitationTest('multiple citations for numeric citation format', async () => {
  const result = await processHtml(dedent`<div>[@Nash1950;@Nash1950]</div>`, {
    csl: 'vancouver',
    suppressBibliography: true,
    linkCitations: true,
  })
  const expected = dedent`<div><span class="" id="citation--nash1950--nash1950--1">(<a href="#bib-nash1950">1</a>,<a href="#bib-nash1950">1</a>)</span></div>`
  assert.is(result, expected)
})

rehypeCitationTest('citation link should have same key as bib', async () => {
  const result = await processHtml(dedent`<div>[@Nash1950;@Nash1951]</div>`, {
    csl: 'vancouver',
    suppressBibliography: false,
    linkCitations: true,
  })
  assert.ok(result.match(/id="bib-nash1950"/g))
  assert.ok(result.match(/#bib-nash1950/g))
  assert.ok(result.match(/id="bib-nash1951"/g))
  assert.ok(result.match(/#bib-nash1951/g))
})

rehypeCitationTest('does not link locators for numeric citation format', async () => {
  const result = await processHtml(dedent`<div>[@Nash1950, p. 1; @Nash1951, pp. 2-3]</div>`, {
    csl: 'https://raw.githubusercontent.com/citation-style-language/styles/master/ieee.csl',
    suppressBibliography: true,
    linkCitations: true,
  })
  const expected = dedent`<div><span class="" id="citation--nash1950--nash1951--1">[<a href="#bib-nash1950">1</a>, p. 1], [<a href="#bib-nash1951">2</a>, pp. 2–3]</span></div>`
  assert.is(result, expected)
})

rehypeCitationTest('links by number when a numeric style sorts citations', async () => {
  const result = await processHtml(
    dedent`<div>[@Nash1950] [@Nash1951] [@Nash1951; @Nash1950]</div>`,
    {
      csl: 'vancouver',
      suppressBibliography: true,
      linkCitations: true,
    }
  )
  assert.match(result, '(<a href="#bib-nash1950">1</a>,<a href="#bib-nash1951">2</a>)')
})

rehypeCitationTest('links the ends of a collapsed range of numeric citations', async () => {
  const result = await processHtml(dedent`<div>[@Nash1950; @Nash1951; @Xie2016]</div>`, {
    csl: 'vancouver',
    suppressBibliography: true,
    linkCitations: true,
  })
  assert.match(result, '(<a href="#bib-nash1950">1</a>–<a href="#bib-xie2016">3</a>)')
})

rehypeCitationTest('links every numeric citation when the style leaves out locators', async () => {
  const result = await processHtml(dedent`<div>[@Nash1950, p. 12; @Nash1951]</div>`, {
    csl: 'vancouver',
    suppressBibliography: true,
    linkCitations: true,
  })
  assert.match(result, '(<a href="#bib-nash1950">1</a>,<a href="#bib-nash1951">2</a>)')
})

rehypeCitationTest(
  'does not link numbers in the prefix or suffix of a numeric citation',
  async () => {
    const result = await processHtml(
      dedent`<div>[@Nash1950] [see chapter 1 in @Nash1951, p. 3 and 1 more]</div>`,
      {
        csl: 'vancouver',
        suppressBibliography: true,
        linkCitations: true,
      }
    )
    assert.match(result, '(see chapter 1 in <a href="#bib-nash1951">2</a> and 1 more)')
  }
)

rehypeCitationTest('supports link citation for author-date style', async () => {
  const result = await processHtml(dedent`<div>[@Nash1950]</div>`, {
    csl: 'apa',
    suppressBibliography: true,
    linkCitations: true,
  })
  const expected = dedent`<div><span class="" id="citation--nash1950--1">(<a href="#bib-nash1950">Nash, 1950</a>)</span></div>`
  assert.is(result, expected)
})

rehypeCitationTest('multiple citations for author-date style which collapses author', async () => {
  const result = await processHtml(dedent`<div>[@Nash1950; @Nash1951]</div>`, {
    csl: 'apa',
    suppressBibliography: true,
    linkCitations: true,
  })
  const expected = dedent`<div><span class="" id="citation--nash1950--nash1951--1">(<a href="#bib-nash1950">Nash, 1950</a>, <a href="#bib-nash1951">1951</a>)</span></div>`
  assert.is(result, expected)
})

rehypeCitationTest(
  'multiple citations for author-date style which does not collapse author',
  async () => {
    const result = await processHtml(dedent`<div>[@Nash1950; @Nash1951]</div>`, {
      csl: 'harvard1',
      suppressBibliography: true,
      linkCitations: true,
    })
    const expected = dedent`<div><span class="" id="citation--nash1950--nash1951--1">(<a href="#bib-nash1950">Nash 1950</a>; <a href="#bib-nash1951">Nash 1951</a>)</span></div>`
    assert.is(result, expected)
  }
)

rehypeCitationTest('multiple citations for author-date style which sorts', async () => {
  const result = await processHtml(dedent`<div>[@Xie2016; @Nash1950]</div>`, {
    csl: 'apa',
    suppressBibliography: true,
    linkCitations: true,
  })
  const expected = dedent`<div><span class="" id="citation--xie2016--nash1950--1">(<a href="#bib-nash1950">Nash, 1950</a>; <a href="#bib-xie2016">Xie, 2016</a>)</span></div>`
  assert.is(result, expected)
})

rehypeCitationTest('multiple citations for author-date style which does not sort', async () => {
  const result = await processHtml(dedent`<div>[@Xie2016; @Nash1950]</div>`, {
    csl: 'harvard1',
    suppressBibliography: true,
    linkCitations: true,
  })
  const expected = dedent`<div><span class="" id="citation--xie2016--nash1950--1">(<a href="#bib-xie2016">Xie 2016</a>; <a href="#bib-nash1950">Nash 1950</a>)</span></div>`
  assert.is(result, expected)
})

rehypeCitationTest.run()
