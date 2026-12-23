// Ground references, historical versions and estimates in research/Restaurants.md.
import * as T from 'three';
import {parts,labels} from './lenoirModel.js';
import {person} from './lenoirSeating.js';

// Wall, floor, ceiling, furniture, worktop, accent.
const rooms={
  'Lantern':['#918665','#4d4540','#ded7c7','#322921','#271f20','#572d21'],
  'Mediterranean Deli · Franklin':['#f4f2e6','#a59581','#eeeae2','#ac906a','#f8edda','#24625a'],
  'Spicy 9':['#f2dfd0','#403738','#f2e1d6','#cd9368','#28232c','#9d2b37'],
  'Cosmic Cantina':['#a25b40','#937967','#473630','#ac6940','#8d4929','#303f79'],
  'Hibachi & Company':['#f8f0de','#766d68','#ddd5c6','#ad6c40','#979a9e','#922222'],
  'Imbibe · Rougarou':['#192c42','#17151a','#24252b','#572d22','#be692e','#68263a'],
  'Mama Dip’s · Historic location':['#ad6046','#bd9175','#f1dbc4','#923c2b','#633e36','#713a2b'],
  'Vimala’s Curryblossom Cafe':['#20395b','#765449','#e0c4a2','#653421','#262023','#204465'],
  'MinGa':['#e6d7bc','#937660','#fff5d9','#873f27','#c4a27c','#b04a31'],
  'Squids':['#f5d09b','#726159','#f4eee6','#ba6833','#5c3423','#2d615f'],
};
const sides=[-1,1],pi=Math.PI,ink='#202023',milk='#fff7dc',steel='#a3aeb1',brass='#d8a35a';
const glow=new T.Color(3.4,2.1,.82);

