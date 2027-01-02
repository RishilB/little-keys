/*
 * Draws every picture in public/space: our own work, made from the formulas below, with no photographs used.
 * Kept for changing them later; the app and its build never run it. Part one runs in a browser page with WebGL 2
 * and leaves `space`. Part two, at the end, lists how each file was saved from it.
 */

window.space=(async()=>{
const NOISE=`
float hash(ivec3 c){uvec3 v=uvec3(c+32768)*uvec3(1597334673u,3812015801u,2798796415u);uint n=(v.x^v.y^v.z)*1597334673u;n^=n>>15;n*=2246822519u;n^=n>>13;return float(n>>8)/16777215.;}
float noise(vec3 p){ivec3 i=ivec3(floor(p));vec3 f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hash(i),hash(i+ivec3(1,0,0)),f.x),mix(hash(i+ivec3(0,1,0)),hash(i+ivec3(1,1,0)),f.x),f.y),mix(mix(hash(i+ivec3(0,0,1)),hash(i+ivec3(1,0,1)),f.x),mix(hash(i+ivec3(0,1,1)),hash(i+ivec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){return noise(p)*.55+noise(p*2.1+3.)*.28+noise(p*4.3+7.)*.17;}`;
const FULL=`#version 300 es
layout(location=0) in vec3 at;void main(){gl_Position=vec4(at.xy,0.,1.);}`;
const NIGHTBODY=`vec3 C(float r,float g,float b){return pow(vec3(r,g,b)/255.,vec3(2.2));}
mat3 rx(float a){float c=cos(a),s=sin(a);return mat3(1,0,0,0,c,s,0,-s,c);}
mat3 ry(float a){float c=cos(a),s=sin(a);return mat3(c,0,-s,0,1,0,s,0,c);}
mat3 rz(float a){float c=cos(a),s=sin(a);return mat3(c,s,0,-s,c,0,0,0,1);}
float fine(vec3 p){float a=.5,h=0.;for(int i=0;i<7;i++){h+=a*noise(p);p=p*2.03+vec3(7.1,3.7,5.3);a*=.5;}return h;}
vec3 warp(vec3 p){return vec3(fine(p),fine(p+11.3),fine(p+23.9))-.5;}
float land(vec3 q){vec3 w=warp(q*9.)*.040+warp(q*24.)*.022;q=normalize(q+w);vec2 uv=vec2(atan(q.x,q.z)/6.2831853+.5,.5-asin(clamp(q.y,-1.,1.))/3.1415927);return textureLod(map,uv,0.).r;}
void main(){vec2 uv=gl_FragCoord.xy/vec2(1024.,512.);float lon=(uv.x-.5)*6.2831853,lat=(uv.y-.5)*3.1415927;vec3 q=vec3(sin(lon)*cos(lat),sin(lat),cos(lon)*cos(lat));float D=57.3;float la=lat*D,lo=lon*D;
 float on=smoothstep(.47,.50,land(q));float busy=.30;
 busy+=.55*exp(-pow((la-48.)/10.,2.)-pow((lo-12.)/22.,2.))+.55*exp(-pow((la-23.)/9.,2.)-pow((lo-79.)/9.,2.))+.5*exp(-pow((la-33.)/10.,2.)-pow((lo-114.)/12.,2.))+.5*exp(-pow((la-38.)/8.,2.)-pow((lo+84.)/16.,2.))+.4*exp(-pow((la-28.)/4.,2.)-pow((lo-31.)/3.,2.))+.3*exp(-pow((la+20.)/9.,2.)-pow((lo+46.)/7.,2.));
 busy*=smoothstep(66.,56.,abs(la));float n=fine(q*16.),d=noise(q*150.);float c=on*smoothstep(1.-busy*.72,1.15,n+.42*d)*1.6;color=vec4(vec3(1.,.74,.36)*clamp(c,0.,1.),1.);}`;
const RINGBODY=`vec3 C(float r,float g,float b){return pow(vec3(r,g,b)/255.,vec3(2.2));}
mat3 rx(float a){float c=cos(a),s=sin(a);return mat3(1,0,0,0,c,s,0,-s,c);}
mat3 ry(float a){float c=cos(a),s=sin(a);return mat3(c,0,-s,0,1,0,s,0,c);}
mat3 rz(float a){float c=cos(a),s=sin(a);return mat3(c,s,0,-s,c,0,0,0,1);}
float fine(vec3 p){float a=.5,h=0.;for(int i=0;i<7;i++){h+=a*noise(p);p=p*2.03+vec3(7.1,3.7,5.3);a*=.5;}return h;}
vec3 warp(vec3 p){return vec3(fine(p),fine(p+11.3),fine(p+23.9))-.5;}
vec4 band(float r){
 if(kind==6){if(r<1.235||r>2.275)return vec4(0.);float g=fine(vec3(r*46.,3.,1.)),h=fine(vec3(r*150.,9.,1.));
  float cR=smoothstep(1.235,1.30,r)*smoothstep(1.535,1.50,r),bR=smoothstep(1.52,1.56,r)*smoothstep(1.955,1.94,r),aR=smoothstep(2.022,2.032,r)*smoothstep(2.275,2.268,r)*(1.-.85*smoothstep(.007,.003,abs(r-2.214)));
  float a=cR*.24*mix(.4,1.5,g)+bR*mix(.72,1.,smoothstep(.3,.6,g))+aR*.72*mix(.8,1.1,g)+.05*smoothstep(1.94,1.96,r)*smoothstep(2.04,2.02,r);
  vec3 c=mix(C(146.,126.,104.),C(226.,204.,168.),bR*mix(.55,1.,smoothstep(.28,.66,g)));c=mix(c,C(188.,172.,148.),aR);return vec4(c*mix(.72,1.22,h),clamp(a,0.,1.));}
 if(kind==7)return vec4(C(170.,186.,190.),(smoothstep(.007,.002,abs(r-1.64))*.20+smoothstep(.012,.004,abs(r-1.95))*.42));
 return vec4(0.);}
`;
const PAINT=(k)=>`#version 300 es
precision highp float;precision highp int;
const int kind=${k};uniform sampler2D map;layout(location=0) out vec4 color;layout(location=1) out vec4 extra;
${NOISE}
// 0 sun 1 mercury 2 venus 3 earth 4 mars 5 jupiter 6 saturn 7 uranus 8 neptune 9 moon 10 titan 11 enceladus
vec3 C(float r,float g,float b){return pow(vec3(r,g,b)/255.,vec3(2.2));}
mat3 rx(float a){float c=cos(a),s=sin(a);return mat3(1,0,0,0,c,s,0,-s,c);}
mat3 ry(float a){float c=cos(a),s=sin(a);return mat3(c,0,-s,0,1,0,s,0,c);}
mat3 rz(float a){float c=cos(a),s=sin(a);return mat3(c,s,0,-s,c,0,0,0,1);}
float fine(vec3 p){float a=.5,h=0.;for(int i=0;i<7;i++){h+=a*noise(p);p=p*2.03+vec3(7.1,3.7,5.3);a*=.5;}return h;}
vec3 warp(vec3 p){return vec3(fine(p),fine(p+11.3),fine(p+23.9))-.5;}
// Craters of one size, thrown at random: x is the height, y the pale dust thrown out.
vec2 pits(vec3 q,float s,float few){vec3 p=q*s;ivec3 b=ivec3(floor(p));vec2 o=vec2(0.);
 for(int i=-1;i<2;i++)for(int j=-1;j<2;j++)for(int k=-1;k<2;k++){ivec3 c=b+ivec3(i,j,k);if(hash(c+77)<few)continue;
  vec3 at=vec3(c)+vec3(hash(c),hash(c+31),hash(c+59));if(abs(length(at)-s)>.5)continue;at=normalize(at)*s;
  float r=mix(.14,.46,pow(hash(c+91),2.2)),d=length(p-at)/r;if(d>2.4)continue;d*=1.+.10*(noise(p*5./r*.3)-.5);
  float bowl=d<1.?max(d*d-1.,-.62):0.;o.x+=r/s*(bowl*.34+.16*exp(-pow((d-1.)/(d<1.?.13:.30),2.)));
  o.y+=step(.80,hash(c+13))*exp(-d*1.7)*.8;}
 return o;}
float land(vec3 q){vec3 w=warp(q*9.)*.040+warp(q*24.)*.022;q=normalize(q+w);vec2 uv=vec2(atan(q.x,q.z)/6.2831853+.5,.5-asin(clamp(q.y,-1.,1.))/3.1415927);return textureLod(map,uv,0.).r;}
vec3 ll(float la,float lo){la/=57.29578;lo/=57.29578;return vec3(sin(lo)*cos(la),sin(la),cos(lo)*cos(la));}
float sea(vec3 q,float la,float lo,float r){return r/57.3-acos(clamp(dot(q,ll(la,lo)),-1.,1.));}
// The dark seas of our own Moon, where they really are.
float seas(vec3 q){vec3 p=normalize(q+warp(q*3.)*.16+warp(q*8.)*.10+warp(q*24.)*.03);float m=0.;
 m+=exp(sea(p,33.,-16.,18.5)*26.);m+=exp(sea(p,27.,18.,11.)*26.);m+=exp(sea(p,8.,30.,13.5)*26.);m+=exp(sea(p,17.,59.,7.5)*26.);m+=exp(sea(p,-5.,51.,10.)*26.);m+=exp(sea(p,-14.,48.,6.)*26.);m+=exp(sea(p,-15.,34.,5.5)*26.);
 m+=exp(sea(p,-24.,-39.,6.5)*26.);m+=exp(sea(p,-20.,-16.,10.5)*26.);m+=exp(sea(p,-9.,-23.,8.)*26.);m+=exp(sea(p,14.,-54.,15.)*26.);m+=exp(sea(p,34.,-58.,12.)*26.);m+=exp(sea(p,-4.,-46.,12.)*26.);m+=exp(sea(p,10.,-34.,12.)*26.);m+=exp(sea(p,13.,4.,5.)*26.);m+=exp(sea(p,1.,-5.,5.)*26.);
 for(int i=-4;i<4;i++)m+=exp(sea(p,56.+2.*sin(float(i)),float(i)*11.,4.5)*26.);return log(m+1e-6)/26.;}
float rays(vec3 q,float la,float lo,float r,float seed){vec3 c=ll(la,lo),e=normalize(cross(vec3(0.,1.,0.),c)),n=cross(c,e);float d=acos(clamp(dot(q,c),-1.,1.))*57.3/r;float a=atan(dot(q,n),dot(q,e));
 float s=noise(vec3(cos(a)*5.,sin(a)*5.,seed))*.7+noise(vec3(cos(a)*13.,sin(a)*13.,seed+4.))*.3;return exp(-d*.55)*smoothstep(.45,.75,s)*.9+exp(-d*d*.9)*1.1;}
float cracks(vec3 q){vec3 p=normalize(q+warp(q*1.3)*.16+warp(q*9.)*.010);float c=0.;for(int i=0;i<30;i++){vec3 a=normalize(vec3(hash(ivec3(i*7+3,11,5)),hash(ivec3(i*13+1,23,9)),hash(ivec3(i*29+5,37,2)))-.5);float off=(hash(ivec3(i,51,i*3))-.5)*1.1;
  float w=mix(.005,.016,pow(hash(ivec3(i*5,3,71)),3.));float part=smoothstep(.40,.56,noise(p*1.5+float(i)*3.7));float d=abs(dot(p,a)-off);c=max(c,(exp(-pow(d/w,2.))+.30*exp(-pow(d/(w*3.),2.)))*part*mix(.45,1.,hash(ivec3(i,91,4))));}return min(c,1.);}
float height(vec3 q){
 if(kind==1)return (pits(q,3.2,.25).x+pits(q,7.,.15).x+pits(q,15.,.1).x+pits(q,31.,.1).x)*1.05+fine(q*9.)*.022;
 if(kind==9){float m=smoothstep(-.03,.05,seas(q));float t=acos(clamp(dot(q,ll(-43.,-11.)),-1.,1.))*57.3/2.6,k=acos(clamp(dot(q,ll(10.,-20.)),-1.,1.))*57.3/2.8;float o=min(t,k);return (pits(q,3.6,.62).x*(1.-m)+(pits(q,7.5,.3).x+pits(q,14.,.2).x)*mix(1.,.16,m)+pits(q,29.,.1).x*mix(1.,.4,m))*.85+fine(q*9.)*mix(.018,.005,m)+(o<1.?max(o*o-1.,-.7):0.)*.020+.007*exp(-pow((o-1.)/.2,2.));}
 if(kind==18){vec3 s=ll(4.,-38.);float d=length(q-s)/.34;float big=(d<1.?max(d*d-1.,-.75):0.)*.15+.030*exp(-pow((d-1.)/(d<1.?.14:.3),2.));
  vec3 g=normalize(q+warp(q*3.)*.05);float gr=0.;for(int i=0;i<7;i++){vec3 a=normalize(vec3(.16+.10*float(i),.9-.11*float(i),.32-.05*float(i)));gr+=smoothstep(.020,.0,abs(dot(g,a)-.06*float(i)+.16))*smoothstep(.1,.6,fine(q*3.+float(i)*4.));}
  return big-gr*.010+(pits(q,2.6,.45).x+pits(q,5.5,.3).x+pits(q,12.,.2).x+pits(q,25.,.1).x)*.95+fine(q*7.)*.03+fine(q*2.2)*.20;}
 if(kind==19)return fine(q*1.9+3.)*.30+(pits(q,3.,.6).x+pits(q,7.,.5).x+pits(q,16.,.4).x)*.45+fine(q*8.)*.014;
 if(kind==20){vec3 w=q+warp(q*3.)*.10;float ca=smoothstep(.040,.0,abs(dot(w,normalize(vec3(.62,.30,-.20)))-.16))*smoothstep(.95,.5,abs(q.y+.1));return -.022*ca+(pits(q,3.4,.45).x+pits(q,7.,.25).x+pits(q,15.,.15).x+pits(q,30.,.1).x)*.85+fine(q*8.)*.016;}
 if(kind==11)return (pits(q,7.,.5).x+pits(q,15.,.4).x)*.5*smoothstep(-.1,.5,q.y)+fine(q*6.)*.03-.010*smoothstep(.030,0.,abs(fine(q*2.4)-.5));
 if(kind==14||kind==15)return (pits(q,5.,.35).x+pits(q,11.,.2).x+pits(q,23.,.1).x)*.8+fine(q*9.)*.016;
 if(kind==12||kind==16)return fine(q*7.)*.03;
 if(kind==13)return -.008*cracks(q)+fine(q*9.)*.010;
 if(kind==17)return fine(q*4.+warp(q*3.))*.16+pits(q,6.,.7).x*.5;
 if(kind==4)return (pits(q,5.,.55).x+pits(q,12.,.4).x+pits(q,27.,.3).x)*.55+fine(q*5.)*.075;
 if(kind==3){float l=smoothstep(.44,.52,land(q));return l*fine(q*11.)*.075;}
 return 0.;}
vec3 jup(vec3 q){
 vec3 s=normalize(vec3(.34,-.385,.86));vec2 d=vec2(dot(q-s,normalize(vec3(s.z,0.,-s.x))),q.y-s.y);float e=length(d/vec2(.215,.120));if(dot(q,s)<0.)e=9.;
 float calm=smoothstep(1.,2.1,e);
 vec3 w=warp(q*vec3(5.,11.,5.));vec3 w2=warp(q*vec3(13.,26.,13.)+w*3.);
 float y=q.y+(w.y*.050+w2.y*.030)*mix(.6,1.,calm);y+=exp(-e*1.3)*.085*sign(d.y)*smoothstep(0.,.05,abs(d.y))*-.35;
 vec3 white=C(242.,230.,206.),cream=C(222.,202.,172.),tan_=C(196.,160.,122.),rust=C(158.,98.,62.),dark=C(118.,72.,50.),gray=C(150.,138.,130.);
 vec3 c=mix(gray,C(186.,168.,148.),smoothstep(-.95,-.70,y));
 c=mix(c,tan_,smoothstep(-.66,-.62,y));c=mix(c,cream,smoothstep(-.56,-.52,y));c=mix(c,tan_,smoothstep(-.47,-.45,y));c=mix(c,white,smoothstep(-.42,-.385,y));
 c=mix(c,rust,smoothstep(-.315,-.28,y));c=mix(c,tan_,smoothstep(-.235,-.215,y));c=mix(c,rust,smoothstep(-.19,-.165,y));
 c=mix(c,white,smoothstep(-.115,-.08,y));c=mix(c,cream,smoothstep(-.01,.03,y));c=mix(c,white,smoothstep(.05,.08,y));
 c=mix(c,dark,smoothstep(.115,.145,y));c=mix(c,rust,smoothstep(.18,.21,y));c=mix(c,white,smoothstep(.27,.30,y));c=mix(c,tan_,smoothstep(.385,.405,y));c=mix(c,cream,smoothstep(.44,.47,y));
 c=mix(c,tan_,smoothstep(.55,.58,y));c=mix(c,C(188.,170.,150.),smoothstep(.64,.70,y));c=mix(c,gray,smoothstep(.76,.95,y));
 float streak=fine(vec3(q.x*2.4,y*34.,q.z*2.4)+w2*2.);c*=mix(.74,1.26,smoothstep(.25,.72,streak));
 float curl=fine(q*vec3(9.,20.,9.)+w2*7.);c=mix(c,white,smoothstep(.54,.68,curl)*.38*smoothstep(.55,.2,abs(q.y)));
 c=mix(c,C(236.,222.,202.),smoothstep(1.55,1.1,e)*.85);
 float a=atan(d.y/.098,d.x/.185);float sw=fine(vec3(cos(a+e*3.4)*e*2.6,sin(a+e*3.4)*e*2.6,3.));
 return mix(c,mix(C(214.,106.,68.),C(168.,62.,38.),smoothstep(.35,.62,sw)),smoothstep(1.06,.90,e));}
vec3 skin(vec3 q,out float gloss){gloss=0.;
 if(kind==1){float f=fine(q*2.6);float ray=pits(q,3.2,.25).y+pits(q,7.,.15).y*.7;vec3 c=mix(C(104.,96.,90.),C(168.,156.,146.),smoothstep(.32,.66,f));return c*mix(.86,1.14,fine(q*18.))+ray*.16;}
 if(kind==2){vec3 w=warp(q*vec3(1.6,2.6,1.6));float v=abs(q.y)*1.1;float lon=atan(q.x,q.z);float b=fine(vec3(cos(lon+v*1.5)*1.3,q.y*5.2+v*1.2,sin(lon+v*1.5)*1.3)+w*1.5);
  return mix(C(188.,134.,74.),C(244.,222.,178.),smoothstep(.30,.66,b))*mix(.94,1.05,fine(q*vec3(6.,26.,6.)+w*4.));}
 if(kind==3){float l=land(q);float on=smoothstep(.455,.475,l);float lat=asin(clamp(q.y,-1.,1.))*57.3,lon=atan(q.x,q.z)*57.3;float f=fine(q*6.),g2=fine(q*19.);
  vec3 sea=mix(C(5.,22.,62.),C(12.,62.,118.),smoothstep(.02,.44,l));sea=mix(sea,C(42.,138.,160.),smoothstep(.36,.46,l)*.7);
  vec3 g=mix(C(28.,68.,26.),C(84.,112.,50.),smoothstep(.3,.68,f));
  float dry=max(smoothstep(13.,19.,lat)*smoothstep(35.,29.,lat)*smoothstep(-20.,-12.,lon)*smoothstep(74.,58.,lon),smoothstep(-17.,-21.,lat)*smoothstep(-34.,-29.,lat)*step(110.,lon));
  dry=max(dry,smoothstep(34.,40.,lat)*smoothstep(50.,45.,lat)*smoothstep(52.,62.,lon)*smoothstep(115.,100.,lon));dry=max(dry,smoothstep(-14.,-20.,lat)*smoothstep(24.,18.,lon)*step(5.,lon)*.9);
  dry=clamp(dry+(f-.5)*1.1*step(.05,dry),0.,1.);g=mix(g,mix(C(196.,154.,98.),C(226.,192.,138.),g2),dry);
  g=mix(g,C(120.,112.,84.),smoothstep(52.,64.,lat)*.7);g*=mix(.72,1.22,g2);
  vec3 c=mix(sea,g,on);c=mix(c,C(240.,246.,252.),max(smoothstep(68.,74.,lat+(f-.5)*22.),smoothstep(-66.,-70.,lat-(f-.5)*12.)));
  vec3 w=warp(q*2.1);float cl=fine(q*vec3(2.3,3.6,2.3)+w*3.4+2.);cl=smoothstep(.51,.73,cl+.045*smoothstep(38.,60.,abs(lat))-.10*smoothstep(-30.,-12.,lat)*smoothstep(44.,34.,lat)*smoothstep(-25.,-10.,lon)*smoothstep(95.,84.,lon));
  gloss=(1.-on)*(1.-cl);return mix(c,vec3(.93),cl*.94);}
 if(kind==4){vec3 w=warp(q*2.);float f=fine(q*3.+w*1.5);vec3 c=mix(C(176.,80.,42.),C(218.,136.,84.),smoothstep(.30,.68,f));
  float dk=fine(q*vec3(1.5,2.4,1.5)+w*1.7+12.);c=mix(c,C(84.,50.,40.),smoothstep(.50,.62,dk)*.78*smoothstep(.72,.4,abs(q.y)));c*=mix(.84,1.16,fine(q*16.));
  vec3 v=normalize(q+w*.05);float can=smoothstep(.030,.008,abs(v.y+.12+.05*sin(v.x*6.)))*smoothstep(.50,.38,abs(v.x+.12))*step(0.,v.z);c=mix(c,C(78.,36.,26.),can*.8);
  return mix(c,C(244.,240.,236.),max(smoothstep(.90,.925,q.y+(f-.5)*.16),smoothstep(-.945,-.96,q.y-(f-.5)*.08)));}
 if(kind==5)return jup(q);
 if(kind==6){vec3 w=warp(q*vec3(3.,8.,3.));float y=q.y+w.y*.014;vec3 a=C(234.,212.,166.),b=C(206.,172.,118.),d=C(178.,144.,98.);
  vec3 c=mix(C(150.,132.,104.),b,smoothstep(-.9,-.6,y));c=mix(c,a,smoothstep(-.50,-.38,y));c=mix(c,b,smoothstep(-.27,-.18,y));c=mix(c,C(244.,228.,190.),smoothstep(-.10,.0,y));c=mix(c,b,smoothstep(.16,.24,y));c=mix(c,a,smoothstep(.34,.44,y));c=mix(c,d,smoothstep(.56,.72,y));c=mix(c,C(142.,132.,112.),smoothstep(.82,.95,y));
  return c*mix(.90,1.10,fine(vec3(q.x*.9,y*38.,q.z*.9)));}
 if(kind==7){vec3 c=mix(C(150.,206.,214.),C(184.,226.,230.),smoothstep(-.9,.9,q.y));return c*mix(.97,1.03,fine(vec3(q.x,q.y*14.,q.z)));}
 if(kind==8){vec3 w=warp(q*vec3(3.,7.,3.));float y=q.y+w.y*.05;vec3 c=mix(C(46.,92.,178.),C(96.,152.,224.),smoothstep(.34,.66,fine(vec3(q.x*.8,y*6.5,q.z*.8))));
  float ci=smoothstep(.62,.74,fine(vec3(q.x*2.4,y*19.,q.z*2.4)+w*2.))*smoothstep(.62,.3,abs(q.y+.15));c=mix(c,C(226.,238.,250.),ci*.85);
  vec3 s=normalize(vec3(-.32,-.36,.86));float e=length((q-s)*vec3(.8,1.7,.8));c=mix(c,C(28.,54.,122.),smoothstep(.20,.13,e+w.x*.05)*.85);c=mix(c,C(232.,242.,252.),smoothstep(.045,.0,abs(e-.205+w.y*.05))*smoothstep(-.02,-.10,q.y-s.y)*.8);return c;}
 if(kind==9){float m=smoothstep(-.035,.045,seas(q));vec3 c=mix(C(178.,175.,170.),mix(C(84.,84.,88.),C(112.,110.,110.),fine(q*3.)),m*.93);c*=mix(.84,1.14,fine(q*17.))*mix(.92,1.08,fine(q*4.));
  float r=rays(q,-43.,-11.,15.,1.)+rays(q,10.,-20.,7.,9.)*.8+rays(q,8.,-38.,5.,15.)*.7+rays(q,24.,-47.,3.5,22.)+rays(q,-9.,61.,5.,30.)*.7;return mix(c,C(224.,221.,214.),clamp(r,0.,1.)*.62)+pits(q,7.5,.3).y*.05;}
 if(kind==18){float d=length(q-ll(4.,-38.))/.34;vec3 c=mix(C(112.,98.,86.),C(152.,136.,120.),fine(q*3.));c=mix(c,C(150.,146.,146.),smoothstep(1.5,.9,d)*.5);return c*mix(.78,1.18,fine(q*15.))+(pits(q,5.5,.3).y+pits(q,12.,.2).y)*.07;}
 if(kind==19){vec3 c=mix(C(146.,126.,104.),C(192.,172.,146.),smoothstep(.3,.68,fine(q*2.4)));return c*mix(.88,1.12,fine(q*12.))+pits(q,7.,.5).y*.08;}
 if(kind==20){vec3 w=q+warp(q*3.)*.10;float ca=smoothstep(.050,.010,abs(dot(w,normalize(vec3(.62,.30,-.20)))-.16))*smoothstep(.95,.5,abs(q.y+.1));vec3 c=mix(C(136.,126.,120.),C(182.,170.,162.),smoothstep(.3,.66,fine(q*2.6)));c=mix(c,C(204.,194.,186.),ca*.5);return c*mix(.84,1.14,fine(q*16.))+(pits(q,3.4,.45).y+pits(q,7.,.25).y+pits(q,15.,.15).y*.6)*.26;}
 if(kind==10){return mix(C(196.,128.,50.),C(232.,172.,86.),smoothstep(-.7,.8,q.y+(fine(q*1.6)-.5)*.5));}

 if(kind==12){float f=fine(q*3.+warp(q*2.));vec3 c=mix(C(226.,186.,70.),C(246.,228.,150.),smoothstep(.34,.66,f));c=mix(c,C(206.,120.,50.),smoothstep(.54,.64,fine(q*4.+9.))*.7);{float d=length(q-ll(-16.,28.));c=mix(c,C(196.,70.,34.),exp(-pow((d-.25)/.05,2.))*.75);}for(int i=0;i<22;i++){float y=1.-(float(i)+.5)/11.;float an=float(i)*2.39996+.5*hash(ivec3(i,7,40));vec3 v=i==0?ll(-16.,28.):vec3(cos(an)*sqrt(1.-y*y),y*.94,sin(an)*sqrt(1.-y*y));v=normalize(v);float d=length(q-v)/mix(.05,.16,hash(ivec3(i,4,40)));c=mix(c,C(250.,240.,206.),exp(-d*d*.5)*.5);c=mix(c,C(70.,44.,26.),smoothstep(.42,.25,d));}return c;}
 if(kind==13){float a=cracks(q);vec3 c=mix(C(214.,204.,186.),C(240.,236.,226.),smoothstep(.3,.66,fine(q*2.)));c=mix(c,C(146.,88.,58.),a*.85);return mix(c,C(180.,140.,108.),smoothstep(.56,.68,fine(q*2.6+3.))*.45);}
 if(kind==14){float m=fine(q*1.7+warp(q*3.)*.5+2.);vec3 c=mix(C(108.,96.,84.),C(172.,160.,144.),smoothstep(.46,.56,m));return c*mix(.86,1.12,fine(q*16.))+(pits(q,5.,.35).y+pits(q,11.,.2).y*.5)*.30;}
 if(kind==15){vec3 c=mix(C(66.,58.,50.),C(104.,92.,78.),fine(q*3.));return c*mix(.8,1.15,fine(q*18.))+(pits(q,5.,.35).y+pits(q,11.,.2).y+pits(q,23.,.3).y*.7)*.34;}
 if(kind==16){float f=fine(q*2.4+warp(q*3.));vec3 c=mix(C(206.,176.,166.),C(236.,222.,214.),smoothstep(.32,.62,f));return mix(c,C(150.,170.,178.),smoothstep(-.02,.22,q.y+(f-.5)*.5)*.6);}
 if(kind==17){vec3 w=warp(q*2.);float f=fine(q*3.+w*2.);vec3 c=mix(C(116.,44.,16.),C(206.,104.,38.),smoothstep(.30,.66,f));return mix(c,C(255.,190.,70.),smoothstep(.030,.004,abs(fine(q*3.+w*2.5+5.)-.5))*.55);}
 float cr=abs(fine(q*2.4)-.5);return mix(C(232.,238.,242.),C(150.,188.,208.),smoothstep(.022,0.,cr)*.8)*mix(.9,1.06,fine(q*12.));}
void main(){vec2 uv=gl_FragCoord.xy/vec2(2048.,1024.);float lon=(uv.x-.5)*6.2831853,lat=(uv.y-.5)*3.1415927;vec3 q=vec3(sin(lon)*cos(lat),sin(lat),cos(lon)*cos(lat));
 float gloss=0.;vec3 c;if(kind==0){vec3 w=warp(q*3.5);float g=fine(q*7.+w*4.),f2=fine(q*26.+w*6.),sp=fine(q*2.2+4.);
   float v=.55*g+.45*f2;c=mix(vec3(.72,.10,.004),vec3(1.,.36,.025),smoothstep(.30,.56,v));c=mix(c,vec3(1.,.70,.20),smoothstep(.54,.72,v));
   float hot=smoothstep(.60,.72,fine(q*4.+w*3.+9.));c+=vec3(.9,.62,.28)*hot*.7;c*=mix(1.,.30,smoothstep(.675,.72,sp));
   }else c=skin(q,gloss);color=vec4(c,height(q));extra=vec4(gloss,0.,0.,1.);}`;
const BALL=`#version 300 es
precision highp float;precision highp int;
uniform float res,R,turn;uniform int kind;uniform vec3 sun;uniform sampler2D skin_,more;out vec4 color;
${NOISE}
vec3 C(float r,float g,float b){return pow(vec3(r,g,b)/255.,vec3(2.2));}
mat3 rx(float a){float c=cos(a),s=sin(a);return mat3(1,0,0,0,c,s,0,-s,c);}
mat3 ry(float a){float c=cos(a),s=sin(a);return mat3(c,0,-s,0,1,0,s,0,c);}
mat3 rz(float a){float c=cos(a),s=sin(a);return mat3(c,s,0,-s,c,0,0,0,1);}
float fine(vec3 p){float a=.5,h=0.;for(int i=0;i<7;i++){h+=a*noise(p);p=p*2.03+vec3(7.1,3.7,5.3);a*=.5;}return h;}
vec2 at(vec3 q){return vec2(atan(q.x,q.z)/6.2831853+.5,asin(clamp(q.y,-1.,1.))/3.1415927+.5);}
float lod(){return max(0.,log2(326./(res*R*.5)));}
vec4 tex(vec3 q){return textureLod(skin_,at(q),lod());}float hgt(vec3 q){return tex(q).a;}
vec4 band(float r){
 if(kind==6){if(r<1.235||r>2.275)return vec4(0.);float g=fine(vec3(r*46.,3.,1.)),h=fine(vec3(r*150.,9.,1.));
  float cR=smoothstep(1.235,1.30,r)*smoothstep(1.535,1.50,r),bR=smoothstep(1.52,1.56,r)*smoothstep(1.955,1.94,r),aR=smoothstep(2.022,2.032,r)*smoothstep(2.275,2.268,r)*(1.-.85*smoothstep(.007,.003,abs(r-2.214)));
  float a=cR*.24*mix(.4,1.5,g)+bR*mix(.72,1.,smoothstep(.3,.6,g))+aR*.72*mix(.8,1.1,g)+.05*smoothstep(1.94,1.96,r)*smoothstep(2.04,2.02,r);
  vec3 c=mix(C(146.,126.,104.),C(226.,204.,168.),bR*mix(.55,1.,smoothstep(.28,.66,g)));c=mix(c,C(188.,172.,148.),aR);return vec4(c*mix(.72,1.22,h),clamp(a,0.,1.));}
 if(kind==7)return vec4(C(170.,186.,190.),(smoothstep(.007,.002,abs(r-1.64))*.20+smoothstep(.012,.004,abs(r-1.95))*.42));
 return vec4(0.);}
void main(){
 vec2 p=(gl_FragCoord.xy/res*2.-1.)/R;float rr=length(p),px=2./(res*R);
 mat3 T=kind==3?rz(-.38)*rx(.18):kind==6?rz(-.30)*rx(.36):kind==7?rz(-1.44)*rx(.50):kind==5?rz(-.05)*rx(.05):kind==4?rz(-.40)*rx(.16):rz(-.12)*rx(.10);
 vec3 axis=T*vec3(0.,1.,0.);vec4 o=vec4(0.);float z=rr<1.?sqrt(1.-rr*rr):-9.;
 vec3 air=kind==2?vec3(1.,.82,.52):kind==3?vec3(.28,.55,1.):kind==4?vec3(1.,.62,.42):kind==7?vec3(.55,.92,1.):kind==8?vec3(.30,.52,1.):kind==10?vec3(1.,.62,.22):vec3(0.);
 if(rr<1.){
  vec3 n=vec3(p,z);mat3 M=T*ry(turn);vec3 q=transpose(M)*n;float gloss;vec3 c;
  if(kind==0){
   c=tex(q).rgb;c*=mix(.55,1.45,pow(z,.45));c+=vec3(1.,.30,.03)*pow(1.-z,3.)*.55;c*=1.25;
  }else{
   vec4 t4=tex(q);vec3 base=t4.rgb;gloss=textureLod(more,at(q),lod()).r;float h=t4.a,e=max(.0035,px*1.1);vec3 g=vec3(hgt(normalize(q+vec3(e,0,0))),hgt(normalize(q+vec3(0,e,0))),hgt(normalize(q+vec3(0,0,e))))-h;
   g=M*((g-q*dot(g,q))/e);vec3 m=normalize(n-g*(kind==3?.35:1.));
   float lit=1.;if(kind==6){float d=dot(sun,axis),t=-dot(n,axis)/d;if(t>0.)lit=1.-band(length(n+sun*t)).a*.72;}
   float fa=dot(n,sun),soft=kind==2||kind==10?.22:air.b+air.r>0.?.16:.10;
   float key=max(dot(m,sun),0.)*smoothstep(-soft*.4,soft,fa);if(soft>.2)key=clamp((fa+.16)/1.16,0.,1.);
   if(kind==1||kind==9||kind==11||kind>=12)key=pow(key,.85);
   c=base*(vec3(1.,.975,.94)*key*lit*1.42+vec3(.022,.027,.046));
   float day=smoothstep(-.18,.35,fa);c=mix(c,air*day*.95,pow(1.-z,kind==10?2.2:3.4)*(kind==3?.85:kind==4?.28:.5)*step(.01,air.r));
   vec3 hv=normalize(sun+vec3(0,0,1));c+=vec3(1.,.93,.80)*pow(max(dot(n,hv),0.),70.)*gloss*.55;
   if(kind>=5&&kind<=8)c*=mix(.60,1.,pow(z,.45));
  }
  c=1.-exp(-c*1.18);if(kind!=0)c=max(mix(vec3(dot(c,vec3(.3,.59,.11))),c,kind==10?.96:kind==3?1.04:kind==4?1.08:kind==2?1.08:1.22),0.);o=vec4(c,1.)*smoothstep(1.,1.-px*1.5,rr);
 }
 if(rr>1.-px*2.){float d=max(rr-1.,0.);float edge=smoothstep(1./R,1./R-.25,rr);vec4 h=vec4(0.);
  if(kind==0){float a=atan(p.y,p.x);float ray=fine(vec3(cos(a)*3.,sin(a)*3.,d*1.4));float fl=smoothstep(.10,.0,d-max(0.,fine(vec3(cos(a)*7.,sin(a)*7.,2.))-.52)*.5);
   float s=exp(-d*4.2)*mix(.35,1.,ray)*.75+exp(-d*19.)*.6+fl*.18;h=vec4(vec3(1.,.50,.12)*1.1,1.)*clamp(s,0.,1.)*edge;}
  else if(air.r>0.){float side=smoothstep(-.35,.6,dot(normalize(p),normalize(sun.xy+1e-4))*.75+sun.z*.35);float s=exp(-d*(kind==10?16.:30.))*(kind==3?.75:kind==10?.6:.30)*side;h=vec4(air,1.)*s*edge;}
  o=o+h*(1.-o.a);}
 if((kind==6||kind==7)&&abs(axis.z)>.01){vec3 r=vec3(p,-dot(p,axis.xy)/axis.z);vec4 b=band(length(r));
  if(b.a>0.&&(r.z>z||rr>=1.)){float s=dot(r,sun),miss=length(r-sun*s);float sh=s<0.?smoothstep(1.015,.985,miss):0.;
   vec3 c=b.rgb*mix(1.55,.035,sh);c=1.-exp(-c*1.18);o=vec4(c*b.a,b.a)+o*(1.-b.a);}}
 vec3 c=o.a>0.?o.rgb/o.a:vec3(0.);color=vec4(pow(clamp(c,0.,1.),vec3(1./2.2))*o.a,o.a);
}`;
const SKY=`#version 300 es
precision highp float;precision highp int;uniform vec2 size,sun;uniform float px,warm;out vec4 color;${NOISE}
float fine(vec3 p){float a=.5,h=0.;for(int i=0;i<7;i++){h+=a*noise(p);p=p*2.03+vec3(7.1,3.7,5.3);a*=.5;}return h;}
vec3 star(vec2 p,float cell,float few,float big){vec2 g=floor(p/cell),f=fract(p/cell);float a=hash(ivec3(g,3));if(a<few)return vec3(0.);vec2 o=.2+.6*vec2(hash(ivec3(g,8)),hash(ivec3(g,15)));float m=pow((a-few)/(1.-few),4.);float d=length(f-o)*cell/px;float r=mix(.45,big,m);
 vec3 t=mix(vec3(1.,.80,.62),vec3(.68,.80,1.),hash(ivec3(g,21)));return mix(t,vec3(1.),.45)*(exp(-d*d/(r*r))*mix(.35,1.,m)+m*exp(-d/(r*2.4))*.16);}
void main(){vec2 f=gl_FragCoord.xy;vec2 q=(f-size*.5)/(px*620.);q=mat2(.80,.60,-.60,.80)*q;
 vec3 c=vec3(.0050,.0070,.0240);
 float w=fine(vec3(q*2.2,4.)),band=exp(-pow((q.y+(w-.5)*.35)/.30,2.));float cloud=fine(vec3(q*3.4+w,8.)),dust=smoothstep(.46,.66,fine(vec3(q*vec2(3.,6.)+w*2.,1.)));
 c+=band*mix(vec3(.018,.024,.062),vec3(.046,.044,.088),smoothstep(.40,.70,cloud))*smoothstep(.28,.70,cloud)*.85*(1.-dust*.75);
 c+=star(f,9.*px,mix(.90,.62,band),.75)*.55+star(f+90.,34.*px,.60,1.15)+star(f+400.,150.*px,.50,1.9);
 float d=length(f-sun)/(px*420.);c+=vec3(1.,.38,.12)*exp(-d*2.8)*.11*warm;
 color=vec4(pow(clamp(c,0.,1.),vec3(1./2.2))+(hash(ivec3(f,1))-.5)/200.,1.);}`;
const TOYV=`#version 300 es
layout(location=0) in vec3 at;layout(location=1) in vec3 normal;layout(location=2) in vec3 tint;layout(location=3) in float shade;uniform mat4 model;out vec3 N,T,Q;out float S;void main(){vec4 p=model*vec4(at,1.);N=mat3(model)*normal;T=tint;S=shade;Q=at;gl_Position=vec4(p.xy,-p.z*.3,1.);}`;
const TOYF=`#version 300 es
precision highp float;precision highp int;in vec3 N,T,Q;in float S;uniform vec3 sun;uniform float rough;out vec4 color;${NOISE}
void main(){vec3 n=normalize(N);vec3 t=T;if(rough>0.){vec3 k=Q*rough;float e=.35;vec3 g=vec3(fbm(k+vec3(e,0,0)),fbm(k+vec3(0,e,0)),fbm(k+vec3(0,0,e)))-fbm(k);n=normalize(n-g*1.5);t*=mix(.72,1.2,fbm(k*.6));}
 float f=dot(n,sun);vec3 c=t*(vec3(1.,.975,.94)*max(f,0.)*1.5+vec3(.05,.06,.11)+vec3(.10,.13,.24)*pow(max(-n.x*.6-n.y*.5,0.),2.)*.0);
 float s=pow(max(dot(n,normalize(sun+vec3(0,0,1))),0.),rough>0.?14.:60.);c+=s*(rough>0.?.10:.55);c+=vec3(.25,.34,.6)*.22*pow(1.-max(n.z,0.),3.);c=1.-exp(-c*1.2);color=vec4(pow(clamp(c,0.,1.),vec3(1./2.2)),1.);}`;
const cv=document.createElement('canvas');const gl=cv.getContext('webgl2',{alpha:true,antialias:true,premultipliedAlpha:true,preserveDrawingBuffer:true});
const prog=(v,f)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(h));gl.attachShader(p,h)}gl.linkProgram(p);return p};
const ball=prog(FULL,BALL),sky=prog(FULL,SKY),toy=prog(TOYV,TOYF);
const clay=await import('/src/components/arrival/clay.ts'),toys=await import('/src/components/arrival/toys.ts');
const {Clay,chain:ch,move:mv,size:sz,turnX:tX,turnY:tY,turnZ:tZ}=clay;const one=sz(1);
const SHIP=new Clay().turned([[0,-.150],[.040,-.150],[.046,-.135],[.050,-.06],[.050,.045],[.0475,.085]],one,{color:'#eef0f2'},64)
 .turned([[.0476,.085],[.043,.118],[.034,.152],[.022,.180],[.010,.196],[0,.200]],one,{color:'#c9372a'},64)
 .turned([[.0502,-.118],[.0512,-.116],[.0512,-.088],[.0502,-.086]],one,{color:'#c9372a'},64)
 .turned([[.0480,.078],[.0492,.080],[.0490,.088],[.0470,.090]],one,{color:'#5a616b'},64)
 .turned([[.0503,-.030],[.0508,-.0295],[.0508,-.0275],[.0503,-.027]],one,{color:'#9aa2ab'},64)
 .turned([[0,-.152],[.020,-.152],[.022,-.160],[.030,-.180],[.036,-.198],[.033,-.198],[.018,-.160]],one,{color:'#3b4048'},48);
