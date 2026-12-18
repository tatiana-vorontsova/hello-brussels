/* Lists every English text that needs a translation: node i18n/extract.js > i18n/keys.json */
const fs=require("fs"),path=require("path"),root=path.join(__dirname,"..");
const html=fs.readFileSync(root+"/index.html","utf8"),scan=fs.readFileSync(root+"/scan.js","utf8"),pdf=fs.readFileSync(root+"/pdf.js","utf8");
const keys=new Set;
/* literal t("…") and T("…") calls, also inside ?: */
const lit=src=>{const re=/(?<![\w$.])[tT]\(/g;let m;while((m=re.exec(src))){let i=m.index+2,d=1,q=null,buf="";const strs=[];
 for(;i<src.length&&d>0;i++){const c=src[i];if(q){if(c==="\\"){buf+=c+src[++i];continue}if(c===q){if(q==='"')strs.push(buf);q=null;buf="";continue}buf+=c;continue}
  if(c==='"'||c==="'"||c==="`"){q=c;continue}if(c==="(")d++;else if(c===")")d--;else if(c==="{"&&src[i-1]===","){/* vars object: stop collecting */let e=1;i++;for(;i<src.length&&e>0;i++){if(src[i]==="{")e++;else if(src[i]==="}")e--}i--}}
 for(const x of strs){try{keys.add(JSON.parse('"'+x+'"'))}catch{}}}};
lit(html);lit(scan);lit(pdf.slice(pdf.indexOf("const T0")));
/* data in the page script */
const i=html.indexOf("const LANG="),j=html.indexOf("const laws=n=>");
let code=html.slice(i,j).replace(/const BIRD=.*\n/,"").replace(/const bird=[\s\S]*?\};\n/,"").replace("let a={}","var a={}");
const L=html.slice(html.indexOf("const LAWS=["),html.indexOf("const LEX="));
code+="\n"+L+"\nmodule.exports={Q,SIZE,R,SEV,LAWS,MORE};";
const m={exports:{}};new Function("module","window","document",code)(m,{},{documentElement:{}});
const {Q,SIZE,R,SEV,LAWS,MORE}=m.exports;
for(const q of Q){keys.add(q[1]);keys.add(q[2]);Object.values(q[4]).forEach(x=>keys.add(x))}
Object.values(SIZE).forEach(x=>keys.add(x));SEV.forEach(x=>keys.add(x));
for(const r of R){keys.add(r[1]);keys.add(r[2]);keys.add(r[3]);keys.add(r[5]);r[8].forEach(k=>keys.add(k[0]))}
for(const l of LAWS){keys.add(l[0]);keys.add(l[1]);keys.add(l[2]);keys.add(l[3])}
for(const l of MORE){keys.add(l[0]);keys.add(l[1]);keys.add(l[2])}
const msg=html.slice(html.indexOf("const MSG0={"),html.indexOf("};",html.indexOf("const MSG0={")));for(const q of msg.matchAll(/:"((?:[^"\\]|\\.)*)"/g))keys.add(JSON.parse('"'+q[1]+'"'));
const S=require(root+"/scan.js");S.SIG.forEach(s=>keys.add(s.t));
["Has user accounts","Has analytics or tracking pixels","Is installed as an app or extension","Looks like an online shop","Opens in a browser"].forEach(x=>keys.add(x));
["Two","Three","Four","Five","Six","Seven","Eight"].forEach(x=>keys.add(x));
/* page shell, filled in by the build */
["Beta. Rules not yet reviewed by a lawyer.","Beta. Rules not yet reviewed by a lawyer. Translated with AI, not yet checked by a native speaker.","Hello, Brussels: which EU rules apply to your product?","You built something. Find out which EU rules apply to it. 10 questions, 2 minutes, no legalese.","10 questions. 2 minutes. No legalese.","Language"].forEach(x=>keys.add(x));
keys.delete("");
console.log(JSON.stringify([...keys].sort(),null,1));
