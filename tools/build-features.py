"""HP の「機能紹介」の VIEW MORE で開くページ（features.html）を、hp.html から作る。
2026-12-07 安田さんのご指示：機能紹介は別のページに。画面の写真と「うれしいポイント」を左右交互に並べ、
左右からすっと入ってくる動き・見たい機能へすぐ飛べる目次をつける。
hp.html の見た目（head の style）・ヘッダー・フッターをそのまま使うので、hp.html を直したらこれを流し直す。
文章は下の FEATURES を直す（文言は安田さんが選ぶまで「案」）。
使い方：python3 tools/build-features.py
"""
import os, re, html
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
hp = open(os.path.join(D, 'hp.html'), encoding='utf-8').read()

head = hp[:hp.index('<body>')]
head = re.sub(r'<title>.*?</title>', '<title>機能紹介｜Miralink ／ 未来WA</title>', head, count=1, flags=re.S)
header = hp[hp.index('<header>'):hp.index('</header>') + len('</header>')]
header = header.replace('href="#top"', 'href="hp.html"').replace('href="#', 'href="hp.html#')
footer = hp[hp.index('<footer'):hp.index('</footer>') + len('</footer>')]

# id・目次の名前・見出し・リード・PC画面・スマホ画面（なければ None）・オプションか・うれしいポイント
FEATURES = [
  ('rec', '毎日の記録', '毎日の記録',
   '出席簿・午睡・健康チェック・安全点検・保育日誌を、その日のうちに一度の入力で残せます。',
   'f-rec.jpg', 'f-wa-renrakucho.jpg', False, [
     ('話すだけで、記録になる', '散歩・プール・日誌・安全点検などは、話した内容がそのまま記録の欄に入ります。手が離せない時間でも書き残せます。'),
     ('一度入れたら、ほかの書類にもつながる', '出席簿や健康チェックに入れた内容は、日誌や監査の書類の元としてそのまま使われます。同じことを二度書きません。'),
     ('園の書式に合わせて、項目を足せる', '記録の項目は園ごとに足せます。いまの紙の様式に近い形のまま始められます。'),
   ]),
  ('cast', '連絡・配信', '連絡・配信と未来WA',
   'お知らせ・連絡帳・個別のメッセージを、保護者のスマホに届けます。',
   'f-cast.jpg', 'f-wa-news.jpg', False, [
     ('クラスを選んで、まとめて届ける', 'お知らせやおたよりは、クラスや学年を選んで一度に配信。日時を決めておけば、その時間に届きます。'),
     ('連絡帳が、園とおうちを行き来する', '保護者が朝におうちの様子を書き、先生が返事をする。やりとりは保護者アプリ「未来WA」にまとまります。'),
     ('欠席の連絡は、出席簿に入る', '保護者が未来WAから送った欠席・遅刻の連絡は、園の出席簿に自動で入ります。電話の書き写しがいりません。'),
   ]),
  ('si', 'Miralink SI', 'Miralink SI',
   '指導計画の下書きや記録のまとめを手伝い、使い方の質問にも答えます。',
   'f-si.jpg', None, False, [
     ('指導計画の下書きを、いっしょに', '年間・月案・週案・日案の下書きを、園のねらいやクラスの様子に合わせて出します。先生は選んで、直すだけです。'),
     ('記録をまとめる', 'たまった記録から、子どもの様子の要点をまとめます。もとになった記録もいっしょに示します。'),
     ('困ったら、画面の中で聞ける', '「この画面はどう使うの？」と聞けば、その場で答えます。マニュアルを探しに行く必要はありません。'),
   ]),
  ('touen', '登降園・カード払い', '登降園・保育料のカード払い',
   'ご家庭のQRで登園・降園。保育料はカードで園の口座に入ります。',
   'f-touen.jpg', 'f-wa-home.jpg', False, [
     ('QRをかざすだけで、登園・降園', '1家庭に1つのQRコード。園の入口の端末にかざすと、1回目は登園、2回目は降園として出席簿に入ります。'),
     ('園に合う方法を選べる', 'QRコードのほか、未来WAのボタンで知らせる方法も選べます。両方を使うこともできます。'),
     ('保育料は、期日にカードから', '保育料は期日にカードから引き落とされ、園の口座に入ります。入金の確認や払い忘れの連絡が減ります。'),
   ]),
  ('file', 'Miralink File', 'Miralink File',
   '書類の原本と赤文字の記入例を、保護者がいつでも見て印刷できます。',
   'f-file2.jpg', 'f-wa-file.jpg', True, [
     ('原本と記入例を、セットで', '入園の書類などを、原本と赤文字の記入例の組で公開できます。「どこに何を書けばいいですか」の問い合わせが減ります。'),
     ('保護者は、いつでも見て印刷', '公開した書類は、保護者が未来WAからいつでも見て、印刷できます。'),
     ('紙の書類のデータ化から', 'いまの紙の書類をデータにするところから、ご相談いただけます。'),
   ]),
  ('audit', '監査書類', '監査書類の自動整備',
   '自治体の監査で求められる書類を、毎日の記録から整えます。',
   'f-audit.jpg', None, True, [
     ('毎日の記録が、監査の書類になる', '自治体の監査で求められる書類を、ふだんの記録から整えます。監査の前に1年分を探し回らずに済みます。'),
     ('出すものと時期が、一覧でわかる', '提出書類ナビで、毎年の報告・事前の提出・当日の確認に分けて、何を用意すればいいかが見られます。'),
     ('紙で保管している書類は、チェックだけ', '紙のまま保管している書類は、そろっているかをチェックするだけで記録に残せます。'),
   ]),
  ('rev', '売上・支出管理', '売上・支出管理',
   '請求・入金・経費を一つにまとめ、園の収支を月ごとに確かめられます。',
   'f-rev.jpg', None, True, [
     ('請求書づくりから、入金の確認まで', '園児ごとの請求書を作り、入金されたかどうかまで同じ画面で確かめられます。'),
     ('経費の精算も、いっしょに', '立て替えた経費や支払いも、同じところに記録できます。'),
     ('月ごとの売上が、表でわかる', '保育料・写真・ストアなどの売上を、月ごとの表で見られます。'),
   ]),
  ('photo', '写真販売', '写真販売',
   '行事の写真を未来WAで販売し、売上は園の口座に入ります。',
   'f-photo.jpg', 'f-wa-photo.jpg', False, [
     ('写真は、未来WAで選んで買える', '行事の写真を公開すると、保護者がスマホで選んで購入できます。'),
     ('売上は、園の口座へ', '写真の売上は園の口座に入ります。現金の受け渡しや集計がいりません。'),
   ]),
]

