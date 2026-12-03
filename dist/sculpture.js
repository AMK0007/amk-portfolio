// A parametrically swept trefoil. Each rib follows the local frame of the curve.
(() => {
  const canvas = document.getElementById('knot');
  const slider = document.getElementById('rotate');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const tau = Math.PI * 2;
  const dot = (a,b) => a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  const unit = a => {const l=Math.hypot(...a);return a.map(x=>x/l);};
  const cross = (a,b) => [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const curve = t => [(2+.67*Math.cos(3*t))*Math.cos(2*t),(2+.67*Math.cos(3*t))*Math.sin(2*t),1.15*Math.sin(3*t)];
  const rings=330, sides=36, vertices=[], faces=[];
  for(let i=0;i<rings;i++){
    const t=i*tau/rings, center=curve(t), ahead=curve(t+.001);
    const tangent=unit(ahead.map((v,k)=>v-center[k]));
    const u=unit(cross(tangent,[0,0,1])), v=cross(tangent,u);
    const ridge=i%3===0?.36:.43;
    for(let j=0;j<sides;j++){
      const a=j*tau/sides, ca=Math.cos(a),sa=Math.sin(a);
      vertices.push(center.map((c,k)=>c+ridge*(u[k]*ca+v[k]*sa)));
      const m=(i+1)%rings,n=(j+1)%sides;
      faces.push([i*sides+j,m*sides+j,m*sides+n,i*sides+n]);
    }
  }
  const keyLight=unit([-.49,-.65,.75]), coolLight=unit([.65,-.4,.63]);
  const lightBand=(x,mid,width)=>Math.exp(-((x-mid)**2)/(width*width));
  let pending=false, lastWidth=0,lastHeight=0;
  function draw(){
    pending=false;
    const width=canvas.clientWidth,height=canvas.clientHeight;
    if(!width||!height)return;
    const ratio=Math.min(devicePixelRatio||1,1.75);
    if(width!==lastWidth||height!==lastHeight){canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);lastWidth=width;lastHeight=height;}
    ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,width,height);
    const angle=Number(slider.value)*Math.PI/180;
    const yaw=angle+.12, pitch=-.38, roll=-.46;
    const cy=Math.cos(yaw),sy=Math.sin(yaw),cx=Math.cos(pitch),sx=Math.sin(pitch),cr=Math.cos(roll),sr=Math.sin(roll);
    const rotate=p=>{
      const x=p[0]*cy+p[2]*sy,z=-p[0]*sy+p[2]*cy;
      const y=cx*p[1]-sx*z,depth=sx*p[1]+cx*z;
      return [x*cr-y*sr,x*sr+y*cr,depth];
    };
    const coords=vertices.map(rotate);
    const flat=coords.map(p=>[p[0]*12/(12-p[2]),p[1]*12/(12-p[2])]);
    let left=Infinity, right=-Infinity, top=Infinity, bottom=-Infinity;
    for (const [x,y] of flat) {
      left=Math.min(left,x);right=Math.max(right,x);
      top=Math.min(top,y);bottom=Math.max(bottom,y);
    }
    const scale=Math.min(width*.9/(right-left),height*.9/(bottom-top));
    const midX=(left+right)/2,midY=(top+bottom)/2;
    for (const p of flat) {
      p[0]=width*.5+(p[0]-midX)*scale;
      p[1]=height*.5+(p[1]-midY)*scale;
    }
    const tris=[];
    for(const f of faces){
      const a=coords[f[0]],b=coords[f[1]],c=coords[f[3]];
      const ab=b.map((x,k)=>x-a[k]),ac=c.map((x,k)=>x-a[k]);
      let n=unit(cross(ab,ac)).map(x=>-x);
      const view=unit([-a[0],-a[1],12-a[2]]);
      if(dot(n,view)<0)continue;
      const key=Math.max(0,dot(n,keyLight)),cool=Math.max(0,dot(n,coolLight));
      const refl=n.map((x,k)=>2*dot(n,view)*x-view[k]);
      const strip=lightBand(refl[1]+.23*refl[0],-.5,.24);
      const rim=lightBand(refl[0]-.2*refl[1],.70,.12);
      const glaze=.20+.80*key, silver=strip*.86+rim*.42;
      const channel=(base,shine)=>Math.min(255,Math.round(base*glaze+shine*silver));
      const color='rgb('+channel(36,224)+','+channel(65+28*cool,213)+','+channel(160+50*cool,128)+')';
      tris.push({depth:(a[2]+b[2]+c[2]+coords[f[2]][2])*.25, f,color});
    }
    tris.sort((a,b)=>a.depth-b.depth);
    ctx.lineWidth=.55;ctx.lineJoin='round';
    for(const face of tris){
      const p=flat[face.f[0]];ctx.beginPath();ctx.moveTo(...p);
      for(let j=1;j<4;j++)ctx.lineTo(...flat[face.f[j]]);
      ctx.closePath();ctx.fillStyle=ctx.strokeStyle=face.color;ctx.fill();ctx.stroke();
    }
  }
  function requestDraw(){if(!pending){pending=true;requestAnimationFrame(draw);}}
  slider.addEventListener('input',requestDraw);
  let drag=null;
  canvas.addEventListener('pointerdown',e=>{drag={x:e.clientX,start:Number(slider.value)};canvas.setPointerCapture(e.pointerId);});
  canvas.addEventListener('pointermove',e=>{
    if(!drag)return;
    const delta=(e.clientX-drag.x)*.7;
    slider.value=Math.round(((drag.start+delta+540)%360+360)%360-180);
    requestDraw();
  });
  const end=()=>{drag=null;};canvas.addEventListener('pointerup',end);canvas.addEventListener('pointercancel',end);
  new ResizeObserver(requestDraw).observe(canvas);requestDraw();
})();