for(const y of[.050,.012])SHIP.ball(ch(mv(0,y,.0485),sz(.0150,.0150,.0045)),{color:'#8c949e'},28).ball(ch(mv(0,y,.0505),sz(.0110,.0110,.0045)),{color:'#16324f'},28);
for(let i=0;i<4;i++)SHIP.box([.027,.046,.0035],.003,ch(tY(i*Math.PI/2+.62),mv(.060,-.132,0),[1,-.62,0,0,0,1,0,0,0,0,1,0,0,0,0,1]),{color:'#c9372a'});
// Lumps cut flat on many sides, as broken ice and rock are.
const lump=(seed,color)=>{let a=seed*9301+7;const rnd=()=>(a=(a*16807)%2147483647)/2147483647;const cuts=Array.from({length:17},()=>{const z=rnd()*2-1,t=rnd()*6.283,r=Math.sqrt(1-z*z);return [r*Math.cos(t),z,r*Math.sin(t),.66+rnd()*.34]});
 const rad=(d)=>Math.min(1.12,...cuts.map(c=>{const k=d[0]*c[0]+d[1]*c[1]+d[2]*c[2];return k>.05?c[3]/k:9}));const P=(u,v)=>{const th=u*6.28318,ph=(v-.5)*3.14159;const d=[Math.cos(ph)*Math.cos(th),Math.sin(ph),Math.cos(ph)*Math.sin(th)];const r=rad(d);return d.map(x=>x*r)};
 const col=[1,3,5].map(i=>(parseInt(color.slice(i,i+2),16)/255)**2.2),pts=[];const A=56,B=32;for(let i=0;i<A;i++)for(let j=0;j<B;j++){const q=[P(i/A,j/B),P(i/A,(j+1)/B),P((i+1)/A,(j+1)/B),P((i+1)/A,j/B)];for(const t of[[0,1,2],[0,2,3]]){const[x,y,z]=t.map(k=>q[k]);const e=y.map((v,k)=>v-x[k]),f=z.map((v,k)=>v-x[k]);let n=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]];const l=Math.hypot(...n);if(l<1e-9)continue;const m=x[0]*n[0]+x[1]*n[1]+x[2]*n[2]<0?-1:1;n=n.map(v=>v/l*m);for(const c of[x,y,z])pts.push(...c,...n,...col,1,0,0,-1)}}return pts};
