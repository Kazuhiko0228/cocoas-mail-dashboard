/* 先生のための手引き：shots.js で撮れない「画面の一部」の写真（2026-12-13 足した）。
   午睡チェック・与薬・保存の帯・保存済みの帯・ダウンロードの選択・写真販売。使い方は README */
const { chromium } = require(process.env.PLAYWRIGHT||'/Users/slimshady/cw-scrape/node_modules/playwright');
const OUT=process.env.OUT||'/tmp/manual-staff-png/';
require('fs').mkdirSync(OUT,{recursive:true});
(async () => {
  const b = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
  const pg = await b.newPage({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 2, locale:'ja-JP' });
  pg.on('dialog', d => d.accept()); pg.on('pageerror', e=>console.log('ERR',e.message));
  await pg.goto('http://localhost:8899/index.html?demo=1'); await pg.waitForTimeout(2500);
  await pg.getByText('本部 管理者').first().click(); await pg.waitForTimeout(800);
  const pw=pg.locator('input[type=password]:visible').first(); if(!process.env.DEMO_PW)throw new Error('DEMO_PW を入れてください（README）');await pw.fill(process.env.DEMO_PW); await pw.press('Enter');
  await pg.waitForTimeout(2500);
  await pg.addStyleTag({content:'*{scroll-behavior:auto!important;transition:none!important;animation:none!important}'});
  const hideFixed=()=>pg.evaluate(()=>{[].slice.call(document.querySelectorAll('body *')).forEach(function(e){var p=getComputedStyle(e).position;if(p==='fixed'&&!e.closest('header,.topbar,.hdr'))e.style.visibility='hidden';});});
  /* 文字を含む要素の「まとまり」（高さ120px以上の親）を撮る。maxH で下を切る */
  async function shotBlock(name,sel,text,maxH,pad){
    const r=await pg.evaluate(([sel,text,maxH,pad])=>{
      var el=[].slice.call(document.querySelectorAll(sel)).filter(function(e){return e.offsetParent&&(text.charAt(0)==='='?e.textContent.trim()===text.slice(1):e.textContent.indexOf(text)>=0);}).pop();
      if(!el)return null;
      var c=el;while(c.parentElement&&c.getBoundingClientRect().height<120)c=c.parentElement;
      c.scrollIntoView({block:'start'});window.scrollBy(0,-90);
      var q=c.getBoundingClientRect();return {x:Math.max(0,q.left-pad),y:Math.max(0,q.top-pad),width:q.width+pad*2,height:Math.min(q.height+pad*2,maxH)};
    },[sel,text,maxH,pad||8]);
    if(!r){console.log(name,'見つからない');return;}
    await pg.waitForTimeout(300);
    await pg.screenshot({path:OUT+name+'.png',clip:r});console.log(name,JSON.stringify(r));
  }
  /* 与薬は「設定 › 記録で使う項目」で入れた園だけ出るので、撮るときだけ入れる */
  await pg.evaluate(()=>{var p=stGet('recOn',{});p['sec:与薬']=true;stSet('recOn',p);});
  await pg.evaluate(()=>goRec('records','登園（出席）'));await pg.waitForTimeout(1800);await hideFixed();
  await shotBlock('gosui','h3','=午睡チェック',560);
  await shotBlock('yoyaku','h3,h4,.card-title,b,div','与薬の記録',420);
  /* 保存の帯：記録の上の1行と、その下を少し */
  await shotBlock('save','.lockbar.open','保存後の変更は',300,40);
  /* ダウンロードの選択 */
  await pg.evaluate(()=>{window.scrollTo(0,0);var b=document.getElementById('recDlBtn');if(b)b.click();});await pg.waitForTimeout(600);
  {const r=await pg.evaluate(()=>{var w=document.getElementById('recDlWrap');if(!w)return null;var q=w.getBoundingClientRect(),m=w.querySelector('[role=menu],.recdl-menu,ul,div:not(:first-child)');var b2=m?m.getBoundingClientRect():q;
    var x=Math.min(q.left,b2.left)-360,y=Math.max(0,q.top-60);return {x:Math.max(0,x),y:y,width:Math.max(q.right,b2.right)-Math.max(0,x)+30,height:Math.max(q.bottom,b2.bottom)-y+30};});
   if(r){await pg.screenshot({path:OUT+'recdl.png',clip:r});console.log('recdl',JSON.stringify(r));}}
  await pg.keyboard.press('Escape');await pg.evaluate(()=>document.body.click());await pg.waitForTimeout(300);
  /* 保存したあとの帯（園長・管理者には「修正を許可」が出る） */
  /* 中身が無いと保存できないので、天気を1つ選んでから保存する */
  await pg.evaluate(()=>{var s=[].slice.call(document.querySelectorAll('select')).filter(function(e){return e.offsetParent&&[].slice.call(e.options).some(function(o){return o.text.indexOf('晴')>=0;});})[0];if(s){s.selectedIndex=1;s.dispatchEvent(new Event('change',{bubbles:true}));}});await pg.waitForTimeout(500);
  await pg.evaluate(()=>{var b=document.querySelector('.lockbar.open [data-lkdo]');if(b)b.click();});await pg.waitForTimeout(1500);
  await shotBlock('saved','.lockbar.done','保存済み',300,40);
  /* 写真販売はサーバにつながった画面でないと出ないので、手元の試し用のサーバで別に撮る（README） */
  await b.close();
})();
