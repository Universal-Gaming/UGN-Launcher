(function(){
'use strict';
const map={house:{houseLights:0},lights:[],rivers:[],falls:[[-2,-.16,15,4],[-12,-.16,12,1.65]]}
for(const [x,y,z,w] of map.falls)for(let i=x;i<x+w;i++)for(let j=x===-2?0:2;j<z;j++)map.rivers.push([i,y,j])

;
'use strict'
const {min,max,round,abs,sin,cos,sqrt,floor,pow,exp,PI}=Math
const canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d',{alpha:false})
const clamp=(v,m=0,M=1)=>min(M,max(v,m)),lerp=(a,b,r)=>a+(b-a)*r
const packed=(r,g,b)=>0xff000000|min(255,r)|(min(255,g)<<8)|(min(255,b)<<16)
const blend=(a,b,t)=>{let k=256-t;return 0xff000000|(((a&0xff00ff)*k+(b&0xff00ff)*t)>>8&0xff00ff)|(((a&0xff00)*k+(b&0xff00)*t)>>8&0xff00)}
let seed=781
const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
const palette=['000000','84bf3c','976141','7d7782','63373b','388142','74aa31','ff88b2','ffc3db','542336','c93523','ffbc4c','ffeecc','25455e','ffb12d','534c5b','6fbbac','a04c32','b7dc3a' ,'976141','73ceea','dc417c','ff82ae','ffb6cb','ff93bb','14513b','228050','61ac49','75be51','61373b','211725','452232','fff5db','ff92aa','f7cae5','f98238','bd7644','cf916b','75426a','9f5842','73392e','ffcf88','248994','eaa985']
// Material tiles use quantised, colour-graded light levels.
const texture=new Uint32Array(palette.length*16384),shade=new Float32Array(palette.length*256)
for(let m=0;m<palette.length;m++){
 const large=Array.from({length:64},rnd),bars=Array.from({length:16},rnd)
 for(let p=0;p<256;p++){
 let x=p&15,y=p>>4
 let f=.806+.25*large[(y>>1)*8+(x>>1)]+.147*rnd()
 if(m===3||m===15)f*=.88+.18*large[(y>>1)*8+(x>>2)]
 if(m===4||m===9)f=.65+.45*bars[x]+rnd()*.17
 if(m===13)f=.91+.19*rnd()-(x%4===0?.24:0)-(y%8===0?.17:0)
 if(m===10||m===17)f=.87+.15*rnd()+bars[y]*.08-(y%5===0?.2:0)
 if(m>=5&&m<=8)f*=.875+.25*rnd()
 if(m===11)f=1.14
 if(m===20)f=.56+.52*bars[x]+rnd()*.13
 if(m>=21&&m<=28){
  let cluster=large[(y>>1)*8+(x>>1)]
  f=.74+cluster*.31+rnd()*.18
  if(m===24||m===28)f=(cluster<.28||rnd()<.25)?0:f*1.13
 }
 if(m===29)f=.67+.43*bars[(x+(y>>3))%16]+.15*rnd()
 shade[m*256+p]=f
 }}
let dusk=-1
function lighting(v){
 dusk=v
 for(let m=0;m<palette.length;m++)for(let p=0;p<256;p++){
 let col=parseInt(palette[m===19&&(p>>4)>11-((p*13)%4)?1:m],16)
 for(let l=0;l<64;l++){
 let strength=l/32,glow=m===11
 let light=(room.level?(.92+.08*shade[m*256+p]):shade[m*256+p])*strength
 let warm=clamp(strength-.64)
 let r=(col>>16)*light*(.88+warm*.36)+6,g=(col>>8&255)*light*(.94+.14*warm)+6,b=(col&255)*light*(1.16-warm*.4)+14
 if(!glow){r*=1-.43*v;g*=1-.64*v;b*=1-.29*v}
 if(m>=21&&m<=24){
   g*=1.04;b*=.97
   r+=17*(1-v)
   if(shade[m*256+p]>1.104){g+=30*(1-v*.7);b+=15}
 }
 if(room.level){if(room.mood===1){g*=.59;b*=1.42;if(glow){r=210;b=255}}else if(room.mood===2){r*=.54;g*=1.08;b*=1.29;if(glow){b=255;g=253}}else{g*=.87;b*=.79}}
 texture[(m*64+l)*256+p]=light?packed(r,g,b):0
 }}}
let W,H,N,frame,pixels,zBuf,world,sky,mirror,mask,eyeX,eyeY,eyeZ,sy,cy,sp,cp,f,model,low=false
const VX=new Float64Array(6),VY=new Float64Array(6),VZ=new Float64Array(6),U=[0,0,0,0],V=[0,0,0,0],L=[0,0,0,0]
function project(x,y,z,i){
 let dx=x-eyeX,dz=z-eyeZ,dy=y-eyeY,forward=-dx*sy-dz*cy
 let depth=forward*cp-dy*sp
 let s=f/depth
 VX[i]=W*.5+(dx*cy-dz*sy)*s;VY[i]=H*.5-(dy*cp+forward*sp)*s;VZ[i]=1/depth
}
let target,fogC,fog,refY=0
function tri(j,k,l,base){
 if(VY[j]>VY[k]){let t=j;j=k;k=t}
 if(VY[k]>VY[l]){let t=k;k=l;l=t}
 if(VY[j]>VY[k]){let t=j;j=k;k=t}
 let x=VX[j],y=VY[j],dx=VX[k]-x,dy=VY[k]-y,bx=VX[l]-x,by=VY[l]-y
 let bottom=min(H,Math.ceil(y+by)),start=max(0,Math.ceil(y))
 if(bottom<=start)return
 let det=dx*by-dy*bx
 if(abs(det)<.0001)return
 let a=by/det,b=-dy/det,c=-bx/det,d=dx/det
 let z=VZ[j],u=U[j],v=V[j],light=L[j]
 let zx=(VZ[k]-z)*a+(VZ[l]-z)*b,zy=(VZ[k]-z)*c+(VZ[l]-z)*d
 let ux=(U[k]-u)*a+(U[l]-u)*b,uy=(U[k]-u)*c+(U[l]-u)*d
 let vx=(V[k]-v)*a+(V[l]-v)*b,vy=(V[k]-v)*c+(V[l]-v)*d
 let lx=(L[k]-light)*a+(L[l]-light)*b,ly=(L[k]-light)*c+(L[l]-light)*d
 let m1=bx/by,m2=dx/dy,m3=(bx-dx)/(by-dy)
 for(let Y=start;Y<bottom;Y++){
 let yy=Y-y,X1=x+yy*m1,X2=yy<dy?x+yy*m2:VX[k]+(yy-dy)*m3
 let startX=max(0,Math.ceil(min(X1,X2)-.0001)),endX=min(W,Math.ceil(max(X1,X2)+.0001))
 let xx=startX-x,iz=z+zy*yy+zx*xx,uu=u+uy*yy+ux*xx,vv=v+vy*yy+vx*xx,li=light+ly*yy+lx*xx
 if(base>=1000000){
 const buf=surfaces[base-1000000][mip],shift=9-mip
 for(let pos=Y*W+startX,end=Y*W+endX;pos<end;pos++,iz+=zx,uu+=ux,vv+=vx){
 if(iz<=zBuf[pos])continue
 const color=buf[(((floor(vv/iz)&511)>>mip)<<shift)+((floor(uu/iz)&511)>>mip)]
 if((color>>>24)<104)continue
 zBuf[pos]=iz
 let litColor=packed((color&255)*redGain+3,(color>>8&255)*greenGain+3,(color>>16&255)*blueGain+7)
 target[pos]=iz<.0125?blend(litColor,fogC,floor(min(184,(.0125-iz)*24500))):litColor
 }
 continue
 }
 for(let pos=Y*W+startX,end=Y*W+endX;pos<end;pos++,iz+=zx,uu+=ux,vv+=vx,li+=lx){
 if(iz<=zBuf[pos])continue
 if(base<0){zBuf[pos]=iz;mask[pos]=-base;continue}
 let color=texture[base+(min(63,li|0)<<8)+((vv&15)<<4)+(uu&15)]
 if(!color)continue
 zBuf[pos]=iz
 target[pos]=fog?blend(color,fogC,fog):color
 }}}
// Clip against the near plane during the pass through the timber frame.
// A face that straddles the camera must remain partially visible.
function clippedFace(x,y,z,x1,y1,z1,axis,base){
 let polygon=[]
 for(let i=0;i<4;i++){
  let X=i===1||i===2?x1:x,Y=i>=2?y1:y,Z=(axis===0?i===1||i===2:i>=2)?z1:z
  polygon.push([X,Y,Z,U[i],V[i],L[i],((eyeX-X)*sy+(eyeZ-Z)*cy)*cp-(Y-eyeY)*sp])
 }
 let prev=polygon[3],k=0,near=.15
 function emit(v){
  project(v[0],v[1],v[2],k)
  U[k]=v[3];V[k]=v[4];L[k]=v[5];k++
 }
 for(const cur of polygon){
  if((cur[6]>near)!==(prev[6]>near)){
   let r=(near-prev[6])/(cur[6]-prev[6])
   emit(prev.map((v,i)=>lerp(v,cur[i],r)))
  }
  if(cur[6]>near)emit(cur)
  prev=cur
 }
 for(let i=2;i<k;i++)tri(0,i-1,i,base)
}
function face(x,y,z,w,h,n,m,a,b,c,d){
 let axis=n%3
 let x1=x+(axis?w:0),z1=z+(axis===0?w:axis===1?h:0),y1=y+(axis===1?0:h)
 if(refY){
 if(y1<refY)return
 y=2*refY-y;y1=2*refY-y1
 }
 project(x,y,z,0);project(x1,y,axis===0?z1:z,1);project(x1,y1,z1,2);project(x,y1,axis===0?z:z1,3)
 U[0]=U[3]=V[0]=V[1]=0
 U[1]=U[2]=16*w;V[2]=V[3]=16*h;L[0]=a*.32;L[1]=b*.32;L[2]=c*.32;L[3]=d*.32
 let base=m<0?m:m*16384
 if(VZ[0]<=0||VZ[1]<=0||VZ[2]<=0||VZ[3]<=0||max(VZ[0],VZ[1],VZ[2],VZ[3])>6.6){
  if(max(VZ[0],VZ[1],VZ[2],VZ[3])>0)clippedFace(x,y,z,x1,y1,z1,axis,base)
  return
 }
 if(max(VX[0],VX[1],VX[2],VX[3])<0||min(VX[0],VX[1],VX[2],VX[3])>=W||max(VY[0],VY[1],VY[2],VY[3])<0||min(VY[0],VY[1],VY[2],VY[3])>=H)return
 let width=abs(VX[1]-VX[0])+abs(VY[1]-VY[0]),height=abs(VX[3]-VX[0])+abs(VY[3]-VY[0])
 if(m>0&&width*height<.17)return
 tri(0,1,2,base);tri(0,2,3,base)
}
function drawModel(output,plane){
 refY=plane;target=output;zBuf.fill(0)
 fogC=dusk>.5?packed(102,78,147):packed(205,201,214);fog=0;drawNature(plane)
 refY=0
}
const sea=-18
const img=new Image()
img.onload=()=>{dirty=true}
let skyC=document.createElement('canvas'),g=skyC.getContext('2d',{willReadFrequently:true})
let horizon
function resize(scale){
 const w=max(1,round(innerWidth*scale)),h=max(1,round(innerHeight*scale))
 if(w===W&&h===H&&frame)return
 W=canvas.width=w;H=canvas.height=h;N=W*H
 frame=ctx.createImageData(W,H);pixels=new Uint32Array(frame.data.buffer)
 skyC.width=W;skyC.height=H;zBuf=new Float32Array(N)
 world=new Uint32Array(N);mirror=new Uint32Array(N);mask=new Uint8Array(N)
}
// Sample above and below the horizon from the same sky, including the part
// outside the camera's view. Clamping to the screen edge stretches a row
// of clouds into long columns when the camera pitches down.
function environment(yaw){
 horizon=H*.5-f*sp/cp
 const sw=max(W*1.2,H*2.36),sh=sw*.5,line=min(sh*.514,H*.99)
 const zenith=blend(packed(49,116,204),packed(25,12,76),round(dusk*256))
 const clearSky=g.createLinearGradient(0,0,0,line)
 clearSky.addColorStop(0,'#3778d9');clearSky.addColorStop(.65,'#89c6fc');clearSky.addColorStop(1,'#ffdfcf')
 g.fillStyle=clearSky;g.fillRect(0,0,W,H)
 if(img.naturalWidth&&img.complete)g.drawImage(img,(W-sw)*(.51-.42*sin(yaw)),line-sh*.514,sw,sh)
 if(dusk>0){
  g.fillStyle='rgba(34,8,79,'+dusk*.69+')';g.fillRect(0,0,W,H)
  let grad=g.createLinearGradient(0,0,0,line)
  grad.addColorStop(0,'rgba(5,8,45,'+.63*dusk+')');grad.addColorStop(.65,'rgba(235,82,110,'+.33*dusk+')');grad.addColorStop(1,'rgba(255,154,56,'+.83*dusk+')')
  g.fillStyle=grad;g.fillRect(0,0,W,H)
  for(let i=0;i<150;i++){g.fillStyle='rgba(255,255,255,'+dusk*(.26+.22*sin(i))+')';g.fillRect((i*.67843%1)*W,(i*.345283%1)*line*.73,1.6,1.6)}
 }
 const haze=g.createLinearGradient(0,line-H*.12,0,line)
 const hc=dusk>.5?'255,150,141':'255,238,218'
 haze.addColorStop(0,'rgba('+hc+',0)');haze.addColorStop(1,'rgba('+hc+',.86)')
 g.fillStyle=haze;g.fillRect(0,0,W,line+1)
 const dome=new Uint32Array(g.getImageData(0,0,W,H).data.buffer)
 if(!sky||sky.length!==N)sky=new Uint32Array(N)
 for(let y=0;y<H;y++){
  const elevation=line-abs(horizon-y),i=y*W
  if(elevation<=0){sky.fill(zenith,i,i+W);continue}
  const row=clamp(round(elevation),0,H-1)*W
  if(elevation>=H*.23)sky.set(dome.subarray(row,row+W),i)
  else{
   const fade=round(256*smooth(elevation/(H*.23)))
   for(let x=0;x<W;x++)sky[i+x]=blend(zenith,dome[row+x],fade)
  }
 }
 mirror.set(sky)
}
let riverMirror=new Uint32Array(0),riverOn=false
function rebuild(yaw){
 environment(yaw)
 drawModel(mirror,sea)
 refY=sea;fog=0
 for(let [x,y,z,w] of map.falls){
 face(x,sea,z,w,y-sea,2,20,160,160,89,89)
 face(x,sea,z+.83,w,y-sea,2,20,160,160,89,89)
 face(x,sea,z,.83,y-sea,0,20,126,126,73,73)
 face(x+w,sea,z,.83,y-sea,0,20,126,126,73,73)
 }
 refY=0
 riverOn=eyeY>0
 if(riverOn){
 if(riverMirror.length!==N)riverMirror=new Uint32Array(N)
 riverMirror.set(sky)
 drawModel(riverMirror,-.16)
 }
 world.set(sky);drawModel(world,0)
 mask.fill(0)
 for(let [x,y,z] of map.rivers)if(riverOn)face(x,y,z,1,1,1,-1,0,0,0,0)
 for(let [x,y,z,w] of map.falls){
 face(x,y,z,w,.83,1,-1,0,0,0,0)
 face(x,sea,z,w,y-sea,2,-2,0,0,0,0)
 face(x,sea,z+.83,w,y-sea,2,-2,0,0,0,0)
 face(x,sea,z,.83,y-sea,0,-3,0,0,0,0)
 face(x+w,sea,z,.83,y-sea,0,-3,0,0,0,0)
 }
 buildWater()
}
const sinL=new Int16Array(4096),noise=new Float32Array(65536),foam=new Uint32Array(256),fallColor=new Uint32Array(256)
for(let i=0;i<4096;i++)sinL[i]=round(255*sin(i*PI/2048))
for(let i=0;i<65536;i++)noise[i]=rnd()
function wave(u,v){
 let x=floor(u)&255,y=floor(v)&255,s=smooth(u-floor(u)),t=smooth(v-floor(v)),a=(x+1)&255,b=((y+1)&255)<<8
 return lerp(lerp(noise[(y<<8)+x],noise[(y<<8)+a],s),lerp(noise[b+x],noise[b+a],s),t)}
let flow=[],ripple=[],spray=[],ocean=[],visible=[]
function buildWater(){
 let blue=blend(packed(7,62,105),packed(29,32,97),round(dusk*256))
 let horizonColor=blend(packed(255,231,216),packed(254,135,135),round(dusk*256))
 for(let i=0;i<256;i++){
 fallColor[i]=blend(blend(packed(75,109,133),packed(18,40,120),round(230*dusk)),blend(packed(250,255,255),packed(148,163,254),round(245*dusk)),i)
 foam[i]=blend(fallColor[180],packed(254,255,255),i)}
 flow=[];ripple=[];spray=[];ocean=[];visible=[]
 for(let Y=0;Y<H;Y++){
 let py=(Y-H*.5)/f,dy=-py*cp-sp,dz=py*sp-cp
 let waterDepth=(sea-eyeY)/dy
 let hasSea=dy<0&&waterDepth>0
 let shore=clamp(1-90/(waterDepth+1)),fogSea=round(pow(shore,1.65)*256)
 let base=blend(blue,horizonColor,fogSea)
 let reflect=round(lerp(83,166,shore)*(1-fogSea/265))
 let count=0
 for(let X=0;X<W;X++){
 let i=Y*W+X,depth=1/zBuf[i]
 if(mask[i]&&(!hasSea||depth<waterDepth)){
 if(count){ocean.push(Y*W+count-1,i,Y,reflect,waterDepth);count=0}
 let u=(X-W*.5)/f*depth,x=eyeX+cy*u+sy*dz*depth,z=eyeZ-sy*u+cy*dz*depth,y=eyeY+dy*depth
 if(mask[i]===1){
 ripple.push(i,x,z);world[i]=blend(world[i],packed(18,108,131),173)
 }else{let s=mask[i]===2?x:z
 let bank=x<-6?min(x+12,-10.35-x):2-abs(x)
 let edge=mask[i]===2?bank:.16
 if(mask[i]===3)s+=x
 flow.push(i,s,y,mask[i]===2?1:.94,edge)
 }
 }else if(hasSea&&depth>waterDepth){
 if(!count)count=X+1
 let u=(X-W*.5)/f*waterDepth,x=eyeX+cy*u+sy*dz*waterDepth,z=eyeZ-sy*u+cy*dz*waterDepth
 let val=base
 if(abs(z-14)<9&&x> -22&&x<9){
 let r=99;for(let j=0;j<map.falls.length;j++){const fall=map.falls[j],dx=max(0,abs(x-fall[0]-fall[3]*.5)-fall[3]*.5),dz=z-fall[2]-.47;r=min(r,dx*dx+dz*dz)}r=sqrt(r)
 if(r<6){val=blend(val,fallColor[158],round(181*(1-r/6)));spray.push(i,r,x,z)}}
 world[i]=val
 }
 else if(count){ocean.push(Y*W+count-1,i,Y,reflect,waterDepth);count=0}
 }
 if(count)ocean.push(Y*W+count-1,Y*W+W,Y,reflect,waterDepth)
 }
 for(let j=0;j<map.lights.length;j++){
 let [x,y,z,k]=map.lights[j]
 if(map.lights[j][4]!==undefined&&construction.time<map.lights[j][4]+.43)continue
 if(j<house.houseLights){
  k*=lightOn(j>=4?1:0,clamp(.5+(x*.78+(z+4)*.65)/17))
  if(!k)continue
 }
 project(x,y,z,0)
 let i=round(VY[0])*W+round(VX[0])
 if(VZ[0]>0&&VZ[0]<1.25&&VX[0]>0&&VX[0]<W&&VY[0]>0&&VY[0]<H&&1/zBuf[i]>1/VZ[0]-.68)
 visible.push([VX[0],VY[0],VZ[0]*f*2.85*k])}
}
// Keep reflection taps within their row, with subpixel interpolation at
// silhouettes. A linear buffer offset alone can wrap to the opposite edge.
function reflected(buf,x,y){
 x=clamp(x,0,W-1.001);y=clamp(y,0,H-1.001)
 const X=x|0,Y=y|0,i=Y*W+X,u=(x-X)*256|0,v=(y-Y)*256|0
 return blend(blend(buf[i],buf[i+1],u),blend(buf[i+W],buf[i+W+1],u),v)
}
function water(t){
 pixels.set(world)
 const T=t*430,amp=H/880,alt=max(.1,eyeY-sea)
 for(let j=0;j<ocean.length;j+=5){
  const first=ocean[j],end=ocean[j+1],Y=ocean[j+2],r=ocean[j+3],D=ocean[j+4]
  if(!r)continue
  // Intersect the pixel ray with the sea. Anchor the waves in world
  // coordinates, so camera motion doesn't drag the highlights around.
  const dz=(Y-H*.5)*sp/f-cp,step=D/f
  const X=first-Y*W,u=(X-W*.5)*step
  const x=eyeX+cy*u+sy*dz*D,z=eyeZ-sy*u+cy*dz*D
  const footprint=D*D/(f*alt)
  const small=1/(1+footprint*footprint*14),med=1/(1+footprint*footprint*1.3)
  const swell=1/(1+footprint*footprint*.045)
  const strength=amp*swell*min(1,150/D),glint=med*small
  let a=x*326+z*413+T*.89,b=x*582-z*814-T*1.27
  let c=x*1260+z*1932-T*1.92,d=x*2484-z*2982+T*2.36
  const da=step*(326*cy-413*sy),db=step*(582*cy+814*sy)
  const dc=step*(1260*cy-1932*sy),dd=step*(2484*cy+2982*sy)
  for(let i=first;i<end;i++,a+=da,b+=db,c+=dc,d+=dd){
   const drift=sinL[(.31*a+.27*b)&4095]
   const A=sinL[(a+.84*drift)&4095],B=sinL[(b-.77*drift)&4095]*med
   const C=sinL[(c+1.39*A-.89*B)&4095]*small,E=sinL[(d+1.7*B+.76*drift)&4095]*small
   const slope=.37*A+.29*B+.23*C+.15*E
   const dx=strength*(.003*A-.004*B+.003*C)
   const dy=strength*.042*slope
   const sample=reflected(mirror,i-Y*W+dx,Y+dy)
   const f0=clamp(r+slope*.078*swell,0,246)|0
   let col=blend(world[i],sample,f0)
   const gleam=(slope+.13*E+.1*drift-150)/109
   if(gleam>0)col=blend(col,foam[192],min(80,gleam*gleam*91*glint)|0)
   pixels[i]=col
  }
 }
 for(let j=0;j<spray.length;j+=4){
 let i=spray[j],r=spray[j+1],x=spray[j+2],z=spray[j+3]
 let intensity=clamp(1.17-r*.39+.46*(wave(x*3+t*2,z*4-t)-.5)+.17*sin(9*r-t*6))
 if(intensity>0)pixels[i]=blend(pixels[i],foam[205],floor(250*intensity))
 }
 for(let j=0;j<ripple.length;j+=3){
 let i=ripple[j],x=ripple[j+1],z=ripple[j+2]-t*.88
 let n=wave(x*3,z*6)-.5,l=sinL[(x*950+z*1430+n*700)&4095]
 const Y=floor(i/W),X=i-Y*W
 let offset=amp*(n*5+l*.009)
 let col=blend(world[i],reflected(riverMirror,X+offset*.45,Y+offset),clamp(round(99+n*62),0,225))
 let v=abs(sinL[(x*1150+z*841+n*359)&4095]+sinL[(z*1760-x*364+T*.8)&4095]+l*.38)
 pixels[i]=v<44?blend(col,foam[155],round((44-v)*1.52)):col
 }
 for(let j=0;j<flow.length;j+=5){
 let i=flow[j],x=flow[j+1],y=flow[j+2],k=flow[j+3]
 let fall=7*sqrt(max(.01,.8-y)) // accelerating streaks
 let u=fall-7*t+wave(x*3.5,fall*.34-t*2.4)*.6
 let n=wave(x*5,u*.42)*.58+wave(x*15,u*1.85)*.23+wave(x*2,u*.25)*.19
 let caustic=abs(sinL[(x*4200+u*421+n*782)&4095]+sinL[(u*531-x*2900+n*951)&4095])
 let br=clamp((n*282-4+(caustic<24?49:0)+sinL[(x*2820+u*146)&4095]*.09)*k,0,255)
 let col=blend(fallColor[br|0],world[i],round(24*(1-n)))
 if(n>.65)col=blend(col,foam[125],min(234,floor(720*(n-.68))))
 let froth=clamp((sea+1.9-y)*.56+n*.46-.15)
 let mistEdge=clamp(.55+flow[j+4]*2.1+(.48-n)*.57+.39*froth,.47,1)
 pixels[i]=blend(world[i],blend(col,foam[213],round(240*froth)),round(255*mistEdge))
 }}

function lightSprite(red,green,blue){
 const c=document.createElement('canvas');c.width=c.height=128;let b=c.getContext('2d'),rad=b.createRadialGradient(64,64,0,64,64,64)
 for(let [s,o] of [[0,1],[.09,.87],[.25,.4],[.55,.12],[1,0]])rad.addColorStop(s,'rgba('+red+','+green+','+blue+','+o+')')
 b.fillStyle=rad;b.fillRect(0,0,128,128);return c}
let gold=lightSprite(255,121,18),mist=lightSprite(170,240,255)
let petals=Array.from({length:215},()=>[(rnd()-.5)*56,rnd()*31-13,rnd()*43-12,rnd()*45])
function effects(t){
 shader();ctx.putImageData(frame,0,0)
 ctx.globalCompositeOperation='lighter'
 placementSparks()
 ctx.globalAlpha=.56+dusk*.33
 for(let [x,y,r] of visible)ctx.drawImage(gold,x-r,y-r,r*2,r*2)
 for(let [x,y,z,w] of map.falls)for(let j=0;j<32;j++){
 let q=(t*.84+j*.384)%1
 project(x+w*((j*.163)%1)+q*sin(j)*1.1,sea+5.4*q*(1-q)*(1+cos(j)*.56),z+.7+q*(1.25+cos(j*4)),0)
 let r=(1.35+q)*f*VZ[0]
 ctx.globalAlpha=(1-q)*.13
 if(r>0&&r<2*H&&VZ[0]>=zBuf[(VY[0]|0)*W+(VX[0]|0)]-.0006)ctx.drawImage(mist,VX[0]-r,VY[0]-r,2*r,2*r)
 }
 let grad=ctx.createRadialGradient(W*.04,H*.27,0,W*.04,H*.27,W*.5)
 grad.addColorStop(0,'rgba(255,193,116,.52)');grad.addColorStop(.32,'rgba(255,168,112,.17)');grad.addColorStop(1,'#ff996600')
 ctx.globalAlpha=.49;ctx.fillStyle=grad;ctx.fillRect(0,0,W,H)
 ctx.globalCompositeOperation='source-over'
 for(let [x,y,z,v] of petals){
 let phase=v+t*.96
 let yy=((y+55-t*(.49+v*.007))%30+30)%30-12
 project(x+sin(phase)*1.1+sin(phase*.37)*2,yy,z+cos(phase),0)
 let px=VX[0],py=VY[0],d=VZ[0]
 if(d<=0||d>.22||px<0||px>=W||py<0||py>=H||zBuf[(py|0)*W+(px|0)]>d)continue
 let r=f*d*(.052+.04*cos(v))
 ctx.globalAlpha=.45+.46*abs(cos(phase))
 if(v<8){ctx.drawImage(gold,px-5*r,py-5*r,10*r,10*r);ctx.fillStyle='#fffbc2'}
 else ctx.fillStyle=v>30?'#ff98c2':'#ffe1ee'
 ctx.save();ctx.translate(px,py);ctx.rotate(phase*1.34)
 ctx.beginPath();ctx.ellipse(0,0,r,r*.54,0,0,PI*2);ctx.fill();ctx.restore()
 }
 ctx.globalAlpha=1;grade()
}
// Screen-space depth shading and light scattering.
function shader(interior=false){
 const step=max(2,W>>8),v=W*step
 for(let y=step;y<H-step;y++){
 for(let i=y*W+step,end=(y+1)*W-step;i<end;i++){
  let z=zBuf[i]
  if(!z||mask[i])continue
  let limit=z*(interior?.019:.005),delta=max(zBuf[i-step],zBuf[i+step],zBuf[i-v],zBuf[i+v])-z-limit
  if(delta>0)pixels[i]=blend(pixels[i],0xff31192e,min(49,delta/limit*9)|0)
 }}
}
function grade(interior=false){
 ctx.save()
 ctx.globalCompositeOperation='screen'
 if(!interior){
  const u=clamp((flight.elapsed-assembled)/11)
  if(flight.active&&u>0){
   ctx.globalAlpha=.5*sin(PI*u)
   for(let i=0;i<17;i++){
    let X=W*(1.42-((u*1.9+i*.312)%1.66)),Y=H*((i*.277)%.33)+.23*H*(1-X/W)
    let st=ctx.createLinearGradient(X,Y,X+W*.077,Y-H*.05)
    st.addColorStop(0,'#ffffff');st.addColorStop(1,'#73cdff00')
    ctx.strokeStyle=st;ctx.lineWidth=W/1250*(1+i%3);ctx.beginPath();ctx.moveTo(X,Y);ctx.lineTo(X+W*.077,Y-H*.05);ctx.stroke()
   }
  }
 }
 ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over'
 const vg=ctx.createRadialGradient(W*.5,H*.45,min(W,H)*.25,W*.5,H*.45,Math.hypot(W,H)*.55)
 vg.addColorStop(0,'#10032300');vg.addColorStop(1,interior?'#0e051687':'#0b0f3d55')
 ctx.fillStyle=vg;ctx.fillRect(0,0,W,H);ctx.restore()
}

;
// Every root, bough and leaf mass is authored in world coordinates. The
// projection pass below never rotates foliage to face the viewer.
const grove=[],indoorTrees=[]
function gardenTextures(im,b){
 // Sample only bark, flower and needle material from the texture atlas.
 const patches=[[129,70,55,29],[450,126,39,27],[95,461,43,21],[524,442,69,42],[146,247,20,39],[608,520,46,23],[467,500,35,23]]
 const ratio=im.naturalWidth/720
 patches.forEach(([x,y,w,h],j)=>{
  const levels=surfaces[22+j]=[]
  for(let level=0;level<=5;level++){
   const size=512>>level
   b.clearRect(0,0,size,size)
   b.fillStyle=['#c88591','#b6425c','#355129','#365022','#423228','#95425a','#719037'][j]
   b.fillRect(0,0,size,size)
   b.drawImage(im,x*ratio,y*ratio,w*ratio,h*ratio,0,0,size,size)
   levels.push(new Uint32Array(b.getImageData(0,0,size,size).data.buffer))
  }
 })
}
function growGarden(){
 let state=708
 const R=()=>((state=(Math.imul(1664525,state)+1013904223)>>>0)/4294967296)
 const offset=(p,a,r,h)=>[p[0]+cos(a)*r,p[1]+h,p[2]+sin(a)*r]
 const unit=([x,y,z])=>{let k=1/(Math.hypot(x,y,z)||1);return [x*k,y*k,z*k]}
 const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x]
 let group
 function start(x,y,z,r,inside){
  group={x,y,z,r,faces:[],dots:[]}
  ;(inside?indoorTrees:grove).push(group)
 }
 function panel(p,q,r,s,mat,l,nx,ny,nz,u=1,v=1){
  group.faces.push({P:[p,q,r,s],mat,l,nx,ny,nz,u,v})
 }
 function branch(a,b,r,t,sides=5){
  const dir=unit(b.map((v,j)=>v-a[j])),u=unit(cross(dir,[.13,.1,1])),v=cross(dir,u)
  const ring=(p,w)=>Array.from({length:sides},(_,i)=>{
   const k=i*2*PI/sides,j=w*(.91+R()*.19)
   return p.map((x,i)=>x+(u[i]*cos(k)+v[i]*sin(k))*j)
  })
  let start=a.map((x,i)=>x-dir[i]*r*.43),end=b.map((x,i)=>x+dir[i]*t*.57)
  const A=ring(start,r),B=ring(end,t)
  for(let i=0;i<sides;i++){
   const j=(i+1)%sides
   const [x,y,z]=unit(A[i].map((e,k)=>e+A[j][k]-2*start[k]))
   panel(B[i],B[j],A[j],A[i],26,.87-.35*x+.19*y+.11*z,x,y,z,.83,1.6)
  }
 }
 function spray(C,rx,ry,rz,m,s,n=6,detail=0){
  const base=R()*6.28,A=[],B=[],T=[C[0],C[1]+ry,C[2]],D=[C[0],C[1]-.75*ry,C[2]]
  function pt(a,k,y){return [C[0]+rx*k*cos(a),C[1]+ry*y,C[2]+rz*k*sin(a)]}
  for(let i=0;i<n;i++){
   let a=base+i*2*PI/n
   A.push(pt(a,.6+.28*R(),.23+.57*R()))
   B.push(pt(a+.25,.67+.56*R(),-.44+.44*R()))
  }
  for(let i=0;i<n;i++){
   const j=(i+1)%n,a=base+(i+.5)*2*PI/n,x=cos(a),z=sin(a),l=s*(.89-.19*x+.09*z+.09*R())
   panel(A[i],A[j],T,T,m,l*1.22,x*.58,.82,z*.58)
   panel(A[i],A[j],B[j],B[i],m,l*.96,x,.14,z)
   panel(B[j],B[i],D,D,m,l*.65,x*.55,-.84,z*.55)
  }
  // Fixed, individually lit flecks break up the silhouette of each cluster.
  for(let j=0;j<detail;j++){
   let y=R()*1.52-.64,a=R()*6.28,k=sqrt(1-y*y)*(.78+.37*R()),P=pt(a,k,y)
   let l=s*(.92-.2*cos(a)+.31*y+.5*(R()-.36))
   let c=m===22?[240,156,172]:m===23?[214,88,121]:m===27?[240,84,132]:m===28?[246,225,172]:m===24?[78,108,36]:[93,123,38]
   group.dots.push([P[0],P[1],P[2],rx*(.011+.027*R()),packed(c[0]*l,c[1]*l,c[2]*l)])
  }
 }
 function tree(x,y,z,w,h,m,s,inside=false){
  let pine=m===6,far=abs(x)>30||abs(z)>30,phase=R()*6.28,base=[x,y,z],trunk=[base]
  start(x,y+h*.48,z,max(h,w)*.8,inside)
  // Buttress roots and a crooked, tapering trunk.
  for(let i=0;i<6;i++){
   let a=phase+i*1.047
   branch(offset(base,a,.014*w,h*.093),offset(base,a,w*.145,h*.017),w*.033,w*.006)
  }
  for(let j=1;j<=7;j++){
   let a=phase+j*1.57
   let p=offset(base,a,w*.047,h*j*.116)
   branch(trunk[j-1],p,w*(.062-.007*j),w*(.055-.007*j),far?4:7)
   trunk.push(p)
  }
  const count=far?10:pine?14:16
  for(let i=0;i<=count;i++){
   const t=i/count,a=phase+i*2.399+R()*.29
   const root=trunk[clamp(floor(2+t*5),2,7)]
   const radius=w*(i===count?.026:(.31+R()*.13)*(pine?1-.54*t:sqrt(1-.88*t*t)))
   let height=h*((pine?.31:.465)+t*(pine?.61:.425)+R()*.055)
   let elbow=offset(base,a-.22,radius*.59,height*.8),tip=offset(base,a,radius,height)
   branch(root,elbow,w*(.022-.01*t),w*.014)
   branch(elbow,tip,w*.015,w*.005)
   let wr=w*(pine?.159:.15)*(.89+R()*.37)*(1-t*.18)
   let hr=h*(pine?.05:.096)*(1-.07*t)
   let mat=pine?24:m===4?22:23
   let gain=s*(pine?.88:.94)*(.88+t*.19)
   spray(tip,wr,hr,wr*.93,mat,gain,far?5:7,far?0:69)
   for(let j=0;j<(far?3:5);j++){
    let d=j*2.4+a,q=offset(tip,d,wr*(.45+.44*R()),hr*(R()*1.1-.44))
    if(j<2&&!far)branch(elbow,q,w*.008,w*.002,4)
    let width=wr*(.4+.42*R())
    spray(q,width,hr*(.46+.47*R()),width*.84,mat,gain*(.87+.22*R()),5,far?0:33)
   }
  }
 }
 function shrub(x,y,z,w,h,m,s){
  s*=.76;h*=.88;let top=y+h*.45
  if(y<-1)top+=.19
  start(x,top,z,w*.91,false)
  const c=[x,top,z],rx=w*.45,ry=h*.39
  spray(c,rx,ry,rx*.8,25,s*1.12,6,39)
  let count=w>1.2?5:2
  for(let i=0;i<count;i++){
   let a=i*2.39+z,p=offset(c,a,rx*(.48+R()*.4),ry*(R()-.38))
   let size=.29+R()*.44,flowers=i===2&&R()<.39
   spray(p,rx*size,ry*size,rx*size,flowers?(R()<.6?27:28):25,s*(1.03+.25*R()),5,19)
  }
 }
 for(const data of plants)(data[5]===7?shrub:tree)(...data)
 for(let side of [-1,1])tree(side*3.8,.72,.28,1.55,1.78,6,1.15,true)
}
function drawGarden(groups,plane){
 const camY=plane?2*plane-eyeY:eyeY
 const nightColor=packed(23,18,59),fade=round(137*dusk)
 const sx=.5*W/f,sz=.5*H/f
 for(let g of groups){
  const X=g.x-eyeX,Z=g.z-eyeZ,Y=plane?camY-g.y:g.y-camY
  const ahead=-X*sy-Z*cy,depth=ahead*cp-Y*sp
  if(depth+g.r<.14||abs(X*cy-Z*sy)>(depth+g.r)*sx+g.r||abs(Y*cp+ahead*sp)>(depth+g.r)*sz+g.r)continue
  if((abs(g.x)>30||abs(g.z)>30)&&g.x*sy+g.z*cy>-20)continue
  for(const q of g.faces){
   const p=q.P[0]
   if((eyeX-p[0])*q.nx+(camY-p[1])*q.ny+(eyeZ-p[2])*q.nz<-.18*g.r)continue
   surface(q.P,q.mat,q.l,q.u,q.v)
  }
  if(plane||low&&depth>40)continue
  for(let j=0;j<g.dots.length;j++){
   const [x,y,z,r,color]=g.dots[j]
   project(x,plane?2*plane-y:y,z,0)
   const d=VZ[0],px=round(VX[0]),py=round(VY[0])
   if(d<=0||d>3||px<0||py<0||px>=W||py>=H)continue
   let a=py*W+px
   if(zBuf[a]>d)continue
   let b=clamp(round(f*r*d),0,5),c=fade?blend(color,nightColor,fade):color
   if(!b){zBuf[a]=d;target[a]=c;continue}
   for(let i=-b;i<=b;i++){
    if(py+i<0||py+i>=H)continue
    let half=b-round(abs(i)*.69)
    for(let j=max(-px,-half);j<=min(W-1-px,half);j++){
     let k=a+W*i+j
     if(zBuf[k]<d){zBuf[k]=d;target[k]=c}
    }
   }
  }
 }
}

;
const buildLength=10.8,house=map.house,construction={time:0,paused:false}
const smooth=v=>{v=clamp(v);return v*v*(3-2*v)}
const surfaces=[],scenery=[],plants=[],ignitions=[]
let mip,redGain,greenGain,blueGain,ready=false
async function loadMaterials(){
 await Promise.all(['materials.jpg','trees.webp','plush.webp'].map(async(name,n)=>{
  const im=new Image()
  im.src=name
  await im.decode()
  const c=document.createElement('canvas');c.width=c.height=512
  const b=c.getContext('2d',{willReadFrequently:true})
  const w=im.naturalWidth/2
  if(n===1)gardenTextures(im,b)
  for(let j=0;j<4;j++){
   b.clearRect(0,0,512,512)
   b.drawImage(im,(j%2)*w+2,(j>>1)*w+2,w-4,w-4,0,0,512,512)
   const levels=surfaces[n*4+j]=[]
   for(let l=0;l<=5;l++){
    let size=512>>l
    if(l){b.clearRect(0,0,512,512);b.imageSmoothingQuality="high";b.drawImage(im,(j%2)*w+2,(j>>1)*w+2,w-4,w-4,0,0,size,size)}
    levels.push(new Uint32Array(b.getImageData(0,0,size,size).data.buffer))
   }
  }
 }))
 ready=true
}
function surface(P,m,s,u=1,v=1,dy=0){
 let near=false,out=15
 for(let i=0;i<4;i++){
  const p=P[i],y=p[1]+dy
  project(p[0],refY?2*refY-y:y,p[2],i)
  if(VZ[i]<=0||VZ[i]>7)near=true
  else out&=(VX[i]<0?1:VX[i]>=W?2:0)|(VY[i]<0?4:VY[i]>=H?8:0)
  U[i]=(i===1||i===2?511.8*u:0)*VZ[i];V[i]=(i>1?511.8*v:0)*VZ[i];L[i]=32
 }
 if(out)return
 let density=abs((VX[1]-VX[0])*(VY[3]-VY[0])-(VY[1]-VY[0])*(VX[3]-VX[0]))
 mip=near?0:clamp(floor(.5*Math.log2(262144*u*v/(density+.05))+.22),0,5)
 const mat=m>=12&&m<=14?3:m,lit=m===12||m===13
 redGain=s*(m===12?2.9:m===13?2.1:m===14?1.43:1.05)*(lit?1:1-.46*dusk)
 greenGain=s*(m===12?2.21:m===13?1.57:m===14?.63:1)*(lit?1:1-.61*dusk)
 blueGain=s*(m===12?1.48:m===13?.64:m===14?.6:.96)*(lit?1:1-.31*dusk)
 if(room.level){if(room.mood===1){greenGain*=.57;blueGain*=1.55}else if(room.mood===2){redGain*=.52;blueGain*=1.4}else blueGain*=.78}
 if(near){
  const poly=P.map(([x,y,z],i)=>{
   y=refY?2*refY-y-dy:y+dy
   return [x,y,z,(i===1||i===2?511.8*u:0),(i>1?511.8*v:0),((eyeX-x)*sy+(eyeZ-z)*cy)*cp-(y-eyeY)*sp]})
  let prev=poly[3],n=0
  function emit(p){project(p[0],p[1],p[2],n);U[n]=p[3]*VZ[n];V[n]=p[4]*VZ[n];L[n]=32;n++}
  for(const q of poly){
   if((q[5]>.145)!==(prev[5]>.145))emit(q.map((x,i)=>lerp(prev[i],x,(.145-prev[5])/(q[5]-prev[5]))))
   if(q[5]>.145)emit(q)
   prev=q
  }
  for(let j=2;j<n;j++)tri(0,j-1,j,1000000+mat)
 }else{tri(0,1,2,1000000+mat);tri(0,2,3,1000000+mat)}
}
function softToySprite(x,y,z,w,h,m,s){
 const a=w*.5*cy,b=w*.5*sy
 surface([[x-a,y+h,z+b],[x+a,y+h,z-b],[x+a,y,z-b],[x-a,y,z+b]],m,s)
}
function drawNature(plane){
 const t=construction.time
 for(const q of scenery){
  if(t<=q.birth||plane&&q.high<plane)continue
  let X=q.P[0][0],Z=q.P[0][2]
  if((abs(X)>30||abs(Z)>30)&&(X*sy+Z*cy)>-20)continue
  const dy=t>q.birth+.48?0:q.travel*(1-smooth((t-q.birth)/.48))
  surface(q.P,q.m,q.s,q.u,q.v,dy)
 }
 drawGarden(grove,plane)
}
function placementSparks(){
 for(const [x,y,z,birth] of ignitions){
  let k=(construction.time-birth-.29)/.39
  if(k<0||k>1)continue
  project(x,y+k,z,0)
  let r=f*VZ[0]*.8
  if(r<=0||r>H||zBuf[(VY[0]|0)*W+(VX[0]|0)]>VZ[0]+.003)continue
  ctx.globalAlpha=sin(k*PI)*.69;ctx.drawImage(gold,VX[0]-r,VY[0]-r,r*2,r*2)
 }
}
function prepareBuild(){
 let birth=-5,travel=4.3
 function add(P,m,s,u=1,v=1){scenery.push({P,m,s,u,v,birth,travel,high:max(...P.map(p=>p[1]))})}
 function box(x,y,z,w,h,d,m,s=1,slope=0){
  let a=x-w/2,b=x+w/2,c=z-d/2,e=z+d/2,j=y+h
  let A=[a,j,c],B=[b,j,c],C=[b,j,e],D=[a,j,e],E=[a,y,c],F=[b,y,c],G=[b,y,e],I=[a,y,e]
  if(slope){
   for(let p of [A,D,E,I])p[1]-=slope*w/2
   for(let p of [B,C,F,G])p[1]+=slope*w/2
  }
  add([D,C,G,I],m,s,w/4,h/3);add([A,B,F,E],m,s*.79,w/4,h/3)
  add([A,D,I,E],m,s*1.11,d/4,h/3);add([B,C,G,F],m,s*.73,d/4,h/3)
  add([A,B,C,D],m,s*1.18,w/4,d/3);add([E,F,G,I],m,s*.54,w/4,d/3)
 }
 function ridge(x,z,rx,rz,y,gap,s,n=8){
  const a=[],b=[],c=[]
  for(let i=0;i<n;i++){
   let t=2*PI*i/n,R=.86+rnd()*.23
   let dx=rx*cos(t)*R,dz=rz*sin(t)*R
   a.push([x+dx*.82,y+rnd()*.24,z+dz*.82]);b.push([x+dx,y-gap*(.14+.23*rnd()),z+dz]);c.push([x*.94+dx*.61,y-gap*(.68+.32*rnd()),z*.94+dz*.57])
  }
  for(let i=0;i<n;i++){
   let k=(i+1)%n,l=s*(.68+.4*rnd()-.22*cos(i*2*PI/n)),u=.27+rx*.07
   add([a[i],a[k],b[k],b[i]],0,l,u,.35);add([b[i],b[k],c[k],c[i]],0,l*.74,u,gap/8)
   add([a[i],a[k],[x,y+.19,z],[x,y+.19,z]],1,l,.29,.25)
   add([c[i],c[k],[x*.94,y-gap,z*.94],[x*.94,y-gap,z*.94]],0,l*.52,.27,.3)
  }
 }
 // Tapered basalt core, edged with irregular columns and mossy shelves.
 function ring(t,k,y){return [17*k*cos(t),y,13.9*k*sin(t)]}
 for(let i=0;i<64;i++){
  let a=i*PI/32,b=(i+1)*PI/32
  for(let [r,y,r2,y2] of [[1,-.8,.93,-4],[.93,-4,.32,-11],[.32,-11,.035,-14.1]])
  add([ring(a,r,y),ring(b,r,y),ring(b,r2,y2),ring(a,r2,y2)],0,.67-.2*cos(a),.23,.92)
 }
 for(let i=0;i<9;i++){
  let t=i*.71+.04,x=sin(t)*121,z=-cos(t)*125
  ridge(x,z,10,8,-1,14,1.13);plants.push([x,-1.4,z,13,13,i%3===0?6:4,1.04])
 }
 for(let i=0;i<96;i++){
  let a=PI*i/48,k=.91+.08*rnd(),x=18*k*cos(a),z=14.65*k*sin(a)
  if((z>9&&abs(x)<4.7)||(z>7&&abs(x+11)<4.2))continue
  ridge(x,z,1.2+rnd()*1.7,1.3+rnd(),-.64+rnd()*.98,2.8+rnd()*5,1.14)
 }
 for(let i=0;i<46;i++){
  let a=PI*i/23,k=.24+rnd()*.56
  ridge(15*k*cos(a),12*k*sin(a),2.4,2.1,-3,13-9*k+rnd()*2,.78,6)
 }
 const stream=(x,z)=>z>=0&&abs(x)<=2||z>=2&&z<=12&&x>=-12&&x<=-10
 function land(x,z){return [x,stream(x,z)?-.44:.08+.12*sin(x*2+z)*sin(z*1.5)+.09*cos(x*3.1),z]}
 for(let i=-18;i<18;i++)for(let j=-15;j<15;j++){
  let x=i+.5,z=j+.5
  if(z>=12&&abs(x+11)<1.01)continue
  if((x/18)**2+(z/14.9)**2>1&&!(z>6&&stream(x,z)))continue
  let shade=.83+.18*cos(z*.91+x*.46)+.1*sin(x*2)-.4*exp(-(x*x+(z+4)**2)/48)
  const Q=[land(i,j),land(i+1,j),land(i+1,j+1),land(i,j+1)]
  add(Q,1,shade,.4,.4)
  if(j>8&&stream(x,z)){
   let bottom=-4.5+sin(i*4+j*8)
   add([Q[3],Q[2],[i+1,bottom,j+1],[i,bottom,j+1]],0,.7,.13,.4)
   for(let a of [0,1])add([Q[a],Q[3-a],[i+a,bottom,j+1],[i+a,bottom,j]],0,.73,.13,.4)
  }
 }
 for(const [x,z,h,m,w] of [[-10,-4,15.7,4,15.6],[9,1,11.5,4,10.8],[13,-5,8,5,8],[-14,2,7,6,7],[14,3,9.5,6,10],[-8,-10,8,5,8],[7,-10,10,6,9],[-13,-6,9,6,8],[-15,6,4.7,4,5],[10,7,4.4,6,5],[4,-12,6,4,7]]){
  plants.push([x,-.45,z,w,h,m,1.02]);ridge(x,z,1.5,1.4,.32,1.2,.84)
 }
 for(let i=0;i<340;i++){
  let x=rnd()*36-18,z=rnd()*29-14,w=.87+2.75*rnd()
  if((x/17.8)**2+(z/14.5)**2>1||abs(x)<6.3&&z<2&&z>-9.6||z>0&&abs(x)<2.3||z>1&&abs(x+11)<1.46||abs(z-8)<1.55&&abs(x)<7)continue
  plants.push([x,-w*.12,z,w,w*(.5+rnd()*.43),7,.65+.55*rnd()])
 }
 for(let i=0;i<68;i++){
  let a=i*.0924,x=18*cos(a),z=14.7*sin(a)
  if(z>7&&(abs(x)<3.35||abs(x+11)<2.5))continue
  plants.push([x,-1.1-rnd()*2,z,2.1,2.4,7,.83])
 }
 for(const [x,z] of [[-6,7],[6,7],[-5,11],[5,11],[-8,3],[8,3],[-14,-4],[11,-8],[-6,-11],[5,-11]]){
  box(x,0,z,.52,1.3,.52,0,1.1);box(x,1.26,z,.9,.15,.9,0)
  box(x,1.4,z,.62,.6,.62,12);box(x,2,z,1.13,.17,1.13,2);box(x,2.16,z,.68,.18,.68,2);box(x,2.34,z,.2,.28,.2,13)
  map.lights.push([x,1.65,z,.67])
 }
 for(let i=0;i<30;i++){
  let x=i*.3-4.35,y=1.26-.055*x*x
  box(x,y,8,.302,.24,2.65,3,.83,-.11*x)
  for(let a of [-1,1]){
   let z=8+1.21*a
   for(let h of [.04,.57,1.06])box(x,y+h,z,.307,.135,.15,14,.87,-.11*x)
   if(i%3===1){box(x,y-.1,z,.18,1.5,.18,14,.89);box(x,y+1.4,z,.21,.14,.21,13);box(x,y+1.54,z,.12,.07,.12,13)}
  }
 }
 for(let side of [-1,1])for(let i=0;i<34;i++){
  let z=i*.39+1.06,x=side*(2.19+.23*sin(i*2.7+side))
  ridge(x,z,.17+.32*rnd(),.29+.28*rnd(),-.14+rnd()*.18,.8,.93,5)
  if(abs(z-8)>1.6&&i%3===0)plants.push([x,-.22,z,.65+.7*rnd(),.48+.55*rnd(),7,.92])
 }
 for(let level=0;level<2;level++){
  let y=level?7.2:1,x=level?4.15:5.4,z=level?3.12:3.85
  let start=level?4.2:.03
  travel=3.9
  for(let j=0;j<22;j++){
   birth=start+j*.028
   let cx=(x+1)*((j+.5)/11-1)
   box(cx,y-.44,-4,(x+1)/11,.44,z*2+1.8,3,.79)
   if(!level)box(cx*.88,.02,-4,x*.08,.56,z*2,0,.9)
   ignitions.push([cx,y,-4+z,birth])
  }
  for(let side=0;side<4;side++){
   let R=side%2?z:x,D=side%2?x:z,sign=side<2?1:-1
   function beam(a,h,b,w,H,d,m,s){if(side%2)box(b*sign,y+h,a-4,d,H,w,m,s);else box(a,y+h,b*sign-4,w,H,d,m,s)}
   let n=side%2?4:5
   for(let i=0;i<=n;i++){
    let a=R*(2*i/n-1)
    birth=start+.54+i*.067+side*.04
    travel=-3.6
    beam(a,0,D,.32,4.45,.32,3,.66)
    for(let h of [.14,3.81,4.1])beam(a,h,D,.41,.12,.41,13,.83)
    if(i===n)continue
    travel=2.6
    birth=(level?5.39:1.72)+side*.085+i*.09
    let w=2*R/n
    beam(a+w/2,.06,D,w,3.89,.095,12,.96+.16*cos(i*4))
    beam(a+w/2,.04,D,w,.44,.18,3,.66)
    for(let j=1;j<5;j++)beam(a+w*j/5,.43,D,.048,3.48,.16,3,.5)
    for(let j=0;j<8;j++)beam(a+w/2,.44+j*.485,D,w,.06,.2,3,.54)
    beam(a+w/2,3.93,D,w,.46,.44,3,.66)
    beam(a+w/2,4.38,D,w,.11,.55,13,1)
    if(level||side!==0||i!==2){
     beam(a+w/2,1,D+.71,w,.14,.17,14)
     beam(a+w/2,.34,D+.71,w,.1,.12,14)
     for(let j=0;j<4;j++)beam(a+w*j/4,0,D+.71,.09,1.12,.09,14)
    }
    if(i%2===0){
     let A=a+w*.5,B=sign*(D+.26)
     map.lights.push(side%2?[B,y+2,A-4,.67,birth]:[A,y+2,B-4,.67,birth])
    }
   }
  }
  // Curved eaves rise at the corners. Each course arrives separately.
  travel=1.45
  let A=x+2.27,B=z+2.14
  for(let side=0;side<4;side++){
   let sign=side<2?1:-1
   function point(t,k,h=0){
    let a=lerp(A,level?1.12:4.34,k),b=lerp(B,level?.89:3.3,k)
    let rise=(level?3.08:2.04)*(.37*k+.63*k*k)+pow(abs(t),4)*.95*(1-k)**2
    return [side%2?sign*a:a*t,y+4.26+rise+h,(side%2?t*b:sign*b)-4]
   }
   for(let i=0;i<32;i++){
    let a=i/16-1,b=a+.0625
    birth=(level?6.42:2.73)+i*(level?.036:.021)+.09*side
    ignitions.push([...point(a,0),birth])
    for(let [h,j,m,s] of [[0,-.19,2,1.2],[-.19,-.28,13,.84],[-.28,-.52,3,.59]])add([point(a,0,h),point(b,0,h),point(b,0,j),point(a,0,j)],m,s,.23,.13)
    for(let j=0;j<5;j++){
     let k=j/5,l=k+.2
     birth+=(level?.013:.009)
     add([point(a,l),point(b,l),point(b,k),point(a,k)],2,1.07-.17*sin(side*1.57)+.07*j,.18,.34)
     add([point(a,l,-.4),point(b,l,-.4),point(b,k,-.4),point(a,k,-.4)],3,.47,.13,.37)
     if(i===0)add([point(a,l,.085),point(a+.028,l,.085),point(a+.028,k,.085),point(a,k,.085)],13,.86,.1,.22)
    }
   }
  }
 }
 for(let i=0;i<8;i++){
  birth=8.23+.148*i;travel=2.6
  let r=[2.4,1.85,.58,.93,.63,.44,.24,.11][i]
  box(0,14.45+i*.28,-4,r,.3,r,i<2?2:13,1.25)
  ignitions.push([0,14.5+i*.28,-4,birth])
 }
 growGarden()
}

;
'use strict'
const $=s=>document.querySelector(s)
let names=['Sky view','Cherry shrine','River crossing','Mirror sea']
let stops=names.map((name,i)=>{
 let b=document.createElement('button');b.innerHTML='<span>'+name+'</span>';b.onclick=()=>go(i);$('nav').append(b);return b})
let reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
const go=i=>{takeCamera();front();scrollTo({top:(document.documentElement.scrollHeight-innerHeight)*i/3,behavior:reduced?'instant':'smooth'})}
let current=-1,nextStop=1
$('#brand').onclick=()=>{if(mode()==='launcher')jumpTo('top');else if(model)finishFlight()}
$('#scroll').onclick=()=>go(nextStop)
function updateUI(t){
 let n=round(t)
 nextStop=t>2.95?0:min(3,floor(t+.05)+1)
 if(current!==n){stops.forEach((b,i)=>b.setAttribute('aria-current',n===i));current=n}
 let label=nextStop===0?'Back to the sky':matchMedia('(pointer:coarse)').matches?'Swipe to explore':'Scroll to explore'
 if($('#scroll span').textContent!==label)$('#scroll span').textContent=label
}
let night=0
function toggle(id,state,label){
 let el=$(id);el.setAttribute('aria-pressed',state);el.title=label;el.setAttribute('aria-label',label)
}
$('#time').onclick=()=>{stopFilm();night=1-night;toggle('#time',!!night,night?'Switch to daylight':'Switch to dusk')}
const full=$('#full')
if(!document.fullscreenEnabled)full.style.display='none'
full.onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
document.onfullscreenchange=()=>toggle('#full',!!document.fullscreenElement,document.fullscreenElement?'Exit fullscreen':'Fullscreen')
// Keep horizontal touch gestures independent of native vertical page scroll.
let angle=0,goal=0,drag=null,previousAngle=0
function front(){goal=round(angle/(PI*2))*PI*2}
const spin=$('#orbit')
function stepOrbit(delta){takeCamera();goal+=delta}
spin.onclick=()=>stepOrbit(PI/4)
canvas.onpointerdown=e=>{
 if(mode()!=="outside"||!e.isPrimary||e.button!==0)return
 canvas.setPointerCapture(e.pointerId)
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,start:angle,active:false}
 canvas.style.cursor='grabbing'
}
canvas.onpointermove=e=>{
 if(!drag||drag.id!==e.pointerId)return
 let dx=e.clientX-drag.x
 if(!drag.active&&abs(dx)<5)return
 if(!drag.active&&e.pointerType==='touch'&&abs(e.clientY-drag.y)>abs(dx))return
 takeCamera();drag.active=true
 goal=drag.start-dx*PI*2/max(395,min(1050,innerWidth*.86))
}
function release(e){
 if(drag?.id!==e.pointerId)return
 drag=null;canvas.style.cursor='grab'
}
canvas.onlostpointercapture=canvas.onpointercancel=canvas.onpointerup=release
addEventListener('keydown',e=>{
 if(mode()!=="outside"||e.altKey||e.metaKey||e.ctrlKey)return
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
  e.preventDefault();stepOrbit((e.key==='ArrowLeft'?-1:1)*PI/8)
 }else if(e.key==='Escape')front()
})

