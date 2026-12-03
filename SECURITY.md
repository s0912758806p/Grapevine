# Security Policy｜安全政策

## 回報漏洞

請**不要**在公開的 issue 或 Discussions 貼出漏洞細節或可重現的攻擊步驟。

請改用 GitHub 的私下回報：到這個 repo 的 **Security → Report a vulnerability**，
內容只有維護者看得到。請盡量附上：

- 受影響的網址或檔案
- 重現步驟，以及你預期和實際看到的結果
- 可能造成的影響（例如能讀到誰的資料、能冒用誰的身分）

我會盡快回覆，修好之後在 release notes 註明，並在你同意時致謝。

## 範圍

- 正式站 <https://grapevine-six-gr925.vercel.app/> 與 `main` 分支的程式碼
- 示範站 <https://grapevine-demo-two.vercel.app/> 只有範例資料，不會儲存任何內容；
  但同一份程式碼的漏洞一樣歡迎回報

不在範圍內：GitHub、Vercel 平台本身的問題（請回報給它們），以及阻斷服務（DoS）類型的測試。

## Reporting a vulnerability (English)

Please don't open a public issue. Use **Security → Report a vulnerability** on this repository
so only maintainers can see the report, and include the affected URL or file, steps to reproduce,
and the impact. Only the `main` branch and the production site are supported.

設計上的安全措施（密鑰只在伺服器端、最小權限、session 加密、安全標頭等）見 [README 的「安全」一節](./README.md#安全)。
