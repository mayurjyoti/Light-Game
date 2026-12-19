// LIGHT WARS AR - Core Engine
let hp=100,score=0,wave=1,energy=100,kills=0,need=6;
let mode='solo',weapon=0,playing=false,lastShot=0;
const weapons=[
 {dmg:34,rate:280,cost:8,name:'PULSE'},
 {dmg:18,rate:110,cost:5,name:'RAPID'},
 {dmg:100,rate:650,cost:25,name:'HEAVY'}
];

async function startCam(){
 try{
  const s=await navigator.mediaDevices.getUserMedia({
    video:{facingMode:'environment'},audio:false});
  document.getElementById('cam').srcObject=s;
 }catch(e){show('Camera nahi mila - Training Mode');}
}
function show(t){const m=document.getElementById('msg');m.textContent=t;setTimeout(()=>m.textContent='',1800);}
function setWeapon(i){weapon=i;show(weapons[i].name+' SELECTED');beep(700);}
function beep(f){try{const a=new(window.AudioContext||webkitAudioContext)(),o=a.createOscillator(),g=a.createGain();o.frequency.value=f;o.type='sawtooth';o.connect(g);g.connect(a.destination);g.gain.value=.07;o.start();g.gain.exponentialRampToValueAtTime(.001,a.currentTime+.15);o.stop(a.currentTime+.15);}catch(e){}}
function createRoom(){
 const code=Math.random().toString(36).substring(2,8).toUpperCase();
 document.getElementById('roomCode').textContent='ROOM CODE: '+code;
 localStorage.setItem('lw_room',code);
}
function startGame(m){
 mode=m;document.getElementById('menu').style.display='none';
 document.getElementById('zone').style.display=m==='capture'?'flex':'none';
 hp=100;score=0;wave=1;kills=0;energy=100;playing=true;
 startCam();spawnWave();update();show(m.toUpperCase()+' START!');
}
function spawnWave(){
 document.querySelectorAll('.enemy').forEach(e=>e.remove());
 need=mode==='survival'?4+wave*2:5+wave;
 for(let i=0;i<need;i++)spawnEnemy();
}
function spawnEnemy(){
 const e=document.createElement('div');e.className='enemy';
 const max=60+wave*20;e.dataset.hp=max;e.dataset.max=max;
 e.innerHTML='<div class="body">🤖</div><div class="hp"><i style="width:100%"></i></div><b style="color:#f66">ENEMY</b>';
 e.style.left=Math.random()*(innerWidth-90)+'px';
 e.style.top=90+Math.random()*(innerHeight-280)+'px';
 e.onclick=()=>shoot(e);
 document.getElementById('game').appendChild(e);moveEnemy(e);
}
function moveEnemy(e){
 if(!document.body.contains(e)||!playing)return;
 e.style.left=Math.random()*(innerWidth-90)+'px';
 e.style.top=90+Math.random()*(innerHeight-280)+'px';
 if(Math.random()<.35){hp-=mode==='survival'?6:4;show('💥 Hit laga!');beep(180);update();if(hp<=0)gameOver();}
 setTimeout(()=>moveEnemy(e),1400+Math.random()*1200);
}
function laserTo(x,y){
 const l=document.createElement('div');l.className='laser';
 const sx=innerWidth/2,sy=innerHeight-70,dx=x-sx,dy=y-sy;
 l.style.left=sx+'px';l.style.top=sy+'px';
 l.style.width=Math.hypot(dx,dy)+'px';
 l.style.transform=`rotate(${Math.atan2(dy,dx)}rad)`;
 document.body.appendChild(l);setTimeout(()=>l.remove(),110);
}
function shoot(e){
 if(!playing)return;const now=Date.now(),w=weapons[weapon];
 if(now-lastShot<w.rate)return;lastShot=now;
 if(energy<w.cost){show('🔋 RELOADING...');energy=100;return;}
 energy-=w.cost;beep(weapon===2?220:900);
 const r=e.getBoundingClientRect();laserTo(r.left+37,r.top+40);
 if(navigator.vibrate)navigator.vibrate(35);
 let h=+e.dataset.hp-w.dmg;e.dataset.hp=h;
 e.querySelector('.hp i').style.width=Math.max(0,h/e.dataset.max*100)+'%';
 if(h<=0){e.remove();kills++;score+=100+wave*20;show('🎯 KILL!');
  if(kills>=need){wave++;kills=0;hp=Math.min(100,hp+25);score+=300;show('🌊 WAVE CLEAR +300');setTimeout(spawnWave,900);}}
 update();
}
document.getElementById('fire').onclick=()=>{
 let best=null,bd=1e9;
 document.querySelectorAll('.enemy').forEach(e=>{
  const r=e.getBoundingClientRect(),d=Math.hypot(r.left-innerWidth/2,r.top-innerHeight/2);
  if(d<bd){bd=d;best=e;}});
 if(best)shoot(best);else{laserTo(innerWidth/2,innerHeight/2);beep(900);}
};
setInterval(()=>{if(playing&&energy<100){energy=Math.min(100,energy+4);update();}},300);
function update(){
 document.getElementById('hp').textContent=Math.max(0,hp);
 document.getElementById('score').textContent=score;
 document.getElementById('wave').textContent=wave;
 document.getElementById('energy').textContent=energy;
}
function gameOver(){
 playing=false;document.getElementById('menu').style.display='flex';
 document.querySelector('#menu h1').textContent='💀 GAME OVER';
}