const ROVER=new Clay();{const W='#e9e6df',D='#2c2f36',G='#8b929c';
 ROVER.box([.30,.055,.19],.02,mv(0,.20,0),{color:W}).box([.27,.012,.17],.008,mv(-.01,.262,0),{color:'#1d2a4d'}).box([.05,.05,.10],.015,ch(tZ(.5),mv(-.27,.36,0)),{color:D});
 for(const z of[-.20,.20]){for(const x of[-.27,0,.27])ROVER.post(.082,.082,.07,ch(mv(x,.082,z+(z>0?-.02:.09)),tX(Math.PI/2),mv(0,-.0,0)),{color:D},28).post(.045,.045,.016,ch(mv(x,.082,z+(z>0?.055:-.06)),tX(Math.PI/2)),{color:G},20);
  ROVER.post(.014,.014,.30,ch(mv(-.27,.10,z),tZ(-1.25)),{color:G},10).post(.014,.014,.30,ch(mv(.27,.10,z),tZ(1.25)),{color:G},10)}
 ROVER.post(.017,.015,.24,mv(.20,.25,.05),{color:G},14).box([.055,.038,.075],.014,mv(.215,.51,.05),{color:W}).ball(ch(mv(.268,.51,.085),sz(.016,.024,.024)),{color:'#10131c'},16).ball(ch(mv(.268,.51,.015),sz(.016,.024,.024)),{color:'#10131c'},16)
 .post(.01,.01,.13,mv(-.10,.25,-.08),{color:G},8).turned([[0,0],[.05,.008],[.085,.03],[.088,.036],[.05,.016],[0,.008]],ch(mv(-.10,.37,-.08),tZ(.6),tX(.3)),{color:W},28)}
