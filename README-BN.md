# FX AI Live Signals — প্রকাশ করার নির্দেশনা

এই সংস্করণটি আপনার আগের ZIP-এর UI-কে লাইভ মার্কেট ডেটা ও সার্ভার-সাইড Gemini বিশ্লেষণের সঙ্গে যুক্ত করে। এটি কোনো ব্রোকারে অর্ডার পাঠায় না।

## যা লাগবে
- Cloudflare account (Pages/Workers ব্যবহার করার জন্য)
- Twelve Data API key: https://twelvedata.com/
- Google Gemini API key: https://aistudio.google.com/app/apikey

## Cloudflare Pages-এ প্রকাশ
1. এই ZIP-টি extract করুন। `fx-ai-live` ফোল্ডারের ফাইলগুলো GitHub repository-তে upload করুন।
2. Cloudflare Dashboard → Workers & Pages → Create → Pages → Connect to Git বেছে repository connect করুন।
3. Framework preset: None; Build command ফাঁকা; Build output directory: `/` (repository root)। Deploy করুন।
4. Pages project → Settings → Variables and Secrets-এ দুটি secret যোগ করুন:
   - `TWELVE_DATA_API_KEY` = আপনার Twelve Data key
   - `GEMINI_API_KEY` = আপনার Gemini key
5. নতুন deployment দিন। আপনার `*.pages.dev` ঠিকানায় অ্যাপ খুলুন।

## গুরুত্বপূর্ণ
- API key কখনো HTML/JavaScript-এ বসাবেন না; শুধু Cloudflare secret হিসেবে রাখবেন।
- Twelve Data-এর free plan-এ request/credit সীমা ও delay থাকতে পারে। 60 সেকেন্ডে refresh হওয়া মানে exchange-level tick feed নয়।
- প্রথমে API key যোগ করার পর `/api/market?symbol=EUR%2FUSD&interval=15min` খুলে JSON ডেটা আসে কি না দেখুন। এরপর অ্যাপের AI signal button পরীক্ষা করুন।
- API key গোপন রাখুন; key প্রকাশ পেলে provider dashboard থেকে revoke/rotate করুন।
- AI output ভুল হতে পারে; BUY/SELL-কে নিশ্চয়তা মনে করবেন না।