const path=[
 [0,0,.245,6.5,72,-1.3],
 [0,3,-.39,14,34,5.9],
 [.2,6,.15,3.65,13,1.1],
 [0,5,-.31,-15.7,78,-9.8]]
function view(t){
 let i=min(floor(t),2),p=t-i
 return path[i].map((a,j)=>{
 let b=path[i+1][j],m=(b-path[max(0,i-1)][j])*.45,n=(path[min(3,i+2)][j]-a)*.45
 return a+p*(m+p*(3*(b-a)-2*m-n+p*(m+n+2*(a-b))))})
}
let last=-1,dirty=true,delay=0,prevTS=0,scale=1,p=-1
addEventListener('resize',()=>dirty=true)
function animate(ms){
 try{stepFrame(ms)}catch(error){recover(error)}
 if(audible)syncSound()
}
function stepFrame(ms){
 if(!innerWidth||!innerHeight||document.hidden||info.open||(mode()==='launcher'&&scrollY>=innerHeight)){requestAnimationFrame(animate);return}
 if(showFilm(ms)){requestAnimationFrame(animate);return}
 if(mode()==='launcher'&&!night&&!ultra){
  if(dirty||!reduced&&ms-prevTS>41)revealFrame(ms)
  requestAnimationFrame(animate);return
 }
 if(!ready){requestAnimationFrame(animate);return}
 if(room.level){roomFrame(ms);document.body.classList.add('painted');requestAnimationFrame(animate);return}
 let target=mode()!=="outside"?0:clamp(scrollY*3/max(1,document.documentElement.scrollHeight-innerHeight),0,3)
 if(p<0||reduced)p=target
 let dt=min(110,ms-prevTS)
 p=lerp(p,target,1-exp(-dt/78));if(abs(target-p)<.001)p=target
 angle=lerp(angle,goal,drag||reduced?1:1-exp(-dt/88))
 if(abs(angle-goal)<.0007)angle=goal
 let playing=advanceFlight(ms)
 let moving=playing||p!==last||dusk!==night||angle!==previousAngle
 previousAngle=angle
 if(!dirty&&!moving&&(!low||ms-delay<110)&&ms-prevTS<(mode()==="launcher"?85:32)){requestAnimationFrame(animate);return}
 prevTS=ms
 if(moving&&last!==-1)delay=ms
 let rough=playing||(delay>0&&ms-delay<110)
 if(moving||low!==rough||dirty){
 low=rough
 let s=renderScale(low,playing)
 if(dirty||scale!==s){resize(s);dirty=false;scale=s}
 if(dusk!==night)lighting(dusk===-1?night:clamp(dusk+Math.sign(night-dusk)*.25))
 let [cx,cz,yaw,ey,r,ay]=view(p)
 // Back away from the bridge as the camera rounds the river bank.
 let away=clamp((1-cos(angle))*5),wide=away*away*(3-2*away)
 let close=clamp((41-r)/24)
 yaw+=angle
 cx*=1-wide;cz*=1-wide
 r+=max(0,38-r)*wide
 ey+=wide*close*8
 ay+=wide*close*3
 let aspect=W/H
 let extra=max(0,.83/aspect-1)*(.20+.80*(max(0,1-p*1.6)+max(0,p-2)))
 r*=1+extra*.83;ey+=extra*3
 eyeY=ey;sy=sin(yaw);cy=cos(yaw);eyeX=cx+r*sy;eyeZ=cz+r*cy
 let pitch=Math.atan2(ey-ay,r)
 sp=sin(pitch);cp=cos(pitch);f=H*1.26*min(1,.73+aspect*.4)
 if(flight.active&&flight.pilot)yaw=droneView(aspect)
 rebuild(yaw);last=p;updateUI(target)
 }
 // Drive all water, foam and petals from the same time as the camera.
 // A slow load, a paused shot or a renderer switch must not reset the phase.
 const sceneTime=flight.active?flight.elapsed:duration+max(0,ms-flight.finishMS)*.001
 water(sceneTime);effects(sceneTime);document.body.classList.add("painted")
 requestAnimationFrame(animate)
}
// Keep the launch artwork in place. Composite individual droplets, spray
// and falling petals in the same image coordinates across aspect ratios.
function revealFrame(ms){
 const photo=$('#plate')
 if(!photo.naturalWidth)return
 if(dirty||!W){scale=renderScale(false,false);resize(scale);dirty=false}
 prevTS=ms
 let t=ms*.001,v=matchMedia('(max-width:760px) and (orientation:portrait)').matches?.59:1
 const h=max(H*v,W*photo.naturalHeight/photo.naturalWidth),w=h*photo.naturalWidth/photo.naturalHeight
 ctx.fillStyle='#070a1a';ctx.fillRect(0,0,W,H)
 ctx.save()
 ctx.beginPath();ctx.rect(0,H*(1-v)/2,W,H*v);ctx.clip()
 ctx.translate((W-w)*.5,(H-h)*.5);ctx.scale(w/768,h/432);ctx.drawImage(photo,0,0,768,432)
 ctx.globalCompositeOperation='screen'
 for(let [x,y,width,bottom] of [[307,221,47,379],[224,210,12,350]]){
  ctx.strokeStyle='#e2faff'
  for(let i=0;i<245;i++){
   let k=(i*.617+t*(.71+.17*sin(i)))%1,l=k*(.38+.62*k)
   let px=x+width*((i*.33683)%1)-l*8+sin(i*4+l*7)*l*3
   let py=y+l*(bottom-y)
   ctx.globalAlpha=.09+sin(i*52)*.054;ctx.lineWidth=.31+.44*(1+cos(i))
   ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(px-.45,py+2+9*k);ctx.stroke()
   if(i<48){
    let r=3+k*9
    ctx.globalAlpha=.15*(1-k);ctx.drawImage(mist,px-r+(i%2?-1:1)*k*23,bottom-r-9*sin(k*PI),2*r,2*r)
   }
  }
 }
 for(let i=0;i<90;i++){
  let px=(i*64.39+t*(6+4*sin(i)))%768,py=(i*156.4+t*(6+4*cos(i)))%432
  ctx.fillStyle=i%3?'#ffc1d2':'#ffe3af';ctx.globalAlpha=.58*abs(sin(i+t))
  ctx.beginPath();ctx.ellipse(px+6*sin(i+t),py,1.1,.55,t+i,0,2*PI);ctx.fill()
 }
 ctx.restore();document.body.classList.add('painted')
}