const rv=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,rv);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(ROVER.points),gl.STATIC_DRAW);
const LUMPS=[1,2,3,4,5,6].map(i=>{const p=lump(i,i%3===0?'#8a7a68':'#dfe9f0');const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(p),gl.STATIC_DRAW);return [b,p.length/clay.STRIDE]});
const tri=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,tri);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),gl.STATIC_DRAW);
const rk=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,rk);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(SHIP.points),gl.STATIC_DRAW);
const useTri=()=>{for(let i=1;i<5;i++)gl.disableVertexAttribArray(i);gl.bindBuffer(gl.ARRAY_BUFFER,tri);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0)};
// The world's land, drawn simply: [longitude, latitude] round each coast.
const LANDS=[[[-17,15],[-16,21],[-10,30],[-6,35],[10,37],[20,31],[32,31],[35,26],[43,12],[51,12],[40,-3],[40,-15],[34,-22],[30,-32],[19,-35],[13,-22],[13,-8],[9,3],[2,6],[-8,4]],
[[-10,37],[-9,43],[-2,44],[2,51],[8,54],[12,56],[6,61],[14,67],[26,71],[45,67],[70,72],[105,77],[140,73],[178,67],[162,60],[156,52],[140,54],[130,42],[121,38],[121,29],[108,20],[108,11],[103,2],[98,12],[90,22],[80,8],[73,20],[62,26],[56,26],[58,20],[44,12],[36,28],[36,36],[27,37],[23,37],[18,42],[14,38],[8,44],[0,39]],
[[-166,65],[-156,71],[-125,70],[-95,69],[-82,67],[-78,58],[-65,59],[-54,48],[-70,42],[-76,35],[-81,26],[-84,30],[-97,27],[-96,18],[-88,20],[-83,9],[-95,15],[-106,22],[-114,30],[-124,42],[-130,54],[-150,60]],
[[-78,8],[-62,11],[-50,1],[-35,-7],[-40,-21],[-49,-28],[-58,-38],[-66,-46],[-70,-54],[-75,-48],[-71,-20],[-81,-5]],
[[114,-22],[122,-17],[131,-12],[142,-11],[146,-19],[153,-27],[149,-37],[139,-36],[130,-32],[116,-35]],
[[-55,60],[-44,60],[-22,70],[-18,80],[-45,83],[-68,77]],[[-5,50],[1,52],[-3,58],[-6,56]],[[44,-16],[50,-15],[47,-25],[44,-23]],[[131,32],[140,35],[142,43],[138,37]],[[96,5],[106,-6],[104,-1]],[[109,1],[117,6],[116,-4]],[[132,-2],[148,-7],[140,-8]]];
const mc=document.createElement('canvas');mc.width=1024;mc.height=512;const mx=mc.getContext('2d');mx.fillStyle='#000';mx.fillRect(0,0,1024,512);const tc=document.createElement('canvas');tc.width=1024;tc.height=512;const tx=tc.getContext('2d');tx.fillStyle=tx.strokeStyle='#fff';tx.lineJoin='round';tx.lineWidth=3;
for(const l of LANDS){tx.beginPath();l.forEach(([a,b],i)=>tx[i?'lineTo':'moveTo']((a+180)/360*1024,(90-b)/180*512));tx.closePath();tx.fill();tx.stroke()}mx.filter='blur(4px)';mx.drawImage(tc,0,0);
gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,mc);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
const out=(w,h,px)=>{const c=document.createElement('canvas');c.width=px*w;c.height=px*h;c.style.width=w+'px';c.style.height=h+'px';const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(cv,0,0,c.width,c.height);return c};
const size=(w,h)=>{cv.width=w;cv.height=h;gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)};
const KINDS=['sun','mercury','venus','earth','mars','jupiter','saturn','uranus','neptune','moon','titan','enceladus','io','europa','ganymede','callisto','triton','venusground','phobos','deimos','titania'];const WIDE={sun:2.1,saturn:2.34,uranus:2.05};
gl.getExtension('EXT_color_buffer_float');gl.getExtension('EXT_color_buffer_half_float');const fb=gl.createFramebuffer();const skins={};
const start=performance.now();const jobs=KINDS.map((n,k)=>{const p=gl.createProgram();const hs=[[gl.VERTEX_SHADER,FULL],[gl.FRAGMENT_SHADER,PAINT(k)]].map(([t,c])=>{const h=gl.createShader(t);gl.shaderSource(h,c);gl.compileShader(h);gl.attachShader(p,h);return h});gl.linkProgram(p);return [n,p,hs]});
const times=[];for(const[n,p,hs]of jobs){const t0=performance.now();if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(n+' '+hs.map(h=>gl.getShaderInfoLog(h)).join());
 const two=[[gl.RGBA16F,gl.HALF_FLOAT],[gl.RGBA8,gl.UNSIGNED_BYTE]].map(([f,t],i)=>{const x=gl.createTexture();gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,x);gl.texImage2D(gl.TEXTURE_2D,0,f,2048,1024,0,gl.RGBA,t,null);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return x});
 gl.bindFramebuffer(gl.FRAMEBUFFER,fb);two.forEach((x,i)=>gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0+i,gl.TEXTURE_2D,x,0));gl.drawBuffers([gl.COLOR_ATTACHMENT0,gl.COLOR_ATTACHMENT1]);gl.viewport(0,0,2048,1024);gl.disable(gl.DEPTH_TEST);useTri();gl.useProgram(p);gl.uniform1i(gl.getUniformLocation(p,'map'),0);gl.drawArrays(gl.TRIANGLES,0,3);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
 two.forEach(x=>{gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,x);gl.generateMipmap(gl.TEXTURE_2D)});gl.finish();skins[n]=two;times.push(n+' '+Math.round(performance.now()-t0))}
