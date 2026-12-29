// Only framework maintainers select executable modules. Content supplies data.
export const registry = new Map([
  ['collection', () => import('./components/collection.mjs')],
  ['desk', () => import('./components/return-desk.mjs')],
  ['algorithm', () => import('./components/algorithm.mjs')],
  ['logic', () => import('./components/logic.mjs')],
  ['lab', () => import('./components/lab.mjs')],
  ['chart', () => import('./components/ledger.mjs')],
  ['compare', () => import('./components/ledger.mjs')],
  ['threshold', () => import('./components/ledger.mjs')],
  ['heading', () => import('./components/reading.mjs')],
  ['text', () => import('./components/reading.mjs')],
  ['note', () => import('./components/reading.mjs')],
  ['reveal', () => import('./components/reading.mjs')],
  ['choice', () => import('./components/practice.mjs')],
  ['number', () => import('./components/practice.mjs')],
  ['order', () => import('./components/practice.mjs')],
  ['receipt', () => import('./components/data.mjs')],
  ['dataset', () => import('./components/data.mjs')],
  ['python', () => import('./components/code.mjs')],
  ['sql', () => import('./components/code.mjs')]
])
