const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const base='http://127.0.0.1:'+(process.env.PORT || 4174)

async function check(browser,width){
  const page=await browser.newPage({viewport:{width,height:900}})
  const errors=[]
  page.on('pageerror',e=>errors.push(String(e)))
  page.setDefaultTimeout(5000)
  const contacts=base+'/kontakty/'
  const issue=base+'/servisy/zayavki/'
  const checkWidth=async()=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  const routes=[
    ['chair','Председатель','Документы и собрания'],
    ['accounts','Бухгалтер','Взносы и квитанции'],
    ['street','Кураторы улиц','Дороги и снег'],
    ['gate','Охрана','Пропуска и шлагбаум'],
    ['power','Электрик','Электросети']
  ]
  await page.goto(contacts)
  assert.doesNotMatch(await page.innerText('main'),/Контакты будут добавлены/)
  assert.equal(await page.locator('.directory a').count(),routes.length)
  await checkWidth()
  for(const [id,title,topic] of routes){
    await page.locator('.directory a').filter({hasText:title}).click()
    await page.waitForSelector('#issue-form')
    assert.equal(await page.inputValue('[name=recipient]'),id)
    assert.equal(await page.inputValue('[name=type]'),topic)
    await checkWidth()
    if(id==='power'){
      await page.fill('[name=place]','Участок 42')
      await page.fill('[name=message]','Проверка фонаря')
      await page.click('#issue-form button')
      await page.reload()
      assert.match(await page.innerText('#issue-list'),/Электрик/)
      await page.goto(base+'/admin/')
      assert.match(await page.innerText('#admin-issue-list'),/Проверка фонаря/)
    }
    await page.goto(contacts)
  }
  await page.goto(issue+'?to=unknown')
  assert.equal(await page.inputValue('[name=recipient]'),'board')
  assert.deepEqual(errors,[])
  await page.close()
  console.log('Contacts OK',width)
}
;(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM || undefined})
  try { for(const w of [1366,375])await check(browser,w) }
  finally {await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