const body=(name,r,{turn=0,light=[-.62,.36,.72]}={})=>{const wide=WIDE[name]||1.3,s=Math.ceil(2*r*wide),px=2;const k=Math.min(4,2400/s);size(Math.round(s*k),Math.round(s*k));gl.disable(gl.DEPTH_TEST);useTri();gl.useProgram(ball);const u=(n)=>gl.getUniformLocation(ball,n);const l=Math.hypot(...light);
 skins[name].forEach((x,i)=>{gl.activeTexture(gl.TEXTURE2+i);gl.bindTexture(gl.TEXTURE_2D,x)});gl.uniform1i(u('skin_'),2);gl.uniform1i(u('more'),3);
 gl.uniform1f(u('res'),cv.width);gl.uniform1f(u('R'),1/wide);gl.uniform1i(u('kind'),KINDS.indexOf(name));gl.uniform1f(u('turn'),turn);gl.uniform3f(u('sun'),...light.map(v=>v/l));gl.drawArrays(gl.TRIANGLES,0,3);return out(s,s,px)};
const space=(w,h,sun=[0,0],warm=0)=>{size(w*2,h*2);useTri();gl.useProgram(sky);const u=(n)=>gl.getUniformLocation(sky,n);gl.uniform2f(u('size'),w*2,h*2);gl.uniform2f(u('sun'),sun[0]*2,(h-sun[1])*2);gl.uniform1f(u('px'),2);gl.uniform1f(u('warm'),warm);gl.drawArrays(gl.TRIANGLES,0,3);return out(w,h,2)};
const mesh=(buf,n,model,sun,rough)=>{gl.bindBuffer(gl.ARRAY_BUFFER,buf);let f=0;[3,3,3,1].forEach((k,i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,k,gl.FLOAT,false,clay.STRIDE*4,f*4);f+=k});const u=(k)=>gl.getUniformLocation(toy,k);const l=Math.hypot(...sun);gl.uniformMatrix4fv(u('model'),false,model);gl.uniform3f(u('sun'),...sun.map(v=>v/l));gl.uniform1f(u('rough'),rough);gl.drawArrays(gl.TRIANGLES,0,n)};
const rover=(w,h)=>{size(w*4,h*4);gl.enable(gl.DEPTH_TEST);gl.useProgram(toy);const k=2/1.0;mesh(rv,ROVER.points.length/clay.STRIDE,ch([h/w,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],mv(0,-.66,0),sz(2.2),tX(.16),tY(-.42)),[-.5,.6,.62],0);return out(w,h,2)};
const rocket=(s,angle,sun=[-.62,.36,.72],bare=false,only=false)=>{size(s*4,s*4);gl.enable(gl.DEPTH_TEST);gl.useProgram(toy);mesh(rk,SHIP.points.length/clay.STRIDE,ch(tZ(-angle),tY(-.3),tX(.18),sz(3.1),mv(0,.075,0)),sun,0);
 const body=out(s,s,2),c=document.createElement('canvas');c.width=c.height=s*2;c.style.width=c.style.height=s+'px';const x=c.getContext('2d');x.translate(s,s);x.rotate(angle);const U=s*3.1;const y0=U*(.198-.075);
 for(const[w,len,blur,cols]of[[.046,.24,.020,['rgba(255,150,50,.85)','rgba(255,90,20,0)']],[.030,.19,.008,['rgba(255,205,110,1)','rgba(255,120,30,0)']],[.017,.10,.003,['#fffdf2','rgba(255,225,150,0)']]]){x.filter=`blur(${U*blur}px)`;const g=x.createLinearGradient(0,y0,0,y0+U*len);g.addColorStop(0,cols[0]);g.addColorStop(1,cols[1]);x.fillStyle=g;x.beginPath();x.moveTo(-U*w*.8,y0-U*.01);x.bezierCurveTo(-U*w*1.3,y0+U*len*.35,-U*w*.3,y0+U*len*.75,0,y0+U*len);x.bezierCurveTo(U*w*.3,y0+U*len*.75,U*w*1.3,y0+U*len*.35,U*w*.8,y0-U*.01);x.fill()}
 x.filter='none';x.setTransform(1,0,0,1,0,0);if(only)return c;x.clearRect(0,0,0,0);if(bare)x.clearRect(0,0,c.width,c.height);x.drawImage(body,0,0);return c};
