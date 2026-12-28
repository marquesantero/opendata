// Only framework maintainers select executable modules. Content supplies data.
export const registry = new Map([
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
