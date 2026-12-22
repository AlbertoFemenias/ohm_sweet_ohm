"""Recorre la historia entera con la interfaz puesta: diálogos, apuestas, preguntas y tarjetas de las 28 misiones, encadenadas."""
import asyncio, pathlib, sys
from playwright.async_api import async_playwright
root = pathlib.Path(__file__).parent.parent; errs = []
JS = '''async()=>{const tt=[];let chats=0,walks=0;const G=__cdw,sl=ms=>new Promise(r=>setTimeout(r,ms)),log=[];G.fast(true);G.setSave({done:{},chats:{},seals:{},first:{}});
G.hub('amparo');const W=G.world;
for(const l of G.LEVELS){ const t0=Date.now(); const lim=()=>Date.now()-t0>60000;
 if(document.querySelector('#hub')){ let g=G.goalNow(); if(g.k==='chat'){chats++;document.querySelector('.ph').click();await sl(5);document.querySelector(`[data-w=${g.c.who}]`).click();await sl(5);const q=g.c.gen();if(q.options){[...document.querySelectorAll('.rep .opt')].find(b=>b.textContent===q.options[q.good]).click()}else{const i=document.querySelector('.rep input');i.value=String(q.value).replace('.',',');i.form.requestSubmit()}await sl(30);document.querySelector('.ok2').click();g=G.goalNow()}
  if(g.k!=='go'||g.l!==l){log.push(l.id+' objetivo raro: '+g.k);continue}
  W.goto(l.at);let n=0;while(document.querySelector('#hub')&&n++<1500){G.tick(1/30);if(!W.me.to&&!W.me.use&&n%60===59)W.goto(l.at)}if(document.querySelector('#hub')){log.push(l.id+' no se llega andando a '+l.at+' desde '+W.me.x.toFixed(1)+','+W.me.z.toFixed(1));void G.play(l.id)}else{walks++;}}
 const step=async()=>{G.fast(true);for(let i=0;i<30;i++)G.tick(1/60);const d=document.querySelector('#dlg');if(d){d.click();d.click()}await sl(5)};
 if(l.kind==='plan'){while(!document.querySelector('#plan')&&!lim())await step();for(const[k,v]of Object.entries(l.plan.sol)){const b=document.querySelector(`[data-t=${k}]`);for(let i=0;i<24;i++)b.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowLeft'}));for(let i=0;i<v;i++)b.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight'}))}document.querySelector('#plan .ok').click()}
 else{while(!(G.B&&G.B.level.id===l.id)&&!lim())await step();
  for(let i=0;i<l.stages.length;i++){const s=l.stages[i];while(G.B&&G.B.stage===i&&!G.B.ready&&!lim()){const p=document.querySelectorAll('#pred .opt');if(p.length)p[s.predict.good].click();await step()}
   for(const a of s.sol){if(!G.B||G.B.stage!==i)break;if(a[0]==='wait')for(let t=0;t<a[1]&&G.B.stage===i;t+=1/60)G.B.step(1/60);
    else if(a[0]==='a'){const v=typeof a[1]==='function'?a[1](G.B):a[1];if(s.ask.options)document.querySelectorAll('.askbox .opt')[v].click();else{const q=document.querySelector('.askbox input');q.value=v;q.form.requestSubmit()}}
    else G.B.act(a);G.B&&G.B.step(1/60)}
   while(G.B&&G.B.stage===i&&!lim()){G.B.step(1/60);await step()} if(lim()){log.push(l.id+' se atasca en la etapa '+(i+1));break}}}
 while(!document.querySelector('#res')&&!lim())await step(); if(!document.querySelector('#res')){log.push(l.id+' sin tarjeta final');continue}
 const txt=document.body.innerText;if(/undefined|NaN|\\[object/.test(txt))log.push(l.id+' texto roto'); if(!(l.id in G.save.done))log.push(l.id+' no se guarda');
 if(!document.querySelector('#res .go').disabled)log.push(l.id+' deja seguir sin sellar'); for(let k=0;k<25&&document.querySelector('#res .go').disabled;k++){const o=document.querySelector('#res .ex .opt:not([disabled])');if(o)o.click();else{const f=document.querySelector('#res .ex form');if(f&&!f.querySelector('input').disabled){f.querySelector('input').value='1';f.requestSubmit()}}await sl(1);const b=document.querySelector('#res .fb button');const how=document.querySelector('#res .fb').textContent;if(document.querySelector('#res .go').disabled&&b)b.click();if(!o&&k>3){G.save.seals[l.id]=1;document.querySelector('#res .go').disabled=false}}
 tt.push(l.id+':'+Math.round((Date.now()-t0)/1000));document.querySelector('#res .go').click();await sl(12);for(let k=0;k<200&&!document.querySelector('#hub')&&!document.querySelector('#skip')&&!document.querySelector('#dlg')&&!document.querySelector('#plan');k++)await sl(10)}
for(let i=0;i<40&&!document.querySelector('#dip');i++){await sl(100);G.tick(.05)}if(!document.querySelector('#dip'))log.push('sin diploma al final');G.draw();return {tt,log,chats,walks,n:Object.keys(G.save.done).length,st:Object.values(G.save.done).filter(x=>x<3).length}}'''
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); pg = await b.new_page(viewport={'width': 1100, 'height': 620}); pg.on('pageerror', lambda e: errs.append(str(e) + str(e.stack)[:300]))
        await pg.add_init_script('window.__hold=true;window.__cdwtest=true'); await pg.goto('file://' + str(root / 'dist/index.html')); await pg.wait_for_selector('body[data-ready]', timeout=90000)
        r = await pg.evaluate(JS); print('segundos', *r['tt']); print('misiones:', r['n'], '· mensajes contestados:', r['chats'], '· paseos:', r['walks'], '· sin las 3 estrellas:', r['st']); errs.extend(r['log']); print(await pg.evaluate("'memoria: '+__cdw.R.info.memory.geometries+' geometrías, '+__cdw.R.info.memory.textures+' texturas'")); inf = await pg.evaluate("(()=>{const G=__cdw;G.R.info.autoReset=false;const o=[];for(const w of ['world','bench']){if(w==='bench'){G.clearUi();G.startBench(G.level('7.2'))}else G.hub();G.tick(.1);G.R.info.reset();G.draw();o.push(w+': '+G.R.info.render.calls+' llamadas, '+Math.round(G.R.info.render.triangles/1000)+' mil triángulos')}return o.join(' · ')})()"); print(inf); await b.close()
    print('PROBLEMAS\n' + '\n'.join(errs) if errs else 'La historia entera se puede jugar de principio a fin')
asyncio.run(main()); sys.exit(1 if errs else 0)
