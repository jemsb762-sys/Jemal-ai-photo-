JEMAL AI PHOTO — REPLICATE AI VERSION

WHAT IS INCLUDED
- Responsive website and installable PWA (Home Screen on iPhone/Android)
- Real Replicate AI backend at /api/enhance (Vercel serverless function)
- AI Auto Enhance / Upscale / Sharpen / Noise Reduction via nightmareai/real-esrgan
- AI Colorize via piddnad/ddcolor
- AI Old Photo Restoration via flux-kontext-apps/restore-image
- AI Background Removal via cjwbw/rembg
- Before/after comparison, download, history thumbnails, dark/light theme
- App icons and PWA manifest

IMPORTANT
The Replicate API token is read only by the server from the environment variable REPLICATE_API_TOKEN. Never put it in index.html, Settings, a public GitHub repository, or any client-side JavaScript. This ZIP contains no API token. AI features will return a configuration error until you add your own token in Vercel.

GET A REPLICATE API TOKEN
1. Open https://replicate.com/ and create/sign in to your account.
2. Open https://replicate.com/account/api-tokens
3. Create or copy an API token. It starts with r8_. Treat it like a password.
4. Do not send the token in chat or paste it into the website.

DEPLOY ON VERCEL
1. Extract this ZIP on your computer. The folder to deploy is jemal-ai-photo.
2. Push the contents of this folder to the GitHub repository connected to your Vercel project, replacing the old app files. The api/ folder, package.json and vercel.json must be at the project root (next to index.html).
3. Open Vercel Dashboard -> your project -> Settings -> Environment Variables.
4. Add a variable named REPLICATE_API_TOKEN and paste your token as its value. Select Production (and Preview/Development if needed), then Save.
5. Open Deployments and redeploy the latest deployment. Vercel installs the dependencies from package.json.
6. Open your deployed site and try Auto Enhance with a photo. If it says AI service is not configured, check that the variable is named exactly REPLICATE_API_TOKEN and redeploy.

IF YOUR SITE IS NOT CONNECTED TO GITHUB
Import the extracted jemal-ai-photo folder as a new Vercel project, or deploy it using Vercel CLI from inside that folder. Do not upload only index.html: the api/ folder and package.json are required.

AI FEATURES / MODEL ROUTING
- enhance, upscale, sharpen, denoise -> nightmareai/real-esrgan
- colorize -> piddnad/ddcolor
- restore -> flux-kontext-apps/restore-image
- background -> cjwbw/rembg
- grayscale -> local browser filter

COST AND EXPECTATIONS
Replicate model runs are not necessarily free. Check each model's current pricing and your Replicate account billing before using it. Processing time and output quality depend on the source photo and model. AI may reconstruct or alter small facial details; compare the result before downloading. The restore-image model is a generative restoration tool and may change details. The Real-ESRGAN model is intended for upscaling and image cleanup, not physical scratch repair.

MODEL REFERENCES
https://replicate.com/nightmareai/real-esrgan
https://replicate.com/piddnad/ddcolor
https://replicate.com/flux-kontext-apps/restore-image
https://replicate.com/cjwbw/rembg

IPHONE HOME SCREEN
After the updated website is deployed, open it in Safari -> Share -> Add to Home Screen -> Add. The existing Home Screen shortcut may need to be removed and re-added after deployment if it continues showing the cached old version.

TROUBLESHOOTING
- 503 / AI service is not configured: add REPLICATE_API_TOKEN in Vercel and redeploy.
- 401 from Replicate: token is wrong, disabled, or not valid for this account. Create a new token and update the environment variable.
- 402 / billing error: check Replicate billing/credits and model pricing.
- 413: image is larger than the 10 MB upload limit.
- 415: upload JPG, PNG, or WebP.
- If the old UI remains on iPhone, remove the Home Screen app, open the site in Safari, refresh, then Add to Home Screen again.