;
'use strict'
// [shot time, assembly time, eye XYZ, target XYZ, focal scale]
// Cuts separate the low pass, rear crane, upper deck and rooftop orbit.
const shots=[
 [
  [0,0,-14,12,40,0,3,-3,1.12],
  [1.42,.92,-4.2,8.7,23,0,2.9,-2,1.04],
  [2.42,1.31,.79,4.7,11.5,1.06,2.9,-1,.88],
  [3.12,1.49,0,3.38,4,0,3.18,-4,.76],
  [3.71,1.525,0,3.06,-.56,0,3.42,-7,.69],
  [4.27,1.55,0,3.36,-4.5,0,3.05,-11,.67],
  [4.98,1.60,0,3.37,-9,0,2.85,-15,.71],
  [5.38,1.63,0,3.96,-12,0,3.33,-18,.76]
 ],
 [
  [5.38,1.63,-3.2,6.3,-22.5,0,3.3,-4,.92],
  [6.68,2.48,7.9,9.35,-24.2,0,4,-4,1.07],
  [7.92,3.45,14.1,17.8,-19.4,0,5,-4,1.13],
  [9.02,4.18,14.8,25,-10.2,0,6,-4,1.07]
 ],
 [
  [9.02,4.18,-6.2,10.7,16,.1,7,-4,1.04],
  [10.36,5.2,-1,11.65,13,0,8.15,-4,.98],
  [11.9,6.24,6.8,12.85,16.4,0,9.7,-4,1.07]
 ],
 [
  [11.90,6.24,15.8,24.4,7.2,0,10.1,-4,1.03],
  [13.58,7.5,4,21.1,14,0,11.5,-4,1.08],
  [14.92,8.36,-5.6,17.8,14.3,0,12.8,-4,1.03],
  [15.97,9.12,-8,13.4,23.1,0,9.2,-3,1.10],
  [17.25,10.08,1.4,11.4,42,0,4,-1,1.21],
  [18.95,10.8,72*sin(.245),6.5,72*cos(.245),0,-1.3,0,1.26]
 ]]
