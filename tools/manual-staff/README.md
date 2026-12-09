# 先生のための手引き（manual-staff.html）の写真と PDF

画面を変えた回に、写真を撮り直して PDF を作り直します。画面は `python3 -m http.server 8899`（このリポジトリの直下で）。

## 1. 写真を撮る

`DEMO_PW` はデモの園の「本部 管理者」のパスワード（index.html のデモの種）です。

```bash
OUT=/tmp/manual-staff-png/ DEMO_PW=… node tools/manual-staff/shots.js
```

1枚だけ撮り直すときは、名前を並べます（例：`node tools/manual-staff/shots.js home,dm`）。

PNG を JPG（幅1400・品質80）にして `img/staff/` に置きます。

```bash
python3 -c "import glob,os;from PIL import Image;[ (lambda im:(im.resize((1400,round(im.height*1400/im.width))) if im.width>1400 else im).save('img/staff/'+os.path.basename(f)[:-4]+'.jpg',quality=80,optimize=True,progressive=True))(Image.open(f).convert('RGB')) for f in glob.glob('/tmp/manual-staff-png/*.png')]"
```

- 登園・退園の全画面（kiosk）は、サーバにつながっていないデモでも開けるように、撮るときだけ `API.online` を true にしています（記録はしません）
- 毎日記録の安全点検・保育日誌・検食簿・身体測定は、「話して記録する」の枠を閉じてから撮ります（どれも同じ画面に見えるため）

## 2. PDF を作る

```bash
node tools/manual-staff/pdf.js ~/Downloads/Miralink_先生のための手引き_2026年12月版.pdf
```

- **PDF はこのリポジトリに入れません**（公開されているため）
- できたら `pdftoppm -r 60 -png` で全ページを画像にして、はみ出し・白紙のページが無いか見ます
- 目次のページ番号は手で入れています（`data-pg`）。ページが動いたら、`pdftotext -f N -l N` で各ページの見出しを見て直します
