(function lab(){
const by=id=>document.getElementById(id),{i,l,route,palette,err}=JSON.parse(by('lab-data').textContent);
const lang=document.documentElement.lang,local=lang.split('-')[0],out=by('answer'),form=by('lab'),canvas=by('print'),save=by('save'),share=by('share-art');
const dates=Array.from(form.querySelectorAll('[data-day]')),day=86400000;
const url=location.origin+location.pathname+'?utm_source=invite&utm_medium=referral&utm_campaign='+route;
const variant=Math.random()<.5?'a':'b',cta=by('go-create');
if(variant==='b')cta.textContent=cta.dataset.b;
cta.href+='&v='+variant;
const event=name=>window.va?.('event',{name,data:{tool:route,variant}});
event("tool_view");
const format=n=>Math.round(n).toLocaleString(lang);
const today=new Date(Date.now()-new Date().getTimezoneOffset()*60000);
for(const d of dates)d.max=new Date(+today-([1,6].includes(i)?8*day:0)).toISOString().slice(0,10);
let city,delay,timer,rev=0;
form.oninput=()=>{rev++;clearInterval(timer);out.replaceChildren();save.hidden=share.hidden=canvas.hidden=true};
if(by('city'))by('city').oninput=()=>{
  const q=by('city').value.trim(),list=by('citylist');
  city=null;clearTimeout(delay);list.replaceChildren();
  if(q.length<2)return;
  delay=setTimeout(async()=>{
    try{
      const cities=await fetch('/api/places?q='+encodeURIComponent(q)).then(r=>r.json());
      if(by('city').value.trim()!==q||city)return;
      if(!cities.length)list.textContent=err;
      cities.forEach(c=>{
        const b=document.createElement('button');b.type='button';b.textContent=c.label;
        b.onclick=()=>{city=c;by('city').value=c.label;list.replaceChildren()};
        list.append(b);
      });
    }catch{list.textContent=err}
  },300);
};
function moon(d){
  const cycle=(Date.parse(d+'T12:00:00Z')-Date.UTC(2000,0,6,18,14))/(29.530588853*day);
  const p=cycle-Math.floor(cycle);
  return {p,label:l[20].split(';')[Math.round(p*8)%8],light:Math.round(50*(1-Math.cos(p*2*Math.PI)))};
}
function art(ds,msg,lines){
  const ctx=canvas.getContext('2d'),g=ctx.createRadialGradient(500,560,40,500,650,1000);
  g.addColorStop(0,'#203952');g.addColorStop(1,'#030a14');ctx.fillStyle=g;ctx.fillRect(0,0,1000,1500);
  ctx.textAlign='center';ctx.fillStyle='#c1e2f7';ctx.font='32px Georgia';ctx.fillText('B O R N F L A K E',500,112);
  const cols=ds.length>1?2:1,rows=Math.ceil(ds.length/cols);
  ds.forEach((d,j)=>{
    let seed=Number(d.replaceAll('-',''));
    const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
    const branches=Array.from({length:10},(_,k)=>[.12+k*.082,.04+rnd()*.22,.35+rnd()*.68]);
    const radius=Math.min(360/cols,410/rows),x=j%cols*440+280;
    ctx.save();ctx.translate(cols===1||j===ds.length-1&&ds.length%2?500:x,175+(Math.floor(j/cols)+.5)*840/rows);
    ctx.scale(radius,radius);ctx.rotate(rnd()*.5);
    ctx.strokeStyle=i===5?'#'+palette[Number(d.slice(5,7))-1]:'#d9f4ff';ctx.lineCap='round';
    for(let n=0;n<6;n++){
      ctx.rotate(Math.PI/3);ctx.lineWidth=.014;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,-1);ctx.stroke();
      for(const [y,len,angle] of branches)for(const side of [-1,1]){
        ctx.save();ctx.translate(0,-y);ctx.rotate(angle*side);ctx.lineWidth=.009;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,-len);
        for(let k=1;k<5;k++){ctx.moveTo(0,-len*k/5);ctx.lineTo(side*len*.22,-len*(k+1)/5)}
        ctx.stroke();ctx.restore();
      }
    }
    ctx.restore();
  });
  ctx.fillStyle='#fff';ctx.font='56px Georgia';ctx.fillText(msg,500,1120,890);
  ctx.font='36px Georgia';lines.slice(0,3).forEach((s,j)=>ctx.fillText(s,500,1200+56*j,880));
  ctx.font='32px sans-serif';ctx.fillStyle='#acdaf6';ctx.fillText('bornflake.com',500,1420);
  canvas.hidden=save.hidden=false;save.href=canvas.toDataURL();share.hidden=!navigator.share;
}
by('invite-tool').onclick=async()=>{
  try{if(navigator.share)await navigator.share({url,title:document.title});else{await navigator.clipboard.writeText(url);by('invite-tool').textContent=l[17]}event('tool_invite')}
  catch(e){if(e.name!=='AbortError')window.prompt(l[15],url)}
};
save.onclick=()=>event('art_download');
share.onclick=()=>canvas.toBlob(async b=>{
  try{const files=[new File([b],'bornflake.png',{type:'image/png'})];
    if(!navigator.canShare?.({files}))return save.click();
    await navigator.share({files,text:url});event('art_share');
  }catch(e){if(e.name!=='AbortError')save.click()}
});
by('go-create').onclick=()=>event('tool_to_creator');
form.onsubmit=async e=>{
  e.preventDefault();clearInterval(timer);const seq=++rev;
  const ds=dates.map(d=>d.value).filter(Boolean),[d,b]=ds,[y,m,n]=d.split('-').map(Number),phase=moon(d);
  const lunar=phase.label+' · ≈ '+phase.light+'%';
  let result='',lines=[],message=by('msg')?.value.trim()||l[i];
  out.textContent='…';save.hidden=share.hidden=canvas.hidden=true;
  try{
    if(i===1||i===6){
      if(!city){out.textContent=err;return}
      const r=await fetch('/api/day-weather',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({date:d,lat:city.lat,lon:city.lon})});
      if(!r.ok)throw Error();
      const w=await r.json();
      lines=[w.min+' – '+w.max+' °C','12:00 · '+w.rh+'%',lunar];
      result=lines.join('\n');
    }else if(i===2){result=lunar}
    else if(i===3){
      const r=await fetch('/api/birth-average?year='+y),j=await r.json();
      if(!r.ok||!j.daily)throw Error();
      result='≈ '+format(j.daily)+' / '+l[13].toLowerCase()+' · '+y;
    }else if(i===4){
      const other=moon(b),dist=Math.abs(phase.p-other.p);
      result=[phase.label+' · '+other.label,Math.round((1-2*Math.min(dist,1-dist))*100)+'%',l[22]+' · '+format(Math.abs(Date.parse(b)-Date.parse(d))/day)].join('\n');
    }else if(i===5)result=l[21].split(';')[m-1]+' · #'+palette[m-1].toUpperCase();
    else if(i===7||i===8){
      let target=new Date(d+'T'+(by('clock')?.value||'00:00'));
      if(i===8){
        let year=today.getUTCFullYear();
        do{target=new Date(year++,m-1,n)}while(target.getMonth()!==m-1||target<new Date(new Date().setHours(0,0,0,0)));
      }else if(target>Date.now())throw Error();
      const tick=()=>{
        const sec=Math.max(0,Math.floor((i===7?1:-1)*(Date.now()-target)/1000));
        out.textContent=i===7?format(sec)+' s':target.toLocaleDateString(lang,{dateStyle:'long'})+'\n'+Math.floor(sec/86400)+' d '+[3600,60,1].map((v,k)=>String(Math.floor(sec/v)%(k===0?24:60)).padStart(2,'0')).join(':');
      };
      tick();timer=setInterval(tick,1000);event('tool_result');return;
    }else if(i===12){
      const target=new Intl.DateTimeFormat(local==='pt'?'pt-BR':local,{month:'long',day:'numeric',timeZone:'UTC'}).format(Date.parse(d));
      const suffix=local==='pt'&&n===1?target.replace(/^1 /,'1º '):local==='en'?new Intl.DateTimeFormat('en-US',{month:'long',day:'numeric',timeZone:'UTC'}).format(Date.parse(d)):target;
      const link=document.createElement('a');link.href='https://'+local+'.wikipedia.org/wiki/'+encodeURIComponent(suffix.replaceAll(' ','_'));link.rel='noreferrer';link.style.color='inherit';link.textContent=target+' · Wikipedia ↗';out.replaceChildren(link);event('tool_result');return;
    }
    if(seq!==rev)return;
    out.textContent=result;
    art(ds,message,result.split('\n'));event('tool_result');
  }catch{if(seq===rev){out.textContent=l[31];event('tool_unavailable')}}
};
})();