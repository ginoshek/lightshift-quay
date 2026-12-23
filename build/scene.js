function createQuayView(T,canvas,s){
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});
 renderer.setClearColor(0,0);renderer.outputColorSpace=T.SRGBColorSpace;
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-8,8,4.5,-4.5,.1,100);
 scene.fog=new T.FogExp2(0xffefcd,.011);
 const sky=new T.HemisphereLight(0xfffbf4,0xadc1ce,2.08),sun=new T.DirectionalLight(0xfff5d6,1.98);
 sun.position.set(-7,12,6);scene.add(sky,sun);
 const pi=Math.PI,tau=2*pi,make=()=>new T.Group(),color=n=>new T.Color(n);
 const box=new T.BoxGeometry(),cyl=new T.CylinderGeometry(.5,.5,1,16),pile=new T.CylinderGeometry(.5,.5,1,8),
       round=new T.SphereGeometry(.5,12,8),rock=new T.IcosahedronGeometry(.57,0),roof=new T.ConeGeometry(.73,1,4,1,false,pi/4),cone=new T.ConeGeometry(.5,1,10),
       rope=new T.TorusGeometry(.33,.074,8,24),gem=new T.OctahedronGeometry(.58);
 let seed=1763;const ran=()=>((seed=seed*16807%2147483647)/2147483647);
 const materials=new Map();
 function mat(c){
   if(typeof c==='object')return c;
   if(!materials.has(c))materials.set(c,new T.MeshLambertMaterial({color:c}));
   return materials.get(c)
 }
 const plain=(c,o=1)=>new T.MeshBasicMaterial({color:c,transparent:o<1,depthWrite:o>=1,opacity:o});
 function mesh(root,geo,c,x,y,z,w=1,h=1,d=1,rz=0){
   const m=new T.Mesh(geo,mat(c));m.position.set(x,y,z);m.scale.set(w,h,d);m.rotation.z=rz;root.add(m);return m
 }
 const cube=(...a)=>mesh(a[0],box,...a.slice(1));
 const post=(g,c,x,y,z,h,r=.14)=>mesh(g,pile,c,x,y,z,r,h,r);
 // Consolidate static scenery by geometry. Instance transforms remain local to the parent.
 function batch(parent){
   const bins=new Map();
   for(const n of [...parent.children]){
     if(!n.isMesh||!n.material.isMeshLambertMaterial||n.material.transparent||n.material.userData.dynamic)continue;
     if(!bins.has(n.geometry))bins.set(n.geometry,[]);
     bins.get(n.geometry).push(n);
   }
   for(const [geom,items] of bins){
     if(items.length<3)continue;
     const m=new T.InstancedMesh(geom,mat(0xffffff),items.length);
     items.forEach((v,i)=>{v.updateMatrix();m.setMatrixAt(i,v.matrix);m.setColorAt(i,v.material.color);parent.remove(v)});
     m.computeBoundingSphere();parent.add(m)
   }
 }
 const wood=0x793d2c,indigo=0x17465e,coal=0x162f46,salt=0xffefd1,
       orange=0xdb5930,gold=0xffcb51,blue=0x5075e0,mint=0x60b5ac;
 const ocean=make(),coast=make(),clouds=make(),swell=make(),far=make(),windmills=[];
 scene.add(ocean,coast,clouds,swell,far);
 const seaMat=new T.MeshLambertMaterial({color:0x3aa7bb});
 cube(ocean,seaMat,22,-2.5,9,137,.6,52);
 const deep=0x257b93;
 for(let i=0;i<13;i++)cube(ocean,[0x3298b2,0x389fb0,0x55b7c1,0x5fbec3,0x398fa8][i%5],23,-2.21,-16.5+i*2.3,118,.04,2.3);
 for(let i=0;i<272;i++){
   const z=-16+ran()*26;
   cube(swell,[0x8ed5ce,0x2296ae,0xd4eecc,0x54b5c3][i%4],-17+ran()*89,-2.17,z,.35+ran()*2.2,.015,.035+ran()*.12);
 }
 for(let i=0;i<40;i++){
   const z=-15.8+ran()*4.5,h=1.32+ran()*2.62;
   mesh(far,rock,[0x8cb5b8,0x7aa5ab,0x93b8b6,0x79a8ac][i%4],-18+i*2.45,-2.28,z,4+ran()*7,h,3+ran()*2,ran()*.5-.25);
 }
 for(let i=0;i<17;i++){
   const x=-17+i*5.7,y=2.4+ran()*1.97,z=-8.5-ran()*2;
   mesh(clouds,round,0xfff4de,x,y,z,4.2,.36,1.5);
   for(let j=0;j<4;j++)mesh(clouds,round,0xfff4de,x-.95+j*.6,y+.13+ran()*.3,z,1.6,.36+ran()*.88,1)
 }
 const houseColors=[0xffedd0,0xf3dcc4,0xf8eece,0xe4ebd0],tiles=[0xd46f50,0xb45f48,0x618b96];
 for(const [x,z,w]of [[-3,-9,7.6],[13,-12.5,6.8],[24,-10,5],[36,-13,8],[49,-11,6.7],[58,-12,7]]){
   mesh(coast,rock,0x6d9995,x,-2.04,z,w,2.45,4);
   mesh(coast,rock,0x8ab48d,x,-1.46,z,w*.89,1.35,3.6);
   for(let i=0;i<6;i++){
     const a=x+(ran()-.5)*w*.76,b=z-.7+ran()*1.8,h=.86+ran()*1.2,ww=.67+ran()*.34;
     cube(coast,houseColors[i%4],a,-1.32+h*.5,b,ww,h,.78);
     mesh(coast,roof,tiles[i%3],a,-1.32+h+.22,b,ww*1.1,.47,.86);
     cube(coast,0x478295,a,-1.65+h,b+.4,ww*.22,.3,.02);
     mesh(coast,cone,0x418679,a+.63,-.5,b-.52,.48,1.85,.48);
   }
   for(let i=0;i<6;i++)mesh(coast,rock,[0x41777b,0x6e9186,0x5f9093][i%3],x+(ran()-.5)*w,-2.19,z+1.2+ran(),.5+ran()*1.45,.48+ran()*.57,1.2);
 }
 for(const [x,z] of [[-3.6,-9.2],[15.5,-13],[36.7,-13.2],[54,-10]]){
   const axis=make();axis.position.set(x,1.08,z+.28);axis.scale.setScalar(.84);windmills.push(axis);scene.add(axis);
   mesh(coast,new T.CylinderGeometry(.24,.45,3.08,10),salt,x,-.48,z);
   mesh(coast,cone,0xc26954,x,1.37,z,.75,.55,.75);
   for(let j=0;j<4;j++){
     const a=j*pi/2;cube(axis,0xf5d4a2,-Math.sin(a)*.86,Math.cos(a)*.86,0,.2,1.45,.055,a);
     cube(axis,0xc96b49,-Math.sin(a)*1.48,Math.cos(a)*1.48,0,.21,.16,.066,a);
   }
   mesh(axis,round,indigo,0,0,.06,.28,.28,.24);batch(axis)
 }
 // Sail lofts, mast, pennants and folded sails.
 const boats=[];
 for(let j=0;j<4;j++){
   const g=make();g.position.set(5.1+15.3*j,-2.02,-5.5-j%2*2);scene.add(g);boats.push(g);
   mesh(g,new T.CylinderGeometry(.76,.48,.34,8),[orange,indigo][j%2],0,.03,0,1.6,1,.62);
   cube(g,salt,0,.18,0,2.12,.09,.68);post(g,wood,-.18,1.12,0,2.48,.055);
   const sail=new T.Shape();sail.moveTo(0,0);sail.lineTo(1.04,0);sail.quadraticCurveTo(.9,1.04,0,1.9);sail.closePath();
   mesh(g,new T.ShapeGeometry(sail),salt,-.13,.3,0);
   const tri=new T.Shape();tri.moveTo(0,0);tri.lineTo(-.79,0);tri.lineTo(0,1.48);tri.closePath();
   mesh(g,new T.ShapeGeometry(tri),j%2?mint:0xf28c62,-.25,.35,0);
   cube(g,orange,.01,2.24,0,.39,.19,.035)
 }
 for(const g of [ocean,swell,far,coast,clouds])batch(g);
 const gulls=[];
 for(let i=0;i<6;i++){const g=make();scene.add(g);g.position.set(2+1.13*i,2.85+(i%3)*.4,-10);gulls.push(g);
    for(const sign of [-1,1])cube(g,0x426579,sign*.151,0,0,.32,.035,.07,sign*.32)
 }
 const lit=plain(0xfff4b5),hot=plain(0xff992c),ink=plain(0x173b51);
 function glyph(parent,phase,x,y,z,scale=1){
   const sign=make();sign.position.set(x,y,z);sign.scale.setScalar(scale);parent.add(sign);
   const pale=plain(phase?0xe8f9ff:0xffe38a);
   const disc=mesh(sign,cyl,ink,0,0,0,.72,.075,.72);disc.rotation.x=pi/2;
   if(!phase){
     const d=mesh(sign,cyl,pale,0,0,.055,.25,.026,.25);d.rotation.x=pi/2;
     for(let i=0;i<8;i++){const a=i*pi/4;cube(sign,pale,.217*Math.sin(a),.217*Math.cos(a),.06,.035,.082,.026,-a)}
   }else{
     const d=mesh(sign,cyl,pale,0,0,.053,.49,.027,.49);d.rotation.x=pi/2;
     const b=mesh(sign,cyl,ink,.082,.086,.079,.42,.024,.42);b.rotation.x=pi/2;
   }
   return sign
 }
 const decks=[],crests=[];
 for(const [i,p]of s.platforms.entries()){
   const g=make(),base=make(),active=make(),ghost=make();g.add(active,ghost,base);scene.add(g);g.position.set(p.x,p.y,0);
   const w=p.w,phase=p.p,c=phase===-1?wood:phase?0x4058a8:0xca592f,cap=phase===-1?0xf3ca8b:phase?0xaddcff:0xffda5b;
   if(phase===-1&&!p.move){
     for(const side of [-1,1]){
       for(const z of [-.58,.57]){
         const h=p.y+2.35;
         const x=side*(w/2-.25);
         post(base,wood,x,-h/2-.07,z,h,.27);post(base,indigo,x,-.58,z,.19,.3);
         post(base,0xc38d61,x,-.81,z,.13,.3);
         post(base,0x316875,x,-h+.27,z,.5,.34)
       }
       cube(base,0x8b5339,0,-1.19,.39,.16,Math.sqrt((w-.59)**2+1.1**2),.17,side*Math.atan2(w-.59,1.1))
     }
     if(i===0||i===Quay.checkpoint||i===s.platforms.length-1){
       for(let j=0;j<Math.ceil(w/.55);j++)post(base,wood,-w/2+.12+j*.55,.33,-.74,.67,.085);
       for(const y of [.25,.57])cube(base,0xf6e3b1,0,y,-.74,w,.054,.075);
     }
   }else{
     cube(active,c,0,-.51,0,w*.72,.16,1.06);
     for(const d of [-1,1])mesh(active,round,cap,d*w*.3,-.62,0,.4,.28,.74);
   }
   cube(active,c,0,-.26,0,w,.37,1.5);cube(active,cap,0,-.075,0,w,.15,1.59);
   for(let j=0,n=Math.ceil(w/.44);j<n;j++)cube(active,j%3===1&&phase===-1?0xdfb67e:cap,-w/2+(j+.5)*w/n,-.035,0,w/n-.018,.09,1.62);
   cube(active,phase===-1?0xae744a:cap,0,-.37,.761,w-.04,.052,.025);
   for(const d of [-1,1]){
     cube(active,indigo,d*(w*.5-.15),-.225,.77,.106,.44,.055);
     mesh(active,round,salt,d*(w*.5-.15),-.25,.81,.061,.061,.05)
   }
   if(phase!==-1){
     glyph(g,phase,0,-.26,.845,.87);
     const outline=plain(phase?0xe0f6ff:0xffdf73,.95);
     for(let n=0;n<12;n++)cube(ghost,outline,-w/2+w*(n+.5)/12,-.053,.72,w/16,.076,.08);
     cube(ghost,plain(phase?0x7bb4fb:0xffce78,.20),0,-.22,0,w,.44,1.44);
     for(const d of [-1,1])cube(ghost,outline,d*(w*.5-.041),-.24,.72,.054,.4,.06);
   }else if(p.move){
     for(const d of [-1,1])for(const v of [-1,1])cube(active,salt,d*.31,-.245+v*.055,.81,.194,.056,.06,d*v*.62);
   }
   batch(base);batch(active);decks.push({g,active,ghost,phase});
 }
 const lanterns=s.lights.map((pt,i)=>{
   const g=make();scene.add(g);g.position.set(pt.x,pt.y,0);
   const beam=mesh(g,gem,plain(0xffdc57,.16),0,0,0,1.08,1.55,.99);
   mesh(g,rope,indigo,0,.36,0,.44,.44,.44);
   for(const j of [-1,1])post(g,coal,0,j*.235,0,.105,.47);
   mesh(g,cyl,hot,0,0,0,.36,.44,.36);mesh(g,cyl,lit,0,0,0,.385,.27,.385);
   for(let j=0;j<4;j++)post(g,0xbb5424,.196*Math.sin(j*pi/2),0,.196*Math.cos(j*pi/2),.46,.037);
   mesh(g,gem,hot,0,-.39,0,.13,.22,.13);batch(g);return {g,beam}
 });
 function pole(x,y){
   const g=make();g.position.set(x,y,-.52);scene.add(g);
   post(g,indigo,0,1.17,0,2.4,.11);mesh(g,round,gold,0,2.45,0,.21,.21,.21);
   cube(g,salt,0,.4,0,.14,.45,.13);
   const flag=cube(g,orange,.475,2.04,0,.88,.53,.06);
   const mark=cube(g,salt,.44,2.04,.039,.2,.2,.04,pi/4);return {g,flag,mark}
 }
 const home=pole(-1.16,0),cp=s.platforms[Quay.checkpoint],mid=pole(cp.x-.9,cp.y);
 const end=s.platforms[s.platforms.length-1],door=make();door.position.set(Quay.goal,end.y,-.48);scene.add(door);
 for(const sign of [-1,1]){post(door,orange,sign*.92,1.1,0,2.28,.24);post(door,coal,sign*.92,.21,0,.41,.32)}
 cube(door,salt,0,2.23,0,2.25,.22,.43);
 mesh(door,roof,indigo,0,2.59,0,2.77,.58,1.23);mesh(door,roof,orange,0,2.75,0,2.09,.39,.98);
 const gateGlow=cube(door,plain(0xffd966,.33),0,1.05,-.2,1.63,2.1,.08);
 const bulbs=[-1,0,1].map(d=>mesh(door,round,ink,d*.48,2.21,.3,.275,.275,.275));
 const bell=mesh(door,new T.CylinderGeometry(.16,.32,.43,12),gold,0,1.82,0);
 mesh(door,round,orange,0,1.55,0,.16,.16,.16);
 const dock=make();scene.add(dock);dock.position.set(50.7,.42,-4.4);
 mesh(dock,new T.CylinderGeometry(.56,1.06,5.8,12),salt,0,-.02,0);
 mesh(dock,new T.CylinderGeometry(.73,.82,.94,12),orange,0,1.37,0);
 post(dock,indigo,0,2.93,0,.19,1.66);post(dock,hot,0,3.33,0,.68,.86);mesh(dock,cone,orange,0,3.96,0,1.64,.68,1.64);
 const hero=createCourier(T);scene.add(hero.root);
 const shadow=mesh(scene,new T.CircleGeometry(.5,26),plain(0x0b263a,.32),0,.03,0,.75,.54,1);shadow.rotation.x=-pi/2;
 const dust=Array.from({length:16},(_,i)=>mesh(scene,i%2?gem:box,i%3===0?lit:hot,0,0,0,.09,.14,.08));
 const fx={t:-2,x:0,y:0};let cx=3.24,cy=1.25,night=0,tw=16,th=9,oldX=0;
 function resize(){
   const w=innerWidth,h=innerHeight,ar=w/h;
   tw=Math.min(26,Math.max(10.6,8.96*ar));th=tw/ar;
   if(th<7.35){th=7.35;tw=th*ar}
   Object.assign(cam,{left:-tw/2,right:tw/2,top:th/2,bottom:-th/2});
   cam.updateProjectionMatrix();renderer.setPixelRatio(Math.min(1.7,devicePixelRatio||1,Math.sqrt(2850000/(w*h))));
   renderer.setSize(w,h,false)
 }
 const seaDay=color(0xffefcd),seaNight=color(0xb2b1e1),keyDay=color(0xfff5d6),keyNight=color(0xf6dcfc);
 function paint(u,t,dt,face){
   const snap=dt<0||Math.abs(oldX-u.x)>5;oldX=u.x;
   dt=Math.max(0,dt);const smooth=1-Math.exp(-8*dt);
   night+=(u.phase-night)*(snap?1:1-Math.exp(-6.4*dt));
   scene.fog.color.copy(seaDay).lerp(seaNight,night);sun.color.copy(keyDay).lerp(keyNight,night);sun.intensity=1.98-night*.56;sky.intensity=2.08-night*.39;
   const ahead=Math.min(tw*.216,3.35);
   let dx=Math.max(ahead,Math.min(Quay.goal-1.5,u.x+ahead-.32));
   let dy=1.31+Math.max(0,Math.min(3.03,u.y))*.45+Math.min(2.05,Math.max(0,(th-10)*.15));
   cx+=(dx-cx)*(snap?1:smooth);cy+=(dy-cy)*(snap?1:1-Math.exp(-3*dt));
   cam.position.set(cx+2.28,cy+6.35,24);cam.lookAt(cx,cy,0);
   clouds.position.x=Math.sin(t*.068)*.8+cx*.28;far.position.x=cx*.105;
   swell.position.x=Math.sin(t*.49)*.61;windmills.forEach((o,i)=>o.rotation.z=t*.63+i*.81);
   boats.forEach((o,i)=>{o.rotation.z=Math.cos(t*1.21+i)*.043;o.position.y=-2.04+.059*Math.sin(t*1.7+i)});
   gulls.forEach((g,i)=>{g.position.x=cx*.89+2.7+(i-2)*1.18+Math.sin(t*.173)*2;g.position.y=1.85+i%3*.31+Math.sin(t*.4+i)*.31+cy*.24;
     g.children.forEach((m,k)=>m.rotation.z=(k?1:-1)*(.32+.27*Math.sin(t*3.8+i)))});
   decks.forEach(({g,active,ghost,phase},i)=>{
     const p=u.platforms[i];g.position.set(p.x,p.y,0);active.visible=phase===-1||phase===u.phase;ghost.visible=!active.visible
   });
   lanterns.forEach(({g,beam},i)=>{g.visible=!u.lights[i].on;g.position.y=u.lights[i].y+.06*Math.sin(t*2.5+i);beam.rotation.y=t;bulbs[i].material=u.lights[i].on?lit:ink});
   mid.flag.material=u.cp===Quay.checkpoint?mat(orange):mat(indigo);
   for(const {flag,mark}of [home,mid]){flag.scale.x=.88+.038*Math.sin(t*4);mark.rotation.z=pi*.25+.04*Math.sin(t*4)}
   gateGlow.visible=u.lights.every(v=>v.on);bell.rotation.z=u.win?Math.sin(t*5)*.32:0;
   hero.root.position.set(u.x,u.y,.1);hero.pose({time:t,vx:u.vx,vy:u.vy,ground:u.ground>=0,phase:u.phase,face,win:u.win});
   let floor=-Infinity;
   for(const p of u.platforms)if((p.p===-1||p.p===u.phase)&&Math.abs(u.x-p.x)<=p.w/2+.15&&p.y<=u.y+.001)floor=Math.max(floor,p.y);
   shadow.visible=isFinite(floor);if(shadow.visible){shadow.position.set(u.x,floor+.021,.1);shadow.material.opacity=.33/(1+(u.y-floor)*.8)}
   dust.forEach((m,i)=>{
     const a=t-fx.t;m.visible=a>=0&&a<.73;
     if(m.visible){const r=tau*i/16; m.position.set(fx.x+Math.cos(r)*a*1.9,fx.y+(2.35+Math.sin(r)*1.65)*a-5*a*a,.25+Math.sin(r)*a);m.rotation.set(r+a*4,0,a*7);m.scale.setScalar(.15*(1-a/.73))}
   });
   renderer.render(scene,cam)
 }
 resize();
 return {resize,paint,burst(t,x,y){Object.assign(fx,{t,x,y})},stats:()=>({calls:renderer.info.render.calls,triangles:renderer.info.render.triangles})}
}
