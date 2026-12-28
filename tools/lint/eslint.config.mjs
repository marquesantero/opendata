// Start with correctness checks. The teaching examples intentionally mix
// classic browser scripts, Node modules and CommonJS.
export default [{
 files:['**/*.{js,cjs,mjs}'],
 rules:{
  'no-async-promise-executor':'error',
  'no-cond-assign':'error',
  'no-constant-binary-expression':'error',
  'no-dupe-args':'error',
  'no-dupe-keys':'error',
  'no-duplicate-case':'error',
  'no-fallthrough':'error',
  'no-func-assign':'error',
  'no-self-assign':'error',
  'no-unreachable':'error',
  'no-unsafe-finally':'error',
  'no-unsafe-optional-chaining':'error',
  'use-isnan':'error',
  'valid-typeof':'error'
 }
},{
 files:['docs/grade/{study,navigation}.js','framework/**/*.mjs'],
 rules:{
  'no-restricted-syntax':['error',{
   selector:'AssignmentExpression[left.property.name=/^(innerHTML|outerHTML)$/]',
   message:'Build the study controls with DOM nodes and textContent.'
  },{
   selector:'CallExpression[callee.property.name="insertAdjacentHTML"]',
   message:'Use DOM nodes for lesson and module titles.'
  }]
 }
}]
