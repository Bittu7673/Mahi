'use strict';
// CUSTOMIZE: Upload a permitted photo to your repository as friend.jpg, then change to 'friend.jpg'.
const FRIEND_PHOTO = ''; // Homepage stays without a photo; slideshow below uses photo1.jpg ... photo5.jpg
const screens = ['welcome','party','budget','date','place','contract','secret','finale'];
const $ = id => document.getElementById(id);
const state = {budget:'',date:'',place:''};
let noAttempts = 0;
const jokes = ['Are you serious? 🤨',"Don't be so cheap! 😂",'Nice try, bro! 😎','Your friends are hungry! 🍕','Just click YES! 🤣','NO is on vacation! 🏖️'];

function showScreen(id){
  screens.forEach(name => { const el=$(name); el.hidden=name!==id; el.classList.toggle('active',name===id); });
  $('progressFill').style.width=((screens.indexOf(id)+1)/screens.length*100)+'%';
  window.scrollTo(0,0);
  const heading=$(id).querySelector('h1,h2'); if(heading){heading.setAttribute('tabindex','-1');heading.focus({preventScroll:true});}
}
function celebrate(){
  const layer=$('confetti'); layer.replaceChildren();
  for(let i=0;i<55;i++){
    const piece=document.createElement('i');piece.style.left=Math.random()*100+'%';piece.style.background=['#ffe48b','#ff76c8','#6af1af','#a9c9ff'][i%4];piece.style.animationDelay=Math.random()*.8+'s';piece.style.animationDuration=2+Math.random()*2+'s';layer.appendChild(piece);
  }
  setTimeout(()=>layer.replaceChildren(),4500);
}
function moveNo(){
  if($('party').hidden)return;
  const btn=$('noBtn');const pad=12;
  const width=btn.offsetWidth,height=btn.offsetHeight;
  const maxX=Math.max(pad,innerWidth-width-pad),maxY=Math.max(pad,innerHeight-height-pad);
  const x=pad+Math.random()*(maxX-pad),y=pad+Math.random()*(maxY-pad);
  btn.style.position='fixed';btn.style.left=x+'px';btn.style.top=y+'px';
  $('noReaction').textContent=jokes[noAttempts%jokes.length];
  noAttempts++;$('yesBtn').style.transform='scale('+Math.min(1+noAttempts*.07,1.3)+')';
}
$('noBtn').addEventListener('pointerdown',e=>{e.preventDefault();moveNo();});
$('noBtn').addEventListener('mouseenter',e=>{if(e.pointerType!=='touch')moveNo();});
$('noBtn').addEventListener('click',e=>{e.preventDefault();moveNo();});
$('yesBtn').addEventListener('click',()=>{const b=$('noBtn');b.style.position='';b.style.left='';b.style.top='';showScreen('budget');});
$('welcome').querySelector('[data-next]').addEventListener('click',()=>{celebrate();showScreen('party');});

document.querySelectorAll('[data-budget]').forEach(btn=>{
  btn.setAttribute('aria-pressed','false');
  btn.addEventListener('click',()=>{
    state.budget=btn.dataset.budget;
    document.querySelectorAll('[data-budget]').forEach(b=>{b.classList.toggle('selected',b===btn);b.setAttribute('aria-pressed',String(b===btn));});
    $('budgetReaction').textContent=btn.dataset.joke;
    $('budgetNext').disabled=false;
  });
});
$('budgetNext').addEventListener('click',()=>{if(state.budget)showScreen('date');});
const today=new Date();const localToday=[today.getFullYear(),String(today.getMonth()+1).padStart(2,'0'),String(today.getDate()).padStart(2,'0')].join('-');
$('partyDate').min=localToday;
$('dateNext').addEventListener('click',()=>{
  const val=$('partyDate').value;
  if(!val||val<localToday){$('dateError').textContent='Please choose today or a future date.';return;}
  $('dateError').textContent='';state.date=val;showScreen('place');
});
$('placeNext').addEventListener('click',()=>{
  const val=$('partyPlace').value.trim();
  if(val.length<2){$('placeError').textContent='Please enter a place (at least 2 characters).';return;}
  $('placeError').textContent='';state.place=val;
  $('summaryDate').textContent=new Date(state.date+'T12:00:00').toLocaleDateString(undefined,{day:'numeric',month:'long',year:'numeric'});
  $('summaryPlace').textContent=state.place;$('summaryBudget').textContent=state.budget;showScreen('contract');
});
$('acceptBtn').addEventListener('click',()=>showScreen('secret'));
$('unlockBtn').addEventListener('click',()=>{
  const answer=$('secretAnswer').value.trim().replace(/\s+/g,' ').toLowerCase();
  if(answer!== 'i am your friend'){$('secretError').textContent='Almost! Try the exact secret words shown above. ❤️';return;}
  $('secretError').textContent='';startPhotoSurprise();
});
$('secretAnswer').addEventListener('keydown',e=>{if(e.key==='Enter')$('unlockBtn').click();});
$('giftBtn').addEventListener('click',()=>{$('giftReveal').hidden=false;$('giftBtn').hidden=true;celebrate();});
$('shareBtn').addEventListener('click',()=>{
  const message=`🎂 Birthday party confirmed!\n📅 ${$('summaryDate').textContent}\n📍 ${state.place}\n💰 ${state.budget}\n😂 No disappearing on party day!`;
  window.open('https://wa.me/?text='+encodeURIComponent(message),'_blank','noopener,noreferrer');
});
$('restartBtn').addEventListener('click',()=>{location.reload();});


