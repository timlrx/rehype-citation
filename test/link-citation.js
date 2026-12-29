import { suite } from 'uvu'
import * as assert from 'uvu/assert'
import { rehype } from 'rehype'
import dedent from 'dedent'
import rehypeCitation from '../index.js'

const bibliography = './test/references-data.bib'
const collapsedBibliography = './test/collapsed-authors.bib'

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

rehypeCitationTest(
  'links APA citations whose different author lists collapse to the same label',
  async () => {
    const result = await processHtml(
      dedent`<div>[@collapsed2025; @collapsed2026]</div>`,
      {
        csl: 'apa',
        suppressBibliography: true,
        linkCitations: true,
      },
      collapsedBibliography
    )
    const expected = dedent`<div><span class="" id="citation--collapsed2025--collapsed2026--1">(<a href="#bib-collapsed2025">Doe et al., 2025</a>, <a href="#bib-collapsed2026">2026</a>)</span></div>`
    assert.is(result, expected)
  }
)

rehypeCitationTest(
  'links collapsed APA citations in citation order rather than bibliography order',
  async () => {
    const result = await processHtml(
      dedent`<div>[@collapsed2026; @collapsed2024; @collapsed2025]</div>`,
      {
        csl: 'apa',
        suppressBibliography: true,
        linkCitations: true,
      },
      collapsedBibliography
    )
    const expected = dedent`<div><span class="" id="citation--collapsed2026--collapsed2024--collapsed2025--1">(<a href="#bib-collapsed2024">Doe et al., 2024</a>, <a href="#bib-collapsed2025">2025</a>, <a href="#bib-collapsed2026">2026</a>)</span></div>`
    assert.is(result, expected)
  }
)

rehypeCitationTest('keeps a locator outside collapsed APA citation links', async () => {
  const result = await processHtml(
    dedent`<div>[@collapsed2025, p. 3; @collapsed2026]</div>`,
    {
      csl: 'apa',
      suppressBibliography: true,
      linkCitations: true,
    },
    collapsedBibliography
  )
  const expected = dedent`<div><span class="" id="citation--collapsed2025--collapsed2026--1">(<a href="#bib-collapsed2025">Doe et al., 2025</a>, p. 3, <a href="#bib-collapsed2026">2026</a>)</span></div>`
  assert.is(result, expected)
})

rehypeCitationTest(
  'links collapsed APA citations that are followed by another author',
  async () => {
    const result = await processHtml(
      dedent`<div>[@collapsed2025; @Nash1950; @collapsed2026]</div>`,
      {
        csl: 'apa',
        suppressBibliography: true,
        linkCitations: true,
      },
      collapsedBibliography
    )
    const expected = dedent`<div><span class="" id="citation--collapsed2025--nash1950--collapsed2026--1">(<a href="#bib-collapsed2025">Doe et al., 2025</a>, <a href="#bib-collapsed2026">2026</a>; <a href="#bib-nash1950">Nash, 1950</a>)</span></div>`
    assert.is(result, expected)
  }
)

rehypeCitationTest.run()
