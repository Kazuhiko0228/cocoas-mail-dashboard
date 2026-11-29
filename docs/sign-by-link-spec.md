# ログインせずに契約を締結する（メールのリンク）実装仕様

出どころ：安田さん 2026-11-29「ログインをしなくても締結ができるように。流れはクラウドサインの締結の流れをなぞるイメージ」と、同日の決定4点。

## 決定4点
1. **本人確認はメールのリンクだけ**（クラウドサインの既定と同じ）。確認コード（OTP）は求めない。リンクを開いて読み、同意すれば締結。
2. **書類ごとに送るときは、今までどおり1書類につき1通のメール・1つのリンク**。それに加えて、運営画面の「契約書を送る」に **「一斉送付」ボタン** を足す。押すと、その園のその送り先あての未同意の書類（送った・未確認／開いた）をまとめて **1通のメール・1つのリンク** で送る。リンク先では、書類を1つずつ順に読んで同意していく（1つ同意すると次の書類へ）。
3. **締結したら、締結済みの PDF（本文＋同意の証跡のページ）を添えたメールを送る**。宛先は 同意した人のアドレス（リンクの送り先）＋運営の宛先（MAIL_TO）＋ vista.remi2026@gmail.com。1書類が締結するたびに1通（その書類の PDF）。
4. **リンクの期限は14日**。切れたら運営が「送り直す」または「一斉送付」で新しいリンクを送る（古いリンクは使えなくする）。

## 変えないこと
- Miralink にログインしての同意（今の仕組み・`?agree=`・設定 › 契約）は残す。どちらで同意しても同じ記録になる。
- 送った書類の中身・指紋・締結済みPDFは書き換えられない（トリガ）。同意の記録は追記のみ。
- 重要な条件の確認（AGREE_KINDS の checks）・権限の確認・氏名と役職・最後まで表示・表示中の版が最新、は**リンクの同意でもすべて求める**（確認コードだけを外す）。
- 「電子署名」と名乗らない。画面・メール・PDF には「同意と証跡」と書く。

## サーバ（cocoas-api）
### 表
`contract_links`（新規・migrations の末尾）
```
id BIGSERIAL PK, tenant_id BIGINT NOT NULL REFERENCES tenants(id),
token_hash TEXT NOT NULL UNIQUE,        -- sha256。札そのものは持たない
email TEXT NOT NULL,                    -- 送り先
doc_ids BIGINT[] NOT NULL,              -- このリンクで同意できる書類（1つ＝書類ごと、複数＝一斉送付）
kind TEXT NOT NULL,                     -- 'single' | 'bundle'
expires_at TIMESTAMPTZ NOT NULL,        -- 作った時刻＋14日
revoked_at TIMESTAMPTZ, created_by BIGINT, created_by_name TEXT, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
last_opened_at TIMESTAMPTZ
```
- 同じ書類に新しいリンクを作ったら、その書類を含む古いリンクは `revoked_at`（「送り直す」と「一斉送付」の両方）。
- 札は 32バイトの乱数を base64url。URL は `https://miralink.mirai-wa.com/sign.html?t=<札>`（`LOGIN_URL` と同じ置き場の `sign.html`）。

### 送る（運営）
- `create`（今の「送る」「送り直す」）：書類を作ったあと、送り先があれば **single のリンクを作り、そのリンクのメール**を送る（今の「ログインして開く」メールの代わり）。メールの本文は「書類を開く：<リンク>（14日まで有効・ログインは要りません）」。ログインして同意する道もある旨を1行。署名は今の MAIL_SIGN。
- 新しい口 `POST /admin/tenants/:id/contracts/send-all`（一斉送付）body `{ email }`：その園の `status IN ('sent','viewed')`（最新版のみ・superseded は除く）で、送り先がその email の書類（email 未指定なら各書類の notify_email が同じもの、無ければ 400）をまとめて **bundle のリンク**を作り、1通のメールを送る。本文に書類の名前を並べる。返り値 `{ ok, link:{id,expiresAt,docs:[{id,title}]}, mailed }`。書類が無ければ 400 `code:'none'`。書ける人は今の「送る」と同じ線（WRITE_RULES）。`admin_log` に残る。
- 運営の一覧（listForTenant）に、各書類の「有効なリンクの期限」（`linkExpiresAt`）と「最後に開かれた」（`linkOpenedAt`）を足す。

