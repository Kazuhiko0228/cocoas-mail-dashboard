/* ══════════════════════════════════════════════════
   アプリ（iPhone・iPad・Android）で開いたときだけ働く橋渡し（2026-12-06）

   Miralink と未来WA は、アプリの中でもこのサイトをそのまま開いている。
   ただ、アプリの中の画面（WebView）では、ブラウザなら動く次のことが動かない。
     ・印刷（window.print・印刷用の別窓）
     ・ファイルの保存（<a download>・blob の URL）
     ・別窓で開く（window.open）
     ・Bluetooth の体温計（navigator.bluetooth。Safari にはそもそも無い）
     ・共有（navigator.share。Android の WebView には無い）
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
})();
