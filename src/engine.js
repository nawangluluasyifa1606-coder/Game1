/* Birthday Quest: lightweight 2D engine foundation */
(() => {
  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d", { alpha:false });
  ctx.imageSmoothingEnabled = false;
  const TILE = 16, W = 52, H = 34;
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const Engine = {
    canvas, ctx, TILE, W, H, world:null, player:null, camera:{x:0,y:0},
    keys:new Set(), touch:new Set(), last:0, running:false,
    resize(){ctx.imageSmoothingEnabled=false;},
    start(){this.running=true;this.last=performance.now();requestAnimationFrame(this.frame.bind(this));},
    frame(t){if(!this.running)return;const dt=Math.min((t-this.last)/1000,.04);this.last=t;
      if(window.BQGame){BQGame.update(dt);this.render();}requestAnimationFrame(this.frame.bind(this));},
    render(){const c=ctx, w=canvas.width,h=canvas.height,p=this.player,cam=this.camera;
      c.fillStyle="#24372b";c.fillRect(0,0,w,h);
      if(!this.world)return;
      const maxX=this.world.width*TILE-w,maxY=this.world.height*TILE-h;
      cam.x=clamp(p.x-w/2+8,0,Math.max(0,maxX));cam.y=clamp(p.y-h/2+8,0,Math.max(0,maxY));
      const sx=Math.floor(cam.x/TILE),sy=Math.floor(cam.y/TILE),ex=Math.ceil((cam.x+w)/TILE)+1,ey=Math.ceil((cam.y+h)/TILE)+1;
      for(let y=sy;y<ey;y++)for(let x=sx;x<ex;x++){const tile=this.world.tiles[y]?.[x]??0;drawTile(c,x*TILE-cam.x,y*TILE-cam.y,tile,x,y);}
      const actors=[...this.world.objects.filter(o=>o.visible!==false),p].sort((a,b)=>(a.y+a.h)-(b.y+b.h));
      for(const a of actors){if(a.draw)a.draw(c,Math.round(a.x-cam.x),Math.round(a.y-cam.y));}
      drawRain(c,w,h,performance.now()/10);
      drawVignette(c,w,h);
    }
  };
  function drawTile(c,x,y,t,gx,gy){
    const palettes={0:"#477b50",1:"#548a55",2:"#47784b",3:"#9b8557",4:"#6c9b65",5:"#477e89",6:"#b6a06a"};
    c.fillStyle=palettes[t]||palettes[0];c.fillRect(x,y,16,16);
    if(t<=2){c.fillStyle=t===1?"#72a96a":"#5b9560";c.fillRect(x+((gx*7+gy*3)%12),y+((gx*5+gy*11)%12),2,2);if((gx*13+gy*7)%29===0){c.fillStyle="#d4bd72";c.fillRect(x+7,y+5,2,2);}}
    if(t===3){c.fillStyle="#b49a68";c.fillRect(x+2,y+3,3,2);c.fillRect(x+10,y+11,2,2);}
    if(t===5){c.fillStyle="#78aeb0";c.fillRect(x+((gx+gy)%9),y+5,4,1);}
    if(t===6){c.fillStyle="#d2bd80";c.fillRect(x,y,16,2);}
  }
  function drawRain(c,w,h,t){
    // Dense diagonal rain, layered over the forest world.
    c.save();c.globalAlpha=.48;c.strokeStyle="#a9c7c8";c.lineWidth=1;
    const count=Math.floor(w*h/1150);
    for(let i=0;i<count;i++){
      const x=(i*47+(t*.34))%w;
      const y=(i*83+(t*.78))%h;
      c.beginPath();c.moveTo(x,y);c.lineTo(x-4,y+11);c.stroke();
    }
    c.restore();
    c.fillStyle="#172c2d22";c.fillRect(0,0,w,h);
  }
  function drawVignette(c,w,h){const g=c.createRadialGradient(w/2,h/2,50,w/2,h/2,Math.max(w,h)*.72);g.addColorStop(.65,"#09150b00");g.addColorStop(1,"#09150b55");c.fillStyle=g;c.fillRect(0,0,w,h);}
  Engine.makeSprite=(palette,dir="down",frame=0)=>({palette,dir,frame});
  window.BQEngine=Engine;
})();