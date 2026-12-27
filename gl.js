// Piccola libreria WebGL2: programmi, texture, matrici.
export let gl=null;
export function initGL(canvas,opts={}){
  gl=canvas.getContext('webgl2',Object.assign({antialias:true,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:false,stencil:false},opts));
  if(!gl)return null;
  gl.getExtension('EXT_color_buffer_float');gl.getExtension('EXT_color_buffer_half_float');gl.getExtension('OES_texture_float_linear');
  return gl;
}
function shader(type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){const log=gl.getShaderInfoLog(s);console.error(log+'\n'+src.split('\n').map((l,i)=>(i+1)+': '+l).join('\n'));throw new Error('shader: '+log);}return s;}
export class Prog{
  constructor(vs,fs,attribs){const head='#version 300 es\nprecision highp float;precision highp int;precision highp sampler2D;precision highp sampler2DShadow;\n';
    const p=gl.createProgram();gl.attachShader(p,shader(gl.VERTEX_SHADER,head+vs));gl.attachShader(p,shader(gl.FRAGMENT_SHADER,head+fs));
    if(attribs)for(const k in attribs)gl.bindAttribLocation(p,attribs[k],k);
    gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error('link: '+gl.getProgramInfoLog(p));
    this.p=p;this.u={};const n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);
    for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i),nm=a.name.replace('[0]','');this.u[nm]=[gl.getUniformLocation(p,a.name),a.type,a.size];}}
  use(){gl.useProgram(this.p);return this;}
  set(o){for(const k in o){const u=this.u[k];if(!u)continue;const v=o[k],l=u[0];
    switch(u[1]){case gl.FLOAT:u[2]>1?gl.uniform1fv(l,v):gl.uniform1f(l,v);break;case gl.FLOAT_VEC2:gl.uniform2fv(l,v);break;case gl.FLOAT_VEC3:gl.uniform3fv(l,v);break;
      case gl.FLOAT_VEC4:gl.uniform4fv(l,v);break;case gl.FLOAT_MAT4:gl.uniformMatrix4fv(l,false,v);break;case gl.FLOAT_MAT3:gl.uniformMatrix3fv(l,false,v);break;default:gl.uniform1i(l,v);}}return this;}
  tex(name,unit,t,target){const u=this.u[name];if(!u)return this;gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(target||gl.TEXTURE_2D,t);gl.uniform1i(u[0],unit);return this;}
}
let aniso=null;
export function texFrom(src,{repeat=false,srgb=false,mip=true,nearest=false}={}){
  const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
  gl.texImage2D(gl.TEXTURE_2D,0,srgb?gl.SRGB8_ALPHA8:gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,src);params(repeat,mip,nearest);return t;}
export function texData(w,h,data,{repeat=true,mip=true,nearest=false,fmt=null}={}){
  const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);
  const f=fmt||[gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE];gl.texImage2D(gl.TEXTURE_2D,0,f[0],w,h,0,f[1],f[2],data);params(repeat,mip,nearest);return t;}
function params(repeat,mip,nearest){const w=repeat?gl.REPEAT:gl.CLAMP_TO_EDGE;gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,w);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,w);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,nearest?gl.NEAREST:gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,nearest?gl.NEAREST:mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);
  if(mip){gl.generateMipmap(gl.TEXTURE_2D);if(aniso===null)aniso=gl.getExtension('EXT_texture_filter_anisotropic')||0;if(aniso)gl.texParameterf(gl.TEXTURE_2D,aniso.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(4,gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));}}