def esc(s):
    return html.escape(s, quote=True)

CHK = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.5"/><path d="M7.5 12.3l3 3 6-6.3"/></svg>'

nav = ''.join('<a href="#f-%s">%s</a>' % (fid, esc(short)) for fid, short, *_ in FEATURES)

blocks = []
for i, (fid, short, title, lead, pcimg, phimg, opt, points) in enumerate(FEATURES):
    rev = ' rev' if i % 2 else ''
    if pcimg.startswith('c-'):
        vis = '<div class="ph-photo"><img src="img/hp/%s" alt="" loading="lazy"></div>' % pcimg
    else:
        vis = ('<div class="lap"><div class="scr"><img src="img/hp/%s" alt="%sの画面" loading="lazy"></div><div class="base"></div></div>' % (pcimg, esc(title)))
        if phimg:
            vis += '<div class="phone"><div class="scr"><img src="img/hp/%s" alt="未来WAの画面" loading="lazy"></div></div>' % phimg
    pts = ''.join('<li>%s<div><h4>%s</h4><p>%s</p></div></li>' % (CHK, esc(h), esc(p)) for h, p in points)
    optb = '<span class="op">オプション</span>' if opt else ''
    blocks.append(
        '<section class="ft%s" id="f-%s">\n'
        '  <div class="wrap ftin">\n'
        '    <div class="vis%s">%s</div>\n'
        '    <div class="txt">\n'
        '      <div class="lab">%02d / %02d</div>\n'
        '      <h2 class="hmin">%s%s</h2>\n'
        '      <p class="lead">%s</p>\n'
        '      <p class="kp">うれしいポイント</p>\n'
        '      <ul class="chk">%s</ul>\n'
        '    </div>\n'
        '  </div>\n'
        '</section>' % (rev, fid, ' solo' if not phimg else '', vis, i + 1, len(FEATURES), esc(title), optb, esc(lead), pts))

