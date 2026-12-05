# Vercel本番の画像ストレージ

Worbitの新規画像アップロードは、`BLOB_READ_WRITE_TOKEN` またはVercel Blob接続で自動注入される `BLOB_STORE_ID` がある環境では、公開Vercel Blobへ保存されます。保存されるURLはBlobが返す絶対URLなので、画像表示時にVercel Functionや一時ファイルへ依存しません。

## Vercelでの設定

1. Vercelの対象プロジェクトを開き、**Storage**から**Create Storage → Blob**を選びます。
2. ストレージのアクセスを**Public**にして作成します。教材サムネイル、単語画像、背景画像など、ログイン後の画面で表示する画像URLをブラウザから直接読めるようにするためです。
3. ストレージを対象プロジェクトのProduction環境へ接続します。接続すると通常は`BLOB_STORE_ID`とVercelのOIDC認証情報が自動で利用されます。
4. SDKの明示的なトークン方式を使う場合は、Blobストアの接続設定でread-write tokenを追加し、次の環境変数をProductionに登録します。

```text
BLOB_READ_WRITE_TOKEN=<Vercel Blobのread-write token>
```

5. 環境変数を追加またはBlob接続を変更した後は、Vercelで再デプロイしてください。

## 既存画像について

既存DBに保存済みの`/manus-storage/...` URLは互換のため残しています。これらを表示するには、従来どおり次のManus Forge環境変数もVercelに残してください。

```text
BUILT_IN_FORGE_API_URL=<既存Manus Forge API URL>
BUILT_IN_FORGE_API_KEY=<既存Manus Forge API key>
```

新規アップロードはBlobの絶対URLになるため、Vercel Blob設定後に再アップロードした画像はForge設定がなくても表示できます。既存画像をBlobへ移す場合は、元のForgeオブジェクトを読み取れる環境で一度再アップロードし、DBのURLを新しいBlob URLへ更新する必要があります。秘密鍵やトークンはコードやGitへ保存しないでください。

## 実装上の注意

Vercel Functionsにはリクエスト本文サイズの制限があるため、大きな画像を扱う場合はクライアントアップロード方式へ移行してください。現在のアプリ側の既存バリデーションは維持しています。