// telefoni con poca memoria: immagini degli animali ridotte
export const LOW=typeof navigator!=='undefined'&&(navigator.deviceMemory||8)<=4;
export function fit(im,m){const k=Math.min(1,m/Math.max(im.width,im.height));if(!LOW||k>=1)return im;const c=document.createElement('canvas');c.width=Math.max(4,Math.round(im.width*k));c.height=Math.max(4,Math.round(im.height*k));const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(im,0,0,c.width,c.height);return c;}
export function loadImage(url){return new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>no(new Error('immagine '+url));i.src=url;});}
export function vbo(data,target){const b=gl.createBuffer();target=target||gl.ARRAY_BUFFER;gl.bindBuffer(target,b);gl.bufferData(target,data,gl.STATIC_DRAW);return b;}
export function attr(loc,size,type,norm,stride,off,div){gl.enableVertexAttribArray(loc);if(type==='int')gl.vertexAttribIPointer(loc,size,gl.UNSIGNED_BYTE,stride,off);else gl.vertexAttribPointer(loc,size,type,norm,stride,off);if(div)gl.vertexAttribDivisor(loc,div);}
// ---- matrici 4x4 per colonne
export const M4={
  persp(fovy,asp,n,f,o=new Float32Array(16)){const t=1/Math.tan(fovy/2);o.fill(0);o[0]=t/asp;o[5]=t;o[10]=(f+n)/(n-f);o[11]=-1;o[14]=2*f*n/(n-f);return o;},
  ortho(l,r,b,t,n,f,o=new Float32Array(16)){o.fill(0);o[0]=2/(r-l);o[5]=2/(t-b);o[10]=-2/(f-n);o[12]=-(r+l)/(r-l);o[13]=-(t+b)/(t-b);o[14]=-(f+n)/(f-n);o[15]=1;return o;},
  mul(a,b,o=new Float32Array(16)){for(let c=0;c<4;c++)for(let r=0;r<4;r++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+r]*b[c*4+k];o[c*4+r]=s;}return o;},
  look(e,c,u,o=new Float32Array(16)){let zx=e[0]-c[0],zy=e[1]-c[1],zz=e[2]-c[2],l=1/Math.hypot(zx,zy,zz);zx*=l;zy*=l;zz*=l;let xx=u[1]*zz-u[2]*zy,xy=u[2]*zx-u[0]*zz,xz=u[0]*zy-u[1]*zx;l=1/Math.hypot(xx,xy,xz);xx*=l;xy*=l;xz*=l;
    const yx=zy*xz-zz*xy,yy=zz*xx-zx*xz,yz=zx*xy-zy*xx;o[0]=xx;o[1]=yx;o[2]=zx;o[3]=0;o[4]=xy;o[5]=yy;o[6]=zy;o[7]=0;o[8]=xz;o[9]=yz;o[10]=zz;o[11]=0;o[12]=-(xx*e[0]+xy*e[1]+xz*e[2]);o[13]=-(yx*e[0]+yy*e[1]+yz*e[2]);o[14]=-(zx*e[0]+zy*e[1]+zz*e[2]);o[15]=1;return o;},
  inv(m,o=new Float32Array(16)){const a=m,b=[];const s0=a[0]*a[5]-a[1]*a[4],s1=a[0]*a[6]-a[2]*a[4],s2=a[0]*a[7]-a[3]*a[4],s3=a[1]*a[6]-a[2]*a[5],s4=a[1]*a[7]-a[3]*a[5],s5=a[2]*a[7]-a[3]*a[6],
    c5=a[10]*a[15]-a[11]*a[14],c4=a[9]*a[15]-a[11]*a[13],c3=a[9]*a[14]-a[10]*a[13],c2=a[8]*a[15]-a[11]*a[12],c1=a[8]*a[14]-a[10]*a[12],c0=a[8]*a[13]-a[9]*a[12];const d=1/(s0*c5-s1*c4+s2*c3+s3*c2-s4*c1+s5*c0);
    o[0]=(a[5]*c5-a[6]*c4+a[7]*c3)*d;o[1]=(-a[1]*c5+a[2]*c4-a[3]*c3)*d;o[2]=(a[13]*s5-a[14]*s4+a[15]*s3)*d;o[3]=(-a[9]*s5+a[10]*s4-a[11]*s3)*d;
    o[4]=(-a[4]*c5+a[6]*c2-a[7]*c1)*d;o[5]=(a[0]*c5-a[2]*c2+a[3]*c1)*d;o[6]=(-a[12]*s5+a[14]*s2-a[15]*s1)*d;o[7]=(a[8]*s5-a[10]*s2+a[11]*s1)*d;
    o[8]=(a[4]*c4-a[5]*c2+a[7]*c0)*d;o[9]=(-a[0]*c4+a[1]*c2-a[3]*c0)*d;o[10]=(a[12]*s4-a[13]*s2+a[15]*s0)*d;o[11]=(-a[8]*s4+a[9]*s2-a[11]*s0)*d;
    o[12]=(-a[4]*c3+a[5]*c1-a[6]*c0)*d;o[13]=(a[0]*c3-a[1]*c1+a[2]*c0)*d;o[14]=(-a[12]*s3+a[13]*s1-a[14]*s0)*d;o[15]=(a[8]*s3-a[9]*s1+a[10]*s0)*d;return o;}
};
export const clamp=(x,a,b)=>x<a?a:x>b?b:x,lerp=(a,b,t)=>a+(b-a)*t,smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};
export function rng(seed){let s=seed>>>0||1;return()=>{s^=s<<13;s>>>=0;s^=s>>>17;s^=s<<5;s>>>=0;return s/4294967296;};}