STYLE = '''<style>
.ftop{padding-bottom:6px}.ftop h1{font-size:34px;margin-top:6px}.ftop .lead0{color:var(--gray);max-width:640px;margin:14px 0 0}
.fnav{position:sticky;top:var(--hdr,64px);z-index:15;background:var(--ground);border-bottom:1px solid rgba(81,40,200,.12)}
.fnav .wrap{display:flex;gap:8px;overflow-x:auto;padding-block:12px;scrollbar-width:none}.fnav .wrap::-webkit-scrollbar{display:none}
.fnav a{flex:0 0 auto;padding:7px 16px;border-radius:999px;border:1px solid rgba(81,40,200,.25);color:var(--brand);font-size:13px;line-height:1.4;white-space:nowrap;transition:background .2s,color .2s}
.fnav a:hover{background:rgba(81,40,200,.08)}.fnav a.on{background:var(--brand);color:#fff;border-color:var(--brand)}
.fnav a:focus-visible{outline:2px solid var(--brand);outline-offset:2px}
.ft{padding-block:84px;scroll-margin-top:calc(var(--hdr,64px) + 60px);overflow:hidden}
.ft+.ft{border-top:1px solid rgba(81,40,200,.08)}
.ftin{display:grid;grid-template-columns:1.3fr 1fr;gap:48px;align-items:center}
.ft.rev .vis{order:2}
.vis{position:relative;padding:0 0 46px 0}.vis.solo{padding-bottom:0}
.lap{position:relative;width:92%}
.lap .scr{background:#1d1b22;border-radius:14px 14px 0 0;padding:10px 10px 12px;box-shadow:0 18px 40px rgba(40,20,90,.14)}
.lap .scr img{display:block;width:100%;aspect-ratio:16/10;object-fit:cover;object-position:top left;border-radius:4px;background:#fff}
.lap .base{height:14px;margin:0 -5%;background:linear-gradient(#e4e1ea,#c9c5d2);border-radius:0 0 12px 12px;position:relative}
.lap .base:before{content:"";position:absolute;left:42%;right:42%;top:0;height:5px;background:#b7b2c2;border-radius:0 0 6px 6px}
.phone{position:absolute;right:0;bottom:0;width:30%;background:#1d1b22;border-radius:26px;padding:8px;box-shadow:0 18px 40px rgba(40,20,90,.22)}
.phone .scr{border-radius:19px;overflow:hidden;background:#fff}
.phone img{display:block;width:100%;aspect-ratio:9/18;object-fit:cover;object-position:top}
.ft.rev .lap{margin-left:auto}.ft.rev .phone{right:auto;left:0}
.ph-photo img{display:block;width:100%;aspect-ratio:3/2;object-fit:cover;border-radius:22px}
.txt h2{font-size:26px;margin:8px 0 10px;display:flex;flex-wrap:wrap;align-items:center;gap:6px 12px}
.txt .op{font:600 12px/1 var(--f-sans);letter-spacing:.06em;color:var(--brand);border:1px solid currentColor;border-radius:999px;padding:5px 10px}
.txt .lead{color:var(--gray);margin:0 0 24px}
.kp{font-size:13px;font-weight:700;color:var(--brand);letter-spacing:.1em;margin:0 0 8px}
.chk{list-style:none;margin:0;padding:0;display:grid;gap:18px}
.chk li{display:grid;grid-template-columns:24px 1fr;gap:12px;align-items:start}
.chk svg{width:24px;height:24px;margin-top:3px;fill:none;stroke:var(--brand);stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.chk h4{margin:0;font-size:17px;line-height:1.6}
.chk p{margin:4px 0 0;color:var(--gray);font-size:15px;line-height:1.85}
.fcta{text-align:center;padding-block:90px}.fcta h2{font-size:26px}.fcta p{color:var(--gray)}
.fcta .vbtns{justify-content:center;margin-top:22px}
/* 左右からすっと入る。JS が動くときだけ隠しておく（動かない環境では最初から見える） */
.anim .ft .vis,.anim .ft .txt{opacity:0;transition:opacity .7s ease,transform .8s cubic-bezier(.2,.7,.2,1)}
.anim .ft .vis{transform:translateX(-90px)}.anim .ft .txt{transform:translateX(90px);transition-delay:.12s}
.anim .ft.rev .vis{transform:translateX(90px)}.anim .ft.rev .txt{transform:translateX(-90px)}
.anim .ft .phone{transition:transform .9s cubic-bezier(.2,.7,.2,1) .25s;transform:translateY(40px)}
.anim .ft.in .vis,.anim .ft.in .txt{opacity:1;transform:none}.anim .ft.in .phone{transform:none}
@media (prefers-reduced-motion:reduce){.anim .ft .vis,.anim .ft .txt,.anim .ft .phone{opacity:1!important;transform:none!important;transition:none!important}}
@media (max-width:860px){
  .ftin{grid-template-columns:1fr;gap:30px}.ft.rev .vis{order:0}.ft{padding-block:56px}
  .ftop h1{font-size:28px}.txt h2{font-size:22px}
  .anim .ft .vis,.anim .ft.rev .vis{transform:translateX(-50px)}.anim .ft .txt,.anim .ft.rev .txt{transform:translateX(50px)}
}
</style>'''

