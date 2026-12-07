"""HP の「私たちが目指す未来」の VIEW MORE で開くページ（vision.html）を、hp.html から作る。
2026-12-07 安田さんのご指示：「保育現場とICT化」と「our approach」は、トップから外して別のページに出す。
hp.html の見た目（head の style）・ヘッダー・フッターをそのまま使うので、hp.html を直したらこれを流し直す。
本文（保育現場とICT化・our approach）は、このファイルの BODY を直す。
使い方：python3 tools/build-vision.py
"""
import os, re
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
hp = open(os.path.join(D, 'hp.html'), encoding='utf-8').read()

head = hp[:hp.index('<body>')]
head = re.sub(r'<title>.*?</title>', '<title>私たちが目指す未来｜Miralink ／ 未来WA</title>', head, count=1, flags=re.S)
header = hp[hp.index('<header>'):hp.index('</header>') + len('</header>')]
# ページの中への飛び先は、トップのページへ向ける
header = header.replace('href="#top"', 'href="hp.html"').replace('href="#', 'href="hp.html#')
footer = hp[hp.index('<footer'):hp.index('</footer>') + len('</footer>')]

BODY = open(os.path.join(D, 'tools', 'vision-body.html'), encoding='utf-8').read()

out = head + '<body>\n\n' + header + '\n\n<main id="top" class="vision">\n' + BODY + '\n</main>\n\n' + footer + '\n</body>\n</html>\n'
open(os.path.join(D, 'vision.html'), 'w', encoding='utf-8').write(out)
print('vision.html を作りました')