export function restaurants(scene,plan,name){
  if(!Object.hasOwn(rooms,name))return;
  const [wall,floor,ceiling,wood,top,accent]=rooms[name];
  const lantern=name==='Lantern',med=name.startsWith('Mediterranean'),spicy=name==='Spicy 9';
  const cosmic=name==='Cosmic Cantina',hibachi=name==='Hibachi & Company',imbibe=name.startsWith('Imbibe');
  const dip=name.startsWith('Mama'),vimala=name.startsWith('Vimala'),min=name==='MinGa',squid=name==='Squids';
  const g=parts(),{box,round,oval,rod,add}=g,{sign,finish}=labels();
  const face=(x,y,z,w,h,color,turn=0)=>add(new T.PlaneGeometry(w,h).rotateY(turn),x,y,z,color);
  const disk=(x,y,z,r,c,turn=0)=>add(new T.CircleGeometry(r,14).rotateY(turn),x,y,z,c);
  const width=med?8.9:imbibe?8.32:lantern?6.07:spicy?8.54:7.48;
  box(0,1.97,-1.5,9.6,4,.1,wall);
  box(0,3.99,3.17,9.6,.1,9.46,ceiling);
  box(0,-.065,3.17,9.6,.12,9.46,floor);
  if(imbibe){
    for(let i=-10;i<=10;i++)for(let j=-3;j<17;j++)if((i+j)%2){
      add(new T.PlaneGeometry(.46,.46).rotateX(-pi/2),i*.46,-.002,(j+.5)*.46,'#dfd9cb');
    }
  }else{
    const boards=vimala||min||lantern;
    const seam=new T.Color(floor).multiplyScalar(.61);
    for(let j=-7;j<=7;j++)box(j*.65,-.004,3.16,.011,.004,9.29,seam);
    if(!boards)for(let j=-2;j<=12;j++)box(0,-.003,j*.63,9.52,.004,.011,seam);
  }
  if(hibachi||imbibe||squid||min){
    for(let j=-2;j<=11;j++)box(0,3.927,j*.69,9.54,.024,.018,imbibe?ink:'#bcad94');
    for(let j=-6;j<=6;j++)box(j*.69,3.927,3.16,.018,.022,9.3,imbibe?ink:'#bcad94');
  }
  function lamp(x,y,z){
    box(x,(y+3.94)/2,z,.015,3.94-y,.015,ink);
    if(lantern){
      const wide=x<0?.38:.29,h=x<0?.18:.33;
      oval(x,y,z,wide,h,wide,new T.Color(2.76,1.24,.158),13);
      for(let i=-3;i<=3;i++)round(x,y+h*i*.24,z,wide*Math.sqrt(1-(i*.24)**2),.008,'#f7b653',undefined,14);
    }else if(spicy||vimala){
      round(x,y,z,.082,.28,spicy?'#ec6740':'#ffbc39',.073,9);
      round(x,y-.06,z,.083,.087,glow,.084,9);
    }else{
      const r=imbibe?.255:med?.276:.17;
      round(x,y,z,r,.158,imbibe?'#139349':min?milk:dip?'#f9e0b3':ink,.055,10);
      round(x,y-.085,z,r*.81,.025,glow,undefined,10);
    }
  }
  function flowers(x,z,c){
    round(x,.919,z,.065,.207,med?milk:'#729477',.041,7);
    for(let j=-1;j<=1;j++){
      rod([x,1,z],[x+j*.076,1.211-.044*j*j,z],.008,'#607843',.006,4);
      oval(x+j*.076,1.22-.044*j*j,z,.043,.057,.042,c,6);
    }
  }
  function bottles(x,y,z,n,step){
    for(let i=0;i<n;i++){
      const px=x+i*step,h=.169+.033*(i%4),c=['#555f3c','#a44827','#7c492c','#383e38'][i%4];
      round(px,y+h*.5,z,.054,h,c,.053,6);round(px,y+h+.041,z,.025,.092,c,.021,6);
      box(px,y+h*.52,z+.051,.071,.076,.007,i%3?milk:brass);
    }
  }
  function backbar(x,w){
    box(x,1.65,-1.36,w,2.04,.13,imbibe?'#ac4420':wood);
    for(let j=0;j<3;j++){
      box(x,1.1+j*.45,-1.22,w,.067,.38,top);
      bottles(x-w/2+.116,1.136+j*.45,-1.095,Math.floor(w/.202),.201);
    }
    for(const s of sides)box(x+s*w/2,1.69,-1.21,.053,1.88,.319,wood);
  }
  function window(k,z,w){
    box(k*4.659,2.05,z,.094,1.86,w,milk);
    box(k*4.598,2.05,z,.037,1.63,w-.18,new T.Color(1.02,1.62,1.88));
    for(const d of [-1,0,1])box(k*4.56,2.05,z+d*w*.22,.04,1.66,.051,milk);
    for(let j=0;j<(squid?12:2);j++)box(k*4.55,squid?1.32+j*.129:1.77+j*.55,z,.046,squid?.069:.04,w-.15,milk);
    box(k*4.55,1.14,z,.27,.075,w+.04,milk);
  }
  function brick(k,z,w){
    const palette=min?['#ccb393','#ddc4a5','#d5bd96']:['#904736','#ae6653','#8f5444'];
    for(let i=0;i<18;i++)for(let j=0;j<w*2;j++)face(4.68*k,1.01+.162*i,z+j*.47+.23*(i%2),.45,.15,palette[(j+i*i)%3],-k*pi/2);
  }
  function fish(x,y,z,size,c,turn=0){
    g.place(x,z,turn,y);
    oval(0,0,0,.28*size,.107*size,.05*size,c,8);
    add(new T.ConeGeometry(.139*size,.18*size,3).rotateZ(-pi/2),-.29*size,0,0,c);
    disk(.17*size,.024*size,.05*size,.019*size,ink);
    g.place();
  }
  function aquarium(x,y,z,w){
    box(x,y,z,w,1.13,.16,ink);
    face(x,y,z+.088,w-.126,1.006,'#155e85');
    for(let j=0;j<11;j++)face(x-w*.42+j*w*.085,y-.369,z+.095,.046,.21+.146*Math.sin(j*8),'#52a789');
    for(let j=-2;j<=2;j++)fish(x+j*w*.161,y+.242*Math.sin(j*2),z+.139,.73,j%2?'#ffaf3d':'#a3dfda');
    box(x,y+.472,z+.108,w-.102,.04,.022,'#80eeff');
  }
  function grill(x,w){
    box(x,1.45,-1.33,w,1.35,.18,steel);
    box(x,.5,-1.14,w,1,.584,'#687277');
    box(x,1.051,-1.09,w,.105,.619,ink);
    box(x,2.335,-1.018,w+.094,.36,.84,steel);
    box(x,2.122,-.719,w,.035,.12,milk);
    for(let j=0;j<12;j++)box(x+(j-5.5)*w/13,2.35,-.592,w/18,.177,.02,'#535b60');
    for(let j=-2;j<=2;j++){
      box(x+j*w*.177,.889,-.824,.08,.078,.057,j%2?'#c84125':ink);
      round(x+j*w*.174,1.18,-1.04,.128,.152,j%2?steel:ink,.148,9);
    }
  }
  // Fixed interaction heights and seats. Keep dishes and seated students clear.
  const chair=med?'#968067':spicy||hibachi?ink:wood;
  for(const {x,z,k,j} of plan.tables){
    const surface=med?'#e2c49e':lantern?'#352627':hibachi?top:spicy?'#f0ba84':wood;
    box(k*3.55,.765,z,1.826,.1,.83,surface);
    for(const d of sides){
      box(k*3.55+d*.661,.36,z,.074,.72,.078,chair);
      box(k*3.55+d*.661,.032,z,.105,.064,.53,chair);
      const seat=z+d*.638;
      if((imbibe||cosmic||squid)&&k===-1){
        box(x,.276,seat,1.929,.49,.434,wood);
        box(x,.474,seat,1.93,.112,.47,imbibe?'#975332':cosmic?'#c99a7b':'#51403b');
        box(x,.813,z+d*.856,1.93,.752,.089,imbibe?'#975332':cosmic?'#bb7062':'#59433a');
      }else for(const px of [k*2.99,k*(j===2?3.93:3.78)]){
        const seatColor=cosmic?['#bd4627','#f0b936','#308068'][j]:spicy?surface:chair;
        box(px,.493,seat,.475,.074,.421,seatColor);
        for(const a of sides){
          box(px+.188*a,.237,seat-d*.173,.034,.474,.036,chair);
          box(px+.188*a,.48,seat+d*.19,.036,.96,.04,chair);
        }
        const slats=min||dip||med;
        box(px,.94,seat+d*.191,.447,slats?.081:.284,.042,seatColor);
        if(slats)for(let a=-1;a<=1;a++)box(px+a*.086,.727,seat+d*.192,.031,.398,.029,chair);
      }
      if(lantern||spicy||dip||squid||vimala||min){
        // The open place remains free for a player's plate.
        box(k*3.242,.819,z+d*.21,.105,.007,.271,milk,.091*k);
        for(const a of sides)box(k*3.242+a*.017,.827,z+d*.21,.009,.009,.211,spicy||min?wood:steel,.091*k);
      }
    }
    if(med||lantern)flowers(k*4.244,z+.172,med?'#da4486':'#b52a32');
    else if(hibachi||squid||spicy||min){
      for(const s of sides){
        const px=k*(4.214+s*.064);
        round(px,.905,z+.16,.049,.18,hibachi?'#eab67c':s>0?'#842d18':'#392725',.04,7);
        round(px,1.015,z+.16,.026,.039,s>0?milk:ink,.019,7);
      }
    }else if(dip||vimala){
      box(k*4.236,.89,z+.136,.21,.161,.149,steel);
      box(k*4.236,.981,z+.136,.142,.051,.026,milk);
    }
    if(!cosmic)lamp(k*3.349,spicy?2.89:2.54,z);
    if(spicy||vimala)lamp(k*2.84,2.78,z+.546);
    if(med||dip||squid||min&&j!==1)window(k,z,1.618);
    if(min&&j===1)brick(k,z-.729,1.52);
  }
  for(const k of sides){
    box(4.8*k,1.97,3.16,.1,4,9.36,wall);
    box(4.704*k,.485,3.16,.101,.97,9.35,spicy?wall:wood);
    box(4.641*k,.984,3.16,.162,.061,9.35,top);
    if(cosmic||vimala)brick(k,-1.338,9.15);
    if(lantern||imbibe||hibachi||spicy)for(let i=0;i<3;i++){
      const z=1.77+i*1.977;
      box(k*4.672,2.12,z,.11,1.495,1.426,ink);
      const yaw=-k*pi/2;
      if(lantern){
        face(k*4.61,2.12,z,1.284,1.354,'#4a5450',yaw);
        face(k*4.6,1.719,z,1.284,.549,'#373e39',yaw);
        disk(k*4.59,2.583,z+.133,.102,'#d0843b',yaw);
      }else if(imbibe){
        face(k*4.61,2.12,z,1.284,1.354,[accent,'#265253','#45316b'][i],yaw);
        disk(k*4.6,2.19,z,.489,ink,yaw);
        disk(k*4.59,2.19,z,.145,['#ffcb47','#d64942','#96c9e2'][i],yaw);
        sign(['BLUES','JAZZ','SOUL'][i],4.58*k,1.572,z,1.202,.22,yaw,milk,ink);
      }else if(spicy){
        face(k*4.61,2.12,z,1.284,1.354,'#17243b',yaw);
        for(let a=-1;a<=1;a++)fish(k*4.536,2.155+.329*a,z+.162*Math.cos(a+i),1.04,(a+i)%2?'#dcb572':'#df7150',yaw);
      }else{
        face(k*4.61,2.12,z,1.284,1.354,i%2?accent:milk,yaw);
        disk(k*4.6,2.31,z,.376,i%2?milk:accent,yaw);
        for(let a=0;a<5;a++)face(k*4.59,1.71+a*.06,z,1.177-.075*a,.019,i%2?milk:ink,yaw);
      }
    }
    if(squid)for(let i=0;i<3;i++)fish(k*4.51,3.382,2.32+1.83*i,1.61,steel,-k*pi/2);
  }
  // The three pickup points share a continuous service line. The upper
  // surfaces finish at .985 m to meet the shared food and hand animations.
  const base=med?milk:spicy?ink:cosmic?accent:hibachi?wall:imbibe?'#986346':lantern?'#ebe0c1':wood;
  box(0,.454,.209,width,.9,.73,base);
  box(0,.93,.197,width+.106,.11,.808,top);
  box(0,.088,.577,width,.171,.03,ink);
  if(dip||min||squid||vimala)for(let j=-18;j<=18;j++)face(j*.201,.517,.579,.014,.699,'#52372b');
  if(cosmic||imbibe){
    const colors=['#e14a32','#f7cd33','#58be80','#fa904d','#6aa3df','#c651f1'];
    for(let row=0;row<4;row++){
      const z=.91+row*1.918;
      for(let i=-7;i<=7;i++){
        const x=i*.635,y=3.42+i*i*.007;
        rod([x-.317,y-.0068*i,z],[x+.317,y+.0068*i,z],.009,ink,.009,4);
        box(x,y-.047,z,.024,.115,.023,ink);
        oval(x,y-.117,z,.042,.063,.042,new T.Color(colors[(i+8+row*2)%6]).multiplyScalar(2.4),5);
      }
    }
  }
  if(lantern){
    grill(0,3.389);
    for(const k of sides){
      // White plate screens, dark mirrors and the stepped dining-room ceiling.
      box(k*3.124,1.98,-.14,.124,3.93,.149,milk);
      box(k*2.885,3.771,3.162,.234,.321,9.35,milk);
      box(k*2.298,1.541,-1.28,1.119,1.881,.19,ink);
      face(k*2.298,1.541,-1.177,.971,1.743,'#3c5559');
      for(let j=0;j<3;j++)for(let i=0;i<7;i++){
        const x=k*(3.413+j*.478),y=.421+.443*i;
        box(x,y,-.318,.479,.427,.08,'#cabfa7');
        disk(x,y,-.265,.199,milk);disk(x,y,-.257,.143,'#d6ceb8');disk(x,y,-.249,.126,milk);
      }
    }
    for(let j=0;j<4;j++)lamp((j-1.5)*.958,2.87+.17*(j%2),2.129);
    for(const x of [-1.296,-1.01,1.418]){
      g.place(0,0,0,.17);flowers(x,.286,'#da3144');g.place();
    }
  }else if(med){
    // The rebuilt deli's bright case and arched rear pass.
    for(let j=-1;j<=1;j++){
      const x=j*2.94;
      box(x,1.287,-1.348,2.454,1.65,.16,'#779597');
      add(new T.CircleGeometry(1.227,16,0,pi),x,2.111,-1.267,'#779597');
      add(new T.TorusGeometry(1.227,.042,5,16,pi),x,2.111,-1.217,'#417378');
      box(x,1.091,-1.106,2.522,.073,.47,steel);
      box(x,1.891,-1.106,2.393,.055,.34,milk);
      for(let i=-3;i<=3;i++){
        const c=['#795336','#3c757e','#da9637','#4e7964'][Math.abs(i)];
        round(x+i*.268,2.06,-1.058,.091,.292,c,.112,7);
        round(x+i*.268,2.226,-1.058,.058,.071,brass,.04,7);
      }
      for(let i=0;i<5;i++)round(x+(i-2)*.303,1.253,-1.037,.104,.26,milk,.14,9);
      if(j)lamp(x,2.825,1.02);
    }
    for(const y of [.37,.675]){
      box(0,y,.596,width,.27,.063,'#756c53');
      box(0,y-.131,.625,width,.044,.058,steel);
      for(let j=-14;j<=14;j++){
        const x=j*.302,c=['#d58d29','#94af4a','#dfba71','#a54733','#5d8137','#efdfbc'][Math.abs(j+(y>.5?3:0))%6];
        face(x,y,.639,.283,.201,milk);
        face(x,y,.643,.258,.166,c);
        for(let i=-1;i<=1;i++)disk(x+i*.07,y+.032*Math.sin(i*8+j),.649,.029,i%2?'#787239':'#e9bf79');
      }
    }
    for(let j=-3;j<=3;j++)box(j*1.237,.542,.659,.025,.682,.027,steel);
    for(const k of sides){
      box(k*2.711,3.666,3,.211,.284,9.2,wall);
      for(let j=0;j<24;j++)oval(k*2.719,3.51-.091*Math.cos(j*3),-.982+j*.363,.174,.155,.245,j%2?'#51683d':'#668045',6);
    }
  }else if(spicy){
    aquarium(3.347,1.853,-1.177,2.397);
    backbar(-3.395,2.056);
    box(-.15,1.8,-1.333,4.277,1.613,.178,'#66342c');
    for(let j=-3;j<=3;j++){
      box(j*.511,1.564,-1.162,.489,.258,.327,ink);
      for(let i=0;i<4;i++)round(j*.511+(i-1.5)*.111,1.747,-1.054,.047,.106,milk,.048,7);
      if(j)lamp(j*.96,2.751+(j%2)*.105,.842);
    }
    for(const s of sides){
      box(s*3.842,3.603,3.02,1.8,.672,9.3,wall);
      for(let j=0;j<9;j++)round(s*3.785,3.26,j*.941-.693,.093,.031,glow,.093,8);
    }
    box(0,.721,.594,width,.065,.028,'#f16346');
    box(0,.262,.594,width,.039,.028,'#e4bc95');
  }else if(cosmic){
    grill(-1.643,3.97);backbar(2.199,2.784);
    box(2.252,1.759,-1.375,3.61,2.277,.08,accent);
    for(let j=-15;j<=15;j++)for(let i=0;i<3;i++){
      const x=j*.236,y=.281+.231*i;
      face(x,y,.584,.221,.217,(j+i)%3?'#465493':milk);
      if((j+i)%3===0)disk(x,y,.59,.069,accent);
    }
    for(const k of sides){
      box(k*3.906,1.443,-.097,.316,2.925,.511,accent);
      box(k*3.906,1.189,.176,.288,.281,.047,milk);
      add(new T.CylinderGeometry(.144,.144,9.25,10).rotateX(pi/2),k*2.424,3.735,3.132,steel);
      for(let j=0;j<6;j++)disk(k*3.921+.437*Math.cos(2.3*j),2.989+.477*Math.sin(2.3*j),-.343,.213,j%2?'#ffca29':'#54abac');
    }
    box(0,3.421,-.493,6.682,.027,.081,'#6dffff');
  }else if(hibachi){
    grill(0,4.185);
    for(const s of sides){
      box(s*3.052,1.111,-1.204,1.534,2.204,.392,ink);
      for(let j=0;j<3;j++){
        box(s*3.052,.887+j*.444,-.932,1.489,.047,.298,steel);
        for(let i=-3;i<=3;i++)round(s*3.052+.188*i,1.045+j*.444,-.866,.077,.266,i%2?milk:'#ddbd8c',.051,7);
      }
    }
    for(let j=-9;j<=9;j++){
      box(j*.39,.497,.588,.31,.561,.022,accent);
      face(j*.39,.463,.61,.033,.312,milk);
    }
    box(0,3.251,-.272,9.532,1.052,.85,ink);
    for(const y of [2.844,3.679])box(0,y,.163,9.493,.079,.04,accent);
  }else if(imbibe){
    backbar(-2.574,2.89);backbar(2.627,2.831);
    box(0,1.516,-1.378,2.052,1.813,.101,ink);
    for(let i=-3;i<=3;i++){
      const x=i*.244;
      round(x,1.36,-1.15,.041,.648,brass,.04,8);
      box(x,1.691,-1.15,.072,.146,.092,i%2?milk:accent);
      rod([x,1.508,-1.173],[x,1.404,-.923],.027,steel);
    }
    for(let j=-8;j<=8;j++){
      const x=j*.469,y=.46+.089*(j%2);
      disk(x,y,.588,.208,ink);
      disk(x,y,.592,.072,['#ffc433','#bd3730','#64a081'][Math.abs(j%3)]);disk(x,y,.596,.013,milk);
    }
    for(const k of sides){
      lamp(2.978*k,2.381,.416);
      // Compact arcade cabinets tucked against the glass beyond the last seats.
      g.place(3.964*k,7.196,-pi+k*.144);
      box(0,.489,0,.701,.978,.521,ink);
      box(0,1.447,-.076,.719,1.075,.388,accent);
      face(0,1.442,.125,.615,.601,'#153346');
      for(let j=-3;j<=3;j++)for(let i=-2;i<3;i++){
        if((j+i)%3)face(j*.067,1.488+i*.067,.132,.05,.034,i%2?'#629ccb':'#ed934a');
      }
      box(0,1.013,.174,.749,.082,.358,wood);
      for(const a of sides){
        round(a*.147,1.109,.189,.018,.124,ink,.018,6);
        oval(a*.147,1.167,.189,.047,.047,.047,a<0?'#c84125':'#499ae0',6);
      }
      g.place();
    }
    for(let j=-6;j<=6;j++)for(let i=0;i<4;i++)face(j*.7,3.389+.093*i,-1.361,.665,.069,(i+j)%2?accent:'#363848');
  }else if(dip){
    grill(-1.15,4.127);
    for(let j=-2;j<=2;j++){
      const x=-1.132+j*.481;
      box(x,1.931,-.871,.031,.416,.034,ink);
      disk(x,1.639,-.845,.129,ink);disk(x,1.639,-.839,.106,'#424042');
    }
    box(0,3.065,-.381,9.555,1.751,1.72,'#a6513f');
    for(let i=0;i<7;i++)for(let j=-19;j<=19;j++)if((j+i)%2){
      add(new T.PlaneGeometry(.111,.111).rotateZ(pi/4),j*.241,2.326+i*.239,.483,'#d28c70');
    }
    box(2.462,1.335,-1.16,2.307,1.47,.242,'#6c4131');
    for(let j=0;j<3;j++){
      box(2.463,.987+j*.369,-.977,2.344,.056,.544,wood);
      for(let i=-3;i<=3;i++)round(2.46+.288*i,1.103+j*.37,-.904,.102,.156,i%2?milk:brass,.101,7);
    }
    for(const s of sides)for(let j=0;j<4;j++){
      const z=1.392+j*1.84;
      disk(s*4.634,3.42,z,.231,milk,-s*pi/2);
      disk(s*4.619,3.42,z,.167,accent,-s*pi/2);
    }
  }else if(vimala){
    box(-1.68,1.89,-1.349,5.826,3.8,.151,'#a76044');
    backbar(2.864,2.492);
    for(const x of [-3.192,-.048]){
      box(x,1.743,-1.198,1.366,1.886,.102,milk);
      face(x,1.744,-1.133,1.202,1.703,'#94bebb');
    }
    box(-1.597,1.925,-1.221,1.673,1.737,.198,wood);
    for(let j=-4;j<=4;j++)for(let i=0;i<8;i++){
      const x=-1.597+j*.171,y=1.245+.19*i;
      disk(x,y,-1.113,.081,ink);disk(x,y,-1.108,.036,(i+j)%3?brass:'#855034');
    }
    for(const x of [-3.239,-1.655,1.655,3.239])lamp(x,2.315,.632);
    for(const k of sides){
      window(k,1.934,1.892);window(k,5.489,1.892);
      box(k*4.342,1.09,3.703,.502,.271,1.33,wood);
      for(let i=-3;i<=3;i++){
        add(new T.SphereGeometry(1,6,4).scale(.117,.322,.102).rotateX(i*.256),k*4.341,1.481,3.703+i*.174,i%2?'#778639':'#4a703f');
      }
    }
    for(const k of sides)for(let i=0;i<8;i++){
      add(new T.ConeGeometry(.087,.269,5).rotateZ(i*pi/4),k*3.75+.148*Math.sin(-i*pi/4),3.074+.148*Math.cos(i*pi/4),.037,'#ffc363');
    }
  }else if(min){
    grill(-1.993,2.626);backbar(2.676,2.042);
    box(0,1.643,-1.28,2.11,1.183,.264,ink);
    face(0,1.643,-1.133,1.94,1.017,'#afbec6');
    for(const s of sides){
      box(1.501*s,3.691,2.241,.778,.092,1.771,ink);
      for(let i=-3;i<=3;i++){
        const x=s*1.501+.193*(i%2),z=2.24+i*.219,y=2.698+.21*Math.cos(i*3);
        box(x,(3.688+y)/2,z,.017,3.688-y,.017,ink);
        oval(x,y,z,.078,.101,.078,glow,7);
      }
      box(s*4.706,2.069,4.091,.129,2.128,.647,accent);
      box(s*4.489,2.048,4.091,.049,1.021,.508,ink);
      face(s*4.454,2.048,4.091,.402,.918,milk,-s*pi/2);
      disk(s*4.439,2.101,4.091,.136,accent,-s*pi/2);
      for(const z of [3.212,5.028])box(s*3.911,.988,z,1.259,.449,.053,'#645953');
    }
  }else if(squid){
    aquarium(0,1.621,-1.222,3.211);
    for(const k of sides){
      fish(k*2.937,2.003,-1.219,2.556,steel);
      box(k*3.211,1.121,.174,1.021,.146,.547,steel);
      for(let i=-2;i<=2;i++)oval(k*3.211+i*.181,1.23,.222,.081,.028,.145,milk,7);
      box(k*3.637,3.692,3.132,.184,.51,9.32,milk);
    }
    for(let i=-4;i<=4;i++)round(i*.823,3.91,1.816,.105,.044,glow,.102,8);
  }
  // In-game menus and word signs. Never copy a business logo or wall artwork.
  const title=dip?'Mama Dip’s Kitchen':med?'Mediterranean Deli':imbibe?'ROUGAROU':vimala?'Vimala’s Curryblossom Cafe':squid?'Squid’s':lantern?'L A N T E R N':cosmic?'COSMIC CANTINA':name;
  const mount=dip?.51:hibachi?.207:-.513;
  const signColor=cosmic?'#8bf6ef':med?accent:lantern?'#ffd78f':milk;
  const sw=med||vimala?4.36:cosmic||hibachi||dip?3.792:2.675;
  const sy=spicy?3.32:lantern?2.941:3.03;
  if(!dip&&!hibachi){
    box(0,sy,mount-.066,sw+.105,.622,.116,med?accent:wood);
    for(const s of sides)box(s*sw*.387,(sy+3.94)/2,mount-.067,.026,3.94-sy,.026,ink);
  }
  sign(title,0,sy,mount,sw,.551,0,signColor,med?milk:cosmic||spicy||hibachi?ink:accent);
  const cards=med||lantern||vimala||squid;
  for(const item of plan.counters){
    const y=cards?1.181:dip?2.461:2.258,z=cards?.039:dip?.505:.142;
    const w=cards?1.146:1.659,h=cards?.252:.334;
    if(!cards&&!dip)for(const s of sides)box(item.x+s*.656,3.08,z,.013,1.68,.013,ink);
    box(item.x,y,z,w+.058,h+.053,.049,hibachi?accent:spicy?steel:brass);
    if(cards)box(item.x,1.039,z,.051,.109,.061,brass);
    sign(item.name,item.x,y,z+.03,w,h,0,cards||min?ink:milk,cards||min?milk:dip||spicy?accent:ink);
  }
  const staff=parts();
  person(staff,1+Object.keys(rooms).indexOf(name),false,true);
  g.add(staff.geometry().rotateY(-.18),.932,.018,-.514);
  finish(scene);
  return g.geometry();
}