### 署名ページの口（ログインなし・`/sign`）
すべて札で引く。札が無い・期限切れ・取り消し済みは **404** `{error:'このリンクは使えません。運営にお問い合わせください。', code:'link'}`（期限切れは code:'expired' で文も「期限が切れています」）。回数の上限（1分30回など）を付ける。園の縛り（tenant_id）は札の行から。
- `GET /sign/:token` → `{ school:{name}, email, expiresAt, docs:[{ id, kind, title, version, status, body（今の schoolGet と同じ形・社内の注記は除く）, checks:[{key,text}]（AGREE_KINDS）, consent:{version,text}, signedAt?, pdf?:true }] }`。初めて開いたら書類の status を `viewed` にし、`last_opened_at` を入れる。
- `POST /sign/:token/docs/:docId/accept` body `{ signerName, signerTitle, authorityOk:true, checks:[key...], docHash, viewedToEnd:true }`：今の `accept` と同じ確かめ（最新版か・checks 全部・権限・氏名役職・最後まで表示）を通し、`contract_acceptances` に1行（`user_id NULL`・`login_id ''`・`otp_method 'メールのリンク'`・`email_verified_at`＝今（リンクを受け取ったアドレスで開いた、という意味で入れる）・ip・ua）。書類を `signed` にして締結済みPDFを作る（今の buildPdf を使う。証跡のページに「本人確認：メールのリンク（送り先 ○○）」と出す）。そのあと **PDF つきのお知らせメール**（決定3）。返り値 `{ ok, doc:{...status:'signed'}, next: 次の未同意の書類の id | null }`。
- `GET /sign/:token/docs/:docId/pdf` → 締結済みPDF（このリンクに入っている書類だけ・締結済みだけ）。
- 利用契約書（またはモニター）と覚書がそろったら、今と同じく導入の「契約書と覚書」が自動で済になること（今の accept の後処理をそのまま通す）。

### メール
- `mail.js` の `send` に `attachments:[{ filename, content(base64) }]` を足す（Resend は attachments を受ける。log のときは添付の名前だけ書く）。
- 締結のお知らせ：件名「【Miralink】<書類名>を締結しました」。本文は園名・書類名・版・締結日時・同意した人の氏名と役職・「締結済みの書類（同意と証跡）を添付しています」。

## 画面（cocoas-dashboard）
### sign.html（新規・公開・ES5・ログインなし）
- `?t=<札>`。`GET /sign/:token` を読み、**書類を1つずつ**出す（一斉送付なら「全3通のうち1通目」のように）。
- 1書類の流れ：本文を全部表示（最後までスクロールしないと次に進めない）→ 重要な条件のチェック（AGREE_KINDS の文を1つずつ）→「この契約を結ぶ権限があります」→ 氏名・役職（例：園長・理事長）→「同意して締結する」。
- 締結したら「締結しました」と PDF を開くボタン、次の書類があれば「次の書類へ」。全部済んだら「すべての書類の締結が終わりました。締結済みの書類はメールでもお送りしています。」。
- すでに締結済みの書類は「締結済み（日時）」と PDF だけを出す。期限切れ・使えないリンクは、その旨と問い合わせ先（vista.remi2026@gmail.com）。
- 見た目は Miralink（青紫 #5128C8・M PLUS Rounded 1c）。スマホで読みやすく（390px で横にはみ出さない）。英語は不要（契約は日本語のみ）。
- 文言は「同意と証跡」。「電子署名」と書かない。AIっぽい言い回しをしない。
- ?api= で手元の API に向けられる（apply.html と同じ作り。既定は本番）。

### admin.html（運営）
- 園の詳細の「契約書を送る」の枠に **「一斉送付」ボタン**（例：「未同意の書類をまとめて送る（1通のメール）」）。押すと確認（送り先・書類の数・14日）→ `send-all` → 「◯通をまとめて送りました（14日まで）」。
- 各書類の行に「リンクの期限」「最後に開かれた」を小さく出す。
- 送り先の欄の説明を「お知らせ・締結のリンク・締結済みの書類がここに届きます。ログインは要りません。」に。
- 「ログイン情報を渡す」の文（apCredText）の契約書の行は、「契約書はメールのリンクから、ログインせずに同意できます」に合わせる。

### index.html（園）
- 変えない（ログインして同意する道は残す）。

## テスト（cocoas-api）
- 札が無い・違う・期限切れ・取り消し済み → 404。よその園の書類の id をつけても通らない。
- single：1書類だけ同意できる。bundle：入っている書類だけ、順に同意できる。リンクに無い書類は 404。
- 同意の確かめ（checks 欠け・権限なし・氏名なし・古い版）は断る。
- 同意で `contract_acceptances` に `otp_method='メールのリンク'` の1行・書類が signed・PDF ができる・締結メールに添付がある・宛先に vista.remi2026@gmail.com。
- 送り直す／一斉送付で古いリンクが使えなくなる。
- 利用契約書＋覚書の締結で導入の手順が自動で済。
- ログインしての同意（今のテスト）は今までどおり通る。
