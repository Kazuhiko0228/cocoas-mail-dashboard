/* 先生のための手引き（manual-staff.html）の画面写真を撮る。使い方は tools/manual-staff/README.md
   デモの園（index.html?demo=1・架空の園児）に「本部 管理者」で入り、メニューの画面を順に撮る */
const { chromium } = require(process.env.PLAYWRIGHT||'/Users/slimshady/cw-scrape/node_modules/playwright');
const OUT=process.env.OUT||'/tmp/manual-staff-png/';
require('fs').mkdirSync(OUT,{recursive:true});
/* [名前, 画面, rec, 高さ, オプション] */
const S=[
 ['home','home',null,660],
 ['qrtouen','qrtouen',null,640],
 ['timecard','timecard',null,0,{el:'暗証番号（4けた）'}],
 ['rec-touen','records','登園（出席）',700],
 ['rec-anzen','records','安全点検',720,{novoice:1}],
 ['rec-nisshi','records','保育日誌・業務日報',720,{novoice:1}],
 ['rec-kenshoku','records','検食簿',720,{novoice:1}],
 ['voice','records','保育日誌・業務日報',0,{vbox:1,pre:'#rvVoice'}],
 ['hiyari-form','carerec','事故・ヒヤリハットの記録',0,{click:'記録を追加',modal:1}],
 ['kiosk','qrtouen',null,0,{js:'API.online=function(){return true};qrkOpen()',view:1}],
 ['missing','missing',null,560],
 ['care-sokutei','carerec','身体測定',640,{novoice:1}],
 ['care-hiyari','carerec','事故・ヒヤリハットの記録',560],
 ['care-jidou','carerec','児童票（成長の記録）',760],
 ['care-sanpo','carerec','散歩・園外活動',520],
 ['care-taiou','carerec','保護者対応の記録',520],
 ['drill','drill',null,640],
 ['feed','feed',null,720],
 ['dm','dm',null,700],
 ['broadcast','broadcast',null,780],
 ['pcal','pcal',null,600],
 ['wastore','wastore',null,640],
 ['curriculum','curriculum',null,740],
 ['tasks','tasks',null,600],
 ['annual','annual',null,480],
 ['aiplan','aiplan',null,380],
 ['roster','roster',null,640],
 ['staff','staff',null,620],
 ['kenshu','kenshu',null,360],
 ['bouka','bouka',null,560],
 ['shift','shift',null,640],
 ['dbs','dbs',null,660],
 ['billing','billing',null,640],
 ['expense','expense',null,600],
 ['revenue','revenue',null,460],
 ['audit','audit',null,640],
 ['docgen','docgen',null,560],
 ['reqnav','reqnav',null,640],
 ['leads','leads',null,640],
 ['trial','trial',null,480],
 ['compose','compose',null,620],
 ['sales','sales',null,560],
 ['guide','guide',null,280],
 ['settings','settings',null,560],
];
const ONLY=process.argv[2]?process.argv[2].split(','):null;
(async () => {
  const b = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
  const pg = await b.newPage({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 2, locale:'ja-JP' });
  pg.on('dialog', d => d.accept()); pg.on('pageerror', e=>console.log('ERR',e.message));
  await pg.goto('http://localhost:8899/index.html?demo=1'); await pg.waitForTimeout(2500);
  await pg.getByText('本部 管理者').first().click(); await pg.waitForTimeout(800);
  const pw=pg.locator('input[type=password]:visible').first(); if(!process.env.DEMO_PW)throw new Error('DEMO_PW を入れてください（README）');await pw.fill(process.env.DEMO_PW); await pw.press('Enter');
  await pg.waitForTimeout(2500);
  await pg.addStyleTag({content:'*{scroll-behavior:auto!important;transition:none!important;animation:none!important}'});
  for (const [name,v,rec,h,o0] of S){
    const o=o0||{}; if(ONLY&&ONLY.indexOf(name)<0) continue;
    if(v!=='home'){ await pg.evaluate(([v,rec])=>{if(rec)goRec(v,rec);else go(v);},[v,rec]); }
    else await pg.evaluate(()=>go('home'));
    await pg.waitForTimeout(1600);
    if(o.novoice){
      await pg.evaluate(()=>{var x=[].slice.call(document.querySelectorAll('[data-vbox] button')).filter(function(e){return e.textContent.trim()==='やめる'&&e.offsetParent;})[0];if(x)x.click();});
      await pg.waitForTimeout(700);
    }
    await pg.evaluate(()=>{window.scrollTo(0,0);[].slice.call(document.querySelectorAll('body *')).forEach(function(e){var p=getComputedStyle(e).position;if(p==='fixed'&&!e.closest('header,.topbar,.hdr'))e.style.visibility='hidden';});});
    await pg.waitForTimeout(300);
    if(o.pre){await pg.evaluate(s=>{var e=document.querySelector(s);if(e)e.click();},o.pre);await pg.waitForTimeout(900);}
    if(o.click){await pg.evaluate(t=>{var e=[].slice.call(document.querySelectorAll('button')).filter(function(x){return x.offsetParent&&x.textContent.trim().indexOf(t)>=0;})[0];if(e)e.click();},o.click);await pg.waitForTimeout(1200);}
    if(o.js){await pg.evaluate(s=>{eval(s);},o.js);await pg.waitForTimeout(1200);}
    if(o.modal){const m=pg.locator('.modal:visible').first();await m.screenshot({path:OUT+name+'.png'});console.log(name,'modal');await pg.keyboard.press('Escape');await pg.evaluate(()=>{[].slice.call(document.querySelectorAll('.modal-bg')).forEach(function(e){e.remove();});});continue;}
    if(o.view){await pg.screenshot({path:OUT+name+'.png'});console.log(name,'view');await pg.keyboard.press('Escape');await pg.evaluate(()=>{try{document.exitFullscreen&&document.exitFullscreen();}catch(e){}});await pg.waitForTimeout(500);continue;}
    let clip;
    if(o.el||o.vbox){
      clip=await pg.evaluate(([t,vb])=>{var e;
        if(vb){e=[].slice.call(document.querySelectorAll('[data-vbox]')).filter(function(x){return x.offsetParent&&x.offsetHeight>40;})[0];}
        else{var els=[].slice.call(document.querySelectorAll('div,section')).filter(function(x){return x.offsetParent&&x.textContent.indexOf(t)>=0&&x.offsetWidth<900;});
          els.sort(function(a,b){return b.textContent.length-a.textContent.length;});e=els[0];}
        if(!e)return null;var r=e.getBoundingClientRect();return {x:r.left-12,y:r.top+scrollY-12,width:r.width+24,height:r.height+24};},[o.el||'',!!o.vbox]);
      if(!clip){console.log('NOEL',name);continue;}
    } else clip={x:250,y:0,width:1030,height:h};
    await pg.screenshot({path:OUT+name+'.png', fullPage:true, clip});
    console.log(name, JSON.stringify(clip));
  }
  await b.close();
})();