function retime(t){return t+.93*clamp(t/2.42)+1.6*clamp((t-5.38)/3.64)+1.3*clamp((t-9.02)/2.88)+1.2*clamp((t-11.9)/3.02)}
for(const shot of shots)for(const pt of shot)pt[0]=retime(pt[0])
const assembled=retime(18.95),duration=assembled+11
function orbitPose(t){
 const u=clamp((t-assembled)/11),a=.245+2*PI*u-.68*sin(2*PI*u)
 const r=72-9*sin(PI*u)**2,h=6.5+13*sin(2*PI*u)*sin(PI*u)
 return [t,buildLength,r*sin(a),h,r*cos(a),0,-1.3,0,1.26]
}
const flight={elapsed:0,active:true,pilot:true,lastMS:0,shot:0,pose:null}
const buildButton=$('#build'),skipButton=$('#skip'),dial=$('#dial')
function poseAt(sec){
 if(sec>=assembled)return orbitPose(sec)
 let section=shots.findIndex(shot=>sec<shot.at(-1)[0])
 if(section<0)section=shots.length-1
 const shot=shots[section]
 let i=0
 while(i+2<shot.length&&sec>=shot[i+1][0])i++
 const a=shot[i],b=shot[i+1],past=shot[max(0,i-1)],next=shot[min(shot.length-1,i+2)]
 const span=b[0]-a[0],t=clamp((sec-a[0])/span)
 flight.shot=section
 return a.map((v,j)=>{
  if(j<2)return lerp(v,b[j],t)
  const m=(b[j]-past[j])*span/(b[0]-past[0]),n=next===b&&section===3?0:(next[j]-v)*span/(next[0]-a[0])
  return v+t*(m+t*(3*(b[j]-v)-2*m-n+t*(m+n+2*(v-b[j]))))
 })
}
function showBuildControls(){
 const finished=!flight.active
 let label=finished?'Replay intro':construction.paused?'Resume build':'Pause build'
 buildButton.title=label;buildButton.setAttribute('aria-label',label)
 buildButton.dataset.mode=finished?'replay':construction.paused?'play':'pause'
 skipButton.hidden=finished
 $('#buildLabel').textContent=finished?'Replay intro':construction.paused?'Play intro':''
 dial.style.strokeDashoffset=finished?100:100-100*flight.elapsed/duration
}
function finishFlight(){
 stopFilm();setMode("launcher");angle=goal=p=0
 flight.active=false;flight.pilot=false;flight.elapsed=duration;flight.finishMS=performance.now()
 construction.time=buildLength;construction.paused=false;flight.pose=null
 showBuildControls();dirty=true
}
function startFlight(){
 document.body.classList.remove("painted")
 setMode("intro");trackShot(0)
 scrollTo({top:0,behavior:'instant'})
 p=0;angle=goal=0;dirty=true
 flight.active=flight.pilot=true;flight.elapsed=0;flight.lastMS=0;flight.pose=poseAt(0)
 construction.time=0;construction.paused=false
 startFilm()
 showBuildControls()
}
function advanceFlight(ms){
 if(!flight.active)return false
 const delta=flight.lastMS?min(.115,(ms-flight.lastMS)*.001):0
 flight.lastMS=ms
 if(construction.paused)return false
 flight.elapsed+=delta;trackShot(flight.elapsed)
 if(flight.elapsed>=duration){finishFlight();return true}
 flight.pose=poseAt(flight.elapsed)
 construction.time=flight.pose[1]
 dial.style.strokeDashoffset=100-100*flight.elapsed/duration
 return true
}
function droneView(aspect){
 let [,,x,y,z,tx,ty,tz,lens]=flight.pose
 const extra=max(0,.83/aspect-1)
 // Open the field of view in portrait, preserving the centre aisle.
 const pull=smooth((flight.elapsed-retime(15.97))/2.98)
 x*=1+extra*.83*pull;z*=1+extra*.83*pull;y+=extra*3*pull
 const dx=x-tx,dz=z-tz,yaw=Math.atan2(dx,dz)
 const pitch=Math.atan2(y-ty,Math.hypot(dx,dz))
 eyeX=x;eyeY=y;eyeZ=z;sy=sin(yaw);cy=cos(yaw)
 sp=sin(pitch);cp=cos(pitch)
 const portrait=min(1,.50+aspect*.58),endLens=min(1,.73+aspect*.4)
 f=H*lens*lerp(portrait,endLens,pull)
 return yaw
}
function takeCamera(){
 if(flight.active&&flight.pilot){flight.pilot=false;dirty=true}
}
buildButton.onclick=()=>{
 if(!flight.active){startFlight();return}
 construction.paused=!construction.paused
 if(onFilm){if(construction.paused)film.pause();else playFilm()}
 showBuildControls()
}
skipButton.onclick=finishFlight
document.addEventListener('visibilitychange',()=>flight.lastMS=0)
window.addEventListener('scroll',()=>{if(mode()==="outside"&&scrollY>1)takeCamera()},{passive:true})

