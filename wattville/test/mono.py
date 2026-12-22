"""Un mono al teclado: pulsa teclas y botones al azar en partidas de distinto avance y vigila que nada se rompa, se quede bloqueado o muestre texto roto.
Uso: python3 test/mono.py [pasos] [semilla]"""
import asyncio, pathlib, sys
from playwright.async_api import async_playwright
root = pathlib.Path(__file__).parent.parent; N = int(sys.argv[1]) if len(sys.argv) > 1 else 400; SEED = int(sys.argv[2]) if len(sys.argv) > 2 else 1
JS = r'''async([N,SEED])=>{const G=__cdw,W=G.world,sl=ms=>new Promise(r=>setTimeout(r,ms)),bad=new Set(),seen={};let z=SEED*7919;const R=()=>(z=(z*1103515245+12345)%2147483648)/2147483648,pick=a=>a[Math.floor(R()*a.length)];
const KEYS=['w','a','s','d','w','w',' ','e','e','Enter','Escape','b','m','n','t','v','h','q','p','f','r','z','c','x','1','2','3','Tab','Shift','ArrowUp','ArrowLeft'],log=[];let ctx='';
const vis=e=>{const r=e.getBoundingClientRect();if(!r.width||!r.height||e.disabled)return false;const s=getComputedStyle(e);if(s.visibility==='hidden'||s.pointerEvents==='none'||s.display==='none')return false;const x=r.x+r.width/2,y=r.y+r.height/2;if(x<0||y<0||x>innerWidth||y>innerHeight)return false;const t=document.elementFromPoint(x,y);return t&&(t===e||e.contains(t))};
const K=(k,t)=>{const o=document.activeElement&&document.activeElement!==document.body?document.activeElement:document.body;o.dispatchEvent(new KeyboardEvent(t,{key:k,code:k.length===1&&k!==' '?'Key'+k.toUpperCase():k===' '?'Space':k,bubbles:true,cancelable:true}))};
const say=t=>{if(!bad.has(t.split(' « ')[0])&&bad.size<40)bad.add(t+' « '+log.slice(-7).join(' > '))};addEventListener('error',e=>say('ERROR '+e.message+' '+(e.error?.stack||'').split('\n')[1]));addEventListener('unhandledrejection',e=>say('PROMESA '+(e.reason?.stack||e.reason)));
const L=G.LEVELS.length,NIV=[0,3,9,16,21,27,L];let lento=false,stuck=0,lx=0,lz=0;
for(let i=0;i<N;i++){if(i%60===0){const n=NIV[(i/60+SEED)%NIV.length|0];document.querySelectorAll('.modal').forEach(m=>m.close?m.close():m.remove());ctx='nivel '+n;log.length=0;log.push(ctx);if(!n||!document.querySelector('.pho,.mg,.race')){G.setSave({name:'Ana',rides:n>8?2:n>3?1:0,sp:R()*60|0,done:Object.fromEntries(G.LEVELS.slice(0,n).map(l=>[l.id,1+(R()*3|0)])),seals:Object.fromEntries(G.LEVELS.slice(0,n).map(l=>[l.id,1]))});if(R()<.55)G.hub();else if(R()<.7)void G.play(G.LEVELS[Math.min(n,L-1)].id);else G.title();lento=R()<.5;G.fast(!lento);if(lento)log.push('lento');await sl(60)}}
 const bs=[...document.querySelectorAll('button,.dot,[data-m],[data-p],.opt,a[href^="#"]')].filter(vis);
 if(bs.length&&R()<.5){const b=pick(bs);const n=(b.innerText||b.getAttribute('aria-label')||b.className?.baseVal||b.className||'?').replace(/\s+/g,' ').slice(0,28);log.push('['+n+']');for(const t of['pointerdown','pointerup'])b.dispatchEvent(new PointerEvent(t,{bubbles:true,cancelable:true,clientX:1,clientY:1}));b.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true}))}
 else if(R()<.12){const id=pick(Object.keys(W.places)),p=W.places[id].pos;if(W.walk&&!W.frozen&&!W.mode){log.push('va a '+id);W.put2(p.x,p.z)}}
 else{const k=pick(KEYS);log.push(k===' '?'espacio':k);K(k,'keydown');for(let q=0;q<4+R()*14;q++)G.tick(1/30);K(k,'keyup')}
 for(let q=0;q<4;q++)G.tick(1/30);await sl(lento?(R()<.2?620:60):R()<.1?120:8);
 const t=document.body.innerText,m=t.match(/.{0,30}(undefined|NaN|\[object|\bnull\b|Infinity).{0,20}/);if(m)say('TEXTO '+m[0].replace(/\s+/g,' '));
 const a=W.me;if(![a.x,a.z,a.y,a.v].every(Number.isFinite))say('POSICIÓN rota');
 const mods=document.querySelectorAll('.modal').length;if(mods>1)say('VENTANAS '+mods+' a la vez: '+[...document.querySelectorAll('.modal')].map(x=>(x.innerText||'').slice(0,24).replace(/\s+/g,' ')).join(' | '));
 for(const e of document.querySelectorAll('.modal .sheet,#dlg,#toast,#res,#pred,#plan,.mg,.pho .pb')){const r=e.getBoundingClientRect();if(r.width&&(r.left<-3||r.right>innerWidth+3))say('SE SALE '+(e.id||e.className))}
 const libre=!mods&&!document.querySelector('#dlg,#res,#pred,#plan,.mg,.pho,.race,.cinema,#title,#tut,.cromo')&&!W.mode;if(W.walk&&W.frozen&&libre){if(++stuck>(lento?40:25)){say('BLOQUEADO: no se puede andar y no hay nada abierto');W.frozen=false;stuck=0}}else stuck=0}
return [...bad]}'''
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); pg = await b.new_page(viewport={'width': 1280, 'height': 720}); errs = []; pg.on('pageerror', lambda e: errs.append('ERROR ' + (e.stack or str(e))[:300]))
        await pg.add_init_script('window.__hold=true;window.__cdwtest=true'); await pg.goto('file://' + str(root / 'dist/index.html')); await pg.wait_for_selector('body[data-ready]', timeout=90000); r = await pg.evaluate(JS, [N, SEED]); await b.close()
    r += list(dict.fromkeys(errs)); print('\n'.join('MAL ' + x for x in r) or f'{N} pulsaciones al azar sin romper nada'); sys.exit(1 if r else 0)
asyncio.run(main())
