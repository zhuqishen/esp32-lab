/* Procedural top-side models for the ESP32 Lab reference boards. */
(() => {
  'use strict';
  // One board unit is one 2.54 mm header pitch. All drawing callbacks work in local units.
  const tau=Math.PI*2, mask='#17202c', silk='#edf1e8', gold='#dcad58', steel='#a2a39f';
  const repeat=(n,f)=>{for(let i=0;i<n;i++)f(i)};
  function rand(seed){
    let t=seed>>>0;
    return ()=>((t=(Math.imul(t,1664525)+1013904223)>>>0)/4294967296);
  }
  function gradient(c,x,y,u,v,colors){
    const g=c.createLinearGradient(x,y,u,v);
    colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));
    return g;
  }
  function round(c,x,y,w,h,r){
    r=Math.min(w/2,h/2,r||0);
    c.beginPath();
    c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);
    c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();
  }
  function plate(c,x,y,w,h,fill,r=0,line=null,thick=.035){
    if(w<=0||h<=0)return;
    if(!r&&!line){c.fillStyle=fill;c.fillRect(x,y,w,h);return}
    round(c,x,y,w,h,r);
    if(fill){c.fillStyle=fill;c.fill()}
    if(line){c.lineWidth=thick;c.strokeStyle=line;c.stroke()}
  }
  function stroke(c,color,thick,...a){
    c.strokeStyle=color;c.lineWidth=thick;c.beginPath();c.moveTo(a[0],a[1]);
    for(let i=2;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);
    c.stroke();
  }
  function dot(c,x,y,r,color){
    c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=color;c.fill();
  }
  function label(c,s,x,y,size,col=silk,max=30,align='center',angle=0,face='Arial, sans-serif',weight=600){
    c.save();c.translate(x,y);if(angle)c.rotate(angle);
    // A nominal font size keeps sub-unit engraving legible even on low-DPI canvases.
    c.scale(size/100,size/100);c.textAlign=align;c.textBaseline='middle';
    c.font=`${weight} 100px ${face}`;c.fillStyle=col;c.fillText(s,0,0,max*100/size);
    c.restore();
  }
  function mark(c,x,y,size,col){
    c.save();c.translate(x,y);c.scale(size,size);
    c.strokeStyle=col;c.lineCap='round';c.lineWidth=.081;
    c.beginPath();c.arc(0,0,.455,0,tau);c.stroke();
    for(const r of [.205,.394,.576]){
      c.beginPath();c.arc(-.233,.226,r,-1.73,-.045);c.stroke();
    }
    dot(c,-.233,.226,.066,col);c.restore();
  }
  const silver=['#717d89','#d4dce0','#a3aeb5','#f1f2ed','#c5cdd1','#9caaaf','#818f97','#d0d9db','#a9b3b6'];
  const capMetal=['#88969e','#bfcbcc','#e4e8e4','#d6dbd8','#b4bebe','#c9d0d0','#eff1e9','#a8b4b8'];
  const solder=['#767e87','#d2d4d1','#f0f0df','#929c9d','#c9cbc6'];
  function metal(c,w,h,colors=silver,r=.1){
    plate(c,0,0,w,h,gradient(c,0,0,w,h*.17,colors),r);
    const dice=rand(Math.round(w*1851+h*1113));
    const n=Math.min(2500,Math.ceil(w*h*22));
    repeat(n,()=>{
      const x=dice()*w,y=dice()*h;
      plate(c,x,y,.006+dice()*.012,.02+dice()*.87,dice()>.5?'#fffdf533':'#243b471d');
    });
    plate(c,.035,.035,w-.07,h-.07,null,r,'#ffffffa8',.046);
    plate(c,.09,.09,w-.18,h-.18,null,r,'#22283142',.024);
    stroke(c,'#ffffff95',.03,.18,.09,w-.22,.09);
  }
  function pad(c,x,y,w,h){
    plate(c,x,y,w,h,gradient(c,x,y,x+w*.1,y+h,solder),.036,'#c2c1ad',.014);
  }
  function drill(c,x,y,r=.1){
    dot(c,x,y,r,'#657075');dot(c,x,y,r*.70,'#070e15');
  }
  function mounting(c,x,y,r=.79){
    dot(c,x,y,r+.065,'#040a10');dot(c,x,y,r,gradient(c,x-r,y-r,x+r,y+r,['#c69851','#ffeca8','#a87432','#ebc66c']));
    dot(c,x,y,r*.70,'#73716e');dot(c,x+.026,y+.045,r*.61,'#080e15');
    c.beginPath();c.arc(x,y,r*.72,.28,2.78);c.strokeStyle='#fff6ca';c.lineWidth=.038;c.stroke();
  }
  function matrix(c,x,y,size,ink){
    // Decorative factory dot pattern, deliberately not an encoded product identifier.
    const dice=rand(31415),step=size/16;
    repeat(16,i=>repeat(16,j=>{
      if(i===0||j===15||(j===0&&i%2===0)||(i===15&&j%2===1)||dice()>.55)
        plate(c,x+i*step,y+j*step,step*.96,step*.96,ink);
    }));
  }
  function turn(c,w,h,angle,paint){
    c.save();
    if(angle===1){c.translate(w,0);c.rotate(Math.PI/2)}
    else if(angle===-1){c.translate(0,h);c.rotate(-Math.PI/2)}
    paint(c,angle?h:w,angle?w:h);
    c.restore();
  }
  function shield(c,w,h,model){
    const ink='#525b5d',faint='#656965';
    metal(c,w,h,capMetal,.13);
    const f=Math.min(w/6.6,h/6.35);
    const s=Math.min(h*.30,w*.31);
    mark(c,w*.192,h*.135,.65*f,ink);
    label(c,'ESPRESSIF',w*.57,h*.144,.57*f,ink,w*.61,'center',0,'Arial, sans-serif',700);
    label(c,model,w*.5,h*.288,.46*f,'#444c50',w*.90,'center',0,'Arial, sans-serif',600);
    label(c,'CE',w*.205,h*.495,1.03*f,faint,w*.25,'center',0,'Arial, sans-serif',500);
    label(c,'RF',w*.425,h*.49,.28*f,faint,.8*f);
    plate(c,w*.36,h*.438,w*.13,h*.096,null,.1*f,faint,.022*f);
    matrix(c,w-s-.32*f,h-s-.35*f,s,ink);
    label(c,'ESPRESSIF SYSTEMS',.38*f,h*.695,.23*f,ink,w*.52,'left');
    label(c,'RF MODULE',.38*f,h*.77,.22*f,ink,w*.50,'left');
    label(c,'•  PCB ANT',.38*f,h*.877,.26*f,ink,w*.51,'left');
    dot(c,.22*f,h-.22*f,.062*f,'#62676a');
  }
  function antenna(c,w,h){
    plate(c,0,0,w,h,gradient(c,0,0,w,h,['#10141a','#252e32','#151f23']));
    const pitch=(w-.95)/7;
    const path=[.39,h];
    for(let i=0;i<=7;i++){
      const y=i%2?h*.70:h*.19;
      path.push(.39+i*pitch,y);
      if(i<7)path.push(.39+(i+1)*pitch,y);
    }
    path.push(w-.56,h);
    c.lineJoin='miter';
    stroke(c,'#080e14',.22,...path);
    stroke(c,'#817552',.148,...path);
    stroke(c,'#a3956a',.037,...path);
    stroke(c,'#9c8960',.098,w-.56,h*.48,w-.18,h*.48,w-.18,h);
    [w-.56,w-.18].forEach(x=>dot(c,x,h-.095,.065,gold));
  }
  function substrate(c,w,h,pins,dual,baseShadows,imprints){
    const dice=rand(Math.round(w*h*341));
    const shade=gradient(c,0,0,w,h,['#2a3d42','#16262b','#0b171e','#19292d','#111b20']);
    plate(c,0,0,w,h,shade,.25);
    c.lineJoin='round';
    // A fine satin mask, with the copper fan-out just visible below the lacquer.
    repeat(Math.round(w*h*11),()=>{
      plate(c,dice()*w,dice()*h,.015+dice()*.04,.016+dice()*.027,dice()>.5?'#a2a89f19':'#0000001f');
    });
    function trace(points){
      stroke(c,'#070d1570',.124,...points);
      stroke(c,'#53667559',.052,...points);
    }
    for(const pin of pins){
      const {x,y}=pin;
      if(dual){
        const dy=3.6+dice()*3.1,dx=(x<w/3?1:-1)*(.7+dice()*3.6);
        trace([x,y,x,dy,x+dx,dy+Math.abs(dx),x+dx,h*.58]);
      }else{
        const dir=x<w/2?1:-1,shift=dir*(1.6+dice()*1.6);
        const mid=x+shift,delta=1.2*(dice()-.5);
        trace([x,y,mid,y,mid+dir*Math.abs(delta),y+delta,w/2,y+delta]);
      }
    }
    repeat(dual?27:9,i=>{
      const x0=dual?.75+dice()*(w-6):1.7+dice()*(w-5);
      const y0=dual?3.8+dice()*(h-10):2+dice()*(h-7);
      const a=dual?2.5:1.15;
      const count=dual?5:i%2+2;
      repeat(count,j=>{
        const x=x0+j*.16,y=y0+j*.16;
        trace([x,y0,x,y0+a,x+a,y0+2*a,x+a,y+2.8*a]);
        if(j===count-1)drill(c,x+a,y+2.8*a,.083);
      });
    });
    repeat(dual?200:52,()=>{
      const x=1.9+dice()*(w-3.8),y=(dual?3.8:.6)+dice()*(h-(dual?5:1));
      drill(c,x,y,.064);
    });
    for(const [x,y,bw,bh] of baseShadows){
      for(const [gap,col] of [[.14,'#06080e33'],[.083,'#03061066'],[.035,'#010307aa']]){
        plate(c,x-gap+.03,y-gap+.05,bw+2*gap,bh+2*gap,col,gap+.025);
      }
    }
    for(const ink of imprints)ink(c);
    if(dual){
      plate(c,2.42,.15,20.15,2.2,null,.1,'#bbc6c8',.044);
      for(const {x,p} of pins){
        const val=p[1],wide=val.length>3;
        label(c,val,x,p[0]%2?3.16:2.65,wide?.31:.39,silk,.91);
      }
      label(c,pins[0]?.h||'',2,2.77,.4,silk,.95);
    }else{
      const end=Math.max(...pins.map(p=>p.y))+.47;
      for(const x of [.09,w-1.01]){
        plate(c,x,.075,.92,end-.1,null,.14,'#bdc8c4b5',.032);
      }
      for(const {x,y,p} of pins){
        const l=x<w/2,v=String(p[1]),off=l?1.345:w-1.345;
        plate(c,off-.275,y-.43,.55,.86,'#1018229c',.055);
        label(c,v,off,y,v.length>2?.34:.39,silk,v.length>2?.83:.62,'center',v.length>2?-Math.PI/2:0,'Arial, sans-serif',700);
      }
      plate(c,.066,.065,.91,.91,null,.09,'#f7f5e2',.07);
    }
    plate(c,.048,.048,w-.096,h-.096,null,.21,'#b2d5cb62',.046);
    stroke(c,'#d1fff69a',.024,.32,.05,w-.32,.05);
  }
  window.boardParts = function boardParts(k,layout,add){
  const {w:W,h:H,pins,dual}=layout,m=W/2;
  const parts=[],shadows=[],ink=[];
  const counts=Object.create(null),ports=new Map();
  function identify(kind,name=''){
    const index=counts[kind]=(counts[kind]||0)+1;
    return {kind,name,index,id:kind+'-'+index};
  }
  // One closure per physical part keeps its layers associated after depth sorting.
  function component(kind,name){
    const item=identify(kind,name);
    return (x,y,z,w,h,d,fill,edge,r=0,paint)=>{
      parts.push({x,y,z,w,h,d,fill,edge,r,paint,item});
      if(kind==='socket')ports.set(item,Math.min(x,ports.get(item)??Infinity));
      if(z<=.04)shadows.push([x,y,w,h]);
    };
  }
  const silkText=(s,x,y,size=.34,max=4,angle=0,col=silk)=>ink.push(c=>label(c,s,x,y,size,col,max,'center',angle));
  function surround(x,y,w,h,gap=.095){
    ink.push(c=>plate(c,x-gap,y-gap,w+gap*2,h+gap*2,null,.065,'#dce4debd',.032));
  }
  function radio(name,x,y,w,h,ext,dir=0){
    const x0=dir===1?x+w:dir===-1?x-ext:x, y0=dir?y:y-ext;
    const radiator=component('antenna',name),box=component('radio',name);
    radiator(x0,y0,0,dir?ext:w,dir?h:ext,.36,'#141b22','#232a31',.072,
      (c,w,h)=>turn(c,w,h,dir,antenna));
    box(x,y,0,w,h,.36,'#19232a','#433c30',.055,(c,w,h)=>turn(c,w,h,dir,(c,w,h)=>{
      plate(c,0,0,w,h,gradient(c,0,0,w,h,['#1c2425','#0c1518','#20292f']));
      const n=Math.round(h/.50),b=Math.round(w/.49)-2;
      repeat(n,i=>[0,w-.28].forEach((x,side)=>{
        const y=(i+.5)*h/n;
        plate(c,x,y-.143,.28,.286,gold,.028);
        plate(c,x+.025,y-.115,.22,.23,'#f3e1af',.028);
        dot(c,side?w:0,y,.087,'#766246');
      }));
      repeat(b,i=>plate(c,(i+1)*w/(b+1)-.13,h-.31,.26,.31,gold,.028));
      plate(c,.25,.05,w-.5,h-.37,null,.06,'#ecc675',.038);
      // The shield conceals a module-specific layout. Leave it intentionally abstract.
      if(layout.explore){
        c.save();c.beginPath();c.rect(.42,.26,w-.84,h-.79);c.clip();
        for(let i=-h;i<w;i+=.32)stroke(c,'#95d4c61b',.027,i,0,i+h,h);
        const fs=Math.min(w*.085,.53);
        plate(c,.58,h*.43,w-1.16,fs*1.7,'#13252a',.13);
        label(c,'内部省略',w/2,h*.43+fs*.85,fs,'#a7c5c0',w-1.5);
        c.restore();
      }
    }));
    const pw=dir?h:w,ph=dir?w:h;
    const left=dir===1?.35:dir===-1?.12:.32;
    const top=dir?.32:.12;
    const lid=layout.explore?component('shield',name):box;
    lid(x+left,y+top,.36,dir?ph-.47:pw-.64,dir?pw-.64:ph-.47,.78,'#cfd2ca','#858a87',.142,
      (c,w,h)=>turn(c,w,h,dir,(c,w,h)=>shield(c,w,h,name)));
  }
  function passive(x,y,kind='R',vertical=false,scale=1){
    const box=component(kind,kind==='R'&&scale>1.04?'103':'');
    const l=.62*scale,b=.31*scale,w=vertical?b:l,h=vertical?l:b;
    const ceramic=kind==='C',color=ceramic?'#b49b74':kind==='L'?'#787675':'#24262a';
    box(x-w/2,y-h/2,0,w,h,(ceramic?.275:.19)*scale,color,'#4e5052',.038,
      (c,w,h)=>turn(c,w,h,vertical?1:0,(c,w,h)=>{
        plate(c,0,0,w,h,gradient(c,0,0,0,h,['#d3d3c5',color,color,'#343841']),.028);
        pad(c,0,0,w*.19,h);pad(c,w*.81,0,w*.19,h);
        if(kind==='R'&&scale>1.04)label(c,'103',w/2,h*.52,h*.54,'#d4d5ce',w*.52);
      }));
  }
  function bank(x,y,n,vertical=true,scale=1,kind='CRRC'){
    const gap=.47*scale,dx=vertical?0:gap,dy=vertical?gap:0;
    repeat(n,i=>passive(x+dx*i,y+dy*i,kind[i%kind.length],!vertical,scale));
    surround(x-(vertical?.36:.2)*scale,y-(vertical?.2:.36)*scale,
      (vertical?.72*scale:n*gap-.07*scale),(vertical?n*gap-.07*scale:.72*scale),.035);
  }
  function powerPart(x,y,w,h,kind,name){
    const box=component(kind,name);
    surround(x-w/2,y-h/2,w,h);
    box(x-w/2,y-h/2,0,w,h,kind==='C'?.33:.50,kind==='C'?'#af9271':'#656664','#59554a',.086,
      (c,w,h)=>turn(c,w,h,h>w?1:0,(c,w,h)=>{
        const colors=kind==='C'?['#836a54','#c4a67a','#aa8b65','#755e4b']:['#83837d','#515353','#424345'];
        plate(c,0,0,w,h,gradient(c,0,0,0,h,colors),.075);
        if(kind==='C'){
          pad(c,0,0,w*.16,h);
          pad(c,w*.84,0,w*.16,h);
        }else{
          plate(c,.07,.07,w-.14,h-.14,null,.06,'#a2a29e',.038);
          label(c,'2R2',w*.5,h*.48,.28,'#dfdfd7',w*.74);
        }
      }));
  }
  function chip(x,y,w,h,marking='',pins=7,twoside=false){
    const box=component('chip',marking);
    const a=x-w/2,b=y-h/2;
    box(a-.145,b-.145,0,w+.29,h+.29,.076,'#1c242c','#5b5f61',.055,(c,cw,ch)=>{
      const dx=w/pins,dy=h/pins;
      repeat(pins,j=>{
        if(!twoside)for(const v of [0,ch-.27])pad(c,.145+(j+.25)*dx,v,dx*.5,.27);
        for(const u of [0,cw-.28])pad(c,u,.145+(j+.24)*dy,.28,dy*.52);
      });
    });
    const height=Math.min(.54,.26+w*.05);
    box(a,b,.076,w,h,height,'#212326','#101318',.058,(c,w,h)=>{
      plate(c,0,0,w,h,gradient(c,0,0,w,h,['#4e5052','#303339','#1c2025','#2b2e33']),.06,'#51575a',.05);
      plate(c,.052,.052,w-.104,h-.104,null,.045,'#111820',.032);
      dot(c,.17,.17,Math.min(.09,w*.058),'#969797');
      if(marking==='ESP32-P4')mark(c,w*.5,h*.32,Math.min(.95,w*.22),'#908e78');
      label(c,marking,w*.50,h*(w>3?.593:.51),Math.min(.47,w*.136),'#babcb8',w*.88);
      if(w>=1.75)label(c,'• • • •',w*.5,h*.785,.16,'#989a9a',w*.56);
    });
  }
  function regulator(x,y,scale=1){
    const box=component('regulator',k==='c5'?'SY8088AAC':'3.3');
    if(k==='c5'){
      // C5 uses a five-lead buck converter beside L1, not the larger LDO package.
      surround(x-.52,y-.69,1.04,1.38);
      box(x-.52,y-.69,0,1.04,1.38,.12,mask,'#47484a',.05,c=>{
        repeat(3,i=>pad(c,.044,.1+i*.46,.34,.25));
        repeat(2,i=>pad(c,.66,.1+i*.92,.34,.25));
      });
      box(x-.31,y-.61,.12,.62,1.22,.34,'#262a2f','#171a1f',.045,
        (c,w,h)=>label(c,'U2',w*.50,h*.50,.26,'#cecfca',.89,'center',Math.PI/2));
      return;
    }
    const w=2.61*scale,h=2.09*scale;
    surround(x-w/2,y-h/2,w,h);
    box(x-w/2,y-h/2,0,w,h,.12,'#1e2831','#37363a',.05,(c,w,h)=>{
      repeat(3,i=>pad(c,.02*scale,h*(.087+i*.32),w*.42,h*.20));
      pad(c,w*.62,h*.105,w*.38,h*.79);
      plate(c,w*.79,h*.155,w*.15,h*.69,null,.025,'#a7a6a3',.032);
    });
    box(x-w*.18,y-h*.50,.12,w*.49,h,.47,'#25272d','#191b20',.056,(c,w,h)=>{
      plate(c,.04,.04,w-.08,h-.08,null,.018,'#44494e',.029);
      label(c,'3.3',w*.53,h*.49,.33*scale,'#a3a8a8',h*.67,'center',Math.PI/2);
    });
  }
  function rgb(x,y,size=1.31){
    const box=component('rgb','RGB');
    const r=size/2;
    surround(x-r,y-r,size,size);
    box(x-r,y-r,0,size,size,.45,'#ece8d7','#aca28b',.092,(c,w,h)=>{
      const r=w/2;
      plate(c,.055,.055,w-.11,h-.11,null,.04,'#bfbeb1',.04);
      dot(c,r,r,r*.74,gradient(c,r*.4,r*.4,w*.8,w*.8,['#706f64','#d7cdb4','#fffce1']));
      dot(c,r,r,r*.59,'#f6edcf');
      for(const [x,y,col] of [[.405,.425,'#e97160'],[.58,.43,'#75b690'],[.49,.61,'#6f9cca']])
        plate(c,x*w-.078,y*w-.07,.156,.14,col,.023);
      dot(c,r*.74,r*.63,r*.14,'#fffef5bf');
      stroke(c,'#968f7b',.05,.04,h-.21,.21,h-.04);
    });
  }
  function led(x,y,col='#fa6348'){
    const box=component('led',['c2','c3','esp32','p4'].includes(k)?'5V':'3V3');
    const w=.39,h=.74;
    surround(x-w/2,y-h/2,w,h,.06);
    box(x-w/2,y-h/2,0,w,h,.22,'#d6d0ac','#a5a089',.033,(c,w,h)=>{
      pad(c,0,0,w,h*.19);pad(c,0,h*.81,w,h*.19);
      plate(c,.051,h*.23,w-.102,h*.54,col,.034);
      plate(c,.096,h*.29,w*.13,h*.32,'#fff0cc',.02);
    });
  }
  function button(x,y,caption,rotation=0,captionOnSide=false){
    const box=component('button',caption);
    const w=rotation?1.22:1.7,h=rotation?1.7:1.22;
    ink.push(c=>{
      for(const u of [-1,1])for(const v of [-1,1])pad(c,x+u*(w*.47)-.16,y+v*(h*.37)-.15,.32,.30);
    });
    surround(x-w/2,y-h/2,w,h,.05);
    box(x-w/2,y-h/2,0,w,h,.30,'#191e23','#131820',.12,(c,w,h)=>{
      plate(c,.045,.045,w-.09,h-.09,gradient(c,0,0,w,h,silver),.12);
      for(const u of [.15,w-.15])for(const v of [.15,h-.15])dot(c,u,v,.067,'#343536');
      dot(c,w*.5,h*.5,.52,'#1f2427');
    });
    box(x-.406,y-.406,.30,.812,.812,.35,'#151821','#14161b',.406,(c,w,h)=>{
      dot(c,w*.5,h*.5,.39,gradient(c,0,0,w,h,['#6f7275','#393c41','#15171b']));
      dot(c,w*.5,h*.5,.316,'#25282d');
      c.beginPath();c.arc(w*.50,h*.50,.349,3.34,4.8);c.strokeStyle='#9fa6a7';c.lineWidth=.028;c.stroke();
    });
    if(captionOnSide)silkText(caption,x+2.43,y,.52,2.2);
    else silkText(caption,x,y-h*.5-.322,.355,1.91);
  }
  function socket(x,front,kind='C',width=0){
    const box=component('socket',kind);
    const micro=kind==='B',host=kind==='A';
    const w=width||(micro?3.00:host?5.45:3.56),h=micro?2.18:host?5.55:2.65;
    const z=micro?.85:host?2.45:1.17;
    const l=x-w*.5,t=front-h;
    ink.push(c=>{
      const n=micro?5:host?4:12;
      repeat(n,i=>pad(c,x-w*.31+i*w*.62/n,t-.32,w*.37/n,.49));
      for(const a of [l-.10,l+w-.12])for(const b of [t+.14,t+h-.88])pad(c,a,b,.22,.48);
    });
    box(l,t,0,w,h,.115,'#b0b6b7','#b3b6b6',.12);
    box(l+.08,t+.05,.115,w-.16,h-.08,z-.28,'#11141a','#11141a',.09);
    box(l+w*.115,t+.25,.22,w*.77,h-.24,z*.28,host?'#222527':'#595b5f',host?'#212529':'#6c716e',.035);
    box(l,t,z-.165,w,h,.165,'#c6cecc','#c5cdd0',.13,(c,w,h)=>{
      metal(c,w,h,silver,.12);
      const f=host?1.5:1;
      for(const a of [.177,.823]){
        const hole=w*a;
        plate(c,hole-.21*f,.30*f,.42*f,.29*f,'#42474b',.049,'#fefff5',.035);
        plate(c,hole-.14*f,.32*f,.27*f,.16*f,'#111921',.024);
        if(!micro)plate(c,hole-.11*f,.304*f,.22*f,.10*f,'#cfcfc9',.012);
        if(host){
          plate(c,hole-.33,2.63,.66,1.99,'#35383a',.23);
          plate(c,hole-.255,2.62,.51,1.69,'#c4c0ad',.13);
        }
      }
      plate(c,w*.443,h*.42,w*.114,.112,'#929795',.04,'#ffffffbc',.025);
      for(const a of [.105,w-.105])stroke(c,'#ffffffbc',.047,a,.23,a,h-.24);
      stroke(c,'#ffffffac',.072,.13,h-.145,w-.13,h-.145);
      stroke(c,'#515959',.049,.18,h-.078,w-.18,h-.078);
      if(micro)for(const a of [.43,w-.43])plate(c,a-.083,h*.586,.166,h*.268,'#6e7474',.042);
    });
  }
  function quartz(x,y,w,h,name){
    const box=component('quartz',name);
    surround(x-w/2,y-h/2,w,h);
    box(x-w/2,y-h/2,0,w,h,.33,steel,'#6f7171',.23,(c,w,h)=>{
      metal(c,w,h,solder,.21);plate(c,.115,.084,w-.23,h-.168,null,.14,'#6a6f73',.03);
    });
  }
  function powerJack(x,y,w,h){
    const box=component('speaker','SPK');
    box(x,y,0,w,h,1.20,'#ece8d7','#aaa692',.082,(c,w,h)=>{
      plate(c,.16,.19,w-.32,h-.38,'#b8ae95',.05,'#fffbee',.09);
      for(const v of [.33,.67])plate(c,w*.27,h*v-.13,w*.57,.26,gold,.04);
    });
  }
  function microphone(x,y){
    const box=component('microphone','MIC');
    box(x-1,y-.76,0,2,1.52,.22,'#353530','#2d2f2f',.18,(c,w,h)=>{
      [w*.1,w*.9].forEach(a=>[.22,.78].forEach(b=>dot(c,a,h*b,.105,gold)));
    });
    box(x-.78,y-.78,.22,1.56,1.56,.48,'#b4b4aa','#868a8b',.78,(c,w,h)=>{
      metal(c,w,h,capMetal,w/2);dot(c,w/2,h/2,.19,'#716e65');dot(c,w/2,h/2,.145,'#111015');
    });
  }
  function flex(x,y,description){
    const box=component('flex',description);
    const height=8.25;
    silkText(description,x+2.25,y+height/2,.52,7,-Math.PI/2);
    box(x,y,0,1.77,height,.66,'#242328','#161518',.056,(c,w,h)=>{
      plate(c,.16,.08,.23,h-.16,'#cbc7af',.06);
      repeat(15,i=>pad(c,.74,.41+i*.51,.95,.24));
    });
    box(x+.26,y+.06,.66,.72,height-.12,.18,'#e3e0cd','#aeab9f',.075);
  }
  function ethernet(x,y,w,h,side=false){
    const box=component('ethernet','RJ45');
    box(x,y,0,w,h,1.21,'#212224','#17191a',.075);
    box(x,y,1.21,w,h,3.07,'#c5c6b9','#8c918c',.11,(c,w,h)=>{
      metal(c,w,h,capMetal,.10);
      turn(c,w,h,side?-1:0,(c,w,h)=>{
        for(const dx of [.37,w-.62])plate(c,dx,h-.7,.25,.36,'#555d61',.035);
        stroke(c,'#747a7b',.055,.2,h-.19,w-.2,h-.19);
        stroke(c,'#fdfde6',.068,.2,h-.27,w-.2,h-.27);
        for(const y of [.22,1.31])for(const x of [.38,w-.8])plate(c,x,y,.42,.11,'#888d8d',.032);
      });
    });
  }
  function slider(x,y){
    const box=component('slider','OFF / ON');
    silkText('OFF',x-1.68,y-1.67,.52,1.55);
    silkText('ON',x+1.65,y-1.67,.52,1.35);
    surround(x-2.27,y-1.25,4.54,2.50);
    box(x-2.27,y-1.25,0,4.54,2.5,1.1,'#929190','#7e8082',.105,(c,w,h)=>{
      metal(c,w,h,silver,.08);plate(c,.27,.30,w-.54,h-.60,'#151820',.105);
    });
    box(x-.24,y-.85,1.10,1.99,1.70,.64,'#24282d','#151b20',.065,(c,w,h)=>{
      repeat(6,i=>stroke(c,'#68717a',.057,.23+i*.305,.15,.23+i*.305,h-.15));
    });
  }

  function jumper(x,y){
    const box=component('jumper','J5');
    const sideways=k==='s31',w=sideways?2.24:1.36,h=sideways?1.36:2.24;
    box(x-w/2,y-h/2,0,w,h,.88,'#15171d','#0f1016',.05,(c,w,h)=>turn(c,w,h,sideways?1:0,(c,w,h)=>{
      for(const d of [.27,w-.27]){
        plate(c,d-.079,.12,.158,h-.24,gold,.04);
        plate(c,d-.063,.16,.126,h-.32,'#f3cf8c',.04);
      }
      plate(c,.38,.37,.6,1.50,'#272933',.045,'#090c14',.05);
      pad(c,.54,.26,.29,.16);pad(c,.54,h-.42,.29,.16);
    }));
    surround(x-w/2,y-h/2,w,h);
  }
  function programmingHeader(x,y){
    const box=component('jumper','PROG_C6');
    box(x-.92,y-1.41,0,1.84,2.82,.88,'#171b21','#0c0f14',.09,(c,w,h)=>{
      repeat(6,i=>{
        const u=(i%2+.5)*w/2,v=(Math.floor(i/2)+.5)*h/3;
        plate(c,u-.435,v-.435,.87,.87,'#242831',.09,'#090c14',.042);
        plate(c,u-.17,v-.17,.34,.34,gold,.028);
        plate(c,u-.125,v-.125,.25,.25,'#ffebaf',.021);
      });
    });
    surround(x-.92,y-1.41,1.84,2.82);
  }
  function classic(){
    radio('ESP32-WROOM-32E',1.94,0,7.12,8.08,2.20);
    regulator(m-.09,10.36,1.08);
    bank(2.48,8.74,6,true,.97,'CRCCRR');
    bank(3.54,8.9,3,true,.87,'CRC');
    bank(7.61,8.84,5,true,1.03,'CCRC');
    bank(8.7,10.12,4,true,.88,'CCRR');
    silkText('U1',8.69,9.44,.31,.75);
    silkText('C4',3.48,10.61,.29,.75);
    chip(m,14.01,2.09,2.09,'CP2102N',7);
    bank(3.48,12.45,6,true,.87,'RCRC');
    bank(4.72,12.1,5,false,.82);
    chip(7.84,12.85,.98,.79,'',3,true);
    chip(7.84,14.27,.98,.79,'',3,true);
    bank(8.91,12.65,6,true,.81);
    bank(6.99,12.99,5,true,.62);
    led(2.27,13.62);
    silkText('PWR',2.27,12.83,.29,.94);
    silkText('U2',7.82,15.21,.30,.85);
    bank(3.65,15.97,4,false,.84);
    bank(6.12,15.97,4,false,.84);
    button(2.49,17.76,'EN',1);
    button(W-2.49,17.76,'BOOT',1);
    socket(m,H+.39,'B',3.07);
    for(const x of [3.48,7.52])bank(x,17.07,3,true,.73);
    silkText('ESP32',m,8.50,.37,2.48);
  }
  function supers(){
    const s2=k==='s2';
    radio(s2?'ESP32-S2-SOLO-2':'ESP32-S3-WROOM-1',1.76,0,6.48,s2?7.45:7.67,2.37);
    regulator(5.4,9.88,1.09);
    bank(2.32,8.46,7,true,.94,'CCCRR');
    bank(3.29,8.44,6,true,.94,'RCCC');
    bank(4.51,8.18,5,false,.84);
    bank(7.57,8.54,3,true,.92);
    led(7.62,10.38);
    silkText('3V3',7.62,11.11,.29,.9);
    rgb(2.65,12.93,1.41);
    silkText('RGB',2.65,11.84,.35,1.21);
    chip(4.89,12.62,1.21,.83,'',3,true);
    chip(7.04,12.62,1.21,.83,'',3,true);
    bank(4.3,13.95,9,false,.86,'RRRC');
    bank(2.51,15.51,5,true,1,'CCCR');
    bank(7.57,15.53,5,true,.87);
    chip(5.21,16.51,2.02,2.02,'CP2102N',7);
    bank(3.39,15.34,5,true,.81);
    silkText('U3',6.91,16.52,.33,.72,Math.PI/2);
    bank(4.58,18.34,4,false,.83);
    button(2.98,19.88,'BOOT');
    button(7.02,19.88,'RESET');
    bank(4.99,19.64,3,true,1.11,'CRC');
    chip(3.98,21.67,1.02,.46,'',3,true);
    chip(6.02,21.67,1.02,.46,'',3,true);
    socket(2.32,H+.46,'B');
    socket(W-2.32,H+.46,'B');
    silkText('UART',2.20,21.77,.35,1.53);
    silkText('USB',7.80,21.77,.35,1.53);
  }
  function mini(){
    radio(k==='c2'?'ESP8684-MINI-1':'ESP32-C3-MINI-1',2.43,0,5.14,4.36,2.07);
    regulator(4.77,6.50,.99);
    bank(2.44,5.63,5,true,.99,'CCCC');
    bank(6.77,7.88,4,false,.86);
    bank(2.38,8.58,5,true,.93);
    bank(3.24,8.64,5,true,.8);
    rgb(7.53,6.39,1.21);
    silkText('RGB',7.53,5.44,.33,1.18);
    chip(5,9.92,1.96,1.96,'CP2102N',7);
    chip(7.49,9.05,.88,.66,'',3,true);
    chip(7.49,10.26,.88,.66,'',3,true);
    bank(6.55,9.2,5,true,.69);
    bank(3.8,11.76,6,false,.97);
    led(2.42,11.54);
    silkText('5V',1.99,11.58,.25,.66,-Math.PI/2);
    bank(7.51,11.12,3,true,.85);
    button(2.47,13.97,'BOOT',1);
    button(W-2.47,13.97,'RST',1);
    socket(m,H+.43,'B',3.02);
    silkText('U2',4.82,5.03,.29,.84);
  }
  function wireless(){
    const h2=k==='h2',c5=k==='c5';
    if(h2){
      radio('ESP32-H2-MINI-1',2.74,0,5.52,4.53,2.17);
      quartz(3.56,5.61,1.72,.66,'32.768 kHz');
      silkText('32K',3.52,6.29,.30,1.25);
      bank(5.39,5.4,5,false,1.02);
      bank(8.32,4.69,4,true,.91);
      bank(2.15,2.46,4,true,.73);
    }else{
      const title={c5:'ESP32-C5-WROOM-1',c6:'ESP32-C6-WROOM-1',c61:'ESP32-C61-WROOM-1'}[k];
      radio(title,1.94,0,7.12,6.93,2.18);
    }
    const by=h2?-.15:0;
    if(c5){
      regulator(7.35,8.70);
      powerPart(5.87,8.70,1.17,1.16,'L','L1');
    }else regulator(6.45,8.66+by,.986);
    bank(4.62,7.89+by,5,true,.85,'CRCC');
    bank(8.50,7.62+by,2,true,.88,'CC');
    led(8.69,9.16+by);
    silkText('3V3',8.67,9.92,.27,.87);
    jumper(2.98,8.96+by);
    bank(2.28,10.65+by,4,false,.89);
    silkText('J5',2.12,7.45,.28,.72);
    bank(5.23,10.33+by,8,false,.79);
    const signal=2.81;
    rgb(signal,12.16,1.32);
    silkText('RGB',1.91,12.16,.28,1.25,-Math.PI/2);
    bank(4.49,11.10,5,true,.90);
    bank(5.38,11.24,5,true,.72,'CR');
    chip(7.05,11.98,1.93,1.93,'CP2102N',7);
    bank(8.85,10.86,6,true,.81,'RRCC');
    button(3.36,14.75,'RESET');
    button(7.64,14.75,'BOOT');
    bank(5.5,14,4,true,.99,'CRRC');
    bank(2.06,13.94,5,true,.72);
    bank(8.93,14.15,5,true,.72);
    chip(4.12,15.95,1.14,.46,'',3,true);
    chip(W-4.12,15.95,1.14,.46,'',3,true);
    socket(2.10,H+.46);
    socket(W-2.10,H+.46);
    silkText('UART',4.53,17.84,.42,1.87,-Math.PI/2);
    silkText('USB',6.49,17.84,.42,1.87,-Math.PI/2);
    bank(5.50,16.8,3,true,.87);
  }
  function displayBoard(){
    ink.push(c=>{
      [[1.21,1.35],[23.37,1.35],[1.21,19.86],[23.37,19.86]].forEach(([x,y])=>mounting(c,x,y,.87));
      mark(c,13.77,6.37,1.69,'#d9b472');
      for(let i=0;i<6;i++)dot(c,28.29+(i%2)*.46,12.86+i*.58,.177,gold);
      for(let i=0;i<3;i++)dot(c,7.67,18.91+i*.64,.145,gold);
      stroke(c,'#b6c1c5',.045,12.57,14.15,15.27,14.15,15.27,17.67,22.62,17.67);
    });
    flex(.38,3.74,'MIPI  DISPLAY');
    flex(2.29,11.92,'MIPI  CAMERA');
    chip(6.7,5.17,2.02,1.66,'FLASH',4,true);
    bank(4.19,4.55,4,true,.95);
    bank(6.88,7.70,9,false,.91);
    bank(6.88,8.62,9,false,.91);
    chip(9.33,12.72,3.83,3.83,'ESP32-P4',16);
    bank(6.55,11.04,9,true,.87);
    bank(11.95,11.25,9,true,.94);
    bank(7.32,15.45,6,false,1.04);
    bank(7.75,16.51,6,false,.98);
    quartz(12.71,8.54,1.68,.99,'32.768 kHz');
    quartz(12.82,11.20,.94,1.65,'40 MHz');
    bank(13.78,12.38,7,true,.85);
    chip(12.05,16.65,1.02,.95,'TLV62569',3,true);
    bank(13.4,16.78,3,false,.95);
    silkText('ESP32-P4',18.14,15.20,.87,6.65);
    silkText('Function_EV_Board',19.63,16.37,.62,9.13);
    silkText('V1.5.2',16.72,17.14,.49,4.11);
    button(17.24,7.22,'RST',1);
    button(17.24,11.28,'BOOT',1);
    silkText('MIC',20.13,5.53,.49,1.51);
    microphone(20.13,6.79);
    bank(19.31,9.17,4,true,1.02);
    powerJack(30.78,7.93,2.24,3.22);
    silkText('SPK',29.56,7.59,.48,1.64);
    chip(24.41,8.71,1.88,1.84,'ES8311',5);
    bank(23.42,7.28,6,false,.83);
    bank(22.70,8.42,5,true,.94);
    bank(26.19,8.07,6,true,.94);
    chip(25.57,11.58,1.31,1.20,'NS4150B',3,true);
    bank(23.58,11.5,3,true,1.04);
    bank(20.87,12.99,6,false,1.06);
    radio('ESP32-C6-MINI-1',27.1,.8,3.91,5.26,3.13,1);
    programmingHeader(25.68,1.66);
    silkText('PROG_C6',25.23,3.76,.39,2.94);
    chip(27.28,18.25,2.30,2.26,'IP101GRI',9);
    bank(25.31,17.32,7,true,.82);
    bank(26.28,16.51,6,false,.91);
    quartz(29.77,18.47,.96,1.47,'25 MHz');
    slider(12,21.63);
    led(15.38,22.5);
    silkText('5V',15.38,23.22,.32,.85);
    bank(16.3,21.46,7,false,1.20);
    bank(4.62,21.54,4,false,1.35);
    chip(6.39,19.78,1.05,.96,'TPS2051C',3,true);
    socket(3.38,H+.51,'A',5.01);
    socket(9.34,H+.32);
    socket(15.05,H+.32);
    socket(20.78,H+.32);
    silkText('USB  HOST',3.38,21.98,.36,3.37);
    silkText('DEVICE',9.34,24.45,.41,2.72);
    silkText('USB Serial/JTAG',15.05,24.15,.44,4.72);
    silkText('USB FS',20.78,24.15,.44,2.73);
    ethernet(25.50,20.87,6.62,7.64);
  }
  function coreBoard(){
    ink.push(c=>{
      [[1.32,1.36],[31.55,1.36],[1.32,26.55],[31.55,26.55]].forEach(([x,y])=>mounting(c,x,y,.95));
      mark(c,27.87,25.66,3.34,'#c69b5d');
      stroke(c,'#e9ebe1',.044,.31,11.62,9.93,11.62,11.93,9.62);
    });
    radio('ESP32-S31-WROOM-3',0,12.25,12.28,11.02,1.56,-1);
    silkText('ESP32-S31',19.66,5.56,.92,7.67);
    silkText('Function-Core Board',22.04,6.72,.81,12.61);
    silkText('V1.0',17.16,7.76,.64,3.92);
    button(10.52,4.97,'BOOT',0,true);
    button(10.52,7.66,'RST',0,true);
    powerJack(0,4.46,1.9,3.91);
    silkText('SPK',.87,3.87,.40,1.46);
    rgb(1.06,10.44,1.62);
    chip(4.62,9.60,1.84,1.82,'ES8311',5);
    microphone(7.67,9.74);
    bank(3.21,4.12,7,false,1.12);
    powerPart(5.32,5.51,2.01,.79,'C','C60');
    bank(3.14,6.81,6,false,.98);
    chip(7.38,6.61,1.39,1.29,'NS4150B',3,true);
    bank(2.78,8.21,7,true,.88);
    bank(9.34,9.37,5,true,.98);
    chip(22.22,13.94,4.12,7.40,'ML-G24P02S',12,true);
    bank(19.36,10.72,14,true,1.01);
    bank(16.04,11.15,5,false,.83);
    bank(13.04,12.73,4,false,.88);
    bank(13.83,14.05,5,false,.91);
    bank(17.38,13.11,6,true,.81);
    ethernet(26.26,8.58,8.13,9.26,true);
    powerPart(21.19,20.04,.81,2.14,'C','C19');
    powerPart(22.58,20.04,.81,2.14,'C','C20');
    // S31 front callout 4 is an upright USB-A host connector below RJ45.
    const host=component('socket','A');
    host(24.11,19.52,0,10.38,3.41,2.16,'#c0c0bb','#888d8c',.13,(c,w,h)=>{
      metal(c,w,h,silver,.14);
      plate(c,6.27,.73,3.71,1.31,'#555c61',.28);
      plate(c,6.54,.94,3.48,.89,'#ccccbe',.21);
    });
    chip(19.1,24.42,1.12,1.29,'LM66200',4,true);
    bank(13.58,18.49,7,true,.96);
    bank(17.74,18.52,5,true,.91);
    bank(18.79,22.25,7,false,1.04);
    bank(13.9,22.54,7,false,.91);
    chip(8.35,25.58,1.34,1.28,'TLV62569',3,true);
    bank(4.29,24.12,7,false,.98);
    bank(10.32,24.44,6,true,.93);
    jumper(4.46,26.20);
    powerPart(6.55,26.48,1.18,1.12,'L','L1');
    led(8.50,27.21);
    silkText('J5',4.46,25.04,.33,.67);
    socket(16.09,H+.52,'C',4.20);
    socket(22.62,H+.52,'C',4.20);
    silkText('USB-UART',13.17,25.72,.49,3.90,-Math.PI/2);
    silkText('USB-DBG',25.27,25.72,.49,3.85,-Math.PI/2);
  }
  if(k==='esp32')classic();
  else if(k==='s2'||k==='s3')supers();
  else if(k==='c2'||k==='c3')mini();
  else if(k==='p4')displayBoard();
  else if(k==='s31')coreBoard();
  else wireless();

  // Port numbers follow physical position, including the right-facing S31 connector.
  [...ports].sort((a,b)=>a[1]-b[1]).forEach(([item],i)=>{
    item.index=i+1;
    item.id='socket-'+item.index;
  });
  // The host rasterizes the PCB immediately, so collect footprints before sending it.
  add({x:0,y:0,z:-.55,w:W,h:H,d:.55,fill:mask,edge:'#4a4a3b',r:.25,item:identify('board'),
    paint:(c,w,h)=>substrate(c,w,h,pins,dual,shadows,ink)});
  parts.sort((a,b)=>(a.z+a.d)-(b.z+b.d)||a.y+a.h-b.y-b.h);
  parts.forEach(part=>add(part));
  };
})();