;
'use strict'
const room={level:0,mood:0}, keys=new Set(), furnishings=[],softToys=[], lamps=[], obstacles=[]
const tints=[gold,lightSprite(179,75,255),lightSprite(42,223,250)]
// Woven upholstery and translucent rice paper. Generate in texture space
// once so the weave follows surfaces as the camera walks around them.
function furnishMaterials(){
 if(surfaces[15])return
 const colors=[[113,65,76],[205,139,115],[36,116,129],[228,204,172],[146,48,57],[244,210,155],[156,189,204]]
 for(let j=0;j<colors.length;j++){
  const [r,g,b]=colors[j]
  let chain=surfaces[15+j]=[]
  for(let l=0;l<6;l++){
   const size=512>>l,buf=new Uint32Array(size*size)
   for(let v=0;v<size;v++)for(let u=0;u<size;u++){
    let x=u<<l,y=v<<l
    const fiber=.044*sin((2*x+(y&3))*PI*.5)+.025*cos(y*PI*.5)
    const wrinkle=.03*sin(x*.049+sin(y*.03)*2)+.019*cos(y*.043-x*.012)
    const spec=j>4?.05*wave(x/128,y/128)-.012:.15*(wave(x/6,y/6)-.5)+wrinkle+fiber/(1+l)
    const threaded=1+spec+(noise[(x*13+y*167)&65535]-.5)*.14/(l+1)
    buf[v*size+u]=packed(r*threaded,g*threaded,b*threaded)
   }
   chain.push(buf)
  }
 }
}
function buildRoom(level){
 if(level)furnishMaterials()
 Object.assign(room,{level,x:0,z:3.52,yaw:0,pitch:.15,stick:null,look:null})
 dirty=true;keys.clear()
 if(!level){lighting(night);return}
 lighting(0)
 $('#floor').textContent=level===1?'Up to loft ↑':'Lounge ↓'
 softToys.length=furnishings.length=lamps.length=obstacles.length=0
 function b(x,y,z,w,h,d,m,solid=false){
  furnishings.push([x-w/2,y,z-d/2,w,h,d,m])
  if(solid)obstacles.push([x,z,w/2+.23,d/2+.23])
 }
 function lamp(x,y,z,h){
  lamps.push([x,y+.26,z])
  b(x,y,z,.47,.56,.47,11)
  for(let s of [0,.56])b(x,y+s,z,.55,.08,.55,30)
  for(let i of [-1,1])for(let j of [-1,1])b(x+i*.22,y,z+j*.22,.05,.56,.05,31)
  if(h)b(x,y+.6,z,.07,4.4-y-.6,.07,30)
 }
 function plush(x,y,z,m,kind,k){
  softToys.push([x,y-.02,z,1.24*k,1.29*k,kind+8,1.05])
 }
 const loft=level===2
 for(let i=0;i<20;i++){
  for(let j=0;j<5;j++)b(-4+2*j,-.14,i*.5-4.75,1.994,.14,.49,(i*7+j)%3?39:40)
  for(let s of [-1,1]){
   b(i*.5-4.75,0,s*5.1,.491,4.5,.2,i%3?40:39)
   b(s*5.1,0,i*.5-4.75,.2,4.5,.491,i%3?40:39)
  }
 }
 b(0,4.4,0,10,.2,10,4)
 for(let i=-4;i<=4;i+=2)b(i,4.05,0,.32,.4,10,31)
 for(let s of [-1,1]){
  for(let y of [0,.89,3.59]){
   b(0,y,4.92*s,10,.19,.21,31);b(4.92*s,y,0,.21,.19,10,31)
  }
  for(let j of [-4.7,-2.45,2.45,4.7]){
   b(j,0,s*4.85,.32,4.4,.32,31);b(s*4.85,0,j,.32,4.4,.32,31)
  }
  b(0,1.1,s*4.95,4.62,2.45,.07,loft?16:41)
  b(s*4.95,1.1,0,.07,2.45,4.62,loft?16:41)
  for(let i=-3;i<=3;i++){
   b(.613*i,1.07,4.86*s,i%2?.045:.11,2.52,.1,4)
   b(4.86*s,1.07,.613*i,.1,2.52,i%2?.045:.11,4)
  }
  for(let y of [1.35,2.78,3.22]){
   b(0,y,s*4.84,4.8,.068,.08,4);b(s*4.84,y,0,.08,.068,4.8,4)
  }
  b(s*3.58,0,-4.5,1.94,3.6,.68,31,true)
  for(let j=0;j<5;j++){
   b(s*3.58,j*.7,-4.41,1.96,.095,.81,37)
   for(let i=0;i<11;i++)b(s*3.58+(i-5)*.16,j*.7+.1,-4.12,.147,.31+.25*abs(sin(i*7+j*3)),.24,[42,17,38,14,13,32,36][(i+j*3)%7])
  }
  lamp(s*2.04,2.64,-2.88,true);lamp(s*3.4,2.8,2.8,true)
  b(s*3.8,0,.28,.84,.78,.84,13,true)
  b(s*3.6,0,4,1.92,.8,1.15,4,true)
  lamp(s*3.6,.81,4,false)
 }
 for(let i=0;i<4;i++)b(0,.003+i*.006,0,5.8-i*.33,.006,4.2-i*.33,[31,43,38,loft?42:21][i])
 for(let s of [-1,1])for(let j=-6;j<=6;j++)b(.36*j,.028,s*1.42,.19,.008,.12,j%2?43:34)
 if(!loft){
  b(0,0,-3.51,4.8,.61,1.74,31,true)
  b(0,.6,-4.15,4.78,1.1,.42,38)
  for(let s of [-1,1])b(s*2.22,.54,-3.4,.34,.56,1.59,38)
  for(let i=-1;i<=1;i++)b(i*1.36,.61,-3.26,1.34,.21,1.21,22)
  plush(-1.37,.82,-3.18,35,0,.94);plush(0,.82,-3.2,32,1,1.08);plush(1.38,.82,-3.25,34,2,.86)
  b(0,.42,-.4,2.43,.14,1.18,37,true)
  for(let i of [-1,1])for(let j of [-1,1])b(i,.03,-.4+j*.42,.15,.4,.15,31)
  lamp(-.72,.57,-.48,false)
  for(let i=0;i<3;i++)b(.51+i*.05,.56+i*.083,-.34,.64,.08,.46,[13,32,42][i])
 }else{
  b(0,0,-2.61,4,.6,4.45,31,true);b(0,.6,-2.64,3.96,.21,4.35,32)
  b(0,.81,-1.91,4.02,.21,3.04,42)
  for(let s of [-1,1])b(s,.812,-3.99,1.64,.31,.81,34)
  plush(-.79,1.02,-2.15,37,3,1.07);plush(.72,1.02,-2.18,32,2,1.04)
  for(let i=-2;i<=2;i++)lamp(i*1.04,3.14+.12*i*i,-4.2,true)
 }
}
function roomFrame(ms){
 const dt=min(ms-prevTS,80)*.0029;prevTS=ms
 let forward=+keys.has('w')-keys.has('s')+(room.stick?.v||0),side=+keys.has('d')-keys.has('a')+(room.stick?.u||0)
 if(!dirty&&!forward&&!side)return
 if(dirty){let s=renderScale(false,false);if(scale!==s||!W){resize(s);scale=s}dirty=false}
 sy=sin(room.yaw);cy=cos(room.yaw);sp=sin(room.pitch);cp=cos(room.pitch)
 const free=(x,z)=>abs(x)<4.43&&abs(z)<4.43&&!obstacles.some(([a,b,w,d])=>abs(a-x)<w&&abs(b-z)<d)
 const x=room.x+dt*(side*cy-forward*sy),z=room.z-dt*(side*sy+forward*cy)
 if(free(x,room.z))room.x=x
 if(free(room.x,z))room.z=z
 eyeX=room.x;eyeY=1.74;eyeZ=room.z;f=H*clamp(.57*W/H,.475,.84)
 zBuf.fill(0);mask.fill(0);pixels.fill(packed(36,17,32));fog=refY=0;target=pixels
 for(let [x,y,z,w,h,d,m] of furnishings)for(let a=0;a<3;a++){
  const e=[eyeX,eyeY,eyeZ][a],lo=[x,y,z][a],hi=lo+[w,h,d][a]
  if(e>lo&&e<hi)continue
  const n=e>=hi?a:a+3,tx=n===0?x+w:x,ty=n===1?y+h:y,tz=n===2?z+d:z
  function lit(u,v){
   const X=tx+(a?u*w:0),Y=ty+(a===1?0:v*h),Z=tz+(a===0?u*d:a===1?v*d:0)
   if(m===11)return 116
   let l=.56
   for(let [lx,ly,lz] of lamps)l+=.58/(.64+(X-lx)**2+(Y-ly)**2+(Z-lz)**2)
   return 100*l*[.91,1.13,1.03,.83,.55,1][n]
  }
  let textile=({38:15,22:16,42:17,32:18,21:19,41:20,16:21})[m]
  if([39,40,31,37,4].includes(m)||textile){
   const A=tx+(a?w:0),B=ty+(a===1?0:h),C=tz+(a===0?d:a===1?d:0)
   const strength=(lit(0,0)+lit(1,0)+lit(1,1)+lit(0,1))/400
   surface([[tx,B,a===1?C:tz],[A,B,C],[A,ty,a===0?C:tz],[tx,ty,tz]],textile||3,
    strength*(m===31?.52:m===4?.63:m===37?1.22:m===40?.84:m===41||m===16?1.28:1),(a?w:d)/4,(a===1?d:h)/3)
   continue
  }
  face(tx,ty,tz,a?w:d,a===1?d:h,n,m,lit(0,0),lit(1,0),lit(1,1),lit(0,1))
 }
 drawGarden(indoorTrees,0)
 for(const item of softToys)softToySprite(...item)
 shader(true);ctx.putImageData(frame,0,0);ctx.globalCompositeOperation='lighter'
 for(let [x,y,z] of lamps){
  project(x,y,z,0);let px=VX[0],py=VY[0],r=f*VZ[0]*(room.level===2?1.08:1.6)
  if(r>0&&px>0&&py>0&&px<W&&py<H&&1/zBuf[(py|0)*W+(px|0)]>1/VZ[0]-.44)ctx.drawImage(tints[room.mood],px-r,py-r,2*r,2*r)
 }
 ctx.globalCompositeOperation='source-over';grade(true)
}