// Flying among the lumps that Saturn's rings are made of.
const ice=(w,h)=>{const back=space(w,h);size(w*4,h*4);gl.enable(gl.DEPTH_TEST);gl.useProgram(toy);let a=77;const rnd=()=>(a=(a*16807)%2147483647)/2147483647;const A=w/h;
 const list=[];for(let i=0;i<150;i++){const d=rnd();const near=d**3;list.push([(rnd()*2-1)*1.05,-.12+(rnd()-.5)*(.16+near*1.5)-near*.1,near*1.6-.8,.012+.085*near+.01*rnd(),i])}
 for(const[x,y,r,k]of[[-.68,-.10,.46,1],[-.18,.34,.24,2],[.17,-.28,.36,3],[.60,.20,.42,4],[.90,-.50,.28,5]])list.push([x,y,1.2,r,k]);
 for(const[x,y,z,r,k]of list){const[b,n]=LUMPS[k%6];mesh(b,n,ch(mv(x,y,z),[1/A,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],tZ(k*1.7),tX(k*2.3),tY(k),sz(r*1.15,r*.86,r)),[-.62,.55,.56],3.2)}
 const f=out(w,h,2);const x=back.getContext('2d');x.drawImage(f,0,0);return back};
const FILE=prog(FULL,`#version 300 es
precision highp float;uniform sampler2D a,b;uniform int what;uniform float many;uniform vec2 size;out vec4 color;
vec3 s(vec3 c){c=clamp(c,0.,1.);return mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));}
void main(){vec2 uv=gl_FragCoord.xy/size;if(what==0){color=vec4(s(textureLod(a,uv,.4).rgb*many),1.);return;}
 // Above, how the ground slopes to the east; below, to the north.
 bool east=uv.y>.5;uv.y=fract(uv.y*2.);float lat=(uv.y-.5)*3.14159265,co=max(cos(lat),.06),e=.0045;float h;
 if(east)h=(textureLod(a,uv+vec2(e/co/6.2831853,0.),0.).a-textureLod(a,uv-vec2(e/co/6.2831853,0.),0.).a)/(2.*e);else h=(textureLod(a,uv+vec2(0.,e/3.14159265),0.).a-textureLod(a,uv-vec2(0.,e/3.14159265),0.).a)/(2.*e);
 h*=smoothstep(.02,.16,cos(lat));color=vec4(vec3(.5+.5*clamp(h*many,-1.,1.)),1.);}`);
