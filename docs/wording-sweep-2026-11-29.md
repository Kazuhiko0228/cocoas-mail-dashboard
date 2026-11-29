# AIっぽい言い回しの見直し（2026-11-29）

安田さん「開発の中にAIぽい書き方（静かに、、、など）が残っている。みている人がAIぽいなと思ってはいけない」（11/8・11/29 急ぎ）を受けた、画面・HP・SIの指示文の全体の見直し。
11/8 の一回目（cocoas-dashboard cf7c220・cocoas-api 5a4e886）の続き。

## 調べ方

- 両方のリポジトリで、画面に出る文字だけ（HTML の本文・属性、JS の文字列。コメントは除く）を取り出し、言い回しの一覧（静かに・寄り添う・シームレス・直感的・スマート・スムーズ・しっかり・きちんと・〜しましょう・〜を実現・〜をサポート・安心です・つながります・生まれます・未来・ヒント・！・絵文字・「AI」 など約150語）で当たりを出して、1件ずつ前後を読んで決めた。
- 対象：index / parent / admin / apply / sign / card / hp / lp / hq / tokushoho / terms / privacy / guide-start / manual-staff / manual-wa、cocoas-api/src（メール文・howto-*.json・SIの指示文・エラー文）。
- 英語の辞書（EN_DICT）の鍵は日本語そのものなので、同じ文字列をまとめて置き換え、鍵も一緒に直した。意味が変わった見出しなどは英語の値も直した（表の「英」）。

## cocoas-dashboard

| ファイル | 箇所数 | 前 | 後 |
|---|---|---|---|
| index.html | 1 | AIで作り直しますか？ | SIで作り直しますか？ |
| index.html | 1 | AIで書き直しますか？ | SIで書き直しますか？ |
| index.html | 2 | 保育のこと、園の記録、Miralink の使い方。気軽に聞いてください。 | 保育のこと、園の記録、Miralink の使い方を聞けます。 |
| index.html | 2 | 関わり方のヒントです。その子のペースに合わせて、園やご家庭と連携しながら。 | 関わり方の例です。その子のペースに合わせ、園と家庭で相談しながら進めてください。 |
| index.html（英） | 1 | Here are some tips for supporting children. Go at each child’s pace, working with the school and families. | Examples of how to support the child. Go at the child’s pace and agree on the approach between the school and the family. |
| index.html | 2 | あてはまるものが見つかりませんでした🙏 | あてはまるものが見つかりませんでした。 |
| index.html（英） | 1 | Nothing matching was found in the school’s procedures or Crisis Management Manual 🙏 | Nothing matching was found in the school’s procedures or Crisis Management Manual. |
| index.html | 2 | 」に関する危機管理マニュアルの該当箇所です👇 | 」に関する危機管理マニュアルの該当箇所です。 |
| index.html（英） | 1 | relevant sections of the Crisis Management Manual 👇 | relevant sections of the Crisis Management Manual. |
| index.html | 2 | 直したあとに、合計金額をもう一度確かめると安心です。 | 直したあとに、合計金額をもう一度確かめてください。 |
| index.html | 2 | 送る前に声に出して読み直すと安心です。 | 送る前に、声に出して読み直してください。 |
| index.html | 2 | 気づいた時点で園の管理担当の先生にお伝えください。早めにご連絡いただくと安心です。 | 気づいた時点で、すぐに園の管理担当の先生にお伝えください。 |
| index.html | 2 | 「記録者」のお名前も入れておくと安心です。 | 「記録者」のお名前も入れてください。 |
| index.html | 2 | 入力の途中でも、こまめに保存しておくと安心です。 | 入力の途中でも、こまめに保存してください。 |
| index.html | 2 | 全部を一度に書かず、途中でこまめに保存すると安心です | 全部を一度に書かず、途中でこまめに保存してください |
| index.html | 2 | 多い日は理由を確認しておくと安心です。 | 多い日は理由を確かめてください。 |
| index.html | 2 | 気づいたときにその日のうちに直しておくと安心です。 | 気づいたら、その日のうちに直してください。 |
| index.html | 2 | まず一人で試してから、全体に反映すると安心です。 | まず一人で試してから、全体に反映してください。 |
| index.html | 2 | 園で使う端末を決めておくと安心です。 | 園で使う端末を決めておいてください。 |
| hp.html | 1 | &lt;h2 class="hmin">私たちが&lt;br>目指す未来&lt;/h2> | &lt;h2 class="hmin">目指す&lt;br>こと&lt;/h2> |
| hp.html | 1 | &lt;h3>先生が、子どもと向き合える時間を。&lt;/h3> | &lt;h3>先生が子どもと関わる時間をふやす&lt;/h3> |
| hp.html | 1 | Miralink は、こうした仕事を一つずつ引き受け、先生にしかできない仕事に時間を回せる園をふやしていきます。 | Miralink がこうした仕事を引き受け、先生が保育に使える時間をふやします。 |
| hp.html | 1 | ICTは導入した。でも、先生の手は空いていますか。 | ICTを入れても、記録と書類は手作業のまま |
| parent.html | 2 | '与えるより、待つ' | '手を出す前に、10秒待つ' |
| parent.html（英） | 1 | 'Wait Rather Than Give' | 'Wait 10 Seconds Before Helping' |
| parent.html | 2 | 手を出したくなる場面こそ、10秒待つと自分で解決することがあります。 | すぐに手伝わずに10秒待つと、自分で解決できることがあります。 |
| parent.html | 2 | '成長は階段ではなく波' | 'できていたことが、できなくなる時期もある' |
| parent.html（英） | 1 | 'Growth Is a Wave, Not a Staircase' | 'Skills Can Come and Go for a While' |
| parent.html | 2 | '寝つきは、寝る前1時間で決まる' | '寝つきは、寝る前1時間の過ごし方で変わる' |
| parent.html（英） | 1 | 'Falling Asleep: It Comes Down to the Hour Before Bed' | 'Falling Asleep: The Hour Before Bed Matters' |
| parent.html | 2 | 完食できた経験のほうが、次につながります。 | 量を減らして食べきれた経験を重ねると、次も食べやすくなります。 |
| parent.html（英） | 1 | The experience of clearing their plate is what carries over to the next meal. | Smaller portions they can finish make the next meal easier. |
| parent.html | 2 | 豆や水を器から器へ。集中する時間が生まれます。 | 豆や水を器から器へうつします。手先を使い、集中して取り組めます。 |
| parent.html（英） | 1 | Pour beans or water from one container to another. It creates a moment of focus. | Pour beans or water from one container to another. It uses the hands and helps them focus. |
| parent.html | 2 | 服のボタンで練習。自分でできた実感につながります。 | 服のボタンで練習します。自分でできたという経験になります。 |
| parent.html | 2 | オクラやレンコンの切り口で。食べ物への興味につながります。 | オクラやレンコンの切り口でスタンプします。食べ物に興味を持つきっかけになります。 |
| parent.html（英） | 1 | Use the cut ends of okra or lotus root. It sparks interest in food. | Stamp with the cut ends of okra or lotus root. It gets them interested in food. |
| parent.html | 2 | 水を少しずつ。かたくなったり、とろけたりする不思議を味わいます。 | 水を少しずつ足します。かたくなったり、とろけたりする変化を楽しめます。 |
| parent.html（英） | 1 | Enjoy the wonder of it turning hard, then runny. | They can enjoy how it turns hard, then runny. |
| parent.html | 2 | 結果ではなく、やってみたことを言葉にすると次の挑戦につながります。 | 結果より、やってみたことを言葉にして伝えると、次もやってみようとします。 |
| parent.html（英） | 1 | Putting into words what they tried—not the result—leads to the next challenge. | Praise what they tried rather than the result, and they will want to try again. |