;
'use strict'
let ultra=false
const mode=()=>document.body.dataset.mode
function setMode(next){
 if(room.level&&next!=='inside')buildRoom(0)
 document.body.dataset.mode=next;drag=null;dirty=true
 if(next==='launcher'){scrollTo(0,0);p=0}
 else if(location.hash){history.replaceState(null,'',location.pathname+location.search);scrollTo(0,0)}
 document.body.classList.remove('reading')
 closeMenu()
 scheduleMotion()
}
const compact=matchMedia('(pointer:coarse), (max-width: 800px)').matches
function renderScale(moving,playing){
 return ultra?min(3840/max(innerWidth,innerHeight),2160/min(innerWidth,innerHeight)):min(devicePixelRatio||1,sqrt((moving?(compact?255000:490000):(compact?870000:1620000))/(innerWidth*innerHeight)),2)
}
$('#quality').onclick=()=>{stopFilm();ultra=!ultra;dirty=true;toggle('#quality',ultra,ultra?'Return to adaptive resolution':'Enable 4K rendering')}
function trackShot(t){
 $('#shot').textContent=t<3.4?'The foundation':t<6.31?'Through the frame':t<11.55?'The lower roof':t<15.73?'The upper floor':t<20.9?'Crowning the roof':t<assembled?'The reveal':'360° island tour'
 $('#progress').style.transform='scaleX('+t/duration+')'
}
$('#explore').onclick=()=>setMode('outside')
$('#visit').onclick=$('#enter').onclick=()=>{setMode('inside');buildRoom(1)}
$('#floor').onclick=()=>buildRoom(3-room.level)
$('#exit').onclick=()=>setMode('outside')
$('#lamps').onclick=()=>{
 room.mood=(room.mood+1)%3;lighting(0);dirty=true
 $('#lamps').textContent='Light · '+['Amber','Orchid','Aqua'][room.mood]
}
const direction=e=>({ArrowUp:'w',ArrowLeft:'a',ArrowDown:'s',ArrowRight:'d'})[e.key]||e.key.toLowerCase()
addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey||document.querySelector('dialog[open]'))return
 if(e.key==='Escape'){
  if(room.level)setMode('outside')
  else if(model&&mode()!=='launcher')finishFlight()
 }else if(room.level)keys.add(direction(e))
})
addEventListener('keyup',e=>keys.delete(direction(e)))
addEventListener('blur',()=>{keys.clear();room.stick=null;room.look=null})
for(let id of ['look','pad']){
 const el=$('#'+id),pad=id==='pad',which=pad?'stick':'look'
 el.onpointerdown=e=>{
  el.setPointerCapture(e.pointerId)
  room[which]={id:e.pointerId,x:e.clientX,y:e.clientY,a:room.yaw,b:room.pitch}
  el.onpointermove(e)
 }
 el.onpointermove=e=>{
  const k=room[which];if(k?.id!==e.pointerId)return
  if(pad){
   let {left,top,width}=el.getBoundingClientRect(),dx=e.clientX-left-width/2,dy=e.clientY-top-width/2,n=max(29,Math.hypot(dx,dy))
   k.u=dx/n;k.v=-dy/n;el.firstChild.style.transform='translate('+29*k.u+'px,'+(-29*k.v)+'px)'
  }else{
   room.yaw=k.a+(k.x-e.clientX)*.005
   room.pitch=clamp(k.b+(e.clientY-k.y)*.004,-1.18,1.31);dirty=true
  }
 }
 el.onlostpointercapture=el.onpointercancel=el.onpointerup=e=>{if(room[which]?.id===e.pointerId)room[which]=null;if(pad)el.firstChild.style.transform=''}
}
// Use the pre-rendered pass for a steady 24 fps. When switching to live
// lighting or resolution, resume at the same camera pose and assembly step.
const film=$('#film')
let onFilm=false,filmWait=0,filmTime=0,opening=true
function playFilm(){film.play().catch(()=>{if(!construction.paused)stopFilm()})}
function startFilm(){
 const resumeOpening=opening
 opening=false
 if(ultra||night||film.error||!film.canPlayType('video/mp4')){
  film.hidden=true;film.pause();return
 }
 if(!film.hasAttribute('src'))film.src=compact?'mobile.mp4?v=9':'flight.mp4?v=9'
 film.hidden=false
 if(!resumeOpening||film.readyState<2)film.style.opacity='0'
 film.muted=true
 if(!resumeOpening&&film.currentTime>0)film.currentTime=0
 filmWait=performance.now();filmTime=0;onFilm=true
 playFilm()
}
function stopFilm(){
 if(!onFilm)return
 onFilm=false;film.pause();film.hidden=true
 flight.lastMS=0;dirty=true
}
function showFilm(ms){
 if(!onFilm)return false
 const t=film.currentTime
 if(t!==filmTime||construction.paused){filmTime=t;filmWait=ms}
 if(ms-filmWait>3200||film.error){stopFilm();return false}
 if(film.readyState<2){
  film.style.opacity='0'
  return true
 }
 film.hidden=false;film.style.opacity="1";document.body.classList.remove("painted")
 flight.elapsed=min(duration,t);flight.pose=poseAt(flight.elapsed);construction.time=flight.pose[1]
 trackShot(t);dial.style.strokeDashoffset=100-100*t/duration
 if(t>=duration||film.ended){finishFlight();return false}
 return true
}

function recover(error){
 console.error(error)
 stopFilm();film.pause();film.hidden=true
 if(ultra){
  ultra=false;toggle('#quality',false,'Enable 4K rendering')
  dirty=true;requestAnimationFrame(animate);return
 }
 // A render failure must not take down support, release links or navigation.
 document.body.classList.add('starting')
 document.body.classList.remove('painted')
 document.body.dataset.mode='launcher'
}
function boot(){
 try{
  history.scrollRestoration='manual'
  if(!ctx)throw new Error('Island renderer unavailable')
  model=true
  loadMaterials().then(()=>dirty=true).catch(()=>{
   // Keep the tour operable if an image request fails.
   for(let i=0;i<12;i++)if(!surfaces[i]){
    const col=[0x535359,0x377839,0x373839,0x613572,0,0,0,0,0,0,0,0][i]
    surfaces[i]=Array.from({length:6},(_,l)=>new Uint32Array(262144>>(l*2)).fill(col?0xff000000|col:0))
   }
   for(let n=22;n<=28;n++)if(!surfaces[n])surfaces[n]=surfaces[n===26?3:1]
   ready=dirty=true
  })
  prepareBuild()
  // No image decoding, media permissions or extra data requests block the UI.
  let direct=!!location.hash||new URLSearchParams(location.search).get('view')==='launcher'
  const skipOpening=direct||document.body.dataset.skip==="yes"||info.open
  if(skipOpening){opening=false;film.pause();film.hidden=true;finishFlight()}
  else startFlight()
  document.body.classList.remove('starting')
  img.src="horizon.jpg";requestAnimationFrame(animate)
 }catch(error){recover(error)}
}

;
// User gesture unlocks Web Audio. The sound clock follows either the
// in-page flight or the interactive renderer, including after pause/seek.
const soundButton=$('#audio')
let audioCtx,masterGain,waterGain,waterFilter,waterPan,waterSource,building,buildStart
let audible=false,lastMix=-10,soundFiles={},soundPending={}
function soundLabel(error=false){
 toggle('#audio',audible,error?'Retry sound':audible?'Mute waterfall and construction sounds':'Enable waterfall and construction sounds')
 $('#soundLabel').textContent=error?'Retry sound':audible?'Sound on':'Sound off'
}
function loadSound(key){
 if(soundPending[key]||soundFiles[key])return
 soundPending[key]=fetch(key+'.mp3').then(r=>{
  if(!r.ok)throw Error('Cannot load '+key)
  return r.arrayBuffer()
 }).then(data=>audioCtx.decodeAudioData(data)).then(buf=>{
  soundFiles[key]=buf
  syncSound(true)
 }).catch(()=>{
  soundPending[key]=null
  audible=false;soundLabel(true);syncSound(true)
 })
}
function stopConstruction(){
 if(!building)return
 const t=audioCtx.currentTime
 building.level.gain.setTargetAtTime(0,t,.008)
 building.source.stop(t+.048)
 building=null
}
function syncSound(force=false){
 if(!audioCtx)return
 const t=audioCtx.currentTime,playing=audible&&!document.hidden
 const sec=onFilm?film.currentTime:flight.elapsed
 const moving=flight.active&&!construction.paused&&(!onFilm||(!film.paused&&film.readyState>=3))
 const assembling=playing&&moving&&sec<22.5&&soundFiles.assembly
 if(building&&(!assembling||abs(t-buildStart-sec)>.15))stopConstruction()
 if(assembling&&!building){
  const source=audioCtx.createBufferSource(),level=audioCtx.createGain()
  source.buffer=soundFiles.assembly
  level.gain.value=0;level.gain.setTargetAtTime(.94,t,.007)
  source.connect(level);level.connect(masterGain)
  buildStart=t-sec;source.start(t,sec);building={source,level}
 }
 if(!force&&t-lastMix<.065)return
 lastMix=t
 const inside=room.level!==0
 const still=flight.active&&!moving
 const level=playing?(still?.32:1):0
 masterGain.gain.setTargetAtTime(level,t,playing?.08:.018)
 if(!playing||!soundFiles.cascade)return
 if(!waterSource){
  waterSource=audioCtx.createBufferSource()
  waterSource.buffer=soundFiles.cascade;waterSource.loop=true
  waterSource.connect(waterFilter);waterSource.start(t)
 }
 // Use the real camera position and right vector to locate both cascades.
 let x=eyeX,y=eyeY,z=eyeZ,rightX=cy,rightZ=-sy
 if(flight.active&&flight.pose){
  const v=flight.pose
  x=v[2];y=v[3];z=v[4]
  const norm=Math.hypot(z-v[7],x-v[5])||1
  rightX=(z-v[7])/norm;rightZ=-(x-v[5])/norm
 }
 let amount=.64,pan=-.16
 if(inside){amount=.24;pan=.06}
 else if(mode()!=='launcher'&&Number.isFinite(x)){
  const distance=Math.hypot(x+2,y+3,z-15)
  amount=.35+.79/(1+(distance/24)**1.7)
  pan=.62*clamp(((-2-x)*rightX+(15-z)*rightZ)/max(1,distance),-1,1)
  if(assembling)amount*=.67
 }
 waterGain.gain.setTargetAtTime(amount,t,.23)
 waterFilter.frequency.setTargetAtTime(inside?1050:13800,t,.24)
 if(waterPan)waterPan.pan.setTargetAtTime(pan,t,.18)
}
soundButton.onclick=()=>{
 try{
  if(!audioCtx){
   audioCtx=new (window.AudioContext||window.webkitAudioContext)()
   masterGain=audioCtx.createGain();masterGain.gain.value=0;masterGain.connect(audioCtx.destination)
   waterFilter=audioCtx.createBiquadFilter();waterFilter.type='lowpass'
   waterGain=audioCtx.createGain();waterGain.gain.value=0
   waterFilter.connect(waterGain)
   waterPan=audioCtx.createStereoPanner?.()
   if(waterPan){waterGain.connect(waterPan);waterPan.connect(masterGain)}
   else waterGain.connect(masterGain)
  }
  audible=!audible
  if(audible){
   audioCtx.resume().catch(()=>{audible=false;soundLabel(true);syncSound(true)})
   loadSound('assembly');loadSound('cascade')
  }
  soundLabel();syncSound(true)
 }catch{audible=false;soundLabel(true)}
}
document.addEventListener('visibilitychange',()=>{
 if(audible&&!document.hidden&&audioCtx.state!=='running')audioCtx.resume().catch(()=>{})
 syncSound(true)
})
for(const event of ['playing','pause','waiting','ended','seeked'])film.addEventListener(event,()=>syncSound(true))

