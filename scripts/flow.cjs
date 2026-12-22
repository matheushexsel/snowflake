const {chromium}=require('playwright'),fs=require('fs'),pages=require('../src/page'),assert=require('assert');
(async()=>{let b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
try{let tab=await b.newPage(),errors=[],lang='pt',home=false,paid=false;
tab.setDefaultTimeout(6000);
tab.on('pageerror',e=>errors.push(e.message));await tab.route('**/*',r=>{let u=new URL(r.request().url()),p=u.pathname;
if(p==='/app.js'||p==='/style.css')return r.fulfill({path:'public'+p});
if(p.startsWith('/examples/'))return r.fulfill({path:'public/examples/sofia-540.webp'});
if(p==='/api/config')return r.fulfill({json:{price:{amount:49,currency:'BRL'},checkout:true,provider:'mp',coupon:{code:'',percent:0}}});
if(p==='/api/payment-options')return r.fulfill({json:{dodo:true}});
if(p==='/api/places')return r.fulfill({json:u.searchParams.get('q')==='zz'?[]:[{label:'Dublin, Ireland',name:'Dublin',country:'Ireland',lat:53,lon:-6}]});
if(p==='/api/preview')return r.fulfill({json:{image:'/examples/sofia.webp',info:{summary:{},ground:{},type:'test',id:1}}});
if(r.request().resourceType()==='document')return r.fulfill({contentType:'text/html',body:pages.page(lang,u.origin,home?'':'create')});
if(p==='/api/checkout')paid=true;
return r.abort()});
for(let width of [375,1280]){
await tab.setViewportSize({width,height:812});
for(lang of ['pt','en','es','fr','de','it']){
home=true;await tab.goto('https://bornflake.com/'+lang);
assert((await tab.getAttribute('.hero .cta','href')).includes('?home='));
home=false;
const create='https://bornflake.com/'+lang+'/create';
await tab.goto(create+'?utm_source=chatgpt&utm_medium=cpc&utm_campaign=bornflake_br_aniversario&utm_content=PRIVATE');
assert(await tab.evaluate(()=>window.vaq.some(x=>x[1]?.name==='creator_viewed'&&x[1].data?.channel==='chatgpt_ads')));
assert(!await tab.evaluate(()=>JSON.stringify(window.vaq).includes('PRIVATE')));
await tab.fill('#name','PRIVATE');await tab.click('.pill');assert.strictEqual(await tab.inputValue('#name'),'PRIVATE');
if(width===375)assert((await tab.locator('#go').boundingBox()).y<812);
await tab.goto(create+'?occasion=gallery&sample=amara');
assert((await tab.getAttribute('#sample-img','src')).includes('amara'));
assert.strictEqual(await tab.inputValue('#name'),'');
await tab.goto(create+'?utm_source=pinterest&coupon=PRIVATE');
await tab.locator('.switch').nth(2).click();assert((await tab.getAttribute('#sample-img','src')).includes('liam'));
assert((await tab.getAttribute('#sample-jump img','src')).includes('liam'));
await tab.fill('#name','PRIVATE');await tab.fill('#date','1990-12-21');
await tab.fill('#place','zz');await tab.waitForFunction(()=>window.vaq.some(x=>x[1]?.name==='city_empty'));
await tab.fill('#place','Dublin');await tab.waitForSelector('.places button');await tab.press('#place','Enter');
await tab.click('#go');await tab.waitForSelector('#dodo-extra');await tab.locator('.switch').nth(1).click();
assert(!await tab.locator('#out .framed').count());
let wa=await tab.getAttribute('a[href*="wa.me"]','href');
assert(!/PRIVATE|1990|Dublin/.test(wa));assert(!await tab.evaluate(()=>JSON.stringify(window.vaq).includes('PRIVATE')));
assert(await tab.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),lang+' overflow');
console.log(width,lang);
}}
assert(!paid);assert(!errors.length,errors.join());}finally{await b.close()}})()