## cocoas-api

| ファイル | 箇所数 | 前 | 後 |
|---|---|---|---|
| src/ai.js | 4 |   '・ふつうの業務の言葉で、事実を短く書きます。「〜しましょう」「〜を実現します」「スムーズに」「安心して」のような宣伝や励ましの言い回し、たとえ話、感嘆符、絵文字は使いません。', ⏎  |   PLAIN_RULE, ⏎  |
| src/ai.js | 1 | /* ── 指示文 ─────────────────────────── */ ⏎ const SYSTEM = [ | /* ── 指示文 ─────────────────────────── */ ⏎ /* ★AIが書いたように読める言い回しを使わせない1行。計画・相談・会話・運営SIで同じものを使う ⏎    （2026-11-08 に足し、2026-11-29 の全体の言い回しの見直しで「静かに」「寄り添う」などを足した） */ ⏎ … |
| src/ai.js | 1 |   '・長さは400字ほどまで。箇条書きを使ってかまいません。', ⏎   /* ★AIが書いたように読める言い回しを避ける（2026-11-08 安田さん「みている人がAIぽいなと思ってはいけない」） */ ⏎   PLAIN_RULE, ⏎  |   '・長さは400字ほどまで。箇条書きを使ってかまいません。', ⏎   /* ★AIが書いたように読める言い回しを避ける（2026-11-08 安田さん「みている人がAIぽいなと思ってはいけない」） */ ⏎   PLAIN_RULE, ⏎   SI_NAME_RULE, ⏎  |
| src/ai.js | 1 |   '・長さは質問に合わせます（ふつうは300〜600字）。箇条書きを使ってかまいません。', ⏎   /* ★AIが書いたように読める言い回しを避ける（2026-11-08 安田さん「みている人がAIぽいなと思ってはいけない」） */ ⏎   PLAIN_RULE, ⏎  |   '・長さは質問に合わせます（ふつうは300〜600字）。箇条書きを使ってかまいません。', ⏎   /* ★AIが書いたように読める言い回しを避ける（2026-11-08 安田さん「みている人がAIぽいなと思ってはいけない」） */ ⏎   PLAIN_RULE, ⏎   SI_NAME_RULE, ⏎  |
| src/ai.js | 1 |   '・日本語で、前置きを書かずに答えから書きます。ふつうは200〜500字。', ⏎   /* ★AIが書いたように読める言い回しを避ける（2026-11-08 安田さん「みている人がAIぽいなと思ってはいけない」） */ ⏎   PLAIN_RULE, ⏎  |   '・日本語で、前置きを書かずに答えから書きます。ふつうは200〜500字。', ⏎   /* ★AIが書いたように読める言い回しを避ける（2026-11-08 安田さん「みている人がAIぽいなと思ってはいけない」） */ ⏎   PLAIN_RULE, ⏎   SI_NAME_RULE, ⏎  |
| src/memodraft.js | 1 |   '・ふつうの業務の言葉で、事実を短く書きます。「〜しましょう」「〜を実現します」「スムーズに」「安心して」のような宣伝や励ましの言い回し、たとえ話、感嘆符、絵文字は使いません。', |   '・ふつうの業務の言葉で、事実を短く書きます。「〜しましょう」「〜を実現します」「〜をサポートします」「スムーズに」「安心して」のような宣伝や励ましの言い回し、「静かに見守る」「そっと寄り添う」のような飾った言い方やたとえ話、意味のない「しっかり」「きちんと」、同じことの言い換えの重ね、感嘆符、絵文字は使いま… |
| src/recvoice.js | 1 |   '・ふつうの業務の言葉で書きます。宣伝や励ましの言い回し、たとえ話、感嘆符、絵文字は使いません', |   '・ふつうの業務の言葉で書きます。宣伝や励ましの言い回し、「静かに見守る」「そっと寄り添う」のような飾った言い方やたとえ話、意味のない「しっかり」「きちんと」、感嘆符、絵文字は使いません', |
| src/mfile.js | 1 |   '・日本語で、ていねいに、前置きなしで2〜4文。宣伝や励ましの言い回し、絵文字、感嘆符は使いません。', |   '・日本語で、ていねいに、前置きなしで2〜4文。宣伝や励ましの言い回し、「安心して」「スムーズに」のような飾った言い方、絵文字、感嘆符は使いません。', |

## わざと直さなかったもの（理由）

- **「保育と家庭を、未来でつなぐ」**（ロゴの添え書き・hp.html の title と大見出し）：たとえを使った言い方だが、ブランドの合い言葉なので、ここでは変えなかった。変えるなら安田さん・Remiさんのご判断で。
- **hp.html「人にしかできない仕事を、Miralink が支える」**：営業資料の考え方（安田さんの文）。11/29 の新しいHPは文章が仮なので、本文が決まるときに一緒に見直す。
- **体験・入園の案内メールのひな形**（index.html の〔学校名〕入りのもの。「！」「😊」「お気軽に」「いかがでしょうか」）：園が実際に使っていた文をもとにしたひな形で、人が書いた文として読める。園ごとに直せる。
- **お知らせのひな形**（「しっかり引き継ぎ」「大切なお知らせ」「ぜひ応援に」など）：保護者向けのふつうの言い方の範囲。
- **保育の中身の言葉**（「安心して過ごす」「静かに休む」「心地よさ」「寄り添ってもらいながら」「味わう」など）：保育所保育指針・児童票・危機管理マニュアル・ねらいの文として正しい使い方（たとえではない）。
- **規約・プライバシーポリシー・契約書**：「生成AI」「汎用AIモデル」「AIの学習」「AIサービス提供者」は法的な意味が変わるので AI のまま（2026-10-08 の決め）。ほかにAIっぽい言い回しは見当たらなかった。
- **保護者アプリの見本の口コミ・イベント**（「受付中！」「ぜひご覧ください」など）：見本のデータで、保護者の書いた文の見本。
- **画面の絵文字**（記録の種類のしるし、未来WAのメニューのしるし、はじめの準備の終わりの 🎉）：文の飾りではなく、しるしとして使っている。直したのは SI の答えの文末の 🙏 と 👇 だけ。
- **ログに出る「AI」**（docflow・setup の console 出力、migrations の説明）：画面やメールには出ない。
- **SIの指示文の「やわらかく」「あたたかく自然な文」**（クラスのおたより・日々のまとめ）：安田さんの 9/27 のご指示どおり。代わりに、すべての指示文に飾った言い方を使わない1行を足した。

## SI の指示文

- ai.js：計画・相談・会話・運営SIで同じ1行（`PLAIN_RULE`）を使うようにし、「〜をサポートします」「シームレスに」「直感的に」「静かに見守る」「そっと寄り添う」、意味のない「しっかり」「きちんと」、言い換えの重ねを足した。相談・会話・運営SIには「自分のことは SI と書き、AI とは書かない」を足した（`SI_NAME_RULE`）。
- memodraft.js・recvoice.js・mfile.js：同じ考えで1行を広げた。
- メール文（契約書の締結・カード登録・未来WAの招待・パスワードの再設定・入園のお手続き・お問い合わせ）は、すでにふつうの業務の文だったので直していない。

## 確かめたこと

- `node tools/lint.js index.html parent.html admin.html apply.html sign.html card.html`：問題なし
- `node tools/smoke.js`：画面・記録・タブ すべて開けた（管理者・一般とも）
- cocoas-api `npm test`：exit 0
