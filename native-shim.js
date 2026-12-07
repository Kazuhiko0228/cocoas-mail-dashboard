/* ══════════════════════════════════════════════════
   アプリ（iPhone・iPad・Android）で開いたときだけ働く橋渡し（2026-12-06）

   Miralink と未来WA は、アプリの中でもこのサイトをそのまま開いている。
   ただ、アプリの中の画面（WebView）では、ブラウザなら動く次のことが動かない。
     ・印刷（window.print・印刷用の別窓）
     ・ファイルの保存（<a download>・blob の URL）
     ・別窓で開く（window.open）
     ・Bluetooth の体温計（navigator.bluetooth。Safari にはそもそも無い）
     ・共有（navigator.share。Android の WebView には無い）
     ・Android の「戻る」ボタン（何もしないとアプリごと閉じる）
     ・声を文字にする・読み上げ（声で記録する。webkitSpeechRecognition は名前だけで動かず、speechSynthesis は無い）
     ・スマホの通知（ログインしたら端末を園のサーバに登録する・通知を押したらそのタブを開く）
     ・リンクからアプリが開いたとき（登録の QR・招待メールのリンクを、そのままアプリで開く）
   これらを、アプリの機能（Capacitor のプラグイン）につなぎ替える。
   画面側のコードは書き換えない。ブラウザで開いたときは、ここは何もしない。
   ES5 で書く（古い端末でも読み込みで止まらないように）。
   ══════════════════════════════════════════════════ */