SCRIPT = '''<script>
(function(){
  var hd=document.querySelector('header');
  function setH(){ if(hd) document.documentElement.style.setProperty('--hdr', hd.offsetHeight+'px'); }
  setH(); window.addEventListener('resize', setH);
  var secs=document.querySelectorAll('.ft'), links=document.querySelectorAll('.fnav a'), i;
  var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(!('IntersectionObserver' in window)) return;
  if(!reduce){
    document.documentElement.className+=' anim';
    var io=new IntersectionObserver(function(es){ for(var k=0;k<es.length;k++){ if(es[k].isIntersecting){ es[k].target.className+=' in'; io.unobserve(es[k].target); } } },{rootMargin:'0px 0px -12% 0px'});
    for(i=0;i<secs.length;i++) io.observe(secs[i]);
  }
  /* いま見ている機能を目次で光らせ、目次の中でも見える位置へ寄せる */
  var spy=new IntersectionObserver(function(es){
    for(var k=0;k<es.length;k++){ if(!es[k].isIntersecting) continue;
      var id=es[k].target.id;
      for(var j=0;j<links.length;j++){
        var on=links[j].getAttribute('href')==='#'+id;
        links[j].className=on?'on':'';
        if(on&&links[j].parentNode.scrollTo){ var p=links[j].parentNode; p.scrollTo({left:links[j].offsetLeft-p.clientWidth/2+links[j].offsetWidth/2,behavior:'smooth'}); }
      }
    }
  },{rootMargin:'-45% 0px -50% 0px'});
  for(i=0;i<secs.length;i++) spy.observe(secs[i]);
})();
</script>'''

BODY = '''  <section class="sec ftop">
    <div class="wrap">
      <a class="vback" href="hp.html#service">← トップにもどる</a>
      <div class="lab">service</div>
      <h1 class="hmin">機能紹介</h1>
      <p class="lead0">園のやり方に合わせて、必要な機能だけを組み合わせて使えます。見たい機能を、下から選んでください。</p>
    </div>
  </section>
  <nav class="fnav" aria-label="機能の目次"><div class="wrap">%s</div></nav>
%s
  <section class="fcta">
    <div class="wrap">
      <h2 class="hmin">まずは、園のお困りごとを聞かせてください。</h2>
      <p>いまの記録のやり方や、使っているシステムからの切り替えもご相談ください。</p>
      <div class="vbtns"><a class="pill" href="hp.html#contact">資料請求・お問い合わせ<span class="a">→</span></a></div>
    </div>
  </section>
''' % (nav, '\n'.join(blocks))

out = head.replace('</head>', STYLE + '\n</head>') + '<body>\n\n' + header + '\n\n<main id="top" class="features">\n' + BODY + '\n</main>\n\n' + footer + '\n' + SCRIPT + '\n</body>\n</html>\n'
open(os.path.join(D, 'features.html'), 'w', encoding='utf-8').write(out)
print('features.html を作りました')
