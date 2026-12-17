(() => {
  const E=window.BQEngine, $=id=>document.getElementById(id);
  const screens=["screen-menu","screen-create","mini-overlay"];
  const state={scene:"menu",heroName:"Adventurer",hair:"#5a352b",shirt:"#4f8f78",memories:0,quest:0,questStage:0,dialogue:0,miniScore:0,near:null,toastTimer:0,letters:{},completedMinis:[],dollsFound:0,keyObtained:false,puzzleSolved:false};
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
    // Three missing dolls are hidden in the forest and only become active after Mira gives the quest.
    const dollSpots=[{x:8*16,y:16*16,name:"Boneka Kelinci"},{x:37*16,y:9*16,name:"Boneka Beruang"},{x:44*16,y:26*16,name:"Boneka Kucing"}];
    const dolls=dollSpots.map((o,i)=>({x:o.x,y:o.y,w:14,h:15,type:"doll",visible:false,name:o.name,draw(c,x,y){
      c.fillStyle="#26352b88";c.fillRect(x+1,y+12,13,3);
      c.fillStyle=["#d8b58a","#9b7862","#d18c9b"][i];c.fillRect(x+3,y+4,8,8);c.fillRect(x+1,y+1,4,5);c.fillRect(x+9,y+1,4,5);
      c.fillStyle="#f4e5c5";c.fillRect(x+5,y+6,1,1);c.fillRect(x+9,y+6,1,1);
      c.fillStyle="#e8c878";c.fillRect(x+6,y+9,3,2);
    }}));
    dolls.forEach(o=>world.objects.push(o));
    const stations=[
      {x:8*16,y:26*16,id:"memory",label:"Peti Hutan"},
      {x:20*16,y:27*16,id:"lake",label:"Peti Danau"},
      {x:35*16,y:25*16,id:"cave",label:"Peti Kristal"},
      {x:43*16,y:17*16,id:"maze",label:"Peti Labirin"}
    ];
    const chests=stations.map(o=>({x:o.x,y:o.y,w:18,h:16,type:"arcade",visible:false,miniId:o.id,label:o.label,draw(c,x,y){
      c.fillStyle="#68452e";c.fillRect(x,y+5,18,11);c.fillStyle="#b98242";c.fillRect(x,y+2,18,7);
      c.fillStyle="#f0cf78";c.fillRect(x+7,y+5,4,6);c.fillRect(x+8,y+7,2,2);
      c.fillStyle="#f7dfa0";c.fillRect(x+2,y+3,14,1);
    }}));
    chests.forEach(o=>world.objects.push(o));
    const puzzle={x:40*16,y:7*16,w:20,h:20,type:"puzzle",visible:false,draw(c,x,y){
      c.fillStyle="#526a67";c.fillRect(x+2,y+5,16,13);c.fillStyle="#e4c77d";c.fillRect(x+5,y+1,10,8);c.fillStyle="#fff0ad";c.fillRect(x+8,y+3,4,4);
    }};
    const gate={x:46*16,y:19*16,w:22,h:30,type:"gate",visible:false,draw(c,x,y){
      c.fillStyle=state.keyObtained?"#c59a52":"#4b5047";c.fillRect(x,y,22,30);c.fillStyle="#25382e";c.fillRect(x+4,y+4,14,26);c.fillStyle="#e7c77b";c.fillRect(x+9,y+13,4,5);
    }};
    world.objects.push(puzzle,gate);
    world.npc=npc;world.dolls=dolls;world.chests=chests;world.puzzle=puzzle;world.gate=gate;return world;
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
    for(const o of E.world.objects){if(["pickup","doll","arcade","puzzle","gate"].includes(o.type)||o===E.world.npc)continue;if(r.x<o.x+o.w-5&&r.x+r.w>o.x+5&&r.y<o.y+o.h-4&&r.y+r.h>o.y+o.h-13)return true;}
    return false;
  }
  function nearObject(){
    const px=player.x+7,py=player.y+12;let best=null,dist=999;
    for(const o of E.world.objects){if(o.visible===false)continue;if(!["pickup","doll","arcade","puzzle","gate"].includes(o.type)&&o!==E.world.npc)continue;
      const d=Math.hypot(px-(o.x+o.w/2),py-(o.y+o.h/2));if(d<31&&d<dist){best=o;dist=d;}}
    return best;
  }
  function interact(){
    const o=state.near;
    if(!o){toast("Tidak ada apa-apa di dekatmu.");return;}
    if(o.type==="doll"){
      if(state.questStage!==1){toast("Belum ada yang perlu dicari di sini.");return;}
      o.visible=false;state.dollsFound++;state.memories=state.dollsFound;updateQuestUI();
      $("quest-progress").textContent=`${state.dollsFound} / 3 boneka ditemukan`;
      toast("Boneka ditemukan: "+o.name);
      if(state.dollsFound===3){state.questStage=2;state.quest=2;$("quest-title").textContent="Kembali temui Mira";toast("Ketiga boneka sudah ditemukan! Temui Mira.");}
      return;
    }
    if(o.type==="arcade"){
      if(state.questStage<2){toast("Mira belum membuka tantangan ini.");return;}
      if(state.completedMinis.includes(o.miniId)){toast("Peti ini sudah berhasil kamu dapatkan.");return;}
      startMini(o.miniId);return;
    }
    if(o.type==="puzzle"){
      if(state.questStage<3){toast("Kumpulkan keempat peti terlebih dahulu.");return;}
      openRiddle();
      return;
    }
    if(o.type==="gate"){
      if(!state.keyObtained){toast("Gerbang terkunci. Cari kunci dari teka-teki.");return;}
      openDialogue("GERBANG ULANG TAHUN",["Kunci berputar perlahan. Gerbang rahasia terbuka...","Di baliknya, hadiah terakhir menunggumu."],()=>{state.questStage=4;finishQuest();});
      return;
    }
    if(o===E.world.npc){
      if(state.questStage===0){
        openDialogue("MIRA",["Hei! Akhirnya ada yang datang. Aku Mira.","Tiga boneka kesayanganku hilang di hutan setelah hujan badai semalam. Aku sudah mencari ke mana-mana.","Maukah kamu membantuku menemukan ketiganya? Aku yakin masih tersembunyi di sekitar hutan."],()=>{
          state.questStage=1;state.quest=1;
          E.world.dolls.forEach(d=>d.visible=true);
          $("quest-title").textContent="Cari 3 boneka yang hilang";
          $("quest-progress").textContent="0 / 3 boneka ditemukan";
          toast("Misi baru: cari 3 boneka tersembunyi di hutan.");
        });
      }else if(state.questStage===1){
        openDialogue("MIRA",["Tolong cari di balik pepohonan, dekat rerumputan, dan sudut-sudut hutan.","Boneka-bonekanya kecil, jadi perhatikan sekelilingmu."]);
      }else if(state.questStage===2){
        openDialogue("MIRA",["Kamu menemukan semuanya! Terima kasih banyak.","Sebagai hadiah, aku sudah menyiapkan empat peti tantangan di beberapa tempat di hutan.","Selesaikan keempat mini-game untuk mendapatkan empat peti dan empat surat. Setelah itu, datanglah ke altar tua untuk mencari kunci gerbang."],()=>{
          state.questStage=2.5;E.world.chests.forEach(ch=>ch.visible=true);
          $("quest-title").textContent="Kumpulkan 4 peti tantangan";
          $("quest-progress").textContent=`${state.completedMinis.length} / 4 peti didapat`;
          toast("Empat peti tantangan telah muncul di hutan!");
        });
      }else if(state.questStage===2.5){
        openDialogue("MIRA",["Empat peti itu tersebar di hutan. Setiap peti menyimpan tantangan dan satu surat.","Setelah semuanya terkumpul, cari altar tua."]);
      }else if(state.questStage===3){
        openDialogue("MIRA",["Semua peti sudah kamu dapatkan. Sekarang pergilah ke altar tua.","Jawab teka-tekinya untuk memperoleh kunci gerbang rahasia."]);
      }else if(state.questStage>=4){
        openDialogue("MIRA",["Kamu berhasil melewati semuanya. Sekarang hadiah ulang tahunmu menunggu."]);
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
  const miniDefs=[
    {id:"memory",name:"Memory Forest",desc:"Cocokkan 6 pasang simbol hutan.",letter:"Surat dari Hutan",body:"Terima kasih sudah mau meluangkan waktu untuk hal-hal kecil. Kadang kebahagiaan bukan tentang sesuatu yang besar, tetapi tentang momen sederhana yang kita ingat lama."},
    {id:"lake",name:"Starry Lake",desc:"Kumpulkan 10 bintang dan hindari batu.",letter:"Surat dari Danau",body:"Semoga langkahmu selalu menemukan cahaya, bahkan saat jalan terasa gelap. Kalau suatu hari kamu lelah, ingat bahwa kamu tidak harus selalu kuat setiap saat."},
    {id:"cave",name:"Crystal Cave",desc:"Ingat urutan kristal dan ulangi nadanya.",letter:"Surat dari Gua Kristal",body:"Ada banyak hal indah tentang dirimu yang mungkin tidak selalu kamu sadari. Semoga kamu terus melihat dirimu dengan lembut, dan tidak lupa bangga pada perjalananmu sendiri."},
    {id:"maze",name:"Lost Gift Maze",desc:"Temukan kunci, lalu buka peti hadiah.",letter:"Surat dari Labirin",body:"Ke mana pun petualangan membawamu, semoga kamu selalu punya alasan untuk tersenyum, keberanian untuk mencoba lagi, dan seseorang yang senang melihatmu bahagia."}
  ];
  let miniCurrent=null, miniTimers=[], miniAnim=0, miniState={};
  function clearMiniJobs(){miniTimers.forEach(clearTimeout);miniTimers=[];cancelAnimationFrame(miniAnim);miniAnim=0;}
  function miniTimer(fn,ms){const id=setTimeout(fn,ms);miniTimers.push(id);return id;}
  function finishMini(id){
    if(state.completedMinis.includes(id))return;
    state.completedMinis.push(id);
    const def=miniDefs.find(x=>x.id===id);state.letters[id]=true;
    toast("Surat diperoleh: "+def.letter);
    const play=$("mini-play");play.innerHTML=`<div class="mini-win"><div class="letter-seal">✉</div><h3>Tantangan selesai!</h3><p>Kamu mendapatkan <b>${def.letter}</b>.</p><p class="small">Surat disimpan di jurnal. Isinya baru bisa dibaca di akhir petualangan.</p><button id="mini-again" class="primary">KEMBALI KE TANTANGAN</button></div>`;
    $("mini-copy").textContent="Satu kenangan baru berhasil kamu bawa pulang.";
    $("mini-close").textContent="KEMBALI KE DUNIA";
    $("mini-again").onclick=showMiniHub;
    updateQuestUI();
    if(state.completedMinis.length===4){
      state.questStage=3;
      if(E.world){E.world.puzzle.visible=true;E.world.gate.visible=true;}
      $("quest-title").textContent="Temukan altar dan pecahkan teka-teki";
      $("quest-progress").textContent="4 / 4 peti · cari altar tua";
      toast("Empat peti terkumpul! Altar tua kini muncul di hutan.");
    }else{
      $("quest-progress").textContent=`${state.completedMinis.length} / 4 peti didapat`;
    }
  }
  function updateQuestUI(){
    if(state.questStage===0)$("quest-progress").textContent="Temukan Mira di hutan";
    else if(state.questStage===1)$("quest-progress").textContent=`${state.dollsFound} / 3 boneka ditemukan`;
    else if(state.questStage===2||state.questStage===2.5)$("quest-progress").textContent=`${state.completedMinis.length} / 4 peti didapat`;
    else if(state.questStage===3)$("quest-progress").textContent="4 / 4 peti · cari altar tua";
    else $("quest-progress").textContent="Gerbang rahasia terbuka";
    $("item-count").textContent=state.dollsFound;
  }
  function showMiniHub(){
    clearMiniJobs();miniCurrent=null;state.scene="mini";
    $("mini-title").textContent="Empat Kenangan Kecil";
    $("mini-copy").textContent="Selesaikan setiap tantangan untuk mendapatkan satu surat. Semua surat akan dibuka di akhir.";
    const play=$("mini-play");play.innerHTML="";
    const grid=document.createElement("div");grid.className="mini-hub-grid";
    miniDefs.forEach((d,i)=>{
      const done=state.completedMinis.includes(d.id),b=document.createElement("button");
      b.className="mini-option";b.disabled=done;
      b.innerHTML=`<span class="mini-number">0${i+1}</span><b>${d.name}</b><small>${done?'✉ SURAT SUDAH DIDAPAT':d.desc}</small>`;
      b.onclick=()=>startMini(d.id);grid.appendChild(b);
    });
    play.appendChild(grid);$("mini-close").textContent="KEMBALI KE DUNIA";show("mini-overlay");
  }
  function startMini(id){
    clearMiniJobs();miniCurrent=id;state.scene="mini";
    const d=miniDefs.find(x=>x.id===id);$("mini-title").textContent=d.name;$("mini-copy").textContent=d.desc;
    $("mini-close").textContent="KEMBALI KE TANTANGAN";
    const play=$("mini-play");play.innerHTML="";
    if(id==="memory")startMemoryMini(play);
    if(id==="lake")startLakeMini(play);
    if(id==="cave")startCaveMini(play);
    if(id==="maze")startMazeMini(play);
    // The chest interaction changed the scene to "mini", but the overlay
    // was never made visible. This is why the chest looked unopenable.
    show("mini-overlay");
  }
  function startMemoryMini(play){
    const symbols=["🌙","🍄","🦋","🌸","🌿","🔮","🍁","🪻","🌙","🍄","🦋","🌸","🌿","🔮","🍁","🪻"].sort(()=>Math.random()-.5);
    const grid=document.createElement("div");grid.className="memory-mini-grid";play.appendChild(grid);
    const status=document.createElement("p");status.className="small mini-status";status.textContent="Hafalkan simbolnya...";play.appendChild(status);
    let first=null,lock=true,pairs=0,moves=0;
    symbols.forEach(sym=>{const b=document.createElement("button");b.className="memory-tile";b.textContent=sym;b.dataset.symbol=sym;b.dataset.open="1";grid.appendChild(b);
      b.onclick=()=>{if(lock||b.dataset.open==="1"||b.classList.contains("matched"))return;b.textContent=sym;b.dataset.open="1";if(!first){first=b;return;}moves++;lock=true;
        if(first.dataset.symbol===sym){first.classList.add("matched");b.classList.add("matched");first.disabled=b.disabled=true;first=null;pairs++;status.textContent=`Pasangan ${pairs}/8 · Langkah ${moves}`;lock=false;if(pairs===8)finishMini("memory");}
        else{const prev=first;first=null;miniTimer(()=>{prev.textContent="?";b.textContent="?";prev.dataset.open=b.dataset.open="0";lock=false;},650);}
      };
    });
    miniTimer(()=>{grid.querySelectorAll("button").forEach(b=>{b.textContent="?";b.dataset.open="0";});lock=false;status.textContent="Cocokkan 8 pasang dalam langkah sesedikit mungkin!";},1300);
  }
  function startLakeMini(play){
    const wrap=document.createElement("div");wrap.className="lake-mini";wrap.innerHTML='<canvas id="lake-mini-canvas" width="420" height="156"></canvas><div class="lake-mini-controls"><button id="lake-left">◀</button><b id="lake-score">Bintang 0/14 · 22 detik</b><button id="lake-right">▶</button></div>';
    play.appendChild(wrap);const cv=$("lake-mini-canvas"),c=cv.getContext("2d");let boat=210,dir=0,score=0,time=22,last=performance.now(),fall=[],active=true;
    const move=e=>{const r=cv.getBoundingClientRect();boat=Math.max(14,Math.min(406,(e.clientX-r.left)/r.width*420));};
    cv.addEventListener("pointerdown",e=>{cv.setPointerCapture(e.pointerId);move(e);});cv.addEventListener("pointermove",e=>{if(e.buttons||e.pointerType==="touch")move(e);});
    $("lake-left").onpointerdown=()=>dir=-1;$("lake-right").onpointerdown=()=>dir=1;
    ["lake-left","lake-right"].forEach(k=>$(k).onpointerup=()=>dir=0);
    function frame(now){if(!active)return;const dt=Math.min(.05,(now-last)/1000);last=now;time-=dt;if(Math.random()<.12)fall.push({x:12+Math.random()*396,y:-8,v:85+Math.random()*90,rock:Math.random()<.38,hit:false});boat=Math.max(14,Math.min(406,boat+dir*230*dt));
      c.fillStyle="#183650";c.fillRect(0,0,420,156);c.fillStyle="#4f89aa";for(let i=0;i<14;i++)c.fillRect((i*41+now/35)%420,25+(i*19)%110,12,2);
      c.fillStyle="#e9c56e";c.fillRect(boat-14,133,28,9);c.fillStyle="#fff2a8";c.fillRect(boat-7,128,14,5);
      fall.forEach(o=>{o.y+=o.v*dt;c.font="17px sans-serif";c.fillStyle=o.rock?"#b8c6d1":"#ffe08a";c.fillText(o.rock?"●":"✦",o.x,o.y);if(o.y>122&&o.y<151&&Math.abs(o.x-boat)<21&&!o.hit){o.hit=true;if(o.rock)time=Math.max(0,time-3);else score++;}});
      fall=fall.filter(o=>o.y<165&&!o.hit);$("lake-score").textContent=`Bintang ${score}/14 · ${Math.ceil(time)} detik`;
      if(score>=14){active=false;finishMini("lake");return;}if(time<=0){active=false;wrap.querySelector(".lake-mini-controls").innerHTML='<b>Waktu habis. Coba lagi!</b><button id="lake-retry">ULANGI</button>';$("lake-retry").onclick=()=>startMini("lake");return;}miniAnim=requestAnimationFrame(frame);
    }miniAnim=requestAnimationFrame(frame);
  }
  function startCaveMini(play){
    const status=document.createElement("p");status.className="small mini-status";play.appendChild(status);
    const buttons=document.createElement("div");buttons.className="crystal-mini-grid";buttons.innerHTML='<button data-c="0">◆</button><button data-c="1">✦</button><button data-c="2">❖</button><button data-c="3">✧</button>';play.appendChild(buttons);
    const patterns=[[0,2,1,3],[3,1,0,2,1],[2,0,3,1,2,3,0]];let round=0,sequence=[],entry=[],showing=false;
    function flash(n){const b=buttons.querySelector(`[data-c="${n}"]`);b.classList.add("flash");miniTimer(()=>b.classList.remove("flash"),280);}
    function begin(){sequence=patterns[round];entry=[];showing=true;buttons.querySelectorAll("button").forEach(b=>b.disabled=true);status.textContent=`Amati pola ${round+1}/3...`;let i=0;function step(){if(i>=sequence.length){showing=false;buttons.querySelectorAll("button").forEach(b=>b.disabled=false);status.textContent=`Ulangi urutan · Ronde ${round+1}/3`;return;}flash(sequence[i++]);miniTimer(step,390);}miniTimer(step,350);}
    buttons.querySelectorAll("button").forEach(b=>b.onclick=()=>{if(showing)return;const n=+b.dataset.c;flash(n);entry.push(n);if(sequence[entry.length-1]!==n){showing=true;status.textContent="Belum tepat. Pola diulang...";miniTimer(begin,700);return;}if(entry.length===sequence.length){round++;if(round===3){finishMini("cave");return;}showing=true;status.textContent="Bagus! Bersiap untuk pola berikutnya...";miniTimer(begin,700);}});
    const replay=document.createElement("button");replay.className="mini-choice";replay.textContent="ULANGI POLA";replay.onclick=()=>{if(!showing)begin();};play.appendChild(replay);begin();
  }
  function startMazeMini(play){
    const layout=["#########","#S..#...#","###.#.#.#","#...#.#K#","#.###.#.#","#.....#.#","#.#####.#","#.......G","#########"];
    let x=1,y=1,key=false,done=false;const grid=document.createElement("div");grid.className="maze-mini-grid";play.appendChild(grid);
    const status=document.createElement("p");status.className="small mini-status";status.textContent="Cari kunci 🔑, lalu menuju hadiah 🎁.";play.appendChild(status);
    const pad=document.createElement("div");pad.className="maze-mini-pad";pad.innerHTML='<span></span><button data-d="0,-1">▲</button><span></span><button data-d="-1,0">◀</button><button data-d="0,1">▼</button><button data-d="1,0">▶</button>';play.appendChild(pad);
    function render(){grid.innerHTML="";layout.forEach((row,yy)=>[...row].forEach((tile,xx)=>{const cell=document.createElement("div");cell.className="maze-mini-cell";if(xx===x&&yy===y){cell.classList.add("hero");cell.textContent="●";}else if(tile==="#")cell.classList.add("wall");else if(tile==="K"&&!key)cell.textContent="🔑";else if(tile==="G")cell.textContent=key?"🎁":"🔒";grid.appendChild(cell);}));}
    function step(dx,dy){if(done)return;const nx=x+dx,ny=y+dy;if(layout[ny]?.[nx]==="#")return;x=nx;y=ny;if(layout[y][x]==="K"){key=true;status.textContent="Kunci didapat! Sekarang cari peti hadiah.";}if(layout[y][x]==="G"){if(!key){status.textContent="Peti masih terkunci. Cari kunci dulu!";}else{done=true;finishMini("maze");return;}}render();}
    pad.querySelectorAll("button").forEach(b=>b.onclick=()=>{const [dx,dy]=b.dataset.d.split(",").map(Number);step(dx,dy);});render();
  }
  function openRiddle(){
    clearMiniJobs();state.scene="mini";miniCurrent=null;
    $("mini-title").textContent="Altar Tua";
    $("mini-copy").textContent="Sebuah tulisan terukir di batu. Pecahkan teka-tekinya untuk mendapatkan kunci.";
    const play=$("mini-play");play.innerHTML="";
    const box=document.createElement("div");box.className="riddle-box";
    box.innerHTML='<div class="riddle-glyph">ᛟ ✦ ᚱ</div><h3>Teka-teki Penjaga</h3><p>Aku selalu mengikutimu, tetapi tak bisa disentuh. Aku muncul saat ada cahaya dan menghilang dalam gelap. Apakah aku?</p>';
    const answers=[["Bayangan",true],["Angin",false],["Gema",false],["Waktu",false]];
    const choices=document.createElement("div");choices.className="riddle-choices";
    answers.sort(()=>Math.random()-.5).forEach(([label,correct])=>{
      const b=document.createElement("button");b.className="mini-choice";b.textContent=label;
      b.onclick=()=>{
        if(correct){
          state.keyObtained=true;state.puzzleSolved=true;state.questStage=3.5;
          E.world.gate.visible=true;
          $("quest-title").textContent="Buka gerbang rahasia";
          $("quest-progress").textContent="Kunci kuno didapat · menuju gerbang";
          box.innerHTML='<div class="letter-seal">✦</div><h3>Jawaban benar!</h3><p>Batu altar bergetar dan mengeluarkan sebuah kunci kuno.</p><button id="riddle-return" class="primary">KEMBALI KE HUTAN</button>';
          $("riddle-return").onclick=()=>{hide("mini-overlay");state.scene="world";toast("Kunci kuno didapat. Cari gerbang rahasia!");};
        }else{
          b.disabled=true;b.textContent=label+" · belum tepat";toast("Belum tepat. Coba jawaban lain.");
        }
      };
      choices.appendChild(b);
    });
    box.appendChild(choices);play.appendChild(box);
    $("mini-close").textContent="KEMBALI KE HUTAN";show("mini-overlay");
  }
  function finishQuest(){
    state.scene="world";hide("dialogue");$("stage").classList.remove("dialogue-open");
    $("status-text").textContent="QUEST COMPLETE · HAPPY BIRTHDAY";
    showLetters();
  }
  function showLetters(){
    state.scene="letters";const layer=$("letters-overlay");const list=$("letters-list");list.innerHTML="";
    miniDefs.forEach((d,i)=>{const article=document.createElement("article");article.className="letter-card";article.innerHTML=`<div class="letter-top">✉ SURAT 0${i+1}</div><h3>${d.letter}</h3><p>${d.body}</p>`;list.appendChild(article);});
    show("letters-overlay");
  }
  function closeLetters(){hide("letters-overlay");state.scene="world";toast("Terima kasih sudah menyelesaikan Birthday Quest. ♥");}
  function closeMini(){if(miniCurrent){showMiniHub();return;}hide("mini-overlay");state.scene="world";toast("Kamu kembali ke petualangan.");}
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
  function beginWorld(){
    E.world=makeWorld();E.player=player;state.scene="world";show("hud");hide("screen-create");
    $("day-label").textContent="DAY 01 · RAINY MORNING";
    E.world.dolls.forEach((d,i)=>d.visible=state.questStage>=1 && state.questStage<2 && i>=state.dollsFound);
    E.world.chests.forEach(ch=>ch.visible=state.questStage>=2.5);
    E.world.puzzle.visible=state.questStage>=3;
    E.world.gate.visible=state.questStage>=3;
    $("quest-title").textContent=state.questStage===0?"Temukan Mira":state.questStage===1?"Cari 3 boneka yang hilang":state.questStage<3?"Kumpulkan 4 peti":state.questStage===3?"Pecahkan teka-teki altar":"Buka gerbang rahasia";
    toast(state.questStage===0?"Temukan Mira di dekat jalan setapak.":"Lanjutkan misi terakhirmu.");
    updateQuestUI();
  }
  function save(){const data={x:player.x,y:player.y,memories:state.memories,dollsFound:state.dollsFound,questStage:state.questStage,keyObtained:state.keyObtained,heroName:state.heroName,hair:state.hair,shirt:state.shirt,completedMinis:state.completedMinis};localStorage.setItem("birthdayQuestSave",JSON.stringify(data));toast("Progress tersimpan di perangkat.");}
  function load(){try{const d=JSON.parse(localStorage.getItem("birthdayQuestSave"));if(!d)return false;Object.assign(state,{memories:d.memories||0,dollsFound:d.dollsFound||0,questStage:d.questStage||0,keyObtained:!!d.keyObtained,heroName:d.heroName||"Adventurer",hair:d.hair||state.hair,shirt:d.shirt||state.shirt,completedMinis:Array.isArray(d.completedMinis)?d.completedMinis:[]});player.x=d.x||player.x;player.y=d.y||player.y;$("item-count").textContent=state.memories;$("quest-progress").textContent=`${state.memories} / 3 kenangan ditemukan`;updateQuestUI();if(state.memories>=3){state.quest=1;$("quest-title").textContent=state.completedMinis.length===4?"Kembali temui Mira":"Temukan empat surat";}return true;}catch(e){return false;}}
  $("start-btn").onclick=()=>{hide("screen-menu");show("screen-create");drawPreview();};
  $("enter-world").onclick=()=>{state.heroName=$("hero-name").value.trim()||"Adventurer";beginWorld();};
  $("dialogue-next").addEventListener("click",e=>{e.preventDefault();e.stopPropagation();nextDialogue();});
  $("dialogue-next").addEventListener("pointerup",e=>{e.stopPropagation();});
  $("mini-close").onclick=closeMini;$("letters-close").onclick=closeLetters;$("save-btn").onclick=save;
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
        toast("UI menyesuaikan layar. Putar HP jika ingin tampilan landscape.");
      }
    }catch(err){
      toast("Putar otomatis dibatasi browser. Aktifkan rotasi otomatis di HP.");
    }
  }
  $("rotate-btn").onclick=toggleOrientation;
  $("sound-btn").onclick=()=>toast("Audio akan ditambahkan pada tahap berikutnya.");
  load();E.start();window.BQGame={update};
})();