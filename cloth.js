/* A woven cloth in WebGL. Every pattern pixel is one thread; touching the cloth sends a wave through it. */
const WOOL={r:[122,25,37],k:[36,25,22],c:[236,217,176],g:[190,141,66],o:[178,82,38]};
function Cloth(cv,{cell=5,logo=null,place=null,fold=1}){
  const gl=cv.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'low-power'});if(!gl)return null;
  const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
  const vs=`#version 300 es
in vec2 a;out vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0,1);}`;
  const fs=`#version 300 es
precision highp float;precision highp sampler2D;
in vec2 v;out vec4 o;uniform sampler2D N,P,L;uniform vec2 R,G;uniform vec4 B;uniform float C,T,F,D;
float hash(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float drape(vec2 p){float w=p.x*.0075+sin(p.y*.0031+T*.22)*.55;return F*(sin(w)*30.+sin(w*2.13+1.3+p.y*.0016)*13.+sin(p.x*.0031-p.y*.0042+T*.17)*9.);}
void main(){vec2 p=v*R;vec3 s=texture(N,v).xyz;
  vec2 g=vec2(drape(p+vec2(2.,0.))-drape(p-vec2(2.,0.)),drape(p+vec2(0.,2.))-drape(p-vec2(0.,2.)))*.25+s.yz;
  vec2 c=p+g*15.,q=c/C,id=floor(q),f=fract(q)-.5;
  bool warp=mod(id.x+id.y,2.)<1.;vec2 along=warp?f.yx:f;           /* along.x runs with the thread, along.y across it */
  float seed=hash(warp?vec2(id.x,floor((id.y+1.)*.5)):vec2(floor((id.x+1.)*.5),id.y)+71.);
  vec3 col=texelFetch(P,ivec2(mod(id,G)),0).rgb;
  float bulge=1.-along.y*along.y*3.4,dip=1.-along.x*along.x*1.5;
  float ply=sin((along.x*.85+along.y*1.25)*9.+seed*6.);
  float fuzz=hash(floor(c*2.)+seed);
  col*=(.80+.24*seed)*(1.+ply*.085)*(.93+.12*fuzz);
  col*=mix(.42,1.08,clamp(bulge*dip,0.,1.));
  vec2 tn=(warp?vec2(along.y*1.15,along.x*.75):vec2(along.x*.75,along.y*1.15));
  vec3 big=normalize(vec3(-g*1.25,1.)),n=normalize(vec3(-g*1.25+tn*.72,1.));
  vec3 l=normalize(vec3(-.52,-.56,.66));
  float shade=max(dot(n,l),0.)*1.12+.2,soft=max(dot(big,l),0.)*1.12+.2;
  vec3 lit=col*shade+vec3(1.,.86,.7)*pow(1.-n.z,2.)*.05;
  if(B.z>0.){vec2 t=(c-B.xy)/B.zw;
    vec2 sh=(c-B.xy-vec2(7.,10.))/B.zw;float a1=0.;for(int i=0;i<9;i++){vec2 k=vec2(float(i%3)-1.,float(i/3)-1.)*.011;vec2 u=sh+k;if(u.x>0.&&u.y>0.&&u.x<1.&&u.y<1.)a1+=textureLod(L,u,3.).a*step(.004,min(min(u.x,u.y),min(1.-u.x,1.-u.y)));}
    lit*=1.-.55*a1/9.;
    if(t.x>0.&&t.y>0.&&t.x<1.&&t.y<1.){float edge=smoothstep(0.,.006,min(min(t.x,t.y),min(1.-t.x,1.-t.y)));vec4 m=textureLod(L,t,max(0.,log2(900./(B.z*D))))*edge;lit=mix(lit,m.rgb/max(m.a,.001)*(soft*.72+.36),m.a);}}
  lit*=1.06-.30*length((v-vec2(.42,.4))*vec2(.9,.8));
  o=vec4(pow(max(lit,0.),vec3(.96)),1.);}`;
  const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(x));return x};
  const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,vs));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,fs));gl.linkProgram(pr);gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.bindAttribLocation(pr,0,'a');gl.vertexAttribPointer(gl.getAttribLocation(pr,'a'),2,gl.FLOAT,false,0,0);
  const U=n=>gl.getUniformLocation(pr,n),tex=(i,mn,mg)=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mn);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,mg);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)};
  tex(0,gl.LINEAR,gl.LINEAR);tex(1,gl.NEAREST,gl.NEAREST);tex(2,gl.LINEAR_MIPMAP_LINEAR,gl.LINEAR);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));gl.generateMipmap(gl.TEXTURE_2D);
  gl.uniform1i(U('N'),0);gl.uniform1i(U('P'),1);gl.uniform1i(U('L'),2);gl.uniform1f(U('C'),cell);gl.uniform1f(U('F'),fold);
  let vis=true,W=0,H=0,nx=0,ny=0,h,o,buf,ready=false,seen=true,run=false,t=calm?3:0,hot=0;
  const GAP=11;
  const size=()=>{const b=cv.getBoundingClientRect();if(!b.width)return;W=b.width;H=b.height;const d=Math.min(devicePixelRatio||1,1.5);gl.uniform1f(U('D'),d);cv.width=Math.round(W*d);cv.height=Math.round(H*d);gl.viewport(0,0,cv.width,cv.height);gl.uniform2f(U('R'),W,H);nx=Math.ceil(W/GAP)+2;ny=Math.ceil(H/GAP)+2;h=new Float32Array(nx*ny);o=new Float32Array(nx*ny);buf=new Float32Array(nx*ny*4);api.onsize&&api.onsize(W,H);logoAt();draw()};
  const logoAt=()=>{if(ready&&place){const r=place(W,H);gl.uniform4f(U('B'),...r)}else gl.uniform4f(U('B'),0,0,0,0)};
  const step=()=>{let e=0;for(let y=1;y<ny-1;y++)for(let x=1,i=y*nx+1;x<nx-1;x++,i++){const a=(h[i-1]+h[i+1]+h[i-nx]+h[i+nx])*.5-o[i];o[i]=a*.972;}
    [h,o]=[o,h];for(let i=0;i<h.length;i+=7)e+=Math.abs(h[i]);return e};
  const draw=()=>{if(!nx)return;for(let y=0;y<ny;y++)for(let x=0,i=y*nx;x<nx;x++,i++){const l=x?h[i-1]:h[i],r=x<nx-1?h[i+1]:h[i],u=y?h[i-nx]:h[i],d=y<ny-1?h[i+nx]:h[i];buf[i*4]=h[i];buf[i*4+1]=(r-l)/(2*GAP);buf[i*4+2]=(d-u)/(2*GAP)}
    gl.activeTexture(gl.TEXTURE0);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,nx,ny,0,gl.RGBA,gl.FLOAT,buf);gl.uniform1f(U('T'),t);gl.drawArrays(gl.TRIANGLES,0,3)};
  const push=(X,Y,f,rad=44)=>{const cx=X/GAP,cy=Y/GAP,r=rad/GAP;for(let y=Math.max(1,cy-r*2|0);y<Math.min(ny-1,cy+r*2);y++)for(let x=Math.max(1,cx-r*2|0);x<Math.min(nx-1,cx+r*2);x++){const d=((x-cx)**2+(y-cy)**2)/(r*r);h[y*nx+x]+=f*Math.exp(-d*1.6)}hot=240;go()};
  let last=0;const frame=now=>{if(!seen||!vis){run=false;return}if(now-last>14){last=now;if(!calm)t+=.016;if(hot>0){hot--;step()}draw()}if(calm&&hot<=0){run=false;return}requestAnimationFrame(frame)};
  const go=()=>{if(!run){run=true;requestAnimationFrame(frame)}};
  let px=null;cv.addEventListener('pointermove',e=>{const b=cv.getBoundingClientRect(),X=e.clientX-b.left,Y=e.clientY-b.top;if(px){const v=Math.hypot(X-px[0],Y-px[1]);if(v>1)push(X,Y,-Math.min(7,1.2+v*.16))}px=[X,Y]});
  cv.addEventListener('pointerdown',e=>{const b=cv.getBoundingClientRect();push(e.clientX-b.left,e.clientY-b.top,-16,60)});cv.addEventListener('pointerleave',()=>px=null);
  const api={show(v){vis=v;if(v)go()},push,at:(x,y)=>[Math.floor(x/cell),Math.floor(y/cell)],pattern(w,hh,fn){const a=new Uint8Array(w*hh*4);for(let y=0;y<hh;y++)for(let x=0;x<w;x++){const c=WOOL[fn(x,y)]||WOOL.r,i=(y*w+x)*4;a[i]=c[0];a[i+1]=c[1];a[i+2]=c[2];a[i+3]=255}gl.activeTexture(gl.TEXTURE1);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,hh,0,gl.RGBA,gl.UNSIGNED_BYTE,a);gl.uniform2f(U('G'),w,hh);draw()},
    start(){size();const ro=new ResizeObserver(()=>{const b=cv.getBoundingClientRect();if(Math.abs(b.width-W)>1||Math.abs(b.height-H)>1)size()});ro.observe(cv);const io=new IntersectionObserver(e=>{seen=e[0].isIntersecting;if(seen)go()});io.observe(cv);go()}};
  if(logo){const im=new Image();im.onload=()=>{gl.activeTexture(gl.TEXTURE2);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);ready=true;logoAt();draw()};im.src=logo}
  return api}
