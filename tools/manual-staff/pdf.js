/* 先生のための手引きを A4 の PDF にする。使い方は tools/manual-staff/README.md */
const { chromium } = require(process.env.PLAYWRIGHT||'/Users/slimshady/cw-scrape/node_modules/playwright');
const out=process.argv[2];
(async () => {
  const b = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
  const pg = await b.newPage({ locale:'ja-JP' });
  await pg.goto('http://localhost:8899/manual-staff.html?v='+Date.now(), {waitUntil:'networkidle'});
  await pg.evaluate(async()=>{await document.fonts.ready;});
  await pg.pdf({path:out, format:'A4', printBackground:true, preferCSSPageSize:true});
  const heads = await pg.evaluate(()=>[].slice.call(document.querySelectorAll('section.pg[id]')).map(function(s){return [s.id, s.querySelector('h2').childNodes[1].textContent.trim()];}));
  console.log(JSON.stringify(heads));
  await b.close();
})();
