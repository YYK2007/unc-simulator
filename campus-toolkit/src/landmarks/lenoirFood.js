import * as T from 'three';
import {rng} from '../geom.js';
import {parts,texture} from './lenoirModel.js';
import {savedLook,skinColor} from '../style.js';
import {isDrink} from '../menu.mjs';

const porcelain='#f3f1e6',lettuce='#70a644',crust='#bf661e',cream='#ffd58f',tomato='#c73e1e',gold='#f8b13e';
const liquids={Coffee:'#582d1c',Matcha:'#8caa59','Iced tea':'#a36525',Water:'#acd8e3',Shake:'#f3a4a2','Milk tea':'#cc9664',Cocoa:'#7d4024',
  Espresso:'#401a0f',Mocha:'#824023',Latte:'#cb8e56','Iced coffee':'#9c613e','Fruit tea':'#db7330'};
// A fictional meal card. The hand follows the view even while walking.
export function diningCard(camera,granville=false){
  const hand=new T.Group(),g=parts(),skin=skinColor(savedLook()[4]);
  camera.add(hand);hand.visible=false;
  g.box(0,0,0,.097,.061,.002,'#d9ecf6');
  const arm=new T.Mesh(new T.CylinderGeometry(.021,.044,1,16),new T.MeshLambertMaterial({color:skin}));
  camera.add(arm);
  const elbow=new T.Vector3(.185,-.29,-.12),wrist=new T.Vector3(),axis=new T.Vector3(0,1,0);
  g.oval(.063,-.022,-.013,.025,.024,.022,skin,12);
  g.oval(.057,-.017,-.013,.027,.027,.021,skin,14);
  for(let i=0;i<4;i++)g.rod([.047,.004-i*.011,-.011],[.008,.008-i*.012,-.01],.008,skin,.006);
  g.rod([.064,-.016,.001],[.032,-.014,.009],.011,skin,.008);
  g.oval(.031,-.014,.009,.01,.008,.008,skin,10);
  g.finish(hand);
  const map=texture(320,200,ctx=>{
    ctx.fillStyle='#edf7fc';ctx.fillRect(0,0,320,200);
    ctx.fillStyle=granville?'#713b2f':'#163857';ctx.fillRect(0,0,320,54);
    ctx.fillStyle='#ffffff';ctx.font='600 24px Arial';ctx.fillText(granville?'GRANVILLE':'ONE CARD',17,36);
    ctx.font='600 15px Arial';ctx.fillText('GAME',245,33);
    ctx.fillStyle='#82b6dc';ctx.fillRect(17,70,83,110);
    ctx.fillStyle='#214a6b';ctx.beginPath();ctx.arc(58,108,20,0,Math.PI*2);ctx.fill();
    ctx.beginPath();ctx.arc(58,172,35,Math.PI,2*Math.PI);ctx.fill();
    ctx.font='bold 21px Arial';ctx.fillText('Meal plan',115,99);
    for(let j=0;j<3;j++)ctx.fillRect(115,118+j*15,143-j*19,4);
  });
  const face=new T.Mesh(new T.PlaneGeometry(.095,.059),new T.MeshBasicMaterial({map}));
  face.position.z=.0012;hand.add(face);
  return elapsed=>{
    arm.visible=hand.visible=elapsed>=0&&elapsed<1210;
    if(!hand.visible)return;
    const u=T.MathUtils.smoothstep(elapsed,0,348)*(1-T.MathUtils.smoothstep(elapsed,832,1210));
    const tap=Math.sin(Math.PI*T.MathUtils.smoothstep(elapsed,352,881));
    hand.position.set(.052+.118*(1-u)-.053*tap,-.094-.448*(1-u)+.024*tap,-.345-.17*tap);
    hand.rotation.set(-.247-.421*tap,-.176,-.138+.32*(1-u));
    // Pivot the wrist without rotating the entire forearm out of the sleeve.
    wrist.set(.068,-.025,-.012).applyQuaternion(hand.quaternion).add(hand.position);
    arm.position.lerpVectors(elbow,wrist,.5);
    arm.scale.y=wrist.sub(elbow).length();
    arm.quaternion.setFromUnitVectors(axis,wrist.normalize());
  };
}
export function makeMeal(name,id,combo=false,outfit=savedLook(),extras={}){
  const group=new T.Group(),pieces=[],r=rng(name.length*631);
  const g=parts(),{box,round,oval,rod,add}=g;
  const drink=isDrink(name),ice=id==='scoop'||name==='Ice cream';
  const bowl=!drink&&/bowl|curry|biryani|hibachi|Gumbo|Hummus|Pasta|Tortellini|Tikka|masala|[Ss]oup|Stew|Ramen|Donburi|Salad|[Ff]ruit|[Mm]ac & cheese|Japchae|Bibimbap/.test(name);
  const mat=new T.MeshPhongMaterial({vertexColors:true,shininess:14,specular:0x22201e});
  function plate(){
    round(0,.006,0,.104,.014,'#bac0bb',.139,32);
    round(0,.017,0,.139,.013,porcelain,.163,32);
    round(0,.023,0,.134,.004,'#deded5',.14,32);
  }
  function waffle(x,y,z,size,c,twist=0){
    g.place(x,z,twist);
    for(let j=-3;j<=3;j++){
      const length=Math.sqrt(1-j*j/13)*size;
      box(j*size/7,y,0,size*.077,.004,length,c);
      box(0,y+.003,j*size/7,length,.004,size*.077,c);
    }
    g.place();
  }
  if(drink||ice){
    const cone=name==='Waffle cone';
    if(drink){
      add(new T.CylinderGeometry(.053,.034,.151,28,1,true),0,.0755,0,porcelain);
      add(new T.CylinderGeometry(.032,.05,.149,28,1,true).rotateX(Math.PI),0,.076,0,'#e0dccc');
      round(0,.003,0,.034,.005,porcelain);
      add(new T.CylinderGeometry(.0485,.0415,.055,28,1,true),0,.079,0,name==='Coffee'?'#a6794a':'#6496b8');
      add(new T.TorusGeometry(.052,.003,6,28).rotateX(Math.PI/2),0,.15,0,porcelain);
    }else{
      round(0,.074,0,cone?.007:.033,.148,cone?crust:porcelain,.052,24);
      round(0,.149,0,.055,.005,cone?cream:porcelain,.055,24);
    }
  }else{
    if(!extras.side&&!extras.portion)plate();
    if(id==='chicken'){
      box(0,.027,0,.181,.003,.182,'#fff6eb',.46);
      for(let j=-4;j<=4;j++)box(j*.018,.029,0,.004,.001,.151,'#d85b5b');
    }
    if(bowl){
      round(0,.052,0,.067,.064,'#49677b',.116,26);
      round(0,.079,0,.114,.018,porcelain,.119,26);
    }
  }
  if(bowl||drink||ice||id==='chicken'||!extras.side&&!extras.portion)g.finish(group,mat);
  for(let j=0;j<3;j++){
    const x=(j-1)*.078,z=j===1?.04:-.03,theta=j*Math.PI*2/3;
    function slice(radius,y,h,c,top=radius){
      add(new T.CylinderGeometry(top,radius,h,14,1,false,theta,2.095),0,y,0,c);
      for(const a of [theta,theta+2.094]){
        const u=radius*.5;
        box(u*Math.sin(a),y,u*Math.cos(a),.001,h,radius,c,a);
      }
    }
    if(drink){
      const liquid=liquids[name]||'#9e6225';
      const y=.14-j*.046;
      round(0,y,0,.05-.0056*j,.002,liquid,.05-.0056*j,28);
      if(/tea$|Water|drink|Iced/.test(name))for(let k=0;k<3;k++)box((r()-.5)*.043,y+.004,(r()-.5)*.045,.018,.013,.018,'#d7d5bd',r()*3);
      else if(name==='Shake'||name==='Latte')for(let k=0;k<4;k++)oval(0,y+.007+k*.004,.009*k-.013,.027-.004*k,.005,.009,porcelain);
      else oval(0,y+.002,0,.031,.002,.029,'#e0b06a');
      if(id==='mint')for(const s of [-1,1])oval(.014*s,y+.009,.004,.015,.003,.009,'#66853a',8);
    }else if(name==='Chicken biryani'||name==='Chicken curry'||name==='Steak hibachi'||name==='Gumbo'){
      const curry=name==='Chicken curry'||name==='Gumbo',rice=!curry||j===2;
      const under=rice?'#f2c264':name==='Gumbo'?'#813a17':'#b54b16';
      slice(.112,.085,.012,under);
      for(let i=0;i<(rice?166:36);i++){
        const a=theta+.02+r()*2.051,d=Math.sqrt(r())*.108;
        const u=Math.sin(a)*d,v=Math.cos(a)*d,y=.092+r()*.008+(rice?.028*(1-d/.112):0);
        if(rice)box(u,y,v,.0033,.004,.012,[porcelain,'#ffe2a2','#dd8732','#fff4d5'][i%4],r()*3);
        else oval(u,.094,v,.015,.006,.014,i%4?under:'#d16c21',6);
      }
      for(let i=0;i<5;i++){
        const a=theta+.19+i*.397,d=.033+(i%2)*.046;
        const u=Math.sin(a)*d,v=Math.cos(a)*d,y=.111+(rice?.015:0);
        const dark=name==='Steak hibachi'||name==='Gumbo';
        if(!curry||!rice)box(u,y,v,.029,.022,.027,dark?'#672c1a':i%2?'#bd5718':'#8c3c11',a);
        for(let k=0;k<4;k++)box(u+(r()-.5)*.032,y+.015,v+(r()-.5)*.032,.009,.002,.005,k%2?'#619335':'#d1842c',r()*3);
      }
    }else if(name==='Bibimbap'||name==='Japchae'){
      const rice=name==='Bibimbap';
      slice(.112,.087,.013,rice?porcelain:'#916133');
      if(!rice)for(let i=0;i<10;i++){
        const noodle=new T.TorusGeometry(.044+r()*.06,.0028,5,16,1.79);
        add(noodle.rotateZ(theta+.153).rotateX(Math.PI/2),0,.102+r()*.025,0,i%3?'#a88048':'#dfb865');
      }
      for(let i=0;i<62;i++){
        const a=theta+r()*2.09,d=.039+r()*.067;
        const c=['#dd571e','#548136','#6c301c','#ebc794','#305928','#983937'][2*j+(a-theta>1?1:0)];
        box(d*Math.sin(a),.117+.019*r(),d*Math.cos(a),.007,.006,.032,c,r()*1.9);
      }
      if(rice&&j===2){
        oval(0,.146,0,.054,.006,.049,porcelain,16);
        oval(0,.154,.003,.028,.014,.026,'#f7a920',14);
      }
    }else if(name==='Dumplings'){
      const u=x*.99;
      oval(u,.052,z,.034,.029,.054,'#e8bb85',14);
      for(let i=-4;i<=4;i++)oval(u+.005*Math.sin(i*2),.079-i*i*.0015,z+i*.012,.009,.01,.008,'#ffe0ac',8);
      if(j===2)round(.004,.032,-.064,.038,.009,'#792e19');
    }else if(name==='Grilled salmon'){
      box(x*.83,.059,0,.065,.052,.109,'#d87043',.05);
      for(let k=-2;k<=2;k++)box(x*.83,.086,k*.02,.063,.003,.005,'#8b3e22',-.13);
      for(let k=0;k<5;k++)box(x*.83+.002*k,.041,.073+.005*k,.072,.007,.009,k%2?'#538127':'#6d9b37',.08);
      if(j===2)round(.091,.091,-.013,.033,.009,'#ffe05d',.031,10);
    }else if(name==='Shrimp'){
      for(const k of [-1,1]){
        const u=x*.9,v=k*.045;
        add(new T.TorusGeometry(.023,.011,8,14,4.76).rotateX(Math.PI/2),u,.038,v,'#efa375');
        for(let i=1;i<6;i++)oval(u+.023*Math.sin(i*.733),.046,v+.023*Math.cos(i*.733),.007,.004,.007,porcelain,6);
        box(u+.023,.038,v-.015,.016,.013,.028,'#d85b3d',-.33);
      }
    }else if(name==='Vegetable samosa'){
      const u=x*.91;
      round(u,.058,z,.058,.071,'#c37825',.005,3);
      for(let k=0;k<8;k++)oval(u+.004*k,.091-k*.009,z-.003*k,.008,.005,.006,'#ecab4e',6);
      if(j===2)for(let i=0;i<2;i++)round(.061+i*.04,.032,.071-i*.027,.026,.009,i?lettuce:tomato,.026,14);
    }else if(/Chicken fingers|[Ww]ings|Falafel|Hush puppies/.test(name)){
      const ball=name==='Falafel'||name==='Hush puppies',wing=name==='Wings';
      const u=x*.94,v=z*.71,base=wing?'#a03d19':name==='Vegan wings'?'#b94715':name==='Hush puppies'?'#ae5a1e':ball?'#743514':'#d48426';
      oval(u,.058,v,.033,.031,ball?.034:.074,base,12);
      for(let k=0;k<65;k++){
        const a=r()*Math.PI*2,d=Math.sqrt(r());
        oval(u+.032*d*Math.cos(a),.058+.031*Math.sqrt(1-d*d),v+(ball?.033:.074)*d*Math.sin(a),.005,.004,.005,
          k%4?base:wing?'#ca541d':ball?'#ab6d35':'#efa737',6);
      }
      if(wing)rod([u,.053,v+.056],[u+.01,.067,v+.094],.006,cream,.011);
    }else if(name==='Cheesesteak'){
      const u=x*.87;
      for(const k of [-1,1])oval(u,.061,k*.031,.045,.039,.026,'#e7923b',12);
      for(let i=0;i<20;i++)box(u+.078*(r()-.5),.086+.012*r(),(r()-.5)*.033,.016,.011,.023,i%5?'#77391b':'#fff18b',r()*2);
    }else if(/BLT|Po’ boy|Turkey sandwich/.test(name)){
      const u=x*.81,n=name==='Triple BLT'?3:1;
      for(let i=0;i<=n;i++){
        const y=.035+i*.031;
        box(u,y,0,.063,.018,.138,'#ce8941');
        box(u,y+.009,0,.061,.003,.133,'#f3c47b');
        if(i===n)break;
        for(let k=0;k<4;k++)box(u,y+.014,k*.035-.057,.069,.006,.03,name==='Turkey sandwich'?'#e9ad87':'#8d3914',.13);
        for(let k=0;k<6;k++)oval(u+Math.sin(k)*.015,y+.02,.029*k-.073,.017,.004,.017,k%2?lettuce:tomato,7);
      }
    }else if(name==='Sup dog'){
      const u=(j-1)*.076;
      for(const s of [-1,1])box(u,.061,s*.026,.076,.066,.041,'#e8ac60');
      rod([u-.038,.089,0],[u+.038,.089,0],.022,'#a9391c',.022,12);
      for(let k=0;k<6;k++)box(u-.031+.012*k,.111,0,.006,.005,.032,gold,k%2?.4:-.4);
    }else if(name==='Onigiri'){
      round(x,.047,z,.048,.041,'#fff4df',.043,3);
      box(x,.069,z+.019,.039,.003,.049,'#263b2e');
      box(x,.048,z+.042,.039,.044,.006,'#263b2e');
    }else if(name==='Hash browns'){
      for(let k=0;k<56;k++)box(x*.81+(r()-.5)*.039,.034+r()*.017,(r()-.5)*.127,.007,.009,.047,k%3?'#df9445':'#a25320',r()*2.9);
    }else if(id==='fruit'){
      if(name==='Banana'){
        add(new T.TorusGeometry(.155,.024,10,11,.56).rotateZ(.726+.56*j).rotateX(Math.PI/2),0,.052,-.107,'#efbd35');
      }else{
        const apple=name==='Apple';
        const turn=theta-Math.PI/2,tau=Math.PI*2/3;
        const skin=apple?'#ad3227':'#f59816';
        add(new T.SphereGeometry(.052,16,22,turn,tau).scale(1,apple?.93:1,1),0,.077,0,skin);
        for(const angle of [turn,turn+tau]){
          add(new T.CircleGeometry(.051,18,-Math.PI/2,Math.PI).rotateX(angle===turn?0:Math.PI).rotateY(Math.PI+angle).scale(1,apple?.93:1,1),
            0,.077,0,apple?'#fff1bc':'#ffcb52');
        }
        for(let k=0;k<54;k++){
          const a=turn+r()*tau,b=.13+r()*2.85,d=.052*Math.sin(b);
          oval(-d*Math.cos(a),.077+(apple?.048:.052)*Math.cos(b),d*Math.sin(a),.0009,.0009,.001,apple?'#e68256':'#ffb835',5);
        }
        if(j===2){
          rod([0,.122,0],[.009,apple?.144:.131,0],.003,apple?'#624025':'#94862f');
          if(apple)oval(.015,.138,0,.017,.002,.008,lettuce);
        }
      }
    }else if(ice){
      oval(x*.31,.222-j*.028,z*.51,.049,.047,.05,['#e3a4ac','#753f30','#f4d8ae'][j],16);
      for(let k=0;k<13;k++)oval(x*.31+(r()-.5)*.059,.258-j*.028,z*.51+(r()-.5)*.053,.004,.004,.003,'#572920');
    }else if(id==='draft'&&name!=='Bagel'){
      const u=x*.78;
      box(u,.044,0,.06,.021,.126,'#ce883b');
      box(u,.059,0,.059,.008,.14,lettuce);
      for(let k=0;k<4;k++)oval(u,.064+.005*k,-.054+.035*k,.031,.009,.027,
        name==='The Independent'?'#578945':name==='The Editorial'?'#b65b3e':'#dfab8b',10);
      box(u,.085,0,.063,.007,.131,'#ffc972');
      box(u,.098,0,.06,.024,.126,'#db9950');
      for(let k=-2;k<=2;k++)box(u,.111,k*.023,.053,.002,.005,'#915323',.2);
    }else if(name==='Crinkle fries'){
      for(let k=0;k<9;k++){
        g.place(x+(r()-.5)*.058,z+(r()-.5)*.057,r()*2.44);
        const y=.038+.005*k;
        box(0,y,0,.013,.012,.093,crust);
        for(let i=-4;i<=4;i++)box(0,y+.006,i*.01,.014,.009,.008,k%2?'#eda63b':gold);
        g.place();
      }
    }else if(id==='bojangles'||name==='Chicken biscuit'||name==='Fries'){
      if(name==='Chicken Supremes'){
        oval(x,.049,z,.028,.025,.078,'#c87520',12);
        for(let k=0;k<36;k++)oval(x+(r()-.5)*.041,.067+r()*.008,z+(r()-.5)*.118,.006,.006,.008,k%2?gold:crust,6);
      }else if(name==='Seasoned fries'||name==='Fries'){
        for(let k=0;k<12;k++){
          const u=x+(r()-.5)*.051,y=.036+.004*k,v=z+(r()-.5)*.068;
          box(u,y,v,.01,.012,.078,k%2?'#ee9f39':gold,r()*1.32);
          oval(u,y+.006,v,.0016,.0011,.002,'#96330b',5);
        }
      }else{
        const sweet=name==='Bo-Berry biscuit';
        slice(.081,.043,.029,'#e6a558');
        if(!sweet){
          slice(.088,.072,.035,'#bc5e1e');
          for(let k=0;k<90;k++){
            const a=theta+r()*2.09,d=.083+r()*.012;
            oval(d*Math.sin(a),.059+r()*.026,d*Math.cos(a),.009,.007,.009,['#9e4216','#d87c23','#ce671c'][k%3],6);
          }
        }
        const y=sweet?.074:.106;
        slice(.082,y,.031,'#edb764',.075);
        for(let k=0;k<72;k++){
          const a=theta+r()*2.09,d=Math.sqrt(r())*.068;
          oval(d*Math.sin(a),y+.015+(1-d/.071)*.008,d*Math.cos(a),.009,.005,.011,sweet&&k%6===0?'#553464':k%4?'#e0a056':cream,6);
        }
        if(sweet)for(let k=0;k<4;k++)box(.034*Math.sin(theta+.4+k*.36),y+.022,.034*Math.cos(theta+.4+k*.36),.009,.005,.068,porcelain,theta+.4+k*.36);
      }
    }else if(/chicken sandwich/i.test(name)||name==='Burger'){
      slice(.083,.043,.025,crust,.086);
      slice(.084,.058,.011,cream);
      slice(.091,.074,.024,name==='Burger'?'#652e19':name.startsWith('Spicy')?'#ad3d15':'#b96319');
      for(let k=0;k<62;k++){
        const a=theta+r()*2.094;
        const d=.088+r()*.009;
        oval(d*Math.sin(a),.063+r()*.022,d*Math.cos(a),.008,.006,.007,
          name==='Burger'?'#84452a':k%3?crust:'#da8a34',6);
      }
      if(name==='Burger')slice(.089,.091,.013,lettuce);
      else round(.071*Math.sin(theta+.93),.092,.071*Math.cos(theta+.93),.026,.009,'#86963e');
      slice(.087,.104,.019,'#eca449');
      // Closed slices keep a cut edge when the adjacent bite has been taken.
      for(let i=0;i<6;i++){
        const a=i*Math.PI/12,b=a+Math.PI/12;
        const y1=.113+Math.sin(a)*.041,y2=.113+Math.sin(b)*.041;
        slice(.087*Math.cos(a),(y1+y2)/2,y2-y1,'#c67928',.087*Math.cos(b));
      }
      for(let k=0;k<19;k++){
        const a=theta+r()*2.09,d=Math.sqrt(r())*.078;
        oval(d*Math.sin(a),.113+.041*Math.sqrt(1-(d/.087)**2),d*Math.cos(a),.0014,.001,.003,cream,6);
      }
    }else if(name==='Nuggets'){
      for(let k=0;k<(j===2?2:3);k++){
        const a=theta+k*2*Math.PI/9,d=k===2?.041:.092;
        const u=d*Math.cos(a),v=d*Math.sin(a);
        oval(u,.046,v,.035,.021,.03,k%2?'#b85b1b':'#d8882c');
        for(let m=0;m<17;m++)oval(u+(r()-.5)*.045,.062,v+(r()-.5)*.038,.005,.005,.006,m%2?gold:crust,6);
      }
    }else if(name==='Quarter chicken'||name==='Roast chicken'){
      const peruvian=id==='alpaca';
      if(j===0){
        oval(-.034,.068,-.033,.071,.044,.056,peruvian?'#9f4218':'#d48238',16);
        rod([-.05,.083,-.031],[-.117,.057,.019],.037,crust,.013);
        oval(-.121,.057,.023,.016,.015,.017,cream);
        for(let i=0;i<5;i++)box(-.064+.014*i,.109,-.031,.004,.003,.057,'#692608',.43);
      }else for(let i=0;i<21;i++){
        const u=j===1?.064+r()*.03:(r()-.5)*.106,v=j===1?r()*.094-.063:.07+r()*.028;
        if(j===1)box(u,.033+r()*.016,v,.011,.01,.059,peruvian?gold:lettuce,r()*1.2);
        else oval(u,.037+r()*.019,v,.012,.008,.014,peruvian?'#552621':'#d98221',6);
      }
    }else if(name==='Waffle fries'||name==='Waffle'){
      if(name==='Waffle'){
        const u=.066*(j-1);
        box(u,.039,0,.066,.023,.191,crust);
        waffle(u,.055,-.047,.094,gold);waffle(u,.055,.047,.094,gold);
        if(j===1)box(0,.067,0,.04,.011,.04,cream,.26);
      }
      else for(let k=0;k<5;k++)waffle(x+(r()-.5)*.047,.032+k*.007,z+(r()-.5)*.116,.063,k%2?gold:'#df9026',r()*2);
    }else if(name==='Twister fries'){
      for(let k=0;k<7;k++)add(new T.TorusGeometry(.021,.006,6,14,5.6).rotateX(k*.3+1),x,.046+k*.006,z+(r()-.5)*.066,gold);
    }else if(id==='pizza'||/Pizza|pizza/.test(name)){
      slice(.127,.033,.014,crust);slice(.115,.043,.01,tomato);slice(.112,.051,.007,'#f8c059');
      for(let k=0;k<53;k++){
        const a=theta+.09+r()*1.91,d=Math.sqrt(r())*.104;
        oval(Math.sin(a)*d,.055,Math.cos(a)*d,.009,.002+r()*.003,.007,k%4?'#ffda84':'#d79538',6);
      }
      for(let k=0;k<6;k++){
        const a=theta+(k<4?(k+.5)*.5236:(k-3.5)*1.047),d=(k<4?.087:.041)+r()*.009;
        const u=Math.sin(a)*d,v=Math.cos(a)*d;
        round(u,.06,v,.014,.003,name==='Pepperoni'?'#b33622':name==='Three cheese'?cream:k%2?tomato:lettuce,.014);
        if(name==='Pepperoni')for(let i=0;i<7;i++)oval(u+(r()-.5)*.017,.062,v+(r()-.5)*.017,.002,.001,.001,'#f9a962',5);
      }
      for(const a of [theta,theta+Math.PI/3])box(.064*Math.sin(a),.058,.064*Math.cos(a),.002,.001,.126,'#a25026',a);
    }else if(/roll$/.test(name)){
      for(let i=-1;i<=1;i++){
        round(x*.79,.045,i*.063,.03,.039,'#20301f');
        round(x*.79,.066,i*.063,.027,.006,porcelain);
        round(x*.79,.071,i*.063,.014,.006,name==='Avocado roll'?lettuce:'#ed815a');
        box(x*.79+.009,.075,i*.063,.007,.003,.016,lettuce);
      }
    }else if(/ookie|agel|roissant|rownie|Choc chip|Double cocoa/.test(name)){
      if(/agel/.test(name)){
        const height=name==='Bagel'?0:.046;
        if(height){
          slice(.083,.039,.021,'#bb621d');
          slice(.077,.054,.016,porcelain);
          slice(.086,.069,.019,name==='Egg bagel'?gold:'#f47c53');
        }
        add(new T.TorusGeometry(.058,.031,12,14,Math.PI*2/3).rotateZ(theta).rotateX(Math.PI/2),0,.056+height,0,crust);
        for(let k=0;k<34;k++){
          const a=theta+r()*2.06,d=.056+(r()-.5)*.03;
          oval(d*Math.cos(a),.087+height-(d-.057)**2*16,d*Math.sin(a),.003,.001,.0017,k%4?cream:'#572916',6);
        }
      }
      else if(name==='Croissant')for(let i=-2;i<=2;i++){
        const a=(j-1)*5+i,d=Math.abs(a)/7;
        add(new T.SphereGeometry(1,13,9).scale(.027-d*.012,.043-d*.029,.055-d*.038).rotateY(-a*.146),
          .104*Math.sin(a*.19),.062-d*.019,.113*(1-Math.cos(a*.19))-.037,i%2?'#c26720':'#ef9e43');
      }
      else{
        if(name==='Brownie')box(x,.046,z,.065,.039,.08,'#733c27',j*.86);
        else slice(.085,.038,.024,name==='Double cocoa'?'#864432':'#dc923e',.081);
        for(let k=0;k<16;k++){
          const a=theta+.05+r()*1.99,d=Math.sqrt(r())*.075;
          if(name==='Brownie')oval(x+(r()-.5)*.04,.066,z+(r()-.5)*.044,.004,.003,.004,'#552e1e');
          else oval(Math.sin(a)*d,.05,Math.cos(a)*d,.004,.003,.004,'#552e1e');
        }
      }
    }else if(name==='Tacos'||name==='Pita sandwich'){
      const pita=id==='med',shell=pita?'#edca8c':'#f6bb47';
      rod([x,.041,z-.052],[x,.041,z+.052],.016,shell);
      for(const s of [-1,1])add(new T.CylinderGeometry(.061,.061,pita?.011:.005,18,1,false,0,Math.PI)
        .rotateZ(Math.PI/2-s*.29),x+s*.014,.039,z,shell);
      for(let i=0;i<37;i++){
        const v=(r()-.5)*.101,y=.093-v*v*16+r()*.014;
        const color=pita?['#663722','#9baa40',cream,'#c3492d']:['#7f3519',lettuce,gold,tomato,porcelain];
        box(x+(r()-.5)*.038,y,v+z,.012,.017,.018,color[i%color.length],r()*3);
      }
    }else if(id==='shawarma'){
      const u=(j-1)*.066;
      g.place(.003,0,.49);
      rod([u-.033,.073,0],[u+.033,.073,0],.047,'#edc17f',.047,22);
      for(let k=-1;k<=1;k++){
        let last;
        for(let i=-4;i<=4;i++){
          const a=i*.37,p=[u+.021*k+.002*i,.073+.047*Math.cos(a),.047*Math.sin(a)];
          if(last)rod(last,p,.0019,i%3?'#99582f':'#bb763f',.0019,5);
          last=p;
        }
      }
      for(const s of [-1,1])for(let i=0;i<35;i++){
        const d=.037*Math.sqrt(r()),c=['#9e4922','#c38540','#8eaf42',cream,tomato][i%5];
        box(u+.034*s,.073+d*Math.cos(i),d*Math.sin(i),.006+r()*.007,.012,.013,c,i*.67);
      }
      if(j===2)rod([u-.021,.073,0],[u+.028,.073,0],.0485,'#f6edd7',.049,20);
      g.place();
    }else if(/urrito|wrap/.test(name)){
      const u=(j-1)*.066,smothered=id==='bandidos';
      rod([u-.033,.075,0],[u+.033,.075,0],.049,name==='Veggie wrap'?'#a9b470':'#e4ba7c',.049,22);
      for(let k=0;k<30;k++){
        const d=Math.sqrt(r())*.038;
        box(u+.033,.075+d*Math.cos(k),d*Math.sin(k),.008,.013,.012,[tomato,lettuce,cream,'#904c29'][k%4],r());
        if(smothered){
          oval(u+(r()-.5)*.055,.121,r()*.048-.024,.016,.006,.017,'#b03a21',6);
          box(u+(r()-.5)*.056,.127,r()*.047-.021,.017,.002,.003,k%2?gold:cream,r()*3);
        }
      }
    }else if(/Sandwich|cheese$|toast/.test(name)&&!bowl){
      box(x*.82,.038,0,.061,.024,.144,crust);
      box(x*.82,.053,0,.064,.01,.146,name==='Sandwich'?lettuce:gold);
      box(x*.82,.071,0,.061,.027,.144,'#dda24d');
      for(let k=-3;k<=3;k++)box(x*.82,.085,k*.019,.058,.001,.002,crust,.12);
      if(name==='Sandwich'){
        oval(x*.82,.06,.066,.036,.006,.026,tomato);
        for(let k=0;k<4;k++)box(x*.82+k*.014-.022,.055,.078,.024,.005,.022,lettuce,k);
      }else if(name==='French toast'){
        for(let i=0;i<5;i++)oval(x*.81,.087,.022*i-.04,.031,.002,.016,'#8f4116');
        if(j===1)box(0,.096,0,.039,.014,.033,'#fff6b3',.34);
      }
    }else if(id==='zayka'){
      const rice=j===2,tikka=name==='Chicken tikka masala';
      slice(.114,.086,.013,rice?porcelain:tikka?'#d76123':'#a63c19');
      for(let k=0;k<(rice?95:tikka?16:41);k++){
        const a=theta+.1+r()*1.9,d=Math.sqrt(r())*.101;
        const u=d*Math.sin(a),v=d*Math.cos(a),y=.092+r()*.012;
        if(rice)box(u,y,v,.005,.007,.012,k%6?porcelain:cream,a);
        else if(tikka)box(u,y,v,.027,.023,.025,k%2?'#db7528':'#b34712',a);
        else oval(u,y,v,.01,.009,.01,k%3?'#d68b3e':'#e2a848',7);
        if(k%4===0)box(u,.115,v,.013,.002,.005,'#497835',a);
      }
    }else if(/Sampler|Hummus|Rice bowl|Poke|Donburi|Veggie plate/.test(name)){
      const y=bowl?.093:.033;
      const colors=({
        'Sampler plate':['#a9bc51','#862f12','#edc886'],
        'Hummus':['#eac18a','#f4d89b','#deab68'],
        'Rice bowl':[porcelain,'#352118','#af4926'],
        'Poke bowl':['#f2866e','#84ac34',porcelain],
        'Donburi':['#79351c',porcelain,'#7a852d'],
        'Veggie plate':id==='alpaca'?['#602916',gold,porcelain]:['#4f893b','#b89b56','#c5492b']
      })[name];
      if(bowl)slice(.113,.085,.011,porcelain);
      const hummus=name==='Hummus'||id==='med'&&j===2;
      for(let i=0;i<42;i++){
        const a=theta+.176+r()*1.74,d=Math.sqrt(r())*.095;
        const u=d*Math.sin(a),v=d*Math.cos(a);
        if(hummus)oval(u,y+.01,v,.028,.014,.025,colors[j],7);
        else if(name==='Poke bowl'&&j===0)box(u,y+.013,v,.019,.019,.025,colors[j],a);
        else oval(u,y+r()*.024,v,.011,.009,.014,i%9?colors[j]:j===0?tomato:lettuce,7);
      }
      if(name==='Donburi'&&j===2){
        oval(-.046,.123,0,.048,.011,.043,porcelain);
        oval(-.046,.133,0,.023,.014,.023,gold);
      }
      if(hummus)round(-.061,.058,.034,.017,.004,'#c39219');
    }else{
      const soup=/Stew|soup|Ramen/.test(name),greens=/Salad|Green/.test(name);
      const colors=name==='Coconut soup'?['#ffe3b7','#ecd2a9','#bc7746']:name==='Tomato soup'?['#bb3821','#c44626','#cc5424']:name==='Ramen'?['#90461a','#efe0ae','#966534']:
        soup?['#7c3821','#d78542','#b05820']:greens?['#92be53',lettuce,tomato]:
        /Pasta|Tortellini|Mac|Nachos/.test(name)?[gold,cream,'#dc821e']:/Fruit/.test(name)?[tomato,'#f6a74a','#83bb46']:[porcelain,lettuce,'#e68d46'];
      const y=bowl?.09:.039;
      if(bowl)slice(.113,.085,.009,colors[0]);
      for(let k=0;k<56;k++){
        const a=theta+.1+r()*1.91,d=Math.sqrt(r())*.1;
        const u=d*Math.sin(a),v=d*Math.cos(a),h=y+r()*(soup?.008:.036);
        if(name==='Nachos')round(u,h,v,.028,.005,colors[k%3],.029,3);
        else if(name==='Green beans')box(u,h,v,.009,.008,.045,colors[k%2],r()*3);
        else if(/Tortellini|Mac/.test(name))add(new T.TorusGeometry(.009,.004,5,8,4.3).rotateX(r()*3),u,h,v,colors[k%3]);
        else oval(u,h,v,.011,.007,.009,colors[k%3],6);
      }
      if(name==='Ramen'){
        for(let k=0;k<8;k++)add(new T.TorusGeometry(.029,.002,4,15,4).rotateZ(k).rotateX(1.49),
          x*.75+(r()-.5)*.041,.105+r()*.011,z*.74+(r()-.5)*.036,cream);
        if(j===0){
          oval(.058,.114,.02,.029,.015,.037,porcelain);
          oval(.058,.128,.02,.017,.006,.017,gold);
        }
        if(j===2)for(let i=0;i<3;i++)box(-.036-i*.021,.13,-.053,.037,.064,.004,'#2c4323',.33);
      }
    }
    pieces.push(g.finish(group,mat));
  }
  if(extras.portion)return {group,pieces};
  if(extras.side){
    const side=makeMeal(extras.side.dish,extras.side.id,false,outfit,{portion:true});
    for(const m of group.children)m.geometry.scale(.666,.78,.666).translate(-.054,.008,0);
    for(const m of side.group.children)m.geometry.scale(.461,.576,.461).translate(.084,.011,0);
    group.add(...side.group.children);
    pieces.push(...side.pieces);
    plate();g.finish(group,mat);
  }
  let cup,liquid;
  if(extras.beverage){
    round(.226,.078,0,.039,.156,'#6a97ac',.051,20);
    round(.226,.153,0,.053,.007,'#cfe3e5',.053,20);
    cup=g.finish(group,mat);
    round(.226,.157,0,.048,.005,liquids[extras.beverage]||'#724022',.048,20);
    if(extras.beverage==='Shake'){
      oval(.226,.162,0,.042,.012,.042,porcelain);
      rod([.219,.159,0],[.204,.238,-.009],.004,tomato);
    }else if(/tea|Water|Iced|drink/.test(extras.beverage)){
      for(let k=-1;k<=1;k++)box(.226+k*.021,.161,.016*Math.cos(k*3),.019,.014,.018,'#ccd9db',k);
    }
    liquid=g.finish(cup,mat);pieces.push(liquid);
  }
  if(combo){
    // Leave space on the tray for the cup and fry carton.
    group.children.forEach(m=>m.geometry.scale(.724,.807,.724).translate(0,.004,.026));
    box(0,-.006,0,.405,.014,.33,'#853037');
    box(0,.002,0,.391,.004,.318,porcelain);
    box(.15,.041,-.077,.088,.079,.103,'#c41939');
    box(.15,.082,-.077,.084,.004,.098,'#8a1420');
    box(.15,.064,-.024,.059,.006,.004,porcelain);
    g.finish(group,mat);
    for(let i=0;i<10;i++)waffle(.15+(r()-.5)*.049,.084+i*.005,-.077+(r()-.5)*.061,.052,i%2?gold:crust,r()*2);
    pieces.push(g.finish(group,mat));
    round(-.142,.081,-.084,.037,.161,porcelain,.057,21);
    round(-.142,.095,-.084,.046,.051,'#c51635',.053,21);
    round(-.142,.168,-.084,.059,.012,porcelain,.054,21);
    round(-.142,.213,-.084,.005,.09,'#c51635');
    cup=g.finish(group,mat);
    pieces.push(cup);
  }
  const skin=skinColor(outfit[4]);
  const width=drink||ice?.056:combo?.192:.147;
  for(const s of [-1,1]){
    if((drink||ice)&&s<0)continue;
    if(extras.beverage&&s>0){
      rod([.218,-.085,.379],[.273,.037,.079],.051,skin,.031,12);
      oval(.269,.051,.041,.029,.038,.05,skin);
      for(let i=0;i<4;i++)rod([.271,.033+i*.013,.02],[.266,.033+i*.013,-.036],.01,skin,.008);
      rod([.27,.059,.04],[.221,.086,.05],.014,skin,.009);
      continue;
    }
    const y=drink||ice?.082:0;
    rod([s*.213,y-.123,.379],[s*width,y-.033,.131],.051,skin,.031,12);
    oval(s*width,y-.025,.098,.042,.029,.071,skin,12);
    rod([s*width,y-.01,.107],[s*(width-.027),y+.031,.071],.018,skin,.012,10);
    oval(s*(width-.027),y+.031,.071,.012,.012,.015,skin);
    for(let i=0;i<4;i++)rod([s*width,y-.02,.018+i*.021],[s*(width-.06),y-.021,.021+i*.018],.011,skin,.009);
  }
  const hands=g.finish(group,mat);
  // A separate right hand reaches for a bite after the tray is set down.
  const utensil=bowl||name==='Ice cream cup';
  rod([.161,-.127,.513],[.021,0,.063],.062,skin,.031,11);
  oval(.008,0,.036,.036,.029,.056,skin,11);
  for(let i=0;i<4;i++){
    const y=.019-i*.012;
    rod([0,y,.017],[-.043,y,.003],.008,skin,.007);
    rod([-.043,y,.003],[-.055,y,-.017],.007,skin,.006);
  }
  rod([.009,.019,.041],[-.031,.031,-.011],.013,skin,.01);
  if(utensil){
    rod([-.006,.039,.054],[-.113,-.02,-.048],.005,'#bdc3c6');
    oval(-.121,-.021,-.056,.022,.005,.014,'#cdd3d6');
  }
  const grip=g.finish(group,mat);grip.visible=false;
  const pants=['#c3a37e','#e8e8e4','#162952','#315883','#46495a'][outfit[1]];
  for(const s of [-1,1]){
    const x=s*.098;
    rod([x,.562,.027],[x,.506,-.364],.09,pants,.086,14);
    rod([x,.506,-.364],[x,.132,-.312],.077,[1,2].includes(outfit[1])?skin:pants,.054,12);
    oval(x,.081,-.354,.079,.065,.141,porcelain);
  }
  const lap=g.finish(null,mat);
  // Regular plates use a matching pair, built left hand first.
  const halfHands=ice||drink?0:hands.geometry.index.count/2;
  return {group,pieces,drink,ice,hands,halfHands,cup,liquid,lap,grip,utensil};
}
