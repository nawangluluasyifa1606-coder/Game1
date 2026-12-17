(() => {
  const E=window.BQEngine, $=id=>document.getElementById(id);
  const screens=["screen-menu","screen-create","mini-overlay"];
  const state={scene:"menu",heroName:"Adventurer",hair:"#5a352b",shirt:"#4f8f78",memories:0,quest:0,dialogue:0,miniScore:0,near:null,toastTimer:0};
  const hide=id=>$(id).classList.add("hidden"),show=id=>$(id).classList.remove("hidden");
  const toast=(s)=>{$("toast").textContent=s;$("toast").classList.add("show");state.toastTimer=2.1;};
  const rect=(x,y,w,h)=>({x,y,w,h});
  function makeWorld(){
    const tiles=Array.from({length:34},(_,y)=>Array.from({length:52},(_,x)=>{
      if(x<1||y<1||x>50||y>32)return 3;
      if((x<7&&y<7)||(x>43&&y<7))return 3;
      if(x>19&&x<31&&y>13&&y<20)return 5;
      if(y===21&&x>5&&x<47)return 3;
      if(x>7&&x<17&&y>5&&y<12)return 6;
      return (x*7+y*11)%13===0?1:0;
    }));
    // A winding path and a quiet pond-side clearing.
    for(let x=4;x<48;x++){tiles[24][x]=3; if(x%4===0)tiles[23][x]=3;}
    for(let y=12;y<25;y++)tiles[y][10]=3;
    for(let x=10;x<23;x++)tiles[12][x]=3;
    const world={tiles,width:52,height:34,objects:[],colliders:[]};
    const tree=(x,y)=>world.objects.push({x:x*16,y:y*16,w:24,h:31,draw(c,sx,sy){c.fillStyle="#5b3c2d";c.fillRect(sx+9,sy+19,7,12);c.fillStyle="#244b38";c.fillRect(sx+1,sy+6,22,18);c.fillStyle="#376747";c.fillRect(sx+4,sy,16,19);c.fillStyle="#58835a";c.fillRect(sx+6,sy+4,5,4);}});
    [[3,3],[7,4],[16,5],[22,7],[36,5],[45,4],[47,12],[4,18],[6,29],[17,29],[39,29],[46,27],[30,5],[34,9]].forEach(p=>tree(...p));
    // Cottage
    world.objects.push({x:12*16,y:6*16,w:80,h:80,draw(c,x,y){c.fillStyle="#b88d64";c.fillRect(x,y+26,80,50);c.fillStyle="#67483b";c.fillRect(x-7,y+9,94,29);c.fillStyle="#8e5d4c";c.fillRect(x+28,y+45,20,31);c.fillStyle="#e4c88b";c.fillRect(x+7,y+43,14,13);c.fillRect(x+58,y+43,14,13);c.fillStyle="#f0dca6";c.fillRect(x+9,y+45,10,9);c.fillRect(x+60,y+45,10,9);}});
    const npc={x:25*16,y:22*16,w:13,h:22,name:"Mira",color:"#d68a91",draw(c,x,y){drawPerson(c,x,y,"#d68a91","#49342e",0);}};
    world.objects.push(npc);
    const pickups=[{x:8*16,y:17*16,label:"Kenangan kecil"},{x:34*16,y:10*16,label:"Bintang jatuh"},{x:43*16,y:25*16,label:"Pita hadiah"}];
    pickups.forEach((o,i)=>world.objects.push({x:o.x,y:o.y,w:12,h:12,type:"pickup",visible:true,draw(c,x,y){c.fillStyle="#f1d27e";c.fillRect(x+4,y,5,5);c.fillStyle="#fff0b0";c.fillRect(x+2,y+5,9,5);c.fillStyle="#d18b6b";c.fillRect(x+5,y+4,3,7);}}));
    world.objects.push({x:20*16,y:25*16,w:25,h:25,type:"arcade",draw(c,x,y){c.fillStyle="#735d83";c.fillRect(x,y,25,25);c.fillStyle="#d6c38c";c.fillRect(x+4,y+4,17,10);c.fillStyle="#f0d88e";c.fillRect(x+7,y+7,3,3);c.fillStyle="#342e42";c.fillRect(x+8,y+18,9,3);}});
    world.npc=npc;world.pickups=pickups;return world;
  }
  function drawPerson(c,x,y,shirt,hair,frame=0){
    c.fillStyle="#24352b66";c.fillRect(x-2,y+17,17,4);
    c.fillStyle="#e9b98e";c.fillRect(x+3,y+2,9,9);c.fillStyle=hair;c.fillRect(x+2,y,11,5);c.fillRect(x+1,y+3,3,5);
    c.fillStyle=shirt;c.fillRect(x+1,y+10,13,8);c.fillStyle="#e9b98e";c.fillRect(x,y+11,2,6);c.fillRect(x+13,y+11,2,6);
    c.fillStyle="#59463d";c.fillRect(x+2,y+18,4,4);c.fillRect(x+9,y+18,4,4);
    c.fillStyle="#392c29";c.fillRect(x+9,y+5,1,1);
  }
  const player={x:13*16,y:24*16,w:14,h:22,speed:82,dir:"down",moving:false,frame:0,draw(c,x,y){drawPerson(c,x,y,state.shirt,state.hair,this.frame);if(this.moving){c.fillStyle="#f5d78a";c.fillRect(x+5,y+22+(this.frame%2),3,2);}}};
  E.player=player;
  function collide(nx,ny){
    const r={x:nx+2,y:ny+13,w:10,h:8};
    if(r.x<16||r.y<16||r.x+r.w>51*16||r.y+r.h>33*16)return true;
    // Pond + house body + trees
    if(r.x<31*16&&r.x+r.w>19*16&&r.y<20*16&&r.y+r.h>13*16)return true;
    if(r.x<20*16&&r.x+r.w>12*16&&r.y<11*16&&r.y+r.h>7*16)return true;
    for(const o of E.world.objects){if(o.type==="pickup"||o.type==="arcade"||o===E.world.npc)continue;if(r.x<o.x+o.w-5&&r.x+r.w>o.x+5&&r.y<o.y+o.h-4&&r.y+r.h>o.y+o.h-13)return true;}
    return false;
  }
  function nearObject(){
    const px=player.x+7,py=player.y+12;let best=null,dist=999;
    for(const o of E.world.objects){if(o.visible===false)continue;if(!["pickup","arcade"].includes(o.type)&&o!==E.world.npc)continue;
      const d=Math.hypot(px-(o.x+o.w/2),py-(o.y+o.h/2));if(d<31&&d<dist){best=o;dist=d;}}
    return best;
  }
  function interact(){
    const o=state.near;if(!o){toast("Tidak ada apa-apa di dekatmu.");return;}
    if(o.type==="pickup"){o.visible=false;state.memories++;$("item-count").textContent=state.memories;$("quest-progress").textContent=`${state.memories} / 3 kenangan ditemukan`;toast("✦ "+(state.memories===1?"Kamu menemukan sebuah kenangan!":"Kenangan terkumpul!"));if(state.memories===3){state.quest=1;$("quest-title").textContent="Kembali temui Mira";toast("Jurnal diperbarui: temui Mira!");}return;}
    if(o.type==="arcade"){startMini();return;}
    if(o===E.world.npc){
      if(state.memories<3){
        openDialogue("MIRA",["Hei, petualang! Aku sedang mengumpulkan tiga kenangan kecil untuk seseorang yang sangat spesial.","Katanya, kenangan itu tersebar di sekitar tempat ini. Coba cari yang berkilau, ya!","Kalau sudah terkumpul, kembali temui aku. Ada sesuatu yang ingin kuberikan."]);
      }else{
        openDialogue("MIRA",["Kamu berhasil mengumpulkan semuanya!","Setiap kenangan punya cerita. Dan hari ini, cerita paling indah adalah tentang kamu.","Ayo, ada satu kejutan terakhir menunggumu..."],finishQuest);
      }
    }
  }
  let dialogLines=[],dialogIndex=0,dialogOnComplete=null;
  function openDialogue(name,lines,onComplete=null){
    dialogLines=lines;dialogIndex=0;dialogOnComplete=onComplete;
    $("speaker").textContent=name;$("dialogue-text").textContent=lines[0];
    show("dialogue");$("stage").classList.add("dialogue-open");state.scene="dialogue";
  }
  function nextDialogue(){
    if(state.scene!=="dialogue")return;
    dialogIndex++;
    if(dialogIndex>=dialogLines.length){
      hide("dialogue");$("stage").classList.remove("dialogue-open");state.scene="world";
      const callback=dialogOnComplete;dialogOnComplete=null;
      if(callback)callback();
      return;
    }
    $("dialogue-text").textContent=dialogLines[dialogIndex];
  }
  function finishQuest(){
    openDialogue("A LITTLE SURPRISE",["Kamu sudah sampai di akhir petualangan kecil ini.","Tapi hadiah terbaik bukanlah benda yang bisa disimpan di tas...","Selamat ulang tahun. Semoga hari-harimu selalu dipenuhi hal-hal baik. ♥"]);
    $("status-text").textContent="QUEST COMPLETE · HAPPY BIRTHDAY";
  }
  function startMini(){state.scene="mini";state.miniScore=0;$("mini-title").textContent="Star Catch";$("mini-copy").textContent="Tangkap 3 bintang dengan mengetuknya.";const play=$("mini-play");play.innerHTML="";for(let i=0;i<5;i++){const b=document.createElement("button");b.className="mini-star";b.textContent="✦";b.onclick=()=>{if(b.disabled)return;b.disabled=true;b.style.opacity=".25";state.miniScore++;if(state.miniScore>=3){$("mini-copy").textContent="Hebat! Kamu menangkap cukup banyak bintang.";toast("Mini-game selesai!");}};play.appendChild(b);}show("mini-overlay");}
  function closeMini(){hide("mini-overlay");state.scene="world";toast("Bintang-bintang tersimpan di hatimu.");}
  function update(dt){
    if(state.scene==="dialogue"||state.scene==="mini"||state.scene!=="world")return;
    const k=E.keys,t=E.touch;let dx=0,dy=0;
    if(k.has("ArrowLeft")||k.has("a")||t.has("left"))dx--;if(k.has("ArrowRight")||k.has("d")||t.has("right"))dx++;
    if(k.has("ArrowUp")||k.has("w")||t.has("up"))dy--;if(k.has("ArrowDown")||k.has("s")||t.has("down"))dy++;
    const len=Math.hypot(dx,dy)||1;dx/=len;dy/=len;player.moving=!!(dx||dy);if(player.moving){player.frame=(player.frame+dt*8)%2;if(Math.abs(dx)>Math.abs(dy))player.dir=dx>0?"right":"left";else player.dir=dy>0?"down":"up";
      const nx=player.x+dx*player.speed*dt,ny=player.y+dy*player.speed*dt;
      if(!collide(nx,player.y))player.x=nx;if(!collide(player.x,ny))player.y=ny;
    }
    state.near=nearObject();if(state.toastTimer>0){state.toastTimer-=dt;if(state.toastTimer<=0)$("toast").classList.remove("show");}
  }
  function beginWorld(){E.world=makeWorld();E.player=player;state.scene="world";show("hud");hide("screen-create");$("day-label").textContent="DAY 01 · MORNING";toast("Temukan Mira di dekat jalan setapak.");}
  function save(){const data={x:player.x,y:player.y,memories:state.memories,heroName:state.heroName,hair:state.hair,shirt:state.shirt};localStorage.setItem("birthdayQuestSave",JSON.stringify(data));toast("Progress tersimpan di perangkat.");}
  function load(){try{const d=JSON.parse(localStorage.getItem("birthdayQuestSave"));if(!d)return false;Object.assign(state,{memories:d.memories||0,heroName:d.heroName||"Adventurer",hair:d.hair||state.hair,shirt:d.shirt||state.shirt});player.x=d.x||player.x;player.y=d.y||player.y;$("item-count").textContent=state.memories;$("quest-progress").textContent=`${state.memories} / 3 kenangan ditemukan`;if(state.memories>=3){state.quest=1;$("quest-title").textContent="Kembali temui Mira";}return true;}catch(e){return false;}}
  $("start-btn").onclick=()=>{hide("screen-menu");show("screen-create");drawPreview();};
  $("enter-world").onclick=()=>{state.heroName=$("hero-name").value.trim()||"Adventurer";beginWorld();};
  $("dialogue-next").addEventListener("click",e=>{e.preventDefault();e.stopPropagation();nextDialogue();});
  $("dialogue-next").addEventListener("pointerup",e=>{e.stopPropagation();});
  $("mini-close").onclick=closeMini;$("save-btn").onclick=save;
  function drawPreview(){const c=$("avatar-preview").getContext("2d");c.imageSmoothingEnabled=false;c.clearRect(0,0,96,112);c.fillStyle="#263d31";c.fillRect(0,0,96,112);drawPerson(c,41,39,state.shirt,state.hair);}
  document.querySelectorAll("#hair-swatches button").forEach(b=>b.onclick=()=>{document.querySelectorAll("#hair-swatches button").forEach(x=>x.classList.remove("selected"));b.classList.add("selected");state.hair=b.dataset.color;drawPreview();});
  document.querySelectorAll("#shirt-swatches button").forEach(b=>b.onclick=()=>{document.querySelectorAll("#shirt-swatches button").forEach(x=>x.classList.remove("selected"));b.classList.add("selected");state.shirt=b.dataset.color;drawPreview();});
  window.addEventListener("keydown",e=>{
    const key=e.key.toLowerCase();
    if(["arrowup","arrowdown","arrowleft","arrowright"," "].includes(key))e.preventDefault();
    E.keys.add(key);
    if((key==="e"||key===" ")&&state.scene==="dialogue"){e.preventDefault();nextDialogue();}
    else if((key==="e"||key===" ")&&state.scene==="world")interact();
  });
  window.addEventListener("keyup",e=>E.keys.delete(e.key.toLowerCase()));
  document.querySelectorAll("[data-dir]").forEach(b=>{const d=b.dataset.dir;const on=e=>{e.preventDefault();E.touch.add(d);};const off=e=>{e.preventDefault();E.touch.delete(d);};b.addEventListener("pointerdown",on);b.addEventListener("pointerup",off);b.addEventListener("pointerleave",off);b.addEventListener("pointercancel",off);});
  $("action-btn").addEventListener("pointerdown",e=>{e.preventDefault();interact();});
  async function toggleOrientation(){
    try{
      if(!document.fullscreenElement){
        const el=document.documentElement;
        if(el.requestFullscreen) await el.requestFullscreen();
      }
      if(screen.orientation && screen.orientation.lock){
        await screen.orientation.lock("landscape");
        toast("Mode landscape diaktifkan.");
      }else{
        toast("Putar HP ke samping. Browser ini tidak mendukung kunci rotasi otomatis.");
      }
    }catch(err){
      toast("Putar otomatis dibatasi browser. Aktifkan rotasi otomatis di HP.");
    }
  }
  $("rotate-btn").onclick=toggleOrientation;
  $("sound-btn").onclick=()=>toast("Audio akan ditambahkan pada tahap berikutnya.");
  load();E.start();window.BQGame={update};
})();