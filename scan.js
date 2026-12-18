/* Hello, Brussels: look at a GitHub repo, some files or a website, and suggest answers.
   Suggestions only. The person checks every answer, and the result still comes from the fixed rules.
   A signal: a = answers it ticks (empty: a hint only), t = what we tell the person,
   dep = package names (* at the end = any name with that start), env = variable names,
   code = text in pages and layouts, file = file paths. */
(()=>{
const SITE_SCANNER="https://hello-brussels-scan.tanyavares.workers.dev/"; /* address of the website scanner (worker/site-scan.js); empty until it is deployed */

const SIG=[
{id:"ai-api",a:["2a"],t:"Calls someone else's AI model",
 dep:["openai","@anthropic-ai/sdk","anthropic","@google/generative-ai","@google/genai","google-generativeai","google-genai","ai","@ai-sdk/*","langchain","langchain-*","@langchain/*","llamaindex","llama-index","cohere-ai","cohere","@mistralai/mistralai","mistralai","groq-sdk","groq","replicate","@huggingface/inference","together-ai","together","ollama","litellm","@openrouter/*","github.com/sashabaranov/go-openai","github.com/openai/openai-go","github.com/anthropics/anthropic-sdk-go","ruby-openai","anthropic-sdk-ruby","openai-php/client","dart_openai","async-openai","elevenlabs","@elevenlabs/elevenlabs-js","@fal-ai/*","fal-client","@runwayml/sdk","runwayml","lumaai"],
 env:["OPENAI_API_KEY","ANTHROPIC_API_KEY","GEMINI_API_KEY","GOOGLE_GENERATIVE_AI_API_KEY","GROQ_API_KEY","MISTRAL_API_KEY","COHERE_API_KEY","REPLICATE_API_TOKEN","OPENROUTER_API_KEY","TOGETHER_API_KEY","HUGGINGFACE_API_KEY","HF_TOKEN","XAI_API_KEY","DEEPSEEK_API_KEY","PERPLEXITY_API_KEY","AZURE_OPENAI_API_KEY","ELEVENLABS_API_KEY","FAL_KEY","RUNWAY_API_KEY","LUMA_API_KEY","STABILITY_API_KEY"],
 code:["api.openai.com","api.anthropic.com","generativelanguage.googleapis.com","openrouter.ai/api"]},
{id:"ai-own",a:["2b"],t:"Runs an AI model of its own",
 dep:["torch","tensorflow","@tensorflow/tfjs","@tensorflow/tfjs-node","keras","scikit-learn","xgboost","lightgbm","onnxruntime","onnxruntime-web","onnxruntime-node","transformers","@xenova/transformers","@huggingface/transformers","llama-cpp-python","node-llama-cpp","@mlc-ai/web-llm","diffusers","ultralytics"]},
{id:"ai-media",a:["3b"],t:"Creates images, sound or video with AI",
 dep:["elevenlabs","@elevenlabs/elevenlabs-js","@fal-ai/*","fal-client","stability-sdk","diffusers","@runwayml/sdk","runwayml","lumaai"],
 env:["ELEVENLABS_API_KEY","FAL_KEY","STABILITY_API_KEY","RUNWAY_API_KEY","LUMA_API_KEY"]},
{id:"face",a:["3e"],t:"Recognises faces",
 dep:["face-api.js","@vladmandic/face-api","face-recognition","deepface","insightface","@aws-sdk/client-rekognition","@azure-rest/ai-vision-face","@azure/cognitiveservices-face"]},
{id:"emotion",a:["3f"],t:"Reads emotions",dep:["fer","hume","@humeai/*"],env:["HUME_API_KEY"]},
{id:"accounts",a:["6b"],t:"Has user accounts",
 dep:["next-auth","@auth/*","@clerk/*","@supabase/supabase-js","@supabase/ssr","supabase","firebase","firebase-admin","passport","passport-*","lucia","@auth0/*","auth0","better-auth","@kinde-oss/*","@stackframe/stack","django-allauth","flask-login","devise","laravel/breeze","laravel/sanctum","laravel/fortify","firebase_auth","supabase_flutter","@workos-inc/*","@descope/*"],
 env:["NEXTAUTH_SECRET","AUTH_SECRET","CLERK_SECRET_KEY","NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY","SUPABASE_URL","NEXT_PUBLIC_SUPABASE_URL","VITE_SUPABASE_URL","NEXT_PUBLIC_FIREBASE_API_KEY","VITE_FIREBASE_API_KEY","FIREBASE_API_KEY","AUTH0_SECRET","BETTER_AUTH_SECRET"]},
{id:"email",a:["6b"],t:"Sends emails",
 dep:["nodemailer","resend","@sendgrid/mail","sendgrid","postmark","mailgun.js","mailgun","@mailchimp/*","mailchimp-marketing","@react-email/*","react-email","@getbrevo/brevo","brevo","loops"],
 env:["RESEND_API_KEY","SENDGRID_API_KEY","POSTMARK_API_TOKEN","MAILGUN_API_KEY","SMTP_HOST","SMTP_PASSWORD","MAILCHIMP_API_KEY","BREVO_API_KEY","LOOPS_API_KEY"]},
{id:"analytics",a:["7a"],t:"Has analytics or tracking pixels",
 dep:["react-ga4","react-ga","ga-4-react","vue-gtag","@next/third-parties","react-gtm-module","posthog-js","posthog-node","posthog","mixpanel-browser","mixpanel","@amplitude/*","amplitude-js","@segment/*","analytics-node","@hotjar/browser","react-hotjar","@microsoft/clarity","react-facebook-pixel","@vercel/analytics","plausible-tracker","logrocket","@fullstory/browser","@datadog/browser-rum","smartlook-client","firebase_analytics","@react-native-firebase/analytics"],
 env:["NEXT_PUBLIC_GA_ID","NEXT_PUBLIC_GA_MEASUREMENT_ID","GA_MEASUREMENT_ID","GA_TRACKING_ID","VITE_GA_ID","VITE_GA_MEASUREMENT_ID","NEXT_PUBLIC_GTM_ID","GTM_ID","NEXT_PUBLIC_POSTHOG_KEY","VITE_POSTHOG_KEY","POSTHOG_KEY","MIXPANEL_TOKEN","NEXT_PUBLIC_MIXPANEL_TOKEN","NEXT_PUBLIC_AMPLITUDE_API_KEY","SEGMENT_WRITE_KEY","NEXT_PUBLIC_HOTJAR_ID","NEXT_PUBLIC_CLARITY_ID","NEXT_PUBLIC_FB_PIXEL_ID","META_PIXEL_ID","NEXT_PUBLIC_META_PIXEL_ID"],
 code:["googletagmanager.com","google-analytics.com","gtag(","connect.facebook.net","fbq(","static.hotjar.com","clarity.ms","plausible.io/js","cdn.mxpnl.com","cdn.segment.com","i.posthog.com","analytics.tiktok.com","snap.licdn.com","cloud.umami.is","mc.yandex.ru"]},
{id:"ads",a:["9c"],t:"Shows ads",
 dep:["react-adsense","@ctrl/react-adsense","react-google-adsense","react-native-google-mobile-ads","@capacitor-community/admob","google_mobile_ads"],
 code:["pagead2.googlesyndication.com","adsbygoogle"],file:[/(^|\/)ads\.txt$/]},
{id:"pay",q:"9",a:[],t:"Takes payments, so you probably sell",
 dep:["stripe","@stripe/stripe-js","@stripe/react-stripe-js","@paddle/paddle-js","@paddle/paddle-node-sdk","@lemonsqueezy/lemonsqueezy.js","@paypal/*","braintree","@polar-sh/*","polar-sdk","@mollie/api-client","laravel/cashier","react-native-purchases","purchases_flutter","@revenuecat/*","@adyen/*","flutter_stripe","github.com/stripe/stripe-go*"],
 env:["STRIPE_SECRET_KEY","STRIPE_PUBLISHABLE_KEY","NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY","VITE_STRIPE_PUBLISHABLE_KEY","PADDLE_API_KEY","LEMONSQUEEZY_API_KEY","LEMON_SQUEEZY_API_KEY","POLAR_ACCESS_TOKEN","REVENUECAT_API_KEY","MOLLIE_API_KEY"],
 code:["js.stripe.com","cdn.paddle.com","app.lemonsqueezy.com","cdn.shopify.com"]},
{id:"crypto",a:["ta"],t:"Works with crypto",
 dep:["ethers","web3","viem","wagmi","@solana/*","bitcoinjs-lib","@coinbase/*","@rainbow-me/rainbowkit","@reown/*","@walletconnect/*","tronweb","@ton/*","thirdweb","@thirdweb-dev/*","@metamask/*"]},
{id:"bank",a:["ta"],t:"Connects to bank accounts",dep:["plaid","react-plaid-link","plaid-python","gocardless-nodejs","nordigen-node","@truelayer/*","truelayer"]},
{id:"health",a:["tb","6c"],t:"Handles medical records",
 dep:["fhir","fhirclient","fhir.resources","@medplum/*","fhir-kit-client","hl7","node-hl7-client","hl7apy","dicom-parser","pydicom","@cornerstonejs/*"]},
{id:"uploads",a:["tc"],t:"Lets people upload files",
 dep:["multer","uploadthing","@uploadthing/*","formidable","busboy","@uppy/*","filepond","react-filepond","@vercel/blob","@edgestore/*","next-cloudinary"],
 env:["UPLOADTHING_SECRET","UPLOADTHING_TOKEN","BLOB_READ_WRITE_TOKEN","CLOUDINARY_URL","CLOUDINARY_API_SECRET"]},
{id:"devices",a:["td"],t:"Talks to connected devices",
 dep:["mqtt","paho-mqtt","async-mqtt","@abandonware/noble","noble","bleak","react-native-ble-plx","react-native-ble-manager","flutter_blue_plus","serialport","pyserial","homebridge","johnny-five","modbus-serial","pymodbus","aws-iot-device-sdk","aws-iot-device-sdk-v2","azure-iot-device"]},
{id:"web",a:["8a"],t:"Opens in a browser",
 dep:["react-dom","next","vue","nuxt","svelte","@sveltejs/kit","astro","@angular/core","solid-js","@remix-run/*","gatsby","preact","htmx.org","alpinejs","@builder.io/qwik","django","flask","rails","laravel/framework","streamlit","gradio","nicegui","reflex"],
 file:[/^((public|src|web|app|static)\/)?index\.html$/]},
{id:"app",a:["8b"],t:"Is installed as an app or extension",
 dep:["react-native","expo","electron","electron-builder","@capacitor/core","@tauri-apps/api","@tauri-apps/cli","@ionic/react","@ionic/angular","@nativescript/core","plasmo","wxt","webextension-polyfill","@crxjs/vite-plugin","pyinstaller","pyqt5","pyqt6","pyside6"],
 file:[/(^|\/)(android\/app\/build\.gradle(\.kts)?|ios\/[^/]+\.xcodeproj\/project\.pbxproj)$/,/(^|\/)pubspec\.yaml$/,/(^|\/)src-tauri\/tauri\.conf\.json$/]},
{id:"device",a:["8c"],t:"Is firmware for a device",
 dep:["esp-hal","esp-idf-svc","embassy-executor","cortex-m","cortex-m-rt","adafruit-blinka"],
 file:[/(^|\/)platformio\.ini$/,/\.ino$/,/(^|\/)sdkconfig(\.defaults)?$/,/(^|\/)west\.yml$/,/\.ioc$/]}
];

const T=(s,v={})=>typeof window!=="undefined"&&window.t?window.t(s,v):s.replace(/\{(\w+)\}/g,(_,k)=>v[k]);
const norm=s=>s.toLowerCase().replace(/[_.]/g,"-");
const depHit=(name,pats)=>{const n=norm(name);return pats.find(p=>p.endsWith("*")?n.startsWith(norm(p.slice(0,-1))):n===norm(p))};

/* reading files: returns {deps:[[name,file]], env:[[name,file]], code:[[text,file]]} */
const base=p=>p.split("/").pop();
function kindOf(p){const b=base(p).toLowerCase();
 if(/^(package\.json|composer\.json|pyproject\.toml|pipfile|go\.mod|gemfile|pubspec\.yaml|cargo\.toml)$/.test(b)||/^requirements.*\.txt$/.test(b)||/(^|\/)requirements\/[^/]+\.txt$/.test(p))return"deps";
 if(/^\.env(\..+)?$/.test(b)||/^env\.(example|sample|template)$/.test(b))return"env";
 if(b==="manifest.json"||/\.(html?|astro|svelte|vue|[jt]sx?|mjs|php|erb|liquid)$/.test(b))return"code";
 return""}
function read(file,text,out){const k=kindOf(file),b=base(file).toLowerCase(),add=n=>{n=n.trim();if(n&&!/^(python|php)$/.test(n))out.deps.push([n,file])};
 if(k==="env"){for(const m of text.matchAll(/^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=/gm))out.env.push([m[1].toUpperCase(),file]);return}
 if(k==="code"){out.code.push([text.slice(0,400000),file]);if(b==="manifest.json"&&/"manifest_version"\s*:/.test(text))out.ext.push(file);return}
 if(k!=="deps")return;
 try{
 if(b==="package.json"){const j=JSON.parse(text);for(const s of ["dependencies","devDependencies","optionalDependencies","peerDependencies"])Object.keys(j[s]||{}).forEach(add);return}
 if(b==="composer.json"){const j=JSON.parse(text);for(const s of ["require","require-dev"])Object.keys(j[s]||{}).forEach(add);return}
 }catch{return}
 if(b.endsWith(".txt")){for(const l of text.split("\n")){const m=/^\s*([A-Za-z0-9][A-Za-z0-9_.\-]*)/.exec(l.replace(/#.*/,""));if(m&&!l.trim().startsWith("-"))add(m[1])}return}
 if(b==="go.mod"){for(const m of text.matchAll(/^\s*(?:require\s+)?([a-z0-9.\-]+\.[a-z]+\/[^\s]+)\s+v[0-9]/gim))add(m[1]);return}
 if(b==="gemfile"){for(const m of text.matchAll(/^\s*gem\s+['"]([^'"]+)['"]/gm))add(m[1]);return}
 if(b==="pubspec.yaml"){out.deps.push(["flutter",file]);let on=false;for(const l of text.split("\n")){if(/^\S/.test(l))on=/^(dev_)?dependencies:/.test(l);else if(on){const m=/^ {2}([a-z0-9_]+):/.exec(l);if(m)add(m[1])}}return}
 if(b==="cargo.toml"){let on=false;for(const l of text.split("\n")){const h=/^\s*\[(.+)\]/.exec(l);if(h){on=/dependencies/.test(h[1]);continue}const m=on&&/^\s*([A-Za-z0-9_\-]+)\s*=/.exec(l);if(m)add(m[1])}return}
 /* pyproject.toml and Pipfile: names in quoted lists and keys under dependency tables */
 let on=false;for(const l of text.split("\n")){const h=/^\s*\[(.+)\]/.exec(l);if(h){on=/(dependencies|packages)/i.test(h[1]);continue}
  for(const m of l.matchAll(/["']([A-Za-z0-9][A-Za-z0-9_.\-]*)\s*(?:\[[^\]]*\])?\s*(?:[<>=!~;@ ][^"']*)?["']/g))if(/dependencies|^\s*["']/.test(l)||on)add(m[1]);
  const k=on&&/^\s*([A-Za-z0-9][A-Za-z0-9_.\-]*)\s*=/.exec(l);if(k)add(k[1])}
}

/* match what we read against the signals */
function match(out,paths=[]){const found=[];
 for(const s of SIG){const hits=[],later=[];
  for(const [n,f] of out.deps){const p=s.dep&&depHit(n,s.dep);if(p)(p.endsWith("*")?later:hits).push(T("{x} in {file}",{x:n,file:f}))}
  for(const [n,f] of out.env)if(s.env?.includes(n))hits.push(T("{x} in {file}",{x:n,file:f}));
  for(const [t,f] of out.code){const lt=t.toLowerCase();const c=s.code?.find(x=>lt.includes(x));if(c)hits.push(T("{x} in {file}",{x:c,file:f}))}
  for(const p of paths)if(s.file?.some(r=>r.test(p)))hits.push(p);
  if(s.id==="app")for(const f of out.ext)hits.push(T("browser extension manifest: {file}",{file:f}));
  hits.push(...later);if(hits.length)found.push({id:s.id,a:s.a,q:s.q||(s.a[0]&&qOf(s.a[0])),t:s.t,hits:[...new Set(hits)].slice(0,4)})}
 return found}
const qOf=id=>/^[st]/.test(id)?"10":id.replace(/\D.*/,"");

/* GitHub: two API calls, then raw files (raw files don't count toward the API limit) */
const SKIP=/(^|\/)(node_modules|vendor|dist|build|out|\.next|\.nuxt|coverage|examples?|fixtures?|tests?|__tests__|docs?|\.git)\//;
const CODE=/^(index\.html|((public|src|web|app|static)\/)index\.html|src\/app\.html|(src\/)?app\/layout\.[jt]sx?|(src\/)?pages\/_(app|document)\.[jt]sx?|(src\/)?main\.[jt]sx?|nuxt\.config\.[jt]s|(src\/)?layouts?\/[^/]+\.(astro|vue|svelte|html)|(public\/|src\/|extension\/)?manifest\.json)$/;
function pick(paths){const deps=[],env=[],code=[];
 for(const p of paths){if(SKIP.test(p))continue;const k=kindOf(p),d=p.split("/").length,inner=p.replace(/^(apps|packages|frontend|backend|web|client|server|services)\/[^/]+\//,"");
  if(k==="deps"&&d<=3)deps.push(p);else if(k==="env"&&d<=3)env.push(p);else if(k==="code"&&CODE.test(inner))code.push(p)}
 const by=(x,y)=>x.split("/").length-y.split("/").length;
 return[...deps.sort(by).slice(0,16),...env.sort(by).slice(0,6),...code.sort(by).slice(0,8)]}
function parseRepo(u){const m=/^(?:https?:\/\/)?(?:www\.)?github\.com\/([\w.-]+)\/([\w.-]+?)(?:\.git)?(?:\/tree\/([^/]+)(?:\/(.*?))?)?\/?(?:[?#].*)?$/i.exec(u.trim());
 return m&&{owner:m[1],repo:m[2],branch:m[3],dir:(m[4]||"").replace(/\/$/,"")}}
async function repo(u,fetcher=fetch){const r=parseRepo(u);if(!r)throw err("link");
 const api=p=>fetcher("https://api.github.com/repos/"+r.owner+"/"+r.repo+p,{headers:{Accept:"application/vnd.github+json"}});
 const info=await api("");if(info.status===404)throw err("private");if(info.status===403||info.status===429)throw err("limit");if(!info.ok)throw err("github");
 const meta=await info.json(),br=r.branch||meta.default_branch;
 const tr=await api("/git/trees/"+encodeURIComponent(br)+"?recursive=1");if(tr.status===403||tr.status===429)throw err("limit");if(!tr.ok)throw err("github");
 const tree=await tr.json();let paths=(tree.tree||[]).filter(x=>x.type==="blob").map(x=>x.path);
 if(r.dir)paths=paths.filter(p=>p.startsWith(r.dir+"/")).map(p=>p.slice(r.dir.length+1));
 const want=pick(paths),out={deps:[],env:[],code:[],ext:[]};
 await Promise.all(want.map(async p=>{try{const full=(r.dir?r.dir+"/":"")+p;
  const x=await fetcher("https://raw.githubusercontent.com/"+r.owner+"/"+r.repo+"/"+encodeURIComponent(br)+"/"+full.split("/").map(encodeURIComponent).join("/"));
  if(x.ok)read(p,await x.text(),out)}catch{}}));
 return{source:"repo",name:r.owner+"/"+r.repo,read:want.length,partial:!!tree.truncated,found:match(out,paths)}}

/* files the person drops in: read here, nothing leaves the browser */
async function files(list){const out={deps:[],env:[],code:[],ext:[]},names=[];
 for(const f of list){if(f.size>2e6)continue;const n=f.webkitRelativePath||f.name;if(!kindOf(n))continue;names.push(n);read(n,await f.text(),out)}
 if(!names.length)throw err("nofiles");return{source:"files",name:names.join(", "),read:names.length,found:match(out,names)}}

/* website: the scanner loads the home page once and sends back the page and its cookie names */
const CMP=[["Cookiebot","cookiebot.com"],["OneTrust","onetrust"],["Usercentrics","usercentrics"],["CookieYes","cookieyes"],["iubenda","iubenda"],["Klaro","klaro"],["Osano","osano.com"],["Termly","termly.io"],["Didomi","didomi"],["Complianz","complianz"],["Axeptio","axept.io"],["Cookie Script","cookie-script.com"],["Borlabs","borlabs"],["CookieFirst","cookiefirst"]];
const TRACK_COOKIE=/^(_ga|_gid|_gat|_gcl|_fbp|_fbc|_hj|_clck|_clsk|ajs_|mp_|ph_|_pk_|_uetsid|_uetvid|_ttp|li_|_scid|_ym)/i;
function siteFacts(page){const h=page.html||"",lh=h.toLowerCase(),out={deps:[],env:[],code:[[h,T("the home page")]],ext:[]},found=match(out).filter(f=>f.id!=="web");
 found.unshift({id:"web",a:["8a"],q:"8",t:"Opens in a browser",hits:[T("it's a website")]});
 const add=(id,a,t,hit)=>{const f=found.find(x=>x.id===id);if(f)f.hits.push(hit);else found.push({id,a,q:qOf(a[0]||"9"),t,hits:[hit]})};
 if(/<input[^>]+type=["']?(email|password)/i.test(h)||/href=["'][^"']*\/(log-?in|sign-?in|sign-?up|register|account)\b/i.test(h))add("accounts",["6b"],"Has user accounts",T("a sign-in or email form"));
 const tc=(page.cookies||[]).filter(c=>TRACK_COOKIE.test(c));if(tc.length)add("analytics",["7a"],"Has analytics or tracking pixels",T("tracking cookies before any click: {list}",{list:tc.slice(0,4).join(", ")}));
 if(/apps\.apple\.com|play\.google\.com\/store|chromewebstore\.google\.com|chrome\.google\.com\/webstore|addons\.mozilla\.org/i.test(h))add("app",["8b"],"Is installed as an app or extension",T("a link to an app store"));
 if(lh.includes("cdn.shopify.com")||lh.includes("woocommerce"))add("pay",[],"Looks like an online shop",T("Shopify or WooCommerce"));
 /* things worth a look; they don't tick answers */
 const notes=[],cmp=CMP.find(c=>lh.includes(c[1]));
 if(cmp)notes.push(["ok",T("Has a cookie banner ({name})",{name:cmp[0]})]);
 const early=(page.cookies||[]).length;if(early){const list=page.cookies.slice(0,5).join(", ")+(early>5?"…":"");notes.push(["look",early===1?T("Sets 1 cookie before anyone clicks: {list}",{list}):T("Sets {n} cookies before anyone clicks: {list}",{n:early,list})])}
 if(/href=["'][^"']*(privacy|datenschutz|privacidad|confidentialit|privaatsus|politika-konfidenc)/i.test(h)||/>\s*privacy/i.test(h))notes.push(["ok",T("Links to a privacy policy")]);else notes.push(["look",T("No link to a privacy policy on the home page")]);
 if(!/<html[^>]*\slang=["']?[a-z]/i.test(h))notes.push(["look",T("The page doesn't say its language (no lang on <html>)")]);
 const imgs=[...h.matchAll(/<img\b[^>]*>/gi)].map(m=>m[0]),noalt=imgs.filter(i=>!/\salt=/i.test(i)).length;if(noalt)notes.push(["look",noalt===1?T("1 image has no alt text"):T("{n} images have no alt text",{n:noalt})]);
 return{source:"site",name:page.url,read:1,found,notes,js:true}}
async function site(u,fetcher=fetch){if(!SITE_SCANNER)throw err("nosite");let url=u.trim();if(!/^https?:\/\//i.test(url))url="https://"+url;
 try{new URL(url)}catch{throw err("link")}
 const r=await fetcher(SITE_SCANNER+"?url="+encodeURIComponent(url));if(r.status===429)throw err("limit");const j=await r.json().catch(()=>({}));
 if(!r.ok||!j.html)throw err(j.error==="blocked"?"blocked":"site");return siteFacts(j)}

function err(code){const e=Error(code);e.code=code;return e}
function scan(u,fetcher){return parseRepo(u)?repo(u,fetcher):site(u,fetcher)}
const api={scan,repo,site,files,siteFacts,read,match,pick,parseRepo,SIG,siteReady:!!SITE_SCANNER};
if(typeof window!=="undefined")window.helloScan=api;if(typeof module!=="undefined")module.exports=api;
})();