const plain=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(cv,0,0);return c};
const file=(name,what,w,many)=>{const h=what?w:w/2;size(w,h);gl.disable(gl.DEPTH_TEST);useTri();gl.useProgram(FILE);gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,skins[name][0]);const u=(k)=>gl.getUniformLocation(FILE,k);gl.uniform1i(u('a'),2);gl.uniform1i(u('what'),what);gl.uniform1f(u('many'),many);gl.uniform2f(u('size'),w,h);gl.drawArrays(gl.TRIANGLES,0,3);return plain(w,h)};
const NIGHT=prog(FULL,`#version 300 es
precision highp float;precision highp int;uniform sampler2D map;out vec4 color;const int kind=3;
${NOISE}
`+NIGHTBODY);
const night=()=>{size(1024,512);gl.disable(gl.DEPTH_TEST);useTri();gl.useProgram(NIGHT);gl.uniform1i(gl.getUniformLocation(NIGHT,'map'),0);gl.drawArrays(gl.TRIANGLES,0,3);return plain(1024,512)};
const RING=prog(FULL,`#version 300 es
precision highp float;precision highp int;out vec4 color;const int kind=6;
${NOISE}
`+RINGBODY+`void main(){float r=1.2+gl_FragCoord.x/1024.*1.1;vec4 b=band(r);color=vec4(pow(b.rgb,vec3(1./2.2))*(gl_FragCoord.y<8.?1.:0.)+(gl_FragCoord.y<8.?0.:b.a),1.);}`);
const ring=()=>{size(1024,16);gl.disable(gl.DEPTH_TEST);useTri();gl.useProgram(RING);gl.drawArrays(gl.TRIANGLES,0,3);return plain(1024,16)};
return {file,night,ring,rover,body,space,rocket,ice,KINDS,WIDE,err:()=>gl.getError()+' | '+times.join(', ')+' | '+Math.round(performance.now()-start)};
})();