// Photo surprise: upload photo1.jpg through photo5.jpg to the same GitHub folder.
// If you have only four photos, remove the last entry.
const photos = [
  {file:'photo1.jpg',caption:'The birthday legend! 👑'},
  {file:'photo2.jpg',caption:'Every moment is a memory ✨'},
  {file:'photo3.jpg',caption:'Good times, great friendship 💖'},
  {file:'photo4.jpg',caption:'Never stop smiling! 🎉'},
  {file:'photo5.jpg',caption:'Happy Birthday, superstar! 🎂'}
];
let photoIndex=0, photoTimer=null;
const photoPopup=$('photoPopup'),slideImage=$('slideImage');
function displayPhoto(index){
  photoIndex=(index+photos.length)%photos.length;
  const item=photos[photoIndex];
  slideImage.style.animation='none';void slideImage.offsetWidth;slideImage.style.animation='';
  slideImage.src=item.file;
  slideImage.alt='Birthday memory '+(photoIndex+1);
  $('slideCaption').textContent=item.caption;
  $('photoCount').textContent=(photoIndex+1)+' / '+photos.length;
  $('prevPhoto').disabled=photoIndex===0;
  $('nextPhoto').textContent=photoIndex===photos.length-1?'Finish →':'Next →';
  clearTimeout(photoTimer);
  photoTimer=setTimeout(()=>{if(photoIndex===photos.length-1)finishPhotoSurprise();else displayPhoto(photoIndex+1);},4500);
}
function startPhotoSurprise(){
  photoPopup.hidden=false;
  document.body.style.overflow='hidden';
  displayPhoto(0);celebrate();$('nextPhoto').focus();
}
function finishPhotoSurprise(){
  clearTimeout(photoTimer);photoPopup.hidden=true;
  document.body.style.overflow='';showScreen('finale');celebrate();
}
$('prevPhoto').addEventListener('click',()=>displayPhoto(photoIndex-1));
$('nextPhoto').addEventListener('click',()=>{if(photoIndex===photos.length-1)finishPhotoSurprise();else displayPhoto(photoIndex+1);});
$('finishPhotos').addEventListener('click',finishPhotoSurprise);
slideImage.addEventListener('error',()=>{
  clearTimeout(photoTimer);
  $('slideCaption').textContent='Photo not found: '+photos[photoIndex].file+' (check GitHub filename)';
});

// Optional tiny musical greeting, only starts after the visitor presses the sound button.
let audioCtx=null;let musicOn=false;let musicTimer=null;let noteIndex=0;
const melody=[523.25,523.25,587.33,523.25,698.46,659.25,523.25,523.25,587.33,523.25,783.99,698.46];
function playNote(){if(!musicOn||!audioCtx)return;const osc=audioCtx.createOscillator(),gain=audioCtx.createGain();osc.type='sine';osc.frequency.value=melody[noteIndex++%melody.length];gain.gain.setValueAtTime(.0001,audioCtx.currentTime);gain.gain.exponentialRampToValueAtTime(.045,audioCtx.currentTime+.03);gain.gain.exponentialRampToValueAtTime(.0001,audioCtx.currentTime+.28);osc.connect(gain).connect(audioCtx.destination);osc.start();osc.stop(audioCtx.currentTime+.3);}
$('musicBtn').addEventListener('click',async()=>{
  if(musicOn){musicOn=false;clearInterval(musicTimer);$('musicBtn').textContent='🔇 Sound off';$('musicBtn').setAttribute('aria-pressed','false');return;}
  const Context=window.AudioContext||window.webkitAudioContext;
  if(!Context){$('musicBtn').textContent='Sound unavailable';return;}
  try{audioCtx=audioCtx||new Context();await audioCtx.resume();musicOn=true;playNote();musicTimer=setInterval(playNote,400);$('musicBtn').textContent='🔊 Sound on';$('musicBtn').setAttribute('aria-pressed','true');}catch(e){$('musicBtn').textContent='Sound unavailable';}
});