;
const info=$('#info'),privacy=$('#privacy'),menuToggle=$('#menuToggle'),navLinks=[...document.querySelectorAll('#links a')]
const shotsRoot='./screenshots/'
const captures=[
 ['ugn-rust-launcher-android-preview-6-landscape','Landscape','The signed APK after rotating the emulator. The launcher keeps the setup controls in view.'],
 ['ugn-rust-launcher-android-preview-6-portrait','First launch','Play is disabled until game resources and account verification are in place.'],
 ['ugn-rust-launcher-preview-5-play','Play','After the welcome screen, the game file installer is waiting for Microsoft sign-in.'],
 ['ugn-rust-launcher-preview-5-welcome','Welcome','The appearance options presented when the installed Windows candidate first opens.'],
 ['ugn-rust-launcher-preview-5-accounts','Accounts','Microsoft and UGN account controls appear separately. This capture is signed out.'],
 ['launcher-preview-1','Original launcher','The earlier UGN Worlds desktop app before connecting a game account. Original size 1196 × 768.'],
 ['client-preview-1','Client title','The original UGN Worlds title screen and artwork. Original size 1280 × 720.']
]
const collections=[
 ['Android · Preview 6','29 December 2026 · API 36 x86_64 emulator, 16 KiB pages. No sign-in or imported game resources. Physical devices and gameplay still need testing.'],
 ['Windows · Preview 5','29 December 2026 · Development PC. Earlier interface checks only. Account setup, clean installation and gameplay remain unverified.'],
 ['UGN Worlds · Preview 1','15 December 2026 · Historical captures of an earlier product. These images predate Preview 4 and UGN Rust Launcher.']
]
const switches=[...document.querySelectorAll('[data-shot]')]
let slide=0,toaster
function closeMenu(){
 menuToggle.setAttribute('aria-expanded','false')
 menuToggle.setAttribute('aria-label','Open navigation')
 document.body.classList.remove('menuOpen')
}
menuToggle.onclick=()=>{
 if(document.body.classList.contains('menuOpen'))return closeMenu()
 document.body.classList.add('menuOpen')
 menuToggle.setAttribute('aria-expanded','true');menuToggle.setAttribute('aria-label','Close navigation')
}
document.addEventListener('click',e=>{if(!e.target.closest('header'))closeMenu()})
function showShot(i){
 slide=(i+captures.length)%captures.length
 const [file,title,text]=captures[slide],group=slide<2?0:slide<5?1:2
 const [version,scope]=collections[group],src=shotsRoot+file+'.png'
 $('#shotGroup').textContent=version;$('#shotName').textContent=title;$('#shotText').textContent=text
 $('#counter').textContent=(slide+1)+' / '+captures.length
 $('#captureScope').textContent=scope
 $('#fullImage').href=$('#altShot').href=src
 $('#zoomShot').hidden=false;$('#altShot').hidden=true
 $('#capture').alt=version+' — '+title;$('#capture').src=src
 if(info.open){
  $('#zoomed').src=src;$('#zoomed').alt=$('#capture').alt
  $('#zoomCaption').textContent=version+' · '+title
 }
 switches.forEach((el,k)=>el.setAttribute('aria-pressed',group===k))
}
$('#capture').onerror=()=>{$('#zoomShot').hidden=true;$('#altShot').hidden=false}
switches.forEach(el=>el.onclick=()=>showShot(+el.dataset.shot))
$('#prev').onclick=$('#zoomPrev').onclick=()=>showShot(slide-1)
$('#next').onclick=$('#zoomNext').onclick=()=>showShot(slide+1)
$('#zoomShot').onclick=()=>{info.showModal();showShot(slide)}
for(const dialog of [info,privacy]){
 dialog.querySelector('.roundClose').onclick=()=>dialog.close()
 dialog.addEventListener('click',e=>{if(e.target!==dialog)return
  const r=dialog.getBoundingClientRect()
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()})
 dialog.addEventListener('close',()=>{document.body.classList.remove('dialogOpen')})
 dialog.addEventListener('toggle',()=>{document.body.classList.toggle('dialogOpen',dialog.open)})
}
for(const region of [$('#zoomShot'),$('#zoomed')]){
 let start
 region.addEventListener('touchstart',e=>start=e.touches[0].clientX,{passive:true})
 region.addEventListener('touchend',e=>{
  const dx=e.changedTouches[0].clientX-start
  if(abs(dx)>60)showShot(slide+(dx<0?1:-1))
 },{passive:true})
}
document.addEventListener('keydown',e=>{
 if(e.key==='Escape')closeMenu()
 if(info.open||e.target.closest('#gallery')){
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();showShot(slide+(e.key==='ArrowRight'?1:-1))}
 }
})
function jumpTo(id,initial=false){
 closeMenu()
 let target=document.getElementById(id)
 if(!target)return
 if(mode()!=='launcher')finishFlight()
 if(target.dataset.shot!=null){showShot(+target.dataset.shot);target=$('#gallery')}
 if(target.closest('details'))target.closest('details').open=true
 if(id==='horizon')$('#credits').open=true
 if(!initial&&location.hash!=='#'+id)history.pushState(null,'','#'+id)
 const margin=parseFloat(getComputedStyle(target).scrollMarginTop)||0
 window.scrollTo({top:Math.max(0,pageTop(target)-margin),behavior:reduced||initial?'instant':'smooth'})
}
function openSection(){
 if(!location.hash)return
 const id=location.hash.slice(1)
 requestAnimationFrame(()=>jumpTo(id,true))
}
window.addEventListener('popstate',()=>{if(!location.hash)jumpTo('top',true);else openSection()})
document.querySelectorAll('a').forEach(a=>{
 if(a.getAttribute('href')?.startsWith('#')){
  a.onclick=e=>{if(e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();jumpTo(a.hash.slice(1))}
 }else{a.target='_blank';a.rel='noopener noreferrer'}
})
function scrollHeader(){
 const active=mode()==='launcher'&&scrollY>55
 document.body.classList.toggle('reading',active)
 let spot
 if(active)for(const a of navLinks)if($(a.hash).getBoundingClientRect().top<innerHeight*.36)spot=a
 for(const a of navLinks)if(a===spot)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')
}
addEventListener('scroll',scrollHeader,{passive:true})
function toast(message){
 clearTimeout(toaster);$('#toast').textContent=message;$('#toast').classList.add('visible')
 toaster=setTimeout(()=>$('#toast').classList.remove('visible'),2350)
}
async function copyText(value,button){
 try{await navigator.clipboard.writeText(value);toast(value.length===64?'Checksum copied':'Server address copied')}
 catch{
  const el=button.querySelector('code')||button.closest('.verify')?.querySelector('code')||button
  const range=document.createRange();range.selectNodeContents(el)
  const sel=getSelection();sel.removeAllRanges();sel.addRange(range)
  if(document.execCommand('copy'))toast('Copied')
  else toast('Select Copy to finish')
 }
}
document.querySelectorAll('[data-copy]').forEach(b=>b.onclick=()=>copyText(b.dataset.copy,b))
for(const box of document.querySelectorAll('.verify')){
 const expected=box.dataset.hash
 box.innerHTML='<div class="lineLinks"><b>SHA-256</b><button class="textAction">Copy checksum</button></div><code class="blockCode"></code><p>Compare all 64 characters. A match confirms the published file bytes only.</p><label>Paste your SHA-256 to compare<input type="text" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="110" placeholder="Enter a SHA-256 checksum"></label><output aria-live="polite"></output>'
 box.querySelector('code').textContent=expected
 box.querySelector('button').onclick=e=>copyText(expected,e.currentTarget)
 const field=box.querySelector('input'),out=box.querySelector('output')
 field.oninput=()=>{
  const value=field.value.replace(/\s/g,'').toLowerCase()
  const match=value===expected
  out.textContent=!value?'':match?'Checksum matches this release.':/^[a-f0-9]{64}$/.test(value)?'Checksum mismatch. Do not run this file.':'Enter 64 hexadecimal characters.'
  out.classList.toggle('match',match)
 }
}
const findHelp=$('#find')
findHelp.oninput=()=>{
 const terms=findHelp.value.trim().toLowerCase().split(/\s+/)
 let hits=0
 for(const topic of document.querySelectorAll('#faq details')){
  topic.hidden=!terms.every(q=>topic.textContent.toLowerCase().includes(q))
  if(!topic.hidden)hits++
 }
 $('#emptySearch').hidden=hits>0
}
$('[data-explore]').onclick=()=>{scrollTo(0,0);setMode('outside')}
$('.privacyBtn').onclick=()=>privacy.showModal()
$('#trackingStatus').textContent='Google Analytics is optional. Use the UGN Analytics settings control to manage your consent.'
// Preserve the publisher's consent implementation only on its designated domain.
if(location.hostname==='launcher.universalgaming.us'&&location.protocol==='https:'){
 const hideDuplicate=()=>{if($('#ugn-analytics-settings'))$('.privacyBtn').hidden=true};hideDuplicate();document.addEventListener('DOMContentLoaded',hideDuplicate,{once:true})
}
showShot(0)

// One animation frame per scroll update. Sample normal-flow positions before
// writing transforms, so the motion cannot change its own scroll progress.
const motionPreference=matchMedia('(prefers-reduced-motion: reduce)')
const portalRoot=$('#portal'),topScene=$('#top'),topNav=$('header')
const deviceStage=$('.devices'),tourArea=$('.tour'),closingScene=$('.communityArt')
const deviceShots=[...deviceStage.querySelectorAll('img')]
const scenes=[...portalRoot.querySelectorAll(
 '.sheet>.eyeline,.sheet>h2,.sheet>.introText,.featureGrid>div,#launcher>.eyeline,.toolsList>div,.headingRow,.switches,.frame,.notes,.platforms article,.split>div:first-child,.facts,.timeline li,#faq,.communityArt,.footerGrid>div'
)].map(el=>{
 el.classList.add('arrive')
 const panel=el.matches('.frame,article,.communityArt')
 return {el,panel,stagger:el.matches('.featureGrid>div,.platforms article,.footerGrid>div')?[...el.parentElement.children].indexOf(el)*.035:0,last:-1}
})
function easeScroll(t){
 t=Math.min(1,Math.max(0,t));return t*t*(3-2*t)
}
function pageTop(node){
 let top=0
 for(let cursor=node;cursor;cursor=cursor.offsetParent)top+=cursor.offsetTop
 return top
}
function styleVars(el,vars){
 for(const key in vars)el.style.setProperty('--'+key,vars[key])
}
let motionFrame=0
function scheduleMotion(){
 if(!motionFrame)motionFrame=requestAnimationFrame(paintMotion)
}
function paintMotion(){
 motionFrame=0
 if(mode()!=='launcher')return
 const vh=innerHeight, y=Math.max(0,scrollY), phone=innerWidth<=730
 const progress=Math.min(1,y/Math.max(1,document.documentElement.scrollHeight-vh))
 const narrow=matchMedia("(max-width:760px) and (orientation:portrait)").matches
 const leaving=Math.min(1,y/Math.max(topScene.clientHeight,1))
 const area=tourArea.getBoundingClientRect()
 const sceneEnd=pageTop(closingScene)-y
 const updates=[]
 if(!reduced){
  for(const scene of scenes){
   const distance=pageTop(scene.el)-y
   const phase=Math.max(easeScroll((vh-distance-scene.stagger*vh)/(vh*(scene.panel ? .38 : .275))),easeScroll((progress-.973)/.027))
   if(phase!==scene.last)updates.push([scene,phase])
  }
 }
 topNav.style.setProperty('--read',progress.toFixed(5))
 if(reduced)return
 topScene.classList.toggle('pastTitle',leaving>(narrow ? .215 : .60))
 const lens=easeScroll(leaving)
 styleVars(topScene,{
  push:1+.24*lens,veil:1-easeScroll((leaving-.13)/.34),depth:(narrow?88:44)*leaving+'%',drift:(phone?0:-13)*lens+'%',
  light:1-easeScroll((leaving-.3)/.68),lift:-leaving*vh*.19+'px',titleLight:1-easeScroll(leaving/(narrow ? .23 : .64))
 })
 for(const [scene,phase] of updates){
  scene.last=phase
  styleVars(scene.el,{lit:.10+.90*phase,up:(scene.panel?68:37)*(1-phase)+'px',settle:scene.panel ? .94+.06*phase : 1})
 }
 if(area.top<vh&&area.bottom>0){
  const enter=easeScroll((vh-area.top)/(.8*vh))
  const through=phone?0:(.5*vh-area.top)/area.height
  const lift=phone?easeScroll((vh-area.top)/vh):easeScroll(through)
  styleVars(deviceStage,{
   turn:(1-enter)*-17+'deg',size:.88+.12*enter,float:18-13*enter-10*lift+'%',
   account:deviceShots[1].naturalWidth&&through>.36?1:0,
   welcome:deviceShots[2].naturalWidth&&through>.7?1:0
  })
 }
 const vista=easeScroll(1-sceneEnd/vh)
 closingScene.style.setProperty('--vista',(phone?3:10)*(vista-.5)+'%')
}
for(const shot of deviceShots){
 const check=()=>{
  if(!shot.naturalWidth){
   if(shot===deviceShots[0])deviceStage.classList.add('offline')
   else if(shot===deviceShots[3])shot.parentNode.hidden=true
   else shot.hidden=true
  }
  scheduleMotion()
 }
 shot.addEventListener('load',check)
 shot.addEventListener('error',check)
 if(shot.complete)check()
}
addEventListener('scroll',scheduleMotion,{passive:true})
addEventListener('resize',scheduleMotion,{passive:true})
motionPreference.addEventListener('change',()=>{reduced=motionPreference.matches;scheduleMotion()})
if('ResizeObserver' in window){
 const reflow=new ResizeObserver(scheduleMotion)
 reflow.observe(portalRoot)
 for(const block of portalRoot.querySelectorAll('.sheet'))reflow.observe(block)
}
scheduleMotion()

boot();openSection()
})();
