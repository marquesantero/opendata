import assert from 'node:assert/strict'

export async function chooseTheme(page,theme){
  const menu=page.locator('header .themeSwitch')
  await menu.locator('summary').click()
  await menu.locator('[data-choice-theme="'+theme+'"]').click()
  assert.equal(await page.getAttribute('html','data-theme'),theme)
  assert.equal(await menu.getAttribute('open'),null)
  assert.equal(await menu.locator('[aria-pressed=true]').getAttribute('data-choice-theme'),theme)
}
