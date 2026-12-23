/* Tide courier. Profiles use metres, with the sole at y=0. */
function createCourier(T) {
  'use strict';
  const pi=Math.PI,tau=2*pi,sin=Math.sin,cos=Math.cos;
  const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
  function joint(parent,name,x=0,y=0,z=0){
    const node=new T.Group();node.name=name;node.position.set(x,y,z);if(parent)parent.add(node);return node;
  }
  const root=joint(null,'Courier'),turn=joint(root,'Course'),body=joint(turn,'Body'),head=joint(body,'Hood',0,.598,.008);
  const gold=0xffc414,light=0xffe45b,amber=0xe58a0a,orange=0xc66315,
        ink=0x142335,navy=0x17344d,blue=0x0867aa,aqua=0x10a5ce,
        red=0xb42135,cherry=0xe0393f,wine=0x721d31,brass=0xdf8830,
        milk=0xfff1cc,tan=0xffbc81,peach=0xffd1a1,hair=0x432537;
  const cloth=new T.MeshLambertMaterial({vertexColors:true,flatShading:true,side:T.DoubleSide});
  const lampCore=new T.MeshBasicMaterial({color:0xfff394,toneMapped:false});
  const gleam=new T.MeshBasicMaterial({color:0xfff7d7,toneMapped:false});
  const swatches=new Map();
  // Each rigid part shares a single flat-shaded buffer across all its colours.
  function part(parent,name,make,material=cloth){
    const coords=[],colors=[];
    const same=(a,b)=>a[0]===b[0]&&a[1]===b[1]&&a[2]===b[2];
    function tri(a,b,c,tint){
      if(same(a,b)||same(b,c)||same(a,c))return;
      if(!swatches.has(tint))swatches.set(tint,new T.Color(tint));
      const k=swatches.get(tint);
      coords.push(...a,...b,...c);colors.push(k.r,k.g,k.b,k.r,k.g,k.b,k.r,k.g,k.b);
    }
    function quad(a,b,c,d,col){tri(a,b,c,col);tri(a,c,d,col)}
    function strip(a,b,col,wrap=true){
      for(let i=0,n=a.length;i<n-(wrap?0:1);i++){
        const j=(i+1)%n;quad(a[i],a[j],b[j],b[i],col);
      }
    }
    // Profile rows contain axial position, two ellipse radii, colour and offsets.
    function rings(rows,n=10,alongZ=false){
      let prev;
      for(const [h,w,d,tint,x=0,o=0] of rows){
        const row=[];
        for(let j=0;j<n;j++){
          const a=tau*j/n;
          row.push(alongZ?[x+w*cos(a),o+d*sin(a),h]:[x+w*sin(a),h,o+d*cos(a)]);
        }
        if(prev)strip(prev,row,tint);
        prev=row;
      }
    }
    function oval(x,y,z,rx,ry,rz,col,n=8){
      rings([[y-ry,0,0,col,x,z],[y-ry*.50,rx*.86,rz*.86,col,x,z],
        [y+ry*.50,rx*.86,rz*.86,col,x,z],[y+ry,0,0,col,x,z]],n);
    }
    function block(x,y,z,w,h,d,tint,corner=.008,alongZ=false){
      const a=w/2,b=(alongZ?h:d)/2,t=(alongZ?d:h)/2,c=Math.min(corner,a*.9,b*.9);
      const outline=[[-a+c,b],[a-c,b],[a,b-c],[a,-b+c],[a-c,-b],[-a+c,-b],[-a,-b+c],[-a,b-c]];
      const wall=l=>outline.map(([u,v])=>alongZ?[x+u,y-v,z+l]:[x+u,y+l,z+v]);
      const low=wall(-t),high=wall(t);strip(low,high,tint);
      for(let j=1;j<7;j++){tri(low[0],low[j+1],low[j],tint);tri(high[0],high[j],high[j+1],tint)}
    }
    make({tri,quad,strip,rings,oval,block});
    const geom=new T.BufferGeometry();
    geom.setAttribute('position',new T.Float32BufferAttribute(coords,3));
    if(material===cloth)geom.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    geom.computeVertexNormals();geom.computeBoundingSphere();
    const mesh=new T.Mesh(geom,material);mesh.name=name;mesh.castShadow=material===cloth;mesh.receiveShadow=false;
    parent.add(mesh);return mesh;
  }
  part(head,'Oilskin',({rings,strip,oval})=>{
    rings([[-.253,0,0,gold,0,.01],[-.230,.128,.134,amber,0,.012],[-.166,.211,.219,gold,0,.015],
      [-.060,.267,.267,gold,0,.011],[.044,.277,.273,gold,0,.006],[.140,.262,.246,gold,0,-.001],
      [.199,.242,.218,light,0,-.012],[.215,.221,.195,gold,0,-.018],[.194,.207,.179,amber,0,-.019],
      [.165,.19,.164,orange,0,-.02],[.159,0,0,hair,0,-.02]],16,true);
    function arc(z,a,b,y){
      return Array.from({length:11},(_,j)=>{
        const u=.345+j*(pi-.69)/10;return [cos(u)*a,y+sin(u)*b,z-.038*(1-sin(u))];
      });
    }
    const top=arc(.154,.256,.226,-.009),edge=arc(.281,.253,.170,.005),
          bottom=arc(.281,.246,.157,-.002),inner=arc(.181,.215,.144,0);
    strip(top,edge,gold,false);strip(edge,bottom,light,false);strip(bottom,inner,amber,false);
    oval(0,.276,-.061,.042,.015,.036,amber,8);
  });
  part(head,'Face',({rings,tri,oval,quad,strip})=>{
    rings([[.158,.196,.175,ink,0,-.019],[.191,.205,.179,hair,0,-.019],
      [.210,.197,.165,tan,0,-.024],[.228,.163,.137,peach,0,-.021],
      [.239,.107,.099,peach,0,-.021],[.244,0,0,peach,0,-.021]],16,true);
    quad([-.17,.067,.213],[-.109,.136,.211],[.084,.138,.215],[.136,.084,.225],hair);
    tri([-.157,.084,.224],[-.064,.060,.238],[-.016,.122,.236],hair);
    tri([-.053,.091,.232],[.010,.052,.243],[.048,.109,.236],hair);
    tri([.08,.108,.229],[.161,.038,.220],[.163,.097,.210],hair);
    for(const side of [-1,1])oval(side*.129,-.073,.232,.035,.017,.008,0xf18161,7);
    const a=[[-.034,-.077,.244],[-.014,-.088,.246],[.010,-.088,.246],[.032,-.075,.244]];
    strip(a.map(([x,y,z])=>[x*.89,y-.012,z]),a,hair,false);
  });
  const eyes=joint(head,'Blink',0,-.021,.239);
  part(eyes,'Eyes',({oval})=>{for(const side of [-1,1])oval(side*.083,0,0,.025,.040,.014,ink,8)});
  part(eyes,'Catchlights',({oval})=>{
    for(const side of [-1,1])oval(side*.083-.005,.012,.012,.008,.009,.006,milk,6);
  },gleam);
  const pin=joint(head,'Tide pin',-.252,.032,.088);pin.rotation.y=-1.24;
  part(pin,'Pin setting',({rings})=>{
    rings([[-.020,.047,.047,navy],[.009,.049,.049,amber],[.015,.043,.043,navy],[.015,0,0,navy]],10,true);
  });
  part(pin,'Beacon',({tri})=>{
    for(let k=0;k<4;k++){
      const f=a=>[.033*cos(a),.033*sin(a),.017],a=pi*.5*k;
      tri([0,0,.020],f(a),[.010*cos(a+.785),.010*sin(a+.785),.018],milk);
      tri([0,0,.020],[.010*cos(a+.785),.010*sin(a+.785),.018],f(a+pi*.5),milk);
    }
  },lampCore);
  part(body,'Storm coat',({rings,block,strip})=>{
    rings([[-.086,0,0,navy],[-.085,.165,.121,navy],[-.026,.174,.129,navy],[.085,.155,.123,navy],[.086,0,0,navy]],10);
    rings([[-.108,0,0,amber],[-.108,.198,.158,orange],[-.083,.209,.166,amber],[-.059,.207,.166,light],
      [-.041,.209,.168,milk],[.072,.196,.160,gold],[.217,.167,.142,gold],[.275,.181,.143,gold],
      [.303,.125,.123,light],[.305,0,0,amber]],12);
    strip([[-.006,-.083,.168],[-.006,.072,.163],[-.006,.277,.145]],
          [[.006,-.083,.168],[.006,.072,.163],[.006,.277,.145]],amber,false);
    block(0,.242,.155,.018,.046,.014,navy,.005,true);
    const path=[[.124,.292,.111],[.089,.228,.146],[.020,.167,.167],[-.074,.092,.163],[-.172,.034,.114]];
    const band=w=>path.map(([x,y,z])=>[x-w,y+w,z]);
    strip(band(-.013),band(.013),navy,false);block(.041,.186,.171,.033,.028,.012,brass,.004,true);
  });
  const bag=joint(body,'Mailbag',-.180,.048,.073);bag.rotation.y=-.86;
  part(bag,'Sealed dispatch',({block,tri,quad})=>{
    block(0,-.006,0,.194,.171,.077,navy,.028,true);block(0,-.011,.012,.193,.154,.069,blue,.022,true);
    block(0,.040,.047,.187,.084,.018,aqua,.015,true);
    tri([-.089,.010,.057],[0,-.026,.058],[.089,.010,.057],aqua);
    block(0,-.018,.059,.051,.039,.012,navy,.008,true);block(0,-.013,.067,.030,.029,.009,light,.005,true);
    quad([-.061,.052,.057],[-.053,.040,.057],[-.015,.040,.057],[-.018,.052,.057],milk);
  });
  part(body,'Scarf knot',({rings,oval})=>{
    rings([[.265,.119,.121,wine],[.278,.169,.158,wine],[.321,.183,.167,red],[.341,.170,.154,cherry],[.345,0,0,red]],12);
    oval(-.137,.302,-.081,.059,.050,.060,cherry);
  });
  const scarf=joint(body,'Scarf',-.136,.301,-.106),fringe=joint(scarf,'Scarf end',-.024,.006,-.102);
  scarf.scale.set(.9,1,.79);
  part(scarf,'Fold',({rings})=>{
    rings([[-.108,.022,.041,red,-.025,.006],[-.06,.021,.045,red,-.010,.008],[0,.020,.034,cherry]],6,true);
  });
  part(fringe,'Swallowtail',({quad,tri})=>{
    quad([0,-.040,0],[0,.041,0],[-.017,.044,-.083],[-.017,-.026,-.083],red);
    tri([-.017,.044,-.083],[-.017,-.002,-.083],[-.024,.042,-.131],cherry);
    tri([-.017,.009,-.083],[-.017,-.026,-.083],[-.022,-.036,-.113],red);
    quad([-.012,.034,-.047],[-.018,.036,-.062],[-.018,-.025,-.062],[-.012,-.028,-.047],cherry);
  });
  // The boot pivot is 74 mm above a flat sole. Leg chains are solved in the
  // sagittal plane, allowing the planted foot to stay level through the stride.
  function limb(side){
    const tag=side<0?'Near':'Far';
    const thigh=joint(turn,tag+' thigh',side*.088,0,0);
    const knee=joint(thigh,tag+' knee',0,-.131,0);
    const ankle=joint(knee,tag+' ankle',0,-.127,0);
    part(thigh,'Trouser',({rings})=>{
      rings([[-.15,0,0,navy],[-.133,.052,.051,navy],[-.063,.056,.060,navy],[.019,.059,.065,navy],[.020,0,0,navy]],8);
    });
    part(knee,'Gaiter',({rings})=>{
      rings([[-.133,0,0,ink],[-.12,.042,.047,ink],[-.034,.052,.051,navy],[.007,.046,.050,navy],[.024,0,0,navy]],8);
    });
    part(ankle,tag+' boot',({rings,block})=>{
      block(0,-.062,.028,.14,.024,.195,ink,.035);
      block(0,-.045,.029,.142,.013,.195,brass,.035);
      rings([[-.043,.074,.105,navy,0,.027],[-.018,.074,.105,navy,0,.027],
        [.018,.066,.083,navy,0,.014],[.040,.059,.055,navy],[.052,.067,.058,amber],
        [.075,.067,.061,gold],[.076,0,0,amber]],10);
    });
    const shoulder=joint(body,tag+' shoulder',side*.165,.246,.002);
    const elbow=joint(shoulder,tag+' elbow',0,-.122,0);
    const palm=joint(elbow,tag+' palm',0,-.116,0);
    part(shoulder,'Sleeve',({rings})=>{
      rings([[-.146,0,0,amber],[-.135,.066,.068,amber],[-.054,.069,.073,gold],[.014,.064,.063,gold],[.052,0,0,light]],8);
    });
    part(elbow,'Cuff',({rings})=>{
      rings([[-.107,0,0,navy],[-.105,.061,.062,navy],[-.090,.063,.063,navy],[-.076,.065,.065,milk],
        [-.057,.068,.067,amber],[0,.067,.067,gold],[.026,0,0,gold]],8);
    });
    part(palm,'Mitten',({oval})=>{
      oval(0,-.017,.004,.063,.063,.058,navy);
      oval(-side*.034,-.007,.041,.027,.035,.025,ink,6);
    });
    return {side,thigh,knee,ankle,shoulder,elbow,palm};
  }
  const near=limb(-1),far=limb(1);
  const lantern=joint(far.palm,'Hand lamp',.002,-.021,.027);
  part(lantern,'Lantern cage',({rings,block})=>{
    block(0,-.029,0,.015,.062,.013,ink,.003);
    rings([[-.173,0,0,navy],[-.165,.042,.042,brass],[-.157,.056,.056,navy],
      [-.141,.055,.055,brass],[-.140,0,0,navy]],8);
    rings([[-.082,0,0,navy],[-.081,.060,.060,navy],[-.067,.053,.053,brass],
      [-.051,.023,.023,navy],[-.046,0,0,navy]],8);
    for(const x of [-.045,.045])block(x,-.110,0,.010,.069,.011,brass,.002);
  });
  part(lantern,'Lamp glass',({rings})=>{
    rings([[-.142,.042,.042,milk],[-.111,.051,.051,milk],[-.080,.042,.042,milk]],8);
  },lampCore);

  let gait=0,lastTime=NaN,land=0,wasAir=false,oldPhase=-1;
  function pose({time=0,vx=0,vy=0,ground=true,phase=0,face=1,win=false}={}) {
    const dt=Number.isFinite(lastTime)?clamp(time-lastTime,0,.085):0;
    const sign=face<0?-1:1;
    if(time<lastTime){gait=0;land=0;wasAir=false}
    lastTime=time;
    const stride=win?0:clamp(Math.abs(vx)/3.55,0,1);
    const running=ground?stride:0;
    if(ground&&wasAir)land=1;
    wasAir=!ground;
    land=Math.max(0,land-dt*6.5);
    if(running>0)gait=(gait+dt*(6.8+running*8.3))%tau;
    const step=sin(gait),swing=cos(gait),breath=sin(time*2.85),beat=sin(time*7.2);
    const ascent=clamp(vy*.23,-1,1),tuck=ground?0:1-Math.abs(ascent);
    const hip=ground?.321+.0028*breath-.039*running+.014*running*Math.abs(swing)-.034*land
                   -(win?.012*(1-beat):0):.310;
    // Reflect the entire local rig, never the root supplied to the level.
    turn.scale.set(sign*.946,1,.968);
    turn.rotation.y=sign*(win?.12:.78+.245*running+.05*(stride-running));
    body.position.set(0,hip,0);
    body.rotation.set(.026+.113*running+(ground?0:.062-.102*ascent)+.095*land,
                      -.065*running*step,.017*breath+.035*step*running+(win?.05*beat:0));
    head.position.y=.598+.004*breath+.005*running*Math.abs(swing);
    head.rotation.set(-.121-.045*running+.013*breath-(win?.09:0),
                      -.224-.19*running+.035*sin(time*1.85)-.025*running*step,win?.065*beat:-.017*step*running);
    const blink=Math.abs((time+.63)%4.3-2.15);
    eyes.scale.y=clamp((blink-.017)*18,.08,1);
    const wind=clamp(.16+.82*stride+(ground?0:.22),0,1);
    scarf.rotation.set(-.72+.79*wind+.10*sin(time*5+wind*2),.17,-.16);
    fringe.rotation.set(.35*wind-.23+.20*sin(time*(5+4*stride)-.4),.032,.08);
    bag.rotation.set(.064+.052*step*running,-.86,-.10+.10*running*swing);
    if(phase!==oldPhase){lampCore.color.setHex(phase===1?0x75f9ff:0xfff593);oldPhase=phase}

    function move(limb) {
      const {side,thigh,knee,ankle,shoulder,elbow}=limb;
      const lead=-side,forward=lead*step*running;
      const lift=Math.max(0,lead*swing)*running;
      const airZ=side*(.080+.037*tuck+.015*ascent);
      const airLift=.034+.033*tuck+.019*ascent+(side<0?.017:.002);
      const footZ=ground?(.144*forward+.012*lead*(1-running)):airZ;
      const footPitch=ground?.11*lift:(side<0?.22:-.053)+.038*ascent;
      const footY=.074+(ground?.101*lift:airLift);
      const drop=hip-footY;
      const len=clamp(Math.hypot(footZ,drop),.005,.257999);
      const a=.131,b=.127;
      const upper=-Math.atan2(footZ,drop)-Math.acos(clamp((a*a+len*len-b*b)/(2*a*len),-1,1));
      const lower=Math.acos(clamp((len*len-a*a-b*b)/(2*a*b),-1,1));
      thigh.position.x=side*(.088-.019*running);
      thigh.position.y=hip;
      thigh.rotation.x=upper;
      knee.rotation.x=lower;
      ankle.rotation.x=footPitch-upper-lower;
      const lit=side>0;
      let reach=lit?-.39:.31,spread=lit?.147:.32,bend=lit?-.82:-.39;
      if(win){
        reach=lit?-.28:-.22;spread=lit?2.54:2.48+.23*beat;bend=lit?-.36:-.41;
      }else if(ground){
        reach+=forward*(lit?.41:.70)+.037*breath;
        spread+=.105*running;
        bend-=.25*running;
      }else{
        reach=lit?-.88-.36*tuck:.62+.27*ascent;
        spread=lit?.40:.83+.16*tuck;
        bend=lit?-.70:-.43;
      }
      shoulder.rotation.set(reach,0,side*spread,'ZXY');elbow.rotation.x=bend;
    }
    move(near);move(far);
    lantern.quaternion.copy(body.quaternion).multiply(far.shoulder.quaternion)
           .multiply(far.elbow.quaternion).invert();
    lantern.rotateX(.017*breath+.21*step*running+(ground?0:.15*ascent));
  }
  pose();
  return {root,pose};
}
