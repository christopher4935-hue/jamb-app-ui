import katex from 'katex'
import 'katex/contrib/mhchem' // chemistry: \ce{H2SO4}
import 'katex/dist/katex.min.css'

export const render = (tex) => katex.renderToString(tex, { throwOnError: false, trust: false })
