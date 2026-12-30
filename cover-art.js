// ESP32 Lab · local SVG illustrations. Each instance owns its gradients, including duplicates on one page.
(() => {
  'use strict';
  const ink='#080f18', gold='#ffcc59', mint='#83ebd5', ice='#b1edff', blue='#56b7ff',
    lilac='#bfabff', pink='#ff8397', orange='#ff975d', paper='#f5f8f7';
  const many=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('');
  const attrs=(fill,stroke,width)=>' fill="'+fill+'"'+(stroke?' stroke="'+stroke+'" stroke-width="'+width+'"':'');
  const R=(x,y,w,h,r,f,s,t=1)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"${attrs(f,s,t)}/>`;
  const C=(x,y,r,f,s,t=1)=>`<circle cx="${x}" cy="${y}" r="${r}"${attrs(f,s,t)}/>`;
  const E=(x,y,a,b,f,s,t=1)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}"${attrs(f,s,t)}/>`;
  const P=(d,f,s,t=1)=>`<path d="${d}"${attrs(f,s,t)}/>`;
  const L=(d,s,t=2)=>P(d,'none',s,t);
  const T=(x,y,str,size,color=paper,weight=700)=>`<text x="${x}" y="${y}" fill="${color}" font-size="${size}" font-weight="${weight}" text-anchor="middle">${str}</text>`;
  const g=(tr,inside)=>`<g transform="${tr}">${inside}</g>`;
  const at=(x,y,inside,scale=1,angle=0)=>g(`translate(${x} ${y}) rotate(${angle}) scale(${scale})`,inside);
  const anim=(name,inside,delay=0)=>`<g class="ca-${name}" style="animation-delay:${delay}s">${inside}</g>`;
  const faint=(alpha,inside)=>`<g opacity="${alpha}">${inside}</g>`;
  const star=(x,y,s,c)=>at(x,y,P('M0-10Q1-1 8 0Q1 1 0 10Q-1 1-8 0Q-1-1 0-10Z',c),s);
  const arc=(x,y,color)=>many(3,i=>anim('signal',at(x,y,L('M12-12Q24 0 12 12',color,3/(1+i*.54)),1+i*.54),-.28*i));
  const bolt=(x,y)=>C(x,y,4,'#112137','#9bb1bd',.9)+C(x,y,2.5,'#728495')+L(`M${x-1.6} ${y+1.4}l3.2-2.8`,ink,1.3);
  const posts=(x,y,n,d=12,r=3.4)=>many(n,i=>C(x+i*d,y,r,'#f5bc69','#603e21',.5)+C(x+i*d,y,r*.61,'#111821')+C(x+i*d-.5,y-.75,r*.29,'#6f5538'));
  const wire=(d,c,t=4)=>L(d,ink,t+2.2)+L(d,c,t)+g('translate(0 -1)',L(d,'#ffffff4d',.8));
  const ladder=(x,y,n,col,step=8)=>many(n,i=>R(x+i*step,y,step*.65,3,1,col));
  const face=(x,y,r=4.5)=>C(x,y,r,'#a3b1c1','#273345',1)+C(x,y,r*.66,'#07131d');
  let serial=0;
  function asset(part){
    const base='clab'+(++serial)+'_',defs=[];
    const paint=(colors,mode=0)=>{
      const id=base+defs.length, tag=mode===2?'radialGradient':'linearGradient';
      const dir=['x2="0" y2="1"','x1="0" x2="1" y2=".28"',colors.at(-1).endsWith('00')?'cx=".5" cy=".5" r=".5"':'cx=".38" cy=".26" r=".82"','x2="1" y2="1"'][mode];
      const stops=colors.map((c,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${c.slice(0,7)}"${c.length===9?' stop-opacity="'+parseInt(c.slice(-2),16)/255+'"':''}/>`).join('');
      defs.push(`<${tag} id="${id}" ${dir}>${stops}</${tag}>`);
      return `url(#${id})`;
    };
    const satin=paint(['#596f84','#dce4e8','#8d9eaf','#e8f1f5','#8394ab'],1);
    const slate=paint(['#425065','#273447','#141e2d']);
    const glass=paint(['#192d40','#070f1b','#102133'],3);
    const ivory=paint(['#f3f6fc','#e0eaf2','#a2b5cb']);
    const brass=paint(['#bc7434','#ffde88','#ffbc5d','#be7835'],1);
    const shadow=(x,y,a,b)=>E(x,y,a,b,'#03060962')+E(x,y,a*.77,b*.64,'#03060958');
    const halo=(x,y,a,b,c)=>E(x,y,a,b,paint([c+'69',c+'20',c+'00'],2));
    const frame=(x,y,w,h,r,fill,border='#62748b',d=6)=>
      R(x,y+d,w,h,r,'#080d17','#060a10',1.4)+R(x,y,w,h,r,fill,border,1.1)+
      R(x+2,y+2,w-4,h-4,Math.max(2,r-1),'none','#ffffff22',.9);
    const chip=(x,y,w,h,label='')=>at(x,y,
      many(5,i=>R(-3,h*(.12+.175*i),w+6,h*.079,.7,satin))+
      R(0,1.3,w,h,2,ink)+R(0,0,w,h,2,'#1c2632','#536070',.75)+C(3.4,3.4,1.2,'#070e16')+
      (label?T(w/2,h*.59,label,Math.min(w*.19,7),'#adbdc9'):''));
    const board=(x,y,col=mint,scale=.85,angle=0)=>at(x,y,
      frame(0,0,62,104,5,'#12232e','#596777',4)+
      many(4,i=>L(`M${10+i*3} 77v${-8-i*3}l8-8h29`,'#2c495b',1))+
      g('translate(5 7) rotate(90)',posts(0,0,14,6.92,2.75))+
      g('translate(57 7) rotate(90)',posts(0,0,14,6.92,2.75))+
      R(12,-5,38,59,1.8,'#0a1720','#627585')+L('M15-2v10h5v-9h5v9h5v-9h5v9h5v-9h6v9',brass,1.7)+
      R(13,11,36,40,2,satin,'#486073')+R(15,13,32,36,1,'none','#e0e8ef')+T(31,29,'ESP32',7.6,'#263644')+
      ladder(18,39,6,'#485967',4.7)+chip(22,65,18,16)+
      many(2,i=>R(12+i*30,89,9,9,1,satin)+C(16.5+i*30,93.5,3,ink))+
      R(22,90,18,17,2,satin)+R(24,102,14,3,1,ink)+
      R(42,59,7,7,1.4,'#ece9e1')+anim('blink',halo(45,62,21,21,col)+C(45.5,62.5,3.2,col))+
      many(4,i=>R(12,59+i*5,7,2.9,.4,satin)+R(14,59+i*5,3,2.9,0,'#aa8564')),scale,angle);
    const screen=(content,pcb='#205689')=>
      frame(0,0,184,131,7,pcb,'#5b829d',5)+
      face(9,10)+face(175,10)+face(9,122)+face(175,122)+
      posts(67,8,4,16.5,4.5)+['GND','VCC','SCL','SDA'].map((s,i)=>T(67+16.5*i,19,s,5.7)).join('')+
      R(65,112,54,18,1,'#ce702a')+many(15,i=>R(69+i*3.2,117,1.3,11,0,'#f3b65a'))+
      R(5,23,174,92,4,ink,'#546779',1.2)+R(12,28,160,80,1,glass)+
      at(12,28,content)+P('M8 26H84L59 44H8Z','#ffffff07')+L('M18 111h148','#344352',1.1);
    const phone=(x,y,content,s=1,angle=0)=>at(x,y,
      frame(0,0,81,139,15,slate,'#7e90a4',3)+R(3.5,3.5,74,132,11,glass,'#070e18')+
      R(30,8,21,5,3,'#03080f')+C(46,10.5,1.25,'#4b708e')+R(25,128,31,2.7,1.35,'#afc2d5')+content,s,angle);
    const keycap=(x,y,color,detail='',s=1,angle=0)=>at(x,y,
      frame(0,0,72,65,8,'#25344a','#5c6a76',5)+R(3,2,66,60,7,satin)+
      bolt(10,10)+bolt(62,10)+bolt(10,54)+bolt(62,54)+
      E(36,33,24,23,ink,'#f8feff',1.2)+
      anim('tap',E(36,34,21,19,color)+E(36,34,21,19,'#0a122e65')+E(36,27,21,19,color)+
        E(36,26,19,17,paint(['#ffffff6b','#ffffff03','#09132b29']))+detail),s,angle);
    const dial=(x,y,r,mark=gold)=>at(x,y,
      E(0,8,47,45,'#09111c')+C(0,0,46,satin,'#0a141c',2)+
      many(36,i=>g('rotate('+(10*i)+')',R(-1.8,-45,3.6,8,1,'#233041')))+
      C(0,0,39.4,slate,'#070f1e',2)+C(0,0,35,'none','#8093a6',1.1)+
      many(11,i=>C(0,0,6+2.3*i,'none','#8695a22e',.85))+
      anim('dial',R(-3,-34,6,16,3,mark)+C(0,-31,1.4,'#fff9b7')),r/47);
    const piezo=(x,y,r)=>at(x,y,C(0,3,41,'#795022')+C(0,0,41,brass,'#ffd796',1.5)+
      C(0,0,30,ivory,'#e6dfc6',2)+C(0,0,24,'none','#b0ac9a',1)+C(-11,-8,6,satin)+C(21,-26,5,satin)+
      wire('M-11-8Q-10-31-32-44','#e85d53',3)+wire('M21-26Q8-46-15-49','#344451',3),r/41);
    const module=(id,x,y,scale=1,angle=0)=>{
      let n={tof:7,mpu:8,encoder:5}[id]||4;
      const color={mic:'#653987',tof:'#203646',mpu:'#1364b4',sht:'#117c76',encoder:'#203446'}[id];
      let body=frame(0,0,81,70,6,color,'#7292a5',4);
      if(id==='mic'){
        body+=T(40.5,13,'INMP441',9)+R(24,21,33,27,2,satin,'#1c2936')+C(28,25,1.4,'#425269')+
          T(41,38,'441',9,'#445563')+R(35,54,12,6,1,satin)+R(38,54,6,6,1,'#ad8055');
        for(const x of [8,73])body+=g(`translate(${x} 17) rotate(90)`,posts(0,0,3,18,5));
      }else{
        body+=posts(40.5-(n-1)*5,7,n,10,3.5)+face(8,62)+face(73,62);
        if(id==='tof')body+=T(40.5,24,'VL53L0X',10)+R(13,30,55,23,3,ink,'#738495')+C(27,41,9,glass,'#8196a5')+C(26,39,4,'#695882')+C(54,41,7,glass,'#42546a')+C(52,39,2,'#74ecff')+ladder(24,59,5,satin,7);
        if(id==='mpu')body+=chip(22,20,32,31,'6050')+L('M63 45V23m-3 4 3-4 3 4m-3 18h11m-4-3 4 3-4 3',paper,1.5)+T(41,64,'GY-521',10);
        if(id==='sht')body+=R(26,17,29,29,2,'#202932','#748c97')+R(31,21,19,21,1,'#9aabae')+many(6,i=>L('M34 '+(24+3*i)+'h13',ink,1.7))+T(41,61,'SHT31',10);
        if(id==='encoder')body+=R(16,15,49,48,3,satin)+dial(40.5,38,25);
        if(id!=='tof')body+=many(4,i=>R(6,19+8*i,11,4,1,satin)+R(9,19+8*i,5,4,0,i%2?'#bc976a':ink));
      }
      return at(x,y,body,scale,angle);
    };
    const led=(x,y,c,s=1)=>at(x,y,L('M-10 20v47M10 20v37','#bdcad4',5)+R(-26,12,52,12,5,c)+
      P('M-22 15V-4a22 22 0 0 1 44 0v19z',c)+
      P('M-22 15V-4a22 22 0 0 1 44 0v19z',paint(['#ffffffad','#ffffff04','#1c0d2352'],2))+
      L('M-13-5q0-9 8-11','#fff6eb',3.5),s);
    const display=content=>frame(0,0,258,151,11,slate,'#7e8996',6)+
      R(4,4,250,143,8,'#0a1220')+R(13,11,232,129,3,glass,'#344351')+
      C(251,76,1.7,'#647781')+at(13,11,content);
    const level=(v,i,c)=>anim('level',R(0,-v,9,v,2,c)+R(0,-v-6,9,3,1,whiteInk),-.173*i);
    const whiteInk='#f5fffe';
    const pack=(content,viewBox,cls)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" class="${cls}" aria-hidden="true" focusable="false" font-family="Arial, sans-serif" stroke-linecap="round" stroke-linejoin="round"><defs>${defs.join('')}</defs>${content}</svg>`;

    const probe=()=>frame(0,0,31,115,7,'#22313a','#6e8084',2)+R(5,1,21,13,2,ivory)+
      many(3,i=>R(8+i*6,5,3.5,7,.4,[gold,pink,ink][i]))+chip(8,19,15,18)+
      L('M3 45h25','#effbfe',1.5)+R(4,50,23,59,6,'none','#38535e')+
      many(12,i=>L('M'+(i%2?5:11)+' '+(55+i*4.38)+'h15','#58727c',1.3));
    const reed=(spacing=11)=>[0,1].map(i=>at(0,(spacing+17)*i,
      frame(0,0,78,17,4,ivory,'#8594a4',3)+bolt(8,8)+bolt(70,8)+
      R(16,3,46,10,2,'#eaf0fa','#b9c7d5')+P(i?'M36 11l3-5 3 5Z':'M36 6l3 5 3-5Z','#8799ad'))).join('');
    const float=()=>R(-6,14,12,64,3,satin)+R(-10,12,20,12,3,ivory)+
      many(5,i=>L('M-9 '+(14+i*2.1)+'h18','#92a7bb',.9))+
      R(-14,22,28,7,2,satin)+R(-12,75,24,6,3,satin)+
      anim('float',R(-19,39,38,28,8,ivory,'#93a6b9')+L('M-18 54h36','#849bad')+R(-13,42,9,4,2,paper));
    const partView=k=>{
      let a='';
      if(['mpu','mic','tof','sht','encoder'].includes(k))a=module(k,10,14,1,-2);
      if(k==='led')a=at(36,32,led(0,0,'#ff4837'),1,-23);
      if(k==='piezo')a=piezo(50,55,41);
      if(k==='reed')a=at(12,30,reed(),.95,-7)+wire('M14 38Q3 37 8 20L21 7',pink,3)+wire('M15 43Q3 41 6 28',blue,3);
      if(k==='button')a=at(7,25,R(0,28,86,5,1,satin)+keycap(9,0,gold,'',.94),1,-8);
      if(k==='float')a=at(44,8,wire('M0 14Q-3 1 18 1','#fba56b',3)+wire('M2 14Q2 7 22 7','#667e9b',3)+float(),1,-11);
      if(k==='soil')a=at(21,13,probe(),.77,-22)+wire('M36 20Q44 3 77 10',pink,3)+wire('M43 20Q52 7 81 15',gold,3);
      if(k==='oled')a=at(4,16,screen(T(80,51,'128×64',31,ice)),.5);
      if(k==='lcd')a=at(5,21,display(T(115,77,'1024×600',33,mint)),.35)+at(43,71,chip(7,5,32,12)+posts(13,23,4,7,2));
      if(k==='host')a=frame(10,16,80,52,6,slate)+R(15,21,70,42,3,glass)+L('M36 35l9 7-9 8M50 51h13',mint,3)+P('M10 70H90L99 81H1Z',satin)+R(1,81,98,4,2,'#7d93a6')+R(39,74,22,5,1,'#63798a');
      if(/^r\d/.test(k)){
        const bars={r330:['#ff7717','#ff7717','#723319'],r1k:['#763818','#110d0a','#d3311e'],r10k:['#763818','#110d0a','#ff7417'],r100k:['#763818','#110d0a','#ffd92e']}[k];
        const coat=paint(['#ba854d','#ffecbd','#e8ba80','#906136']);
        a=g('rotate(-28 50 50)',R(0,48,100,4,1,satin)+R(23,38,54,24,9,coat)+R(17,35,15,30,6,coat)+R(68,35,15,30,6,coat)+
          [...bars,'#a97c16'].map((c,i)=>R([25,37,49,69][i],i===0||i===3?35:38,7,i===0||i===3?30:24,1.4,c)).join('')+L('M21 43H80','#ffffff55',2.5));
      }
      if(k==='bread')a=frame(4,19,92,59,6,ivory,'#a1afbd')+R(6,46,88,5,2,'#90a3b3')+
        many(17,i=>many(10,j=>R(8+i*5.03,(j<5?23:31)+j*4.56,3,3,.4,'#273444','#8899aa',.5)));
      if(k==='terminal')a=L('M31 68V89M69 68V89',satin,6)+many(2,i=>at(11+39*i,15,
        frame(0,0,39,56,3,paint(['#3bd390','#13916a','#0b634d']),'#70f1ab')+
        C(19,15,13,ink)+C(19,15,10,satin)+L('M13 21l12-12',ink,3)+R(7,33,25,19,3,'#073b35','#65d692')+R(10,35,19,7,1,satin)));
      if(k==='stand')a=P('M11 79l25-16h54L65 81Z','#c4e1f277','#cfedff')+P('M13 80l19-64h52L66 80Z','#86c2dc66','#bee9ff',2)+L('M38 22L23 68M45 22l-7 26','#ecf9ff',2.5);
      if(k==='paper'||k==='card')a=many(3,i=>g('rotate('+(14-9*i)+' 50 50)',R(15,22-i*3,69,63,2,k==='paper'?['#fab883','#7ebfc3',ivory][i]:['#84542d','#b27d41','#dfb379'][i],'#6d614b',.8)));
      if(k==='foil'||k==='tape'){
        const coat=k==='foil'?paint(['#8a3e16','#ffb676','#cf692f','#e9a266'],1):ivory;
        a=P('M23 49L85 55L95 78H30Z',coat)+R(11,32,71,32,10,coat)+E(46.5,63,35.5,18,coat)+E(46.5,34,35.5,19,coat,'#f7e2c9')+E(46.5,34,21,12,'#b98655','#e9d2b7',2)+E(46.5,37,17,8,'#5f432e')+many(3,i=>E(46.5,34,24+i*4,13+i*2,'none','#633d2b42'));
      }
      if(['micro','usbc','power'].includes(k)){
        if(k==='power')a=L('M34 10v22M66 10v22',satin,6)+frame(17,26,66,56,9,ivory,'#bccdd9')+R(29,56,42,16,2,ink)+R(33,59,34,5,1,blue)+T(50,46,'5 V',15,ink);
        else a=wire('M24 65Q18 92 51 90T77 55','#8c9fb4',7)+R(9,34,30,36,5,slate,'#8d9aae')+R(13,11,22,25,1.5,satin)+R(17,18,5,5,0,ink)+R(27,18,5,5,0,ink)+R(64,31,26,31,5,slate,'#8d9aae')+
          (k==='usbc'?R(66,10,22,23,5,satin)+R(68,11,18,6,3,ink):P('M66 33V17l4-5h14l4 5v16Z',satin)+P('M67 19l4-5h12l4 5Z',ink));
      }
      if(['mf','ff','mm','jump','clip'].includes(k)){
        const terminal=(x,m)=>at(x,0,R(-6,20,12,21,1,slate,'#899aac')+R(-3,26,6,8,.5,'#141b22')+(m?R(-1.7,5,3.4,16,.7,satin):R(-4,18,8,5,.5,ink,'#b7c2d4')));
        const n=k==='jump'?3:k==='clip'?1:2;
        a=many(n,i=>{
          const x=13+i*14,y=87-i*14,mode=k==='jump'?['ff','mm','mf'][i]:k;
          return wire(`M${x} 40V54C${x} ${102-15*i} ${y} ${102-15*i} ${y} 54V40`,[pink,gold,mint][i],5)+
            (k==='clip'?P('M5 12L30 4L22 18L20 41H6Z',satin)+R(4,23,19,23,4,'#fa5246')+C(15,19,4,ink)+terminal(y,true):terminal(x,mode[0]==='m')+terminal(y,mode[1]==='m'));
        });
      }
      return pack(shadow(50,86,35,5)+a,'0 0 100 100','partDrawing');
    };
    if(part)return partView;

    const palettes={postcard:pink,beat:orange,maze:mint,climate:blue,equalizer:lilac,fridge:ice,radar:mint,sketch:pink,finder:gold,race:orange,focus:blue,rain:ice,parking:gold,s3:pink,c3:mint,esp32:orange,c6:'#8fef96',h2:lilac,s2:lilac,c2:mint,p4:'#78b8ff',c5:mint,s31:gold,c61:ice};
    const heart=['01100110','11111111','11111111','11111111','01111110','00111100','00011000'];
    const pixels=(rows,x,y,n,c)=>rows.map((row,j)=>[...row].map((b,i)=>b==='1'?R(x+i*n,y+j*n,n-.8,n-.8,1,c):'').join('')).join('');
    const bars=(x,y,n,c)=>many(n,i=>at(x+10*i,y,anim('level',R(0,-9-i*8,7,9+i*8,2,c),-i*.27)));
    const arrow=(x,y,c=gold)=>at(x,y,L('M-15 0H13M4-9L13 0 4 9',c,4));
    const detail=(x,y,w,s,c)=>at(x,y,R(0,0,w,26,6,'#101b27','#485d70')+T(w/2,18,s,15,c));
    const pulse=(x,y,c)=>at(x,y,anim('pulse',C(0,0,15,'none',c,2))+C(0,0,6,c)+C(-1,-1,2,paper));
    Object.assign(palettes,{linkmeter:mint,lens:'#ff5544',recorder:pink,level:gold,drybox:ice});
    Object.assign(palettes,{blelab:'#8979fa',wifilab:'#51d9bb'});
    // Both experiments share one S3 board. The two Micro-B shells are visible at the lower edge.
    const labBoard=(x,y,tint,s,angle)=>at(x,y,
      frame(0,0,67,128,5,'#152734','#536e82',4)+
      many(2,i=>g('translate('+(5+57*i)+' 6) rotate(90)',posts(0,0,20,6.1,2.58)))+
      many(4,i=>L(`M${13+i*3} 98v${-11-i*6}l7-7h25v-15`,'#304b5e',1))+
      R(14,-4,39,59,2,'#091a27','#567383')+L('M17-1v9h5v-8h5v8h5v-8h5v8h5v-8h7v9',brass,1.6)+
      R(15,11,37,42,2,satin,'#526679')+R(17,13,33,38,1,'none','#e9f0f6')+
      T(33.5,28,'ESP32',7.6,'#203442')+T(33.5,38,'S3',8,'#203442')+ladder(21,45,6,'#587084',4.5)+
      chip(20,69,17,17)+chip(41,74,11,9)+
      many(5,i=>R(11,60+i*5,6,3,.5,satin)+R(12.5,60+i*5,3,3,0,i%2?'#b99971':ink))+
      R(41,59,8,8,1.4,'#eff5f1')+anim('blink',halo(45,63,25,25,tint)+C(45,63,3.5,tint))+
      many(2,i=>at(13+i*25,95,R(3,-1,10,10,1,satin)+C(8,4,3.5,ink)+R(0,15,17,16,2,satin)+R(2,26,13,4,1,ink)))+
      R(5,118,5,5,1,brass)+R(56,118,5,5,1,brass),s,angle);
    const projects={
      blelab(){
        const violet='#a99bff';
        const payload=at(40,43,C(0,0,22,paint(['#5a56c9','#1765c2'],3))+
          L('M-9-8L8 6 0 14V-14L8-6-9 8',paper,3.2));
        const seq=at(10,76,T(30,0,'BLE',11,ice)+
          many(4,i=>at(15*i,9,R(0,0,13,22,3,i===2?'#30273f':'#263a62',i===2?pink:violet,.9)+
          anim('signal',T(6.5,15,i===2?'?':i+1,12,i===2?pink:ice),-.21*i))));
        const blocks=many(4,i=>at(116+27*i,104,
          i===2 ? '<g stroke-dasharray="3 3">'+R(0,-11,22,22,4,'#271932',pink,1.4)+'</g>'+T(11,5,'?',14,pink) :
          anim('notify',R(0,-11,22,22,4,paint(['#7069d0','#344f92'],3),'#b1c4ff')+T(11,5,i+1,14),-.3*i)));
        return halo(247,95,106,99,'#7366ff')+
          wire('M67 164Q69 193 38 190L14 189','#6876a6',5)+
          labBoard(26,37,violet,1.1,-7)+
          phone(244,23,payload+seq,1.13,6)+blocks+
          at(163,66,g('rotate(-90)',arc(0,0,'#9ac1ff')),.96)+
          L('M121 135h85l-6 6m6-6-6-6','#848ddd',2.5)+anim('packet',C(126,135,3.6,whiteInk));
      },
      wifilab(){
        const water='#53e4b5';
        const timing=at(133,55,frame(0,0,179,105,9,slate)+R(6,6,167,92,5,glass)+
          T(38,28,'Wi-Fi',15,mint)+T(151,28,'ms',14,'#b8cec9')+
          many(4,i=>L('M16 '+(38+14*i)+'h148','#284453',1))+
          many(8,i=>L('M'+(18+20*i)+' 38v42','#274553',.85))+
          anim('trace',L('M16 71l16-2 9-8 12 5 11-5 15 4 7-19 8 22 14 4 11-8 9 6 13-6 6 4 13-9',water,2.8))+
          anim('scanLine',L('M85 36v47',ice,1.5)+C(85,49,3.6,ice))+
          P('M0 105h179l14 13H-14Z',satin)+R(-14,118,207,4,2,'#75879a')+R(72,109,35,6,2,'#445469'));
        return wire('M66 163Q66 187 106 187T165 165','#488c86',4)+
          labBoard(35,45,water,1.03,-4)+timing+
          at(149,42,C(0,0,3.8,water)+many(3,i=>anim('signal',L(`M-${9+i*8} -${9+i*6}q${9+i*8} -${9+i*8} ${18+i*16} 0`,water,3.5),-i*.25)))+
          at(111,104,anim('signal',L('M-2-10h17l-5-5m5 5-5 5',mint,2.4))+
          anim('signal',L('M15 9H-2l5-5m-5 5 5 5',ice,2.4),-.9));
      },
      linkmeter(){
        const stats=T(80,30,'−62 dBm',29,ice)+T(80,50,'AVG −65  MIN −72',12,ice)+
          T(80,69,'DROPS 2   OFF 8s',13,ice);
        const router=at(37,55,
          L('M18 59L8 5M81 59L91 5','#101823',9)+L('M18 59L8 5M81 59L91 5','#66798d',5)+
          frame(0,51,103,44,9,ivory,'#8298ad')+R(8,76,87,13,5,'#1b2835')+
          many(5,i=>anim('signal',C(21+10*i,82,2.8,i===1?orange:mint),-i*.31))+
          many(5,i=>L('M'+(64+i*5)+' 57l-4 10','#8fa2b7',1.8)));
        return router+at(88,85,C(0,0,5,mint)+many(3,i=>anim('signal',L(`M-${11+i*9} -${10+i*8}q${11+i*9} -${10+i*7} ${22+i*18} 0`,mint,4),-i*.24)))+
          wire('M246 55Q177 5 145 42T160 110',gold,3)+
          at(145,47,screen(stats,'#1b5982'),.97,-4)+star(128,32,.7,gold);
      },
      lens(){
        const light='#ff5348';
        const lens=at(249,101,
          C(0,4,62,'#07101b','#405064',2)+C(0,0,62,slate,'#7e919f',1.3)+
          many(32,i=>g('rotate('+(i*11.25)+')',R(-1.6,-60,3.2,7,1,'#0d1725')))+
          C(0,0,51,ink,'#728496',1.4)+C(0,0,43,glass,'#516878',2)+
          C(0,0,37,paint(['#476b88','#293550','#162039','#090f18'],2),'#465576')+
          C(0,0,24,'#0c182c','#274364',1.6)+C(0,0,16,ink)+
          L('M-30 1A30 30 0 0 1-5-29','#718eb3',3)+L('M11 33Q22 30 27 21','#8368a8',2.5)+
          anim('reflection',halo(-8,-6,32,30,light)+C(-9,-6,7,light)+C(-8,-6,3,'#ffecdd')+star(-8,-6,1.7,'#ffe4cd')));
        return board(34,58,light,.85,-6)+wire('M77 94Q87 75 112 84','#ec544e',3)+
          wire('M85 133Q105 136 117 114','#768494',3)+
          P('M149 93L258 49V153L149 110Z',paint(['#ff614280','#ff484908'],1))+
          halo(144,100,60,59,light)+g('rotate(90 131 101)',led(131,101,light,.85))+lens;
      },
      recorder(){
        const red='#ff535d';
        const peaks=[7,18,13,28,46,23,32,13,28,41,51,37,18,29,35,15,6,15,27,21,9,13,6];
        const timeline=R(0,0,211,104,11,glass,'#5e7184',1.4)+
          halo(18,20,20,20,red)+C(18,20,6,red)+T(48,25,'REC',15,pink)+T(153,25,'00:18 / 00:30',14,paper)+
          many(peaks.length,i=>at(17+8*i,60,anim('wave',R(-2.2,-peaks[i]/2,4.4,peaks[i],2,i<14?pink:'#496376'),-i*.29)))+
          R(14,91,183,3,1.5,'#344557')+R(14,91,108,3,1.5,pink)+C(122,92,4,paper);
        return wire('M88 154C90 200 148 184 159 148',pink)+board(56,55,red,1.07,-6)+
          at(111,40,timeline,.98,4)+module('mic',42,103,.94,6)+
          at(239,129,P('M0 0H39L55 16V59H0Z',ivory,'#8090a4')+P('M39 0V16H55Z','#8c9eb7')+
            R(-5,24,65,24,4,'#cf424f')+T(28,41,'WAV',17,paper),.92,-8);
      },
      level(){
        const bubble=C(38,40,32,glass,ice,1.9)+L('M38 10V70M8 40H68',ice,1.3)+
          C(38,40,9,'none',ice,1.4)+anim('bubble',C(43,31,6,whiteInk)+C(41,29,1.8,ice))+
          T(112,17,'ABS',12,ice)+T(112,36,'R +3.8°',16,ice)+T(112,55,'P −2.1°',16,ice)+T(112,72,'TILT',12,ice);
        const plank=R(24,155,300,15,4,paint(['#f2c16e','#bb7b36']))+L('M29 158h290','#f3db98',2)+
          many(31,i=>L('M'+(33+i*9.4)+' 169v-'+(i%5?4:8),'#673d1a',1.5))+
          wire('M164 56Q238-8 264 94',gold,3)+wire('M148 47Q258 8 275 101',mint,3)+
          at(39,30,screen(bubble,'#186963'),.95)+module('mpu',233,90,.89);
        return g('rotate(-4 180 110)',anim('balance',plank))+L('M29 186H321','#617285',2)+P('M129 186l14-17 14 17Z',slate,'#8ca1ad');
      },
      drybox(){
        const camera=R(0,13,124,61,8,slate,'#637987')+P('M29 16L39 2H78L90 16Z',satin)+
          R(98,9,15,5,2,'#718fa4')+R(100,19,20,50,4,ink)+R(7,19,18,6,2,ivory)+
          C(56,43,34,'#060e17','#8293a4',2)+C(56,43,29,slate,'#375063')+
          C(56,43,24,glass,ink,2)+C(56,43,16,paint(['#598f9a','#29405f','#100e28'],2))+
          C(57,44,9,ink)+C(48,35,3.7,'#b2e0ec')+C(64,52,2,'#7554a2');
        return frame(39,28,217,152,11,'#344658')+R(49,37,196,133,5,glass,'#09141f',2)+
          R(50,138,194,7,2,satin)+at(66,62,camera)+R(62,149,149,11,3,'#38485b')+
          P('M49 37H148L72 170H49Z','#c9ecff0b')+R(231,70,7,53,3,ivory)+
          wire('M221 105Q281 138 295 90',mint,2)+module('sht',195,105,.68,-4)+
          board(265,78,'#87f9ab',.93,4)+anim('signal',halo(303,140,39,38,'#79ff99'))+
          at(193,39,frame(0,0,107,51,8,'#0e2029')+P('M17 10Q1 33 17 35Q33 33 17 10Z',ice)+
            T(66,33,'46%',24,mint),.96,-4);
      },
      postcard(){
        const small=many(8,j=>many(8,i=>R(12+7.2*i,38+7.2*j,6.1,6.1,1,'#283950')))+pixels(heart,12,41,7.2,pink)+R(23,105,35,9,4,pink);
        const big=many(8,i=>L('M10 '+(5+i*10)+'h140','#182c3e',.8))+anim('heart',pixels(heart,44,8,9,ice))+star(28,28,.77,gold)+star(132,48,.95,mint);
        return phone(41,29,small,1.05,-8)+anim('send',P('M133 48l37-13-13 32-6-14z',mint)+L('M151 53l18-17',ink,1.6))+
          L('M122 74q7 17 20 16t8-19q-9-6-13 8','#658c9d',1.8)+
          at(152,60,screen(big),.91,-6)+star(261,32,1,gold);
      },
      beat(){
        const colors=['#fa6046','#ffa639','#ffdf3d','#73d674','#a795f8'];
        const fruit=(i,c)=>{
          const fill=paint(['#fff7be',c,c,'#2d10265c'],2);
          if(i===4)return [[0,18],[-10,4],[10,4],[-19,-10],[19,-10],[0,-10]].map(([a,b])=>C(a,b,11,paint(['#d9ceff','#9971d3','#683590'],2),'#37234d')).join('');
          return P(['M0-18C-37-39-34 27-9 26Q0 22 9 26C34 27 37-39 0-18Z','M0-23a25 25 0 1 0 .1 0Z','M-31 0Q-28-7-24-7C-15-27 16-26 25-7Q36-4 25 6C16 26-15 26-24 7Z','M0-27Q-10-27-12-13C-16-4-27 5-22 17Q-18 29 0 28Q23 29 23 14Q23 4 13-9Q11-27 0-27Z'][i],fill)+L('M-16-5q0-5 6-8','#fff7d5ac',4);
        };
        return many(5,i=>{
          const x=57+i*61,y=106+9*Math.cos(i*1.35),c=colors[i];
          return wire('M'+x+' '+(y+18)+'v21Q'+x+' 163 '+(x-20)+' 163L'+(63+i*8)+' 172',c,2.8)+
            at(x,y,anim('bob',L('M0-15q4-14-4-20','#b5774e',3)+P('M0-25q5-13 19-9-4 12-19 9Z','#7adb78')+fruit(i,c),-.45*i)+R(-7,18,14,19,4,satin)+R(-6,25,12,14,3,c));
        })+R(43,160,64,23,5,slate,'#5f7183')+posts(54,171,5,10.4,3.5)+
          [80,172,266].map((x,i)=>at(x,46-i%2*13,anim('note',E(-3,9,7,5,[pink,gold,mint][i])+L('M3 9V-12l11 5',[pink,gold,mint][i],4),-.6*i))).join('');
      },
      maze(){
        const map=['################','#...#......#...#','###.#.####.#.#.#','#...#....#...#.#','#.#####.######.#','#.....#....#...#','#.###...##...#.#','################'];
        const walls=map.map((s,j)=>s.replace(/#+/g,(a,i)=>'@'+i+':'+a.length+';').match(/@\d+:\d+;/g).map(p=>{let [x,n]=p.match(/\d+/g).map(Number);return R(x*10,j*10,n*10-.65,9.25,1.1,'#70caba')}).join('')).join('');
        const game=walls+R(142,62,6,6,1,'none',gold,1.6)+anim('maze',C(15,15,4.5,paper));
        return wire('M225 72Q300 8 293 132',gold)+wire('M210 65Q291 13 283 137',blue)+
          g('rotate(-8 164 110)',anim('tilt',at(48,36,screen(game,'#116c6f'),1.05)))+
          module('mpu',259,108,.91,10)+L('M40 137Q24 105 43 70M33 73l10-4 3 12',mint,3);
      },
      climate(){
        const chart=T(40,40,'26.5°',24,gold)+T(40,61,'54 %',16,ice)+many(3,i=>L('M9 '+(78+i*13)+'h63','#254053',1.1))+
          anim('trace',L('M10 106l9-10 8 4 8-15 11 4 11-10 14 4',mint,3))+L('M10 92l9 3 8-5 9 2 10 11 11 2 13 7',blue,2.5);
        return halo(70,54,69,66,gold)+C(74,52,24,gold)+many(10,i=>g('rotate('+(i*36)+' 74 52)',L('M74 15v6',gold,3)))+
          L('M38 65Q127 89 220 61','#adcadb',2.7)+anim('float',P('M85 76l16 2q8 15 18 0l14-1 24 16-13 17-11-7v40H84v-40l-12 7-13-17Z',paint(['#daefff','#6dbae1','#397bb8']))+L('M93 133h32M97 84q12 18 25 0','#c5eaff',3))+
          R(89,69,6,16,2,'#bf8d55')+R(123,68,6,16,2,'#d4a36d')+phone(220,20,chart,1.17,5)+module('sht',148,117,.89,-8);
      },
      equalizer(){
        const equal=many(12,i=>at(8+i*12.4,75,level([38,57,48,32,28,52,39,56,44,24,32,48][i],i,[mint,ice,lilac,pink][Math.floor(i/3)])));
        return wire('M245 98q90-54 53 46',lilac)+wire('M239 92q87-68 64 37',pink)+
          at(35,27,screen(equal,'#334681'),1.13,2)+module('mic',250,101,.93,-8)+
          at(285,53,g('rotate(-90)',arc(0,0,lilac)))+star(43,166,.8,mint);
      },
      fridge(){
        return frame(55,24,112,157,12,ivory,'#99aabd')+R(57,86,107,5,2,'#546379')+R(67,47,7,26,3,satin)+
          R(67,98,86,72,4,'#2f5166','#7ea2b1',3)+L('M70 124h92M70 148h92',ice,3)+
          R(122,105,11,18,2,'#86cb9b')+R(139,110,14,13,3,gold)+
          P('M57 89L130 102V192L57 179Z',ivory,'#a2b4c7')+P('M130 102l7-5v87l-7 8Z','#667b92')+
          R(115,114,6,29,2,satin)+R(125,77,17,6,2,ink)+R(111,97,17,5,2,ink)+
          wire('M140 79C204 44 234 127 262 104','#b7c9d5',2.5)+piezo(257,88,35)+arc(287,86,gold)+
          detail(216,145,82,'30 s',gold)+anim('blink',C(228,158,3.8,'#ff7566'));
      },
      radar(){
        return R(85,157,190,9,4,satin)+R(153,127,52,34,4,satin)+
          frame(67,24,224,112,9,'#283749','#7c95a6')+R(75,32,208,94,3,glass)+
          many(3,i=>L('M'+(84+27*i)+' 122a'+(95-i*27)+' '+(84-i*23)+' 0 0 1 '+(190-i*54)+' 0','#326457',1.5))+
          P('M180 121L139 53Q152 42 186 43Z',paint(['#64ead348','#64ead300'],3))+anim('sweep',L('M180 121L141 54',mint,2.4))+
          pulse(147,65,mint)+T(220,89,'58',30,paper)+T(254,89,'cm',13,ice)+
          module('tof',149,120,.82)+board(269,119,mint,.6,-8);
      },
      sketch(){
        const pic=P('M0 96Q50 66 82 86T173 83T232 93V129H0Z','#367676')+
          C(159,42,21,gold)+L('M30 90l45-48 39 39 20-14 44 24',mint,5)+
          L('M58 61l17-19 18 19-12-4-8 6-7-7Z',paper,4)+L('M41 38q7-9 14 0 7-9 14 0',ice,3)+
          anim('trace',L('M98 108q37-8 62 0t47-9',ice,3))+
          [pink,orange,gold,mint,blue,lilac].map((c,i)=>C(16+i*21,116,7,c,i===3?paper:'none',2)).join('');
        return at(48,32,display(pic),1,-3)+at(237,132,anim('bob',g('rotate(40)',R(-6,-92,12,80,6,ivory,'#8c9aac')+P('M-6-16L0 1 6-16Z',paper)+L('M-5-74h10',gold,4))));
      },
      finder(){
        return wire('M103 113Q160 179 227 119',gold,3)+phone(42,37,C(41,67,24,'#23464a')+
          L('M31 76q4-3 4-10 0-14 6-14t7 14q0 7 4 10ZM39 82h5',mint,3)+pulse(41,105,mint),1,-8)+
          P('M180 76l29-36h98l-18 36Z','#e0a04d','#ffd386')+R(175,74,120,81,8,'#85502d','#efb463')+
          board(207,55,orange,.77,-6)+piezo(260,95,27)+arc(280,74,gold)+
          P('M171 112l117-1v61H171Z',paint(['#f7bc62','#c37338']))+R(202,122,52,10,5,'#784428')+
          R(166,108,127,9,4,'#ffce7a')+anim('blink',C(231,150,5,'#ffeeb6'));
      },
      race(){
        return frame(81,29,198,62,10,'#253046')+T(136,74,'02',43,mint)+T(224,74,'01',43,pink)+
          C(180,50,3.6,gold)+C(180,66,3.6,gold)+wire('M120 87v50H74',mint)+wire('M244 87v50h43',pink)+
          keycap(40,115,mint,T(36,34,'A',20,ink),1.1,-7)+keycap(239,105,pink,T(36,34,'B',20,ink),1.1,7)+
          board(157,102,'#79f892',.71)+anim('blink',halo(190,143,32,30,mint));
      },
      focus(){
        return wire('M119 126C38 186 22 38 68 50','#8598ad',6)+at(56,39,R(0,0,23,20,3,slate)+R(19,3,21,14,1,satin)+R(27,6,5,3,.4,ink)+R(27,11,5,3,.4,ink))+
          frame(110,34,139,140,13,'#1c2d40')+bolt(120,45)+bolt(239,45)+bolt(120,163)+bolt(239,163)+
          many(25,i=>g('rotate('+(i*11-132)+' 180 105)',L('M180 44v6',i<17?mint:'#5b6c81',3)))+
          dial(180,105,51)+bars(265,130,5,mint)+T(289,157,'64%',19,ice);
      },
      rain(){
        return P('M37 90h129l-12 81H49Z',paint(['#aaaecb25','#86c6ff4b']),'#82b9d9',2)+
          P('M43 116Q60 109 78 115T121 116T161 115L153 169H50Z',paint(['#3ca5d9','#2371b1']))+
          anim('float',L('M44 116Q60 109 78 115T121 116T161 115',ice,3))+
          wire('M103 49Q103 2 170 33T234 57',orange)+at(103,37,float(),1.44)+
          at(188,63,screen(P('M79 4Q44 53 79 56Q115 53 79 4',ice)+T(80,45,'!',27,ink)+anim('blink',T(80,73,'FULL',18,ice))),.79,2);
      },

      parking(){
        const car=P('M-45 56l6-20 15-7 13-21h29l16 22 19 6 4 20Z',paint(['#ffe393','#f28c3e']),'#813e21')+
          P('M-16 29l9-16H3v16ZM9 13h6l13 16H9Z',glass)+R(40,37,11,6,3,whiteInk)+
          [-21,31].map(x=>C(x,54,13,ink,'#464a56')+C(x,54,6,satin)).join('');
        return R(42,164,267,5,2,'#536173')+R(67,80,10,84,2,satin)+
          frame(43,28,63,62,8,'#236db2')+T(75,75,'P',52)+
          frame(121,26,110,44,7,glass)+T(176,56,'03 / 06',23,mint)+
          anim('drive',at(143,98,car))+R(264,85,31,78,5,'#ec974c')+R(268,92,23,29,3,'#2b3d53')+
          pulse(280,103,mint)+g('rotate(22 280 128)',R(166,123,117,10,2,paper)+many(5,i=>R(172+i*22,123,10,10,1,'#fc624f')));
      },
      s3(){
        const v=[10,23,46,22,16,56,72,34,21,39,58,30,15,23,10];
        return frame(105,27,195,115,14,glass)+T(141,55,'REC',16,pink)+anim('blink',C(120,49,4,pink))+
          T(264,55,'0:08',16,ice)+
          many(15,i=>at(130+10.6*i,96,anim('wave',R(-2.7,-v[i]*.45,5.4,v[i]*.9,2.7,i<8?mint:ice),-i*.19)))+
          wire('M64 152Q69 197 145 134',pink)+module('mic',46,83,1.08,-10)+
          at(211,120,frame(0,0,95,63,6,ivory)+R(11,13,12,12,2,'#4c928a')+L('M13 18l3 3 6-7',whiteInk)+L('M31 19H83M12 34H74M12 47H54','#667b90',4),1,-6);
      },
      c3(){
        const cat=L('M48 24V10l16 10h31l15-10v14l9 12v22l-15 10H50L39 58V34Z',ice,4)+
          anim('eyes',R(57,35,6,12,2,whiteInk)+R(95,35,6,12,2,whiteInk))+
          L('M70 53q4 7 9 0 4 7 9 0',ice,3)+L('M48 51h8M102 51h8',ice,2);
        return wire('M175 159T285 142',pink)+at(45,33,screen(anim('float',cat)+star(22,23,.85,ice)+star(135,54,.83,ice)),1.12,-3)+
          keycap(252,115,gold,'',.86,7)+anim('heart',pixels(heart,258,47,4.2,pink));
      },
      esp32(){
        const icon=C(40,65,23,'#295054')+L('M40 48v17M32 53a14 14 0 1 0 16 0',mint,3)+
          R(17,99,46,18,9,'#214451')+C(54,108,7.2,mint);
        return phone(54,25,icon,1.09,-6)+arc(123,77,gold)+wire('M238 152Q219 150 188 175',pink)+
          board(158,95,orange,.69,-7)+halo(259,80,74,78,orange)+
          anim('blink',halo(260,81,70,69,orange))+led(255,80,'#ff6048',1.32)+star(300,59,.9,gold)+star(212,48,.72,paper);
      },
      c6(){
        const leaf=(x,y,s,a)=>at(x,y,P('M0 0Q-39-33 0-76Q39-33 0 0Z',paint(['#aceb8a','#299e62','#117654'],3))+L('M0-1V-61M0-24l-11-14M0-38l11-12','#c2f9b195',1.8),s,a);
        return wire('M151 79Q79 21 75 120',gold)+at(130,58,probe(),.91,9)+
          anim('float',leaf(210,120,1.35,-11)+leaf(207,118,1.2,51)+leaf(204,124,.94,-57)+leaf(222,121,.87,22))+
          P('M119 109H262L248 179H133Z',paint(['#d8824c','#ffb676','#df8652','#a55537'],1),'#ffb77f')+
          R(110,104,159,20,7,paint(['#ffc180','#d88151']))+L('M125 124H256','#7e412e',3)+
          board(46,81,blue,.94,3)+anim('blink',halo(87,141,40,40,blue))+
          P('M296 96q-30 42 0 44 30-3 0-44Z',blue)+L('M290 121q-5 9 4 12',ice,3);
      },
      h2(){
        const die=P('M1-65L59-36V32L0 66L-59 31V-36Z','#8d87e4','#acaaf2',1.4)+
          P('M1-65L59-36L0-3L-59-36Z',paint(['#f6ecff','#b3b6fc']))+
          P('M0-3L59-36V32L0 66Z',paint(['#9d9ee1','#766bc9']))+
          [[0,-35],[-43,-12],[-29,10],[-15,33],[16,4],[43,-13],[30,11],[16,35],[43,18]].map(([x,y],i)=>E(x,y,i?6.1:9,6.6,'#221e4c')).join('');
        return phone(48,37,T(40,94,'5',63,lilac),.97,-7)+arc(106,106,lilac)+
          at(225,103,anim('float',die),1.09,-8)+star(166,48,.85,gold)+star(307,124,.75,ice);
      },
      s2(){
        const album=R(13,13,74,74,5,paint(['#f6b66d','#cf7cc8','#7356bb'],3))+
          C(51,50,29,ink)+many(6,i=>C(51,50,9+3*i,'none','#778daf',.6))+C(51,50,8,pink)+C(51,50,2,paper);
        return frame(48,42,262,98,12,'#1d2d42')+at(48,42,album)+
          L('M154 119H289','#45556a',4)+L('M154 119H197',lilac,4)+C(197,119,5,whiteInk)+
          L('M180 74l-12 8 12 8ZM263 74l12 8-12 8Z',ice,3)+C(221,81,23,lilac)+
          R(213,71,5,20,1,ink)+R(224,71,5,20,1,ink)+
          wire('M114 135Q152 203 230 159','#98a9bb')+keycap(233,119,gold,P('M29 14l21 13-21 13Z',ink),.85,7);
      },
      c2(){
        return L('M191 45V26M178 25H204M230 48l9-12',satin,9)+
          C(191,110,68,slate,'#a8bbcc',3)+C(191,110,61,glass,'#536073',2)+
          many(37,i=>g('rotate('+(i*8-144)+' 191 110)',L('M191 54v'+(i%4?4:8),i<24?mint:'#55657a',3)))+
          T(191,116,'218',37,paper)+T(191,140,'ms',16,mint)+
          frame(52,50,55,113,10,slate)+[pink,gold,'#75ff98'].map((c,i)=>C(79,73+33*i,13,ink)+C(79,73+33*i,10,i===2?c:'#79353a')).join('')+
          anim('blink',halo(78,138,46,42,'#75ff98'))+board(268,94,mint,.78,8);
      },
      p4(){
        const game=many(8,i=>L('M'+(19+i*28)+' 12v108','#273547',1))+
          many(4,i=>L('M10 '+(21+i*28)+'h212','#24374b',1))+
          T(35,26,'7 / 10',15,paper)+L('M48 87Q94 26 117 75T173 50','#426981',2.4)+
          C(48,87,11,'none','#546984',2)+anim('pulse',C(171,51,23,'none',gold,2))+C(171,51,16,gold)+C(171,51,7,ink)+
          P('M185 60l3 37 8-10 10 13 6-5-11-12 12-3Z',paper,ink,1);
        return at(49,27,display(game),1,2)+star(44,149,.8,gold);
      },
      c5(){
        const wifi=(x,y,color)=>at(x,y,C(0,0,5.7,color)+many(3,i=>anim('signal',L(`M-${13+10*i} -${13+i*9}q${13+10*i}-${13+10*i} ${26+20*i} 0`,color,5),-i*.23)));
        return board(143,38,mint,1.17,-3)+wifi(76,104,mint)+wifi(284,104,blue)+
          T(75,135,'2.4 GHz',17,mint)+T(284,135,'5 GHz',17,blue)+ladder(49,150,7,mint)+ladder(258,150,6,blue);
      },
      s31(){
        const symbol=(l,i)=>anim('blink',l?R(-12,-4,24,8,4,gold):C(0,0,4,gold),-.32*i);
        return frame(51,35,261,95,11,glass)+
          ['S','O','S'].map((a,i)=>T(108+i*74,80,a,39,ice)+many(3,j=>at(108+74*i+(j-1)*(i===1?28:14),102,symbol(i===1,3*i+j)))).join('')+
          wire('M127 126Q129 174 190 154',gold)+keycap(189,119,gold,'',.93,-4)+L('M275 144h21m-16 10h27','#9aaebd',3);
      },
      c61(){
        const digit=(x,v)=>at(x,9,[v[0]&&R(3,0,23,6,2,ice),v[1]&&R(25,4,5,24,2,ice),v[2]&&R(25,33,5,24,2,ice),
          v[3]&&R(3,55,23,6,2,ice),v[4]&&R(0,33,5,24,2,ice),v[5]&&R(0,4,5,24,2,ice),v[6]&&R(3,27,23,6,2,ice)].filter(Boolean).join(''));
        const time=digit(1,[0,1,1])+digit(37,[1,1,0,1,1,0,1])+digit(92,[1,1,1,1,1,1])+digit(128,[1,1,1,1,1,1,1])+
          anim('blink',C(79,30,4,ice)+C(79,51,4,ice));
        return wire('M123 42Q45 5 30 64T96 158','#647e91')+wire('M114 53Q39 19 37 94T101 162',gold)+
          at(72,23,screen(time,'#22587b'),1.18)+star(318,143,.65,mint);
      }
    };
    return k=>{
      if(!Object.hasOwn(projects,k))return '';
      const c=palettes[k];
      return pack(halo(180,117,172,95,c)+shadow(181,184,116,10)+projects[k](),'0 0 360 208','coverArt ca-'+k);
    };
  }
  const boards=new Set(['esp32','s2','s3','c2','c3','c5','c6','h2','c61','s31','p4']);
  window.coverArt=k=>asset(false)(k);
  window.partThumb=key=>{
    const art=boards.has(key)?`<img src="assets/${key}.webp" loading="lazy" decoding="async" alt="">`:asset(true)(key);
    return `<span class="partThumb" aria-hidden="true">${art}</span>`;
  };
})();