(function(){
  var C=window.Capacitor;
  if(!C||typeof C.isNativePlatform!=='function'||!C.isNativePlatform())return;
  var P=C.Plugins||{};
  var PF=(typeof C.getPlatform==='function')?C.getPlatform():'native';
  window.MIRA_APP={platform:PF,version:'1'};
  try{document.documentElement.classList.add('in-app','in-app-'+PF);}catch(e){}

  function say(m){try{if(typeof aiToast==='function'){aiToast(m);return;}}catch(e){} try{alert(m);}catch(e){}}
  function abs(u){try{return new URL(u,location.href).href;}catch(e){return String(u||'');}}
  function isCancel(e){return /cancel|abort|dismiss/i.test(String(e&&(e.message||e)||''));}

  /* ── ファイル：blob・data の URL を取り出して、端末に保存→共有の画面を出す ── */
  function fetchBlob(u){return fetch(u).then(function(r){return r.blob();});}
  function blobB64(b){
    return new Promise(function(res,rej){
      var r=new FileReader();
      r.onload=function(){var s=String(r.result||'');res(s.slice(s.indexOf(',')+1));};
      r.onerror=function(){rej(r.error);};
      r.readAsDataURL(b);
    });
  }
  function blobDataUrl(b){
    return new Promise(function(res,rej){var r=new FileReader();r.onload=function(){res(String(r.result||''));};r.onerror=function(){rej(r.error);};r.readAsDataURL(b);});
  }
  var EXT={'application/pdf':'pdf','text/csv':'csv','image/png':'png','image/jpeg':'jpg','image/webp':'webp','text/calendar':'ics','text/html':'html','text/plain':'txt','application/json':'json',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet':'xlsx','application/zip':'zip'};
  function safeName(n,type){
    n=String(n||'').replace(/[\\\/:*?"<>|\r\n]+/g,'_').trim();
    if(!n){var d=new Date();n='file-'+d.getFullYear()+('0'+(d.getMonth()+1)).slice(-2)+('0'+d.getDate()).slice(-2)+'-'+('0'+d.getHours()).slice(-2)+('0'+d.getMinutes()).slice(-2);}
    if(!/\.[A-Za-z0-9]{2,5}$/.test(n)){var t=String(type||'').split(';')[0];if(EXT[t])n+='.'+EXT[t];}
    return n;
  }
  function saveAndShare(blob,name){
    if(!P.Filesystem||!P.Share){say('この端末では保存できません。');return Promise.resolve();}
    var fn=safeName(name,blob&&blob.type);
    return blobB64(blob).then(function(d){
      return P.Filesystem.writeFile({path:fn,data:d,directory:'CACHE'});
    }).then(function(r){
      return P.Share.share({title:fn,files:[r.uri]});
    }).catch(function(e){if(!isCancel(e))say('保存できませんでした：'+(e&&e.message||e));});
  }
  function shareUrlAsFile(u,name){return fetchBlob(u).then(function(b){return saveAndShare(b,name);}).catch(function(e){say('保存できませんでした：'+(e&&e.message||e));});}

  /* ── 別窓：ほかのサイトはアプリの中のブラウザで開く ── */
  function openUrl(u,name){
    u=String(u||'');
    if(!u||u==='about:blank')return;
    if(/^(blob|data):/i.test(u))return shareUrlAsFile(u,name);
    u=abs(u);
    if(/^(tel|mailto|sms):/i.test(u)){location.href=u;return;}
    if(P.Browser)return P.Browser.open({url:u}).catch(function(){location.href=u;});
    location.href=u;
  }

  /* ── 印刷 ── */
  function inlineBlobImages(html){
    /* 印刷用の別の画面からは、この画面の blob の URL が読めないことがあるので、data の URL に置き換えておく */
    var re=/(["'])(blob:[^"']+)\1/g,m,list=[],seen={};
    while((m=re.exec(html))){if(!seen[m[2]]){seen[m[2]]=1;list.push(m[2]);}}
    if(!list.length)return Promise.resolve(html);
    return Promise.all(list.map(function(u){
      return fetchBlob(u).then(blobDataUrl).then(function(d){return [u,d];}).catch(function(){return [u,u];});
    })).then(function(pairs){
      pairs.forEach(function(p){html=html.split(p[0]).join(p[1]);});
      return html;
    });
  }
  function printHtml(html,title){
    if(!P.MiraNative){say('この端末では印刷できません。');return;}
    /* 別窓の中で print() を呼ぶ台本は、アプリの印刷では要らない（二重に印刷の画面が出ないように外す） */
    html=String(html||'').replace(/window\.print\(\)/g,'0');
    inlineBlobImages(html).then(function(h){
      return P.MiraNative.printHtml({html:h,baseUrl:location.href,title:title||document.title||''});
    }).catch(function(e){if(!isCancel(e))say('印刷できませんでした：'+(e&&e.message||e));});
  }
  window.print=function(){
    if(!P.MiraNative){say('この端末では印刷できません。');return;}
    P.MiraNative.printPage({title:document.title||''}).catch(function(e){if(!isCancel(e))say('印刷できませんでした：'+(e&&e.message||e));});
  };

  /* 印刷用・表示用の別窓のかわり。document.write で書かれた中身を、閉じた（または print した）ときに印刷へ回す */
  function fakeWindow(){
    var buf=[],done=false,loc={};
    function flush(){
      if(done)return;var h=buf.join('');if(!h)return;done=true;
      var t='';try{var m=/<title>([^<]*)<\/title>/i.exec(h);if(m)t=m[1];}catch(e){}
      printHtml(h,t);
    }
    var w={
      closed:false,opener:window,
      focus:function(){},blur:function(){},
      close:function(){w.closed=true;},
      print:function(){flush();},
      addEventListener:function(){},removeEventListener:function(){},
      document:{
        open:function(){buf=[];done=false;},
        write:function(){for(var i=0;i<arguments.length;i++)buf.push(String(arguments[i]));},
        writeln:function(){for(var i=0;i<arguments.length;i++)buf.push(String(arguments[i])+'\n');},
        close:function(){setTimeout(flush,0);},
        title:''
      },
      location:loc
    };
    try{
      Object.defineProperty(loc,'href',{get:function(){return 'about:blank';},set:function(v){openUrl(v);}});
      loc.assign=function(v){openUrl(v);};loc.replace=function(v){openUrl(v);};
    }catch(e){}
    return w;
  }
  window.open=function(u){
    u=(u==null)?'':String(u);
    if(u&&u!=='about:blank'){openUrl(u);return fakeWindow();}
    return fakeWindow();
  };

  /* ── <a download>・blob のリンク・別窓のリンク ── */
  function anchorHandled(a){
    var href=a.getAttribute('href')||'';if(!href||href.charAt(0)==='#')return false;
    var full=a.href||href;
    if(a.hasAttribute('download')||/^(blob|data):/i.test(full)){shareUrlAsFile(full,a.getAttribute('download')||'');return true;}
    if(a.target==='_blank'&&/^https?:/i.test(full)){openUrl(full);return true;}
    return false;
  }
  var _aClick=HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click=function(){
    if(anchorHandled(this))return;
    return _aClick.apply(this,arguments);
  };
  document.addEventListener('click',function(e){
    var a=e.target&&e.target.closest?e.target.closest('a[href]'):null;
    if(!a||e.defaultPrevented)return;
    if(anchorHandled(a)){e.preventDefault();e.stopPropagation();}
  },true);

  /* ── 共有 ── */
  if(P.Share){
    var _nshare=navigator.share;
    var shareFn=function(d){
      d=d||{};
      if(d.files&&d.files.length){
        return Promise.all(Array.prototype.map.call(d.files,function(f){
          return blobB64(f).then(function(b){return P.Filesystem.writeFile({path:safeName(f.name,f.type),data:b,directory:'CACHE'});}).then(function(r){return r.uri;});
        })).then(function(uris){return P.Share.share({title:d.title||'',text:d.text||'',url:d.url||undefined,files:uris});});
      }
      return P.Share.share({title:d.title||'',text:d.text||'',url:d.url||undefined});
    };
    try{Object.defineProperty(navigator,'share',{value:shareFn,configurable:true,writable:true});
      Object.defineProperty(navigator,'canShare',{value:function(){return true;},configurable:true,writable:true});}catch(e){}
    void _nshare;
  }

  /* ── Bluetooth（体温計）。navigator.bluetooth と同じ形で、アプリの Bluetooth を使う ── */
  if(P.BluetoothLe&&typeof EventTarget==='function'){
    var BL=P.BluetoothLe,inited=null;
    var u128=function(x){
      if(typeof x==='number'){var h=x.toString(16);while(h.length<8)h='0'+h;return h+'-0000-1000-8000-00805f9b34fb';}
      x=String(x).toLowerCase();
      if(/^[0-9a-f]{4}$/.test(x))return '0000'+x+'-0000-1000-8000-00805f9b34fb';
      if(/^[0-9a-f]{8}$/.test(x))return x+'-0000-1000-8000-00805f9b34fb';
      return x;
    };
    var hexDV=function(hex){
      var a=[],s=String(hex||'').replace(/[^0-9a-fA-F]/g,'');
      for(var i=0;i+1<s.length;i+=2)a.push(parseInt(s.substr(i,2),16));
      return new DataView(new Uint8Array(a).buffer);
    };
    var toHex=function(buf){
      var u=buf instanceof DataView?new Uint8Array(buf.buffer,buf.byteOffset,buf.byteLength):new Uint8Array(buf.buffer||buf);
      var o=[];for(var i=0;i<u.length;i++)o.push(('0'+u[i].toString(16)).slice(-2));return o.join(' ');
    };
    var init=function(){return inited||(inited=BL.initialize({androidNeverForLocation:true}).catch(function(e){inited=null;throw e;}));};
    var makeDevice=function(d){
      var id=d.deviceId,dev=new EventTarget(),subs=[];
      dev.id=id;dev.name=d.name||'';
      var gatt={device:dev,connected:false};
      gatt.connect=function(){
        return BL.addListener('disconnected|'+id,function(){
          if(!gatt.connected)return;
          gatt.connected=false;
          try{dev.dispatchEvent(new Event('gattserverdisconnected'));}catch(e){}
        }).then(function(h){subs.push(h);return BL.connect({deviceId:id});})
          .then(function(){gatt.connected=true;return gatt;});
      };
      gatt.disconnect=function(){
        gatt.connected=false;
        subs.forEach(function(h){try{h.remove();}catch(e){}});subs=[];
        BL.disconnect({deviceId:id}).catch(function(){});
      };
      gatt.getPrimaryService=function(s){
        var su=u128(s);
        return Promise.resolve({uuid:su,device:dev,isPrimary:true,
          getCharacteristic:function(c){return Promise.resolve(makeChar(id,su,u128(c),subs));}});
      };
      dev.gatt=gatt;
      return dev;
    };
    var makeChar=function(id,su,cu,subs){
      var ch=new EventTarget();
      ch.uuid=cu;ch.value=null;
      var opt={deviceId:id,service:su,characteristic:cu};
      ch.startNotifications=function(){
        return BL.addListener('notification|'+id+'|'+su+'|'+cu,function(ev){
          ch.value=hexDV(ev&&ev.value);
          try{ch.dispatchEvent(new Event('characteristicvaluechanged'));}catch(e){}
        }).then(function(h){subs.push(h);return BL.startNotifications(opt);}).then(function(){return ch;});
      };
      ch.stopNotifications=function(){return BL.stopNotifications(opt).then(function(){return ch;});};
      ch.readValue=function(){return BL.read(opt).then(function(r){ch.value=hexDV(r&&r.value);return ch.value;});};
      ch.writeValue=ch.writeValueWithResponse=function(b){return BL.write({deviceId:id,service:su,characteristic:cu,value:toHex(b)});};
      ch.writeValueWithoutResponse=function(b){return BL.writeWithoutResponse({deviceId:id,service:su,characteristic:cu,value:toHex(b)});};
      return ch;
    };
    /* ★ただ代入すると、ブラウザがもともと持っている navigator.bluetooth（読み取り専用）に負けて、黙って無視される。
       そのまま本物が呼ばれていた。defineProperty で上書きする */
    var BT={
      getAvailability:function(){return init().then(function(){return BL.isEnabled();}).then(function(r){return !!(r&&r.value);}).catch(function(){return false;});},
      requestDevice:function(o){
        o=o||{};
        var sv=[],name,prefix;
        (o.filters||[]).forEach(function(f){
          (f.services||[]).forEach(function(s){sv.push(u128(s));});
          if(f.name)name=f.name;if(f.namePrefix)prefix=f.namePrefix;
        });
        var q={services:sv,optionalServices:(o.optionalServices||[]).map(u128)};
        if(name)q.name=name;if(prefix)q.namePrefix=prefix;
        return init().then(function(){return BL.requestDevice(q);}).then(makeDevice);
      }
    };
    try{Object.defineProperty(navigator,'bluetooth',{value:BT,configurable:true,writable:true});}catch(e){try{navigator.bluetooth=BT;}catch(e2){}}
  }

  /* ── 声を文字にする・読み上げる（声で記録する・話して文案を作る。2026-12-06）──
     アプリの中の画面では、webkitSpeechRecognition は名前だけあって動かず（押しても何も起きない）、
     speechSynthesis（読み上げ）は仕組みごと無い。どちらも、ブラウザと同じ形のものをアプリの部品で作って差し替える。
     画面側（aiVoiceRecStart・aiVoiceSay）は1行も変えずに済む。
     ・Android：話し終えて黙ると、端末が聞くのをやめて確定した文を返す。そのたびに終わり（onend）を出す
       ★途中の文（話しながら出る文字）も取る形にすると、聞き取れなかったときの知らせが部品の中で捨てられ、
       終わりが来ないまま「聞いています…」で止まる。確実に終わりが来るほうを選んだ（途中の文字は出ない）
     ・iPhone・iPad：止めるまで聞き続け、話しながら文字が出る。止めたら、最後の文を確定にして終わりを出す */
  var SRP=P.SpeechRecognition,TTS=P.TextToSpeech;
  if(SRP){
    var srErr=function(m){
      m=String(m||'');
      if(/permission|denied|not authorized|Missing/i.test(m))return 'not-allowed';
      if(/No speech|No match|didn't understand|no speech detected/i.test(m))return 'no-speech';
      return 'network';
    };
    var SR=function(){this.lang='ja-JP';this.interimResults=false;this.continuous=false;this.maxAlternatives=1;
      this.onresult=null;this.onerror=null;this.onend=null;this.onstart=null;this._on=false;this._hs=[];this._last='';};
    SR.prototype._emit=function(txt,fin){
      if(!this.onresult)return;
      var r=[{transcript:txt,confidence:1}];r.isFinal=!!fin;
      var list=[r];
      try{this.onresult({results:list,resultIndex:0});}catch(e){}
    };
    SR.prototype._finish=function(err){
      if(!this._on)return;
      this._on=false;
      var me=this;
      this._hs.forEach(function(h){try{h.remove();}catch(e){}});this._hs=[];
      if(err&&me.onerror){try{me.onerror({error:err});}catch(e){}}
      if(me.onend){try{me.onend({});}catch(e){}}
    };
    SR.prototype.start=function(){
      if(this._on)throw new Error('already started');
      var me=this;me._on=true;me._last='';me._aborted=false;
      var lang=me.lang||'ja-JP';
      var perm=SRP.requestPermissions?SRP.requestPermissions():Promise.resolve({speechRecognition:'granted'});
      perm.then(function(p){
        if(p&&p.speechRecognition&&p.speechRecognition!=='granted'){me._finish('not-allowed');return;}
        if(!me._on)return;
        if(me.onstart){try{me.onstart({});}catch(e){}}
        if(PF==='ios'){
          /* 話しながら文字が届く。止められた（stopped）ら、少し待って最後の文を確定にする */
          var h1=SRP.addListener('partialResults',function(d){
            if(!me._on||me._aborted)return;
            var t=(d&&d.matches&&d.matches[0])||'';me._last=t;me._emit(t,false);
          });
          var h2=SRP.addListener('listeningState',function(d){
            if(!d||d.status!=='stopped')return;
            setTimeout(function(){if(!me._on)return;if(!me._aborted&&me._last)me._emit(me._last,true);me._finish(me._aborted?'aborted':null);},600);
          });
          Promise.all([h1,h2]).then(function(hs){me._hs=hs;if(!me._on)hs.forEach(function(h){try{h.remove();}catch(e){}});});
          SRP.start({language:lang,maxResults:1,popup:false,partialResults:true}).catch(function(e){me._finish(srErr(e&&e.message));});
        }else{
          SRP.start({language:lang,maxResults:1,popup:false,partialResults:false}).then(function(r){
            if(!me._on)return;
            var t=(r&&r.matches&&r.matches[0])||'';
            if(me._aborted){me._finish('aborted');return;}
            if(t){me._emit(t,true);me._finish(null);}else me._finish('no-speech');
          },function(e){
            if(!me._on)return;
            var c=me._aborted?'aborted':srErr(e&&e.message);
            /* ★端末の聞き取りが混んでいると、すぐ失敗が返る。画面は止めるまで聞き直すので、間を置かないと空回りする */
            if(c==='network')setTimeout(function(){me._finish(c);},800);else me._finish(c);
          });
        }
      },function(){me._finish('not-allowed');});
    };
    SR.prototype.stop=function(){try{SRP.stop();}catch(e){}};
    SR.prototype.abort=function(){this._aborted=true;try{SRP.stop();}catch(e){}var me=this;setTimeout(function(){me._finish('aborted');},1500);};
    try{Object.defineProperty(window,'SpeechRecognition',{value:SR,configurable:true,writable:true});
      Object.defineProperty(window,'webkitSpeechRecognition',{value:SR,configurable:true,writable:true});}catch(e){window.SpeechRecognition=window.webkitSpeechRecognition=SR;}
  }
  if(TTS){
    var UT=function(t){this.text=String(t==null?'':t);this.lang='ja-JP';this.rate=1;this.pitch=1;this.volume=1;this.onend=null;this.onerror=null;this.onstart=null;};
    var cur=null;
    var SS={speaking:false,pending:false,paused:false,
      getVoices:function(){return [];},
      speak:function(u){
        cur=u;SS.speaking=true;
        if(u.onstart){try{u.onstart({});}catch(e){}}
        TTS.speak({text:u.text,lang:u.lang||'ja-JP',rate:Math.max(0.1,Math.min(2,Number(u.rate)||1)),pitch:Number(u.pitch)||1,volume:Number(u.volume)||1})
          .then(function(){if(cur===u){cur=null;SS.speaking=false;}if(u.onend){try{u.onend({});}catch(e){}}},
                function(e){if(cur===u){cur=null;SS.speaking=false;}if(u.onerror){try{u.onerror({error:String(e&&e.message||e)});}catch(x){}}});
      },
      cancel:function(){cur=null;SS.speaking=false;try{TTS.stop();}catch(e){}},
      pause:function(){},resume:function(){}};
    try{Object.defineProperty(window,'speechSynthesis',{value:SS,configurable:true,writable:true});
      Object.defineProperty(window,'SpeechSynthesisUtterance',{value:UT,configurable:true,writable:true});}catch(e){window.speechSynthesis=SS;window.SpeechSynthesisUtterance=UT;}
  }

  /* ── Android の「戻る」ボタン（2026-12-06）──
     ★何もしないと、開いている画面（QR の読み取りなど）があってもアプリごと閉じていた。
     次の順にする。
       1. いちばん上に開いている画面（画面いっぱいに重なっているもの）があれば、その「閉じる」「×」「キャンセル」を押す。
          ボタンが見つからなければ、背景を押したことにする（背景を押すと閉じる画面が多い）。
          それでも閉じない画面（ログインの画面など）のときは、裏に下げる（閉じるのと違って書きかけは消えない）
       2. 無ければ、ひとつ前の画面に戻る
       3. ホームにいるときは、アプリを閉じずに裏に下げる（もう一度開くと同じ画面から） */

  /* ── スマホの通知（2026-12-07）──
     ログインしているあいだ、この端末の印（token）を園のサーバに登録する（cocoas-api の src/push.js）。
     ・未来WA（保護者）は WAPI、Miralink（職員）は API のログインを見る。画面のコードは書き換えない
     ・★通知の許可を聞くのは、ログインしたあとだけ（ログインの前に聞くと、何の通知か分からず断られる）
     ・★運営の代理で開いた Miralink（px:on）では登録しない（運営の端末に園の通知が届かないように）
     ・ログアウトしたら（ログインの札が消えたら）、サーバから印を消す
     ・★Firebase の設定が無い Android のアプリで登録を呼ぶと、アプリごと落ちる（2026-12-07 エミュレータで実測）。
       アプリの MiraNative.pushReady が ready:true を返すときだけ登録する（その口が無い古いアプリでも登録しない）
     ・サーバも鍵が無いあいだは送らない */
  var PN=P.PushNotifications,MN=P.MiraNative;
  if(PN&&MN&&typeof MN.pushReady==='function'){
    var pushCtx=function(){
      try{
        if(typeof WAPI!=='undefined'&&WAPI&&WAPI.token)return WAPI.token()?{base:WAPI.base(),tok:WAPI.token(),path:'/push/parent/device'}:{base:WAPI.base(),tok:''};
        if(typeof API!=='undefined'&&API&&API.token){
          if(sessionStorage.getItem('px:on')==='1')return {base:API.base(),tok:''};
          return API.token()?{base:API.base(),tok:API.token(),path:'/push/staff/device'}:{base:API.base(),tok:''};
        }
      }catch(e){}
      return null;
    };
    var LS_DEV='mira_push_dev';
    var devTok=function(){try{return localStorage.getItem(LS_DEV)||'';}catch(e){return '';}};
    var sentFor='',asking=false,lastCtx=null;
    var post=function(base,path,tok,body){
      var h={'Content-Type':'application/json'};if(tok)h.Authorization='Bearer '+tok;
      return fetch(base+path,{method:'POST',headers:h,body:JSON.stringify(body)});
    };
    var send=function(c){
      var d=devTok();if(!d||!c||!c.tok||!c.base)return;
      var key=c.path+'|'+c.tok+'|'+d;if(key===sentFor)return;
      sentFor=key;
      post(c.base,c.path,c.tok,{token:d,platform:PF}).then(function(r){if(!r.ok&&r.status!==403)sentFor='';},function(){sentFor='';});
    };
    PN.addListener('registration',function(t){
      try{localStorage.setItem(LS_DEV,String(t&&t.value||''));}catch(e){}
      sentFor='';send(pushCtx());
    });
    PN.addListener('registrationError',function(e){try{console.warn('[通知] 端末の登録に失敗しました',e&&e.error);}catch(x){}});
    /* 通知を押したとき：未来WA は、そのタブ（おたより・れんらく）で開き直す */
    PN.addListener('pushNotificationActionPerformed',function(a){
      try{
        var t=a&&a.notification&&a.notification.data&&a.notification.data.tab;
        if(t&&/^(home|renraku|renrakucho|news|feature|me)$/.test(t)&&typeof WAPI!=='undefined'){
          location.href=location.pathname+'?tab='+encodeURIComponent(t);
        }
      }catch(e){}
    });
    var tick=function(){
      var c=pushCtx();if(!c)return;
      /* ログアウトした：サーバから印を消す（札が無くても消せる口） */
      if(lastCtx&&lastCtx.tok&&!c.tok&&devTok()&&lastCtx.base){post(lastCtx.base,'/push/device/remove','',{token:devTok()}).catch(function(){});sentFor='';}
      lastCtx=c;
      if(!c.tok)return;
      if(devTok()){send(c);return;}
      if(asking)return;
      asking=true;
      MN.pushReady().then(function(r){
        if(!r||r.ready!==true)throw new Error('このアプリは通知の設定がまだです');
        return PN.checkPermissions();
      }).then(function(p){
        if(p&&p.receive==='granted')return p;
        if(p&&p.receive==='denied')return p;
        return PN.requestPermissions();
      }).then(function(p){
        if(p&&p.receive==='granted')return PN.register();
      }).catch(function(e){try{console.warn('[通知] 使えません',e&&(e.message||e));}catch(x){}});
    };
    setTimeout(tick,1500);
    setInterval(tick,5000);
  }

  var APP=P.App;
  /* ── リンクからアプリが開いたとき（2026-12-07）──
     登録の QR・招待メール・リマインドのリンク（https://mirai-wa.com/?join=… など）をアプリが受け取ったら、
     そのページを開く（画面側が ?join= ?invite= ?tab= を読む）。同じサイトのリンクだけ。
     立ち上げのリンクは1回だけ開く（画面が URL から印を消すので、開き直しが続かないように） */
  if(APP){
    var openLink=function(u){
      try{var x=new URL(String(u||''));if(x.protocol!=='https:'||x.host!==location.host||x.href===location.href)return;location.href=x.href;}catch(e){}
    };
    APP.addListener('appUrlOpen',function(d){openLink(d&&d.url);});
    if(typeof APP.getLaunchUrl==='function'){
      APP.getLaunchUrl().then(function(d){
        var u=d&&d.url;if(!u)return;
        try{if(sessionStorage.getItem('mira_launch_url')===u)return;sessionStorage.setItem('mira_launch_url',u);}catch(e){}
        openLink(u);
      }).catch(function(){});
    }
  }
  if(APP&&PF==='android'){
    var vis=function(e){
      if(!e||!e.getBoundingClientRect)return false;
      var r=e.getBoundingClientRect();if(r.width<2||r.height<2)return false;
      var cs=getComputedStyle(e);return cs.visibility!=='hidden'&&cs.display!=='none'&&Number(cs.opacity)>0.05;
    };
    var topLayer=function(){
      var W=window.innerWidth,H=window.innerHeight,best=null,bz=-1e9,all=document.body.getElementsByTagName('*'),i,e,cs,r,z;
      for(i=0;i<all.length;i++){
        e=all[i];cs=getComputedStyle(e);
        if(cs.position!=='fixed'||cs.display==='none'||cs.visibility==='hidden'||Number(cs.opacity)<=0.05)continue;
        r=e.getBoundingClientRect();
        if(r.width<W*0.6||r.height<H*0.6)continue;
        z=parseInt(cs.zIndex,10);if(isNaN(z))z=0;
        if(z>=bz){bz=z;best=e;}
      }
      return best;
    };
    var CLOSE_RX=/^(?:×|✕|✖|x|X)$|閉じる|キャンセル|^戻る|^やめる|^Close|^Cancel|^Back/;
    var findClose=function(L){
      var q=L.querySelectorAll('[data-close],[aria-label*="閉じる"],[aria-label*="Close"],[title="閉じる"],.modal-close,.close,.x,button,a,[role="button"]'),i,b,t,hit=null;
      for(i=0;i<q.length;i++){
        b=q[i];if(!vis(b)||b.disabled)continue;
        t=String(b.getAttribute('aria-label')||b.textContent||'').replace(/\s+/g,'');
        if(b.matches('[data-close],[aria-label*="閉じる"],[aria-label*="Close"],[title="閉じる"],.modal-close,.close')||(t.length<=12&&CLOSE_RX.test(t))){hit=b;break;}
      }
      return hit;
    };
    var atHome=function(){var h=String(location.hash||'').replace(/^#/,'');return h===''||h==='home';};
    APP.addListener('backButton',function(d){
      var L=topLayer();
      if(L){
        var b=findClose(L);
        if(b){b.click();return;}
        try{L.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true}));}catch(e){}
        /* 閉じなかった（ログインの画面のように、閉じるものではない）ときは、裏に下げる。書きかけは消えない */
        setTimeout(function(){if(document.body.contains(L)&&vis(L)){try{APP.minimizeApp();}catch(e){}}},350);
        return;
      }
      if(d&&d.canGoBack&&!atHome()){history.back();return;}
      try{APP.minimizeApp();}catch(e){}
    });
  }
})();