/* How the files were saved.

const save=async(name,expr,q=.82)=>{const u=await js(`try{const s=S;const c=await (async()=>{${expr}})();return c.toDataURL('image/webp',${q})}catch(e){return 'ERR '+(e.stack||e)}`);if(!u||u.startsWith('ERR')){console.log(name,u);return}fs.writeFileSync(path.join(dir,name+'.webp'),Buffer.from(u.split(',')[1],'base64'))};
// surfaces
const MANY={sun:.5};for(const k of ['sun','mercury','venus','venusground','earth','mars','jupiter','saturn','uranus','neptune']){const w=['uranus','saturn'].includes(k)?1024:1536;await save('skin-'+k,`return s.file('${k}',0,${w},${MANY[k]||1})`,['mercury','mars'].includes(k)?.74:.8)}
for(const[k,w]of [['mercury',1024],['mars',1024],['earth',768]])await save('slope-'+k,`return s.file('${k}',1,${w},${k==='earth'?2:1})`,.6);
await save('night-earth','return s.night()',.7);await save('ring-saturn','return s.ring()',1);
// finished pictures
const cut=(e)=>`const c=${e};return c`;
const SPOT={mercury:[234,708],venus:[66,558],earth:[222,578],mars:[338,664],jupiter:[112,424],saturn:[282,398],uranus:[102,246],neptune:[280,222]};
await save('sun','return s.body("sun",105)',.6);
for(const[k,[x,y]]of Object.entries(SPOT)){const dx=80-x,dy=742-y,d=Math.hypot(dx,dy);const t=k==='earth'?-.6:0;await save(k,`return s.body('${k}',75,{turn:${t}})`,.84);await save(k+'-tall',`return s.body('${k}',54,{turn:${t},light:[${dx/d*.72},${-dy/d*.72},.72]})`,.84)}
// moons: their surfaces, and then each finished picture, drawn with the app's own Planets class at 880 pixels and saved at 220, .84
for(const k of ['moon','phobos','deimos','io','europa','ganymede','callisto','titan','enceladus','titania','triton'])await save('skin-'+k,`return s.file('${k}',0,1024,${({ganymede:1.3,callisto:1.45})[k]||1})`,k==='titan'?.8:.72);
for(const[k,m]of [['moon',1],['phobos',.8],['deimos',.8],['io',2],['europa',2],['ganymede',1],['callisto',1],['enceladus',2],['titania',1],['triton',2]])await save('slope-'+k,`return s.file('${k}',1,640,${m})`,.5);
await save('earth-sea',`return s.body('earth',60,{turn:3.0})`,.84);
await save('rocket',`return s.rocket(170,0,[-.62,.36,.72],true)`,.86);await save('flame',`return s.rocket(170,0,[-.62,.36,.72],false,true)`,.86);
await save('rover','const c=s.rover(130,100),d=document.createElement("canvas");d.width=196;d.height=133;d.getContext("2d").drawImage(c,-25,-47);return d',.86);await save('ice','return s.ice(420,160)',.8);
const near=(k,r,x,y,t=0)=>`const b=s.body('${k}',${r},{turn:${t}});const c=document.createElement('canvas');c.width=840;c.height=320;const X=c.getContext('2d');X.fillStyle='#05060f';X.fillRect(0,0,840,320);X.drawImage(b,420-b.width*(.5+${x}),160-b.height*(.5+${y}));return c`;
await save('near-mercury',near('mercury',430,.05,.02),.78);await save('near-venus',near('venus',430,-.1,-.1),.8);await save('near-jupiter',near('jupiter',560,.13,.15),.8);
await save('sky','return s.space(700,700)',.86);
br.kill();process.exit(0);

*/
