(()=>{const E=GS.E;if(!self.CNT)self.CNT=null;
function botTurn(B){
  const T=()=>E.team(B).filter(u=>!u.x==undefined||true),b=B.bird;
  const P=()=>{const L=B.pats.filter(p=>!p.aboard&&p.st!=='dead'&&!p.fake);return B.greedy===false?L.filter(p=>p.must):L};
  const lzBest=p=>B.M.lz.slice().sort((a,c)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(c.x-p.x,c.z-p.z))[0];
  // Notarzt zuerst
  const doc=E.team(B).find(u=>u.cls==='doc');
  const goTo=(u,g,ad)=>{const r=E.reach(B,u);const gm=E.reach(B,{x:g.x,z:g.z,mob:4,side:'team'},40);const GD=k=>gm.cost[k]>1e8?90:gm.cost[k];let bk=-1,bs=1e9;for(let k=0;k<B.w*B.h;k++)if(r.ok(k)){const p={x:k%B.w,z:k/B.w|0};if(B.fl[k])continue;let d=GD(k);if(ad&&Math.hypot(p.x-g.x,p.z-g.z)>1.5&&d<2)d=2.5;let ex=0;for(const f of E.foes(B))if(E.known(B,f)&&E.los(B,f,p)){ex+=1-E.cover(B,p,f.x,f.z)*.35;}const s=(ad&&d<=1.5?-6:d)+ex*.8*(u.carry?.15:u.cls==='doc'?.9:ad?.6:1)+r.ap(k)*.1;if(s<bs){bs=s;bk=k;}}
    if(bk>=0){const cur=GD(u.z*B.w+u.x),nd=GD(bk);if(ad&&Math.hypot(u.x-g.x,u.z-g.z)<=1.5)return false;if(nd<cur-.4||!ad){E.move(B,u,bk,r);return true;}}return false;};
  const tr=(u)=>{let n=0;while(n++<8&&u.ap>0&&!B.over&&u.hp>0){const p=P().filter(p=>!p.by).sort((a,c)=>(E.ready(a)?1:0)-(E.ready(c)?1:0)||Math.hypot(a.x-u.x,a.z-u.z)-Math.hypot(c.x-u.x,c.z-u.z))[0];if(!p)return;
      if(E.dist(u,p)>1.6)return;if(p.kind==='box')return;
      if(p.st==='arrest'){const L=['hdm','schock','adrenalin'].concat(E.treatList(B,p).filter(k=>!['hdm','schock','adrenalin'].includes(k)));const k=L.find(k=>E.treatList(B,p).includes(k)&&!E.trOk(B,u,p,k));if(!k)return;E.treat(B,u,p,k);continue;}
      const O=E.open(p);let i=O.filter(i=>i.known).sort((a,c)=>GS.INJ[c.k].decay-GS.INJ[a.k].decay).find(i=>!(i.k==='klemm'&&O.some(q=>q.k==='crush'))&&!E.trOk(B,u,p,GS.INJ[i.k].fix));
      if(i){E.treat(B,u,p,GS.INJ[i.k].fix);continue;}
      if(O.some(i=>!i.known)&&!E.trOk(B,u,p,'exam')){E.treat(B,u,p,'exam');continue;}
      if(p.res<55&&B.blood&&!E.trOk(B,u,p,'blut')&&!O.some(i=>GS.INJ[i.k].bleed)){E.treat(B,u,p,'blut');continue;}return;}};
  const shoot=(u,min)=>{let g=0;while(g++<4&&u.hp>0&&!B.over&&!u.carry&&u.ap>=E.shotCost(u)){const L=E.targets(B,u).map(t=>({t,c:E.chance(B,u,t)})).sort((a,c)=>c.c.hit*(c.t.hp<=c.c.dmg[1]?1.4:1)-a.c.hit*(a.t.hp<=a.c.dmg[1]?1.4:1));if(!L.length||L[0].c.hit<min)return;E.shoot(B,u,L[0].t);}};
  if(b.ap>0&&!b.gone){const p=P()[0],ab=B.pats.find(p=>p.by);const rdy=P().every(p=>E.ready(p))||ab;const F=E.foes(B);if(b.landed&&!rdy&&P().length)E.use(B,b,'start',b);{const L=E.foes(B).map(f=>({f,c:!b.landed&&E.bordCh(B,f)})).filter(q=>q.c).sort((a,c)=>c.c.hit-a.c.hit);if(L[0]&&L[0].c.hit>50&&!E.abOk(B,b,'bord'))E.use(B,b,'bord',L[0].f);}
    if(!b.landed&&rdy&&P().length){const l=lzBest(ab||p);E.use(B,b,'landen',l);} else if(!b.landed&&F.length){const c=F.map(f=>({f,n:F.filter(q=>E.dist(q,f)<=b.r).length})).sort((a,c)=>c.n-a.n)[0];E.use(B,b,'schweb',{x:c.f.x,z:c.f.z});if(c.n>1||!b.cd.abwind)E.use(B,b,'abwind',b);}}
  const neu=u=>{for(const k of E.abis(B,u)){if(B.over||u.hp<=0||u.carry)return;const A=GS.ABI[k];if(!A||E.abOk(B,u,k)||['verband','stim','schild','praez','nieder','nebel','last','ramme','sichern'].includes(k))continue;const go=t=>{const r=E.use(B,u,k,t);if(r&&self.CNT)CNT[k]=(CNT[k]||0)+1;return r};
      if(k==='alle'){if(E.team(B).filter(m=>m.hp<m.max*.6).length>1||B.units.some(m=>m.side==='team'&&m.hp<=0&&m.st!=='dead'&&!m.koeder))go(u);continue}
      if(k==='stunde'){if(P().some(p=>p.st==='ok'&&p.res<55&&p.kind!=='box'))go(u);continue}
      if(k==='provo'){if(u.hp>u.max*.6&&E.foes(B).filter(f=>E.dist(f,u)<9&&f.alert).length>1)go(u);continue}
      if(k==='beben'){if(E.foes(B).filter(f=>E.dist(f,u)<=3.2).length)go(u);continue}
      if(k==='salve'){if(E.targets(B,u).length>1)go(u);continue}
      if(k==='sturm'){if(E.foes(B).filter(f=>E.dist(f,u)<=9.3).length>2)go(u);continue}
      if(k==='granate'||k==='blitz'){const c=E.foes(B).filter(f=>E.dist(f,u)<=A.rng).map(f=>({f,n:E.foes(B).filter(q=>E.dist(q,f)<=A.area).length,m:E.team(B).some(m=>E.dist(m,f)<=A.area)})).filter(q=>!q.m||k==='blitz').sort((a,c)=>c.n-a.n)[0];if(c&&(c.n>1||c.f.hp<4))go({x:c.f.x,z:c.f.z});continue}
      if(k==='koeder'){let b=null,s=1e9;const f=E.foes(B).filter(f=>f.alert)[0];if(f)for(let i=0;i<B.w*B.h;i++){const x=i%B.w,z=i/B.w|0;if(E.tileOk(B,u,k,x,z)){const d=E.dist(f,{x,z});if(d<s){s=d;b={x,z}}}}if(b)go(b);continue}
      const L=E.abTargets(B,u,k);if(!L.length)continue;if(k==='stuetz'){const p=L.filter(p=>!E.ready(p)).sort((a,c)=>a.res-c.res)[0];if(p)go(p);continue}if(k==='inj'){const m=L.filter(m=>m.hp<=m.max-4)[0];if(m)go(m);continue}
      go(L.slice().sort((a,c)=>(c.tr?3:0)-(a.tr?3:0)||a.hp-c.hp)[0]);}};
  const docTurn=()=>{if(!doc||doc.hp<=0||B.over)return;const need=P().filter(p=>!p.by&&(!E.ready(p)||p.res<50&&B.blood)).sort((a,c)=>a.res/E.decay(B,a)-c.res/E.decay(B,c))[0]||P().filter(p=>!p.by)[0];const dn=B.units.find(u=>u.side==='team'&&!u.koeder&&u.hp<=0&&u.st!=='dead'&&!u.stable&&E.dist(u,doc)<7);
    if(dn&&doc.ap===3){goTo(doc,dn,true);if(E.dist(doc,dn)<=1.6)E.use(B,doc,'helfen',dn);} if(need){goTo(doc,need,true);tr(doc);} shoot(doc,40);if(doc.ap>0&&!doc.carry&&doc.hp>0&&!B.over){if(self.BOTAB!==false)neu(doc);const h=E.team(B).filter(m=>m.hp<=m.max-4&&E.dist(m,doc)<1.6)[0];if(h&&!E.abOk(B,doc,'verband'))E.use(B,doc,'verband',h);}};const close=doc&&P().some(p=>E.dist(p,doc)<6);if(close)docTurn();
  for(const u of E.team(B).filter(u=>u.cls!=='doc')){if(B.over)return;
    if(u.carry){if(b.landed){if(Math.hypot(u.x-b.x,u.z-b.z)>2.9)goTo(u,b,false);E.load(B,u);}else{goTo(u,lzBest(u),false);}continue;}
    const lp=P().find(p=>E.ready(p)&&E.canLift(p));if(lp&&(u.cls==='wall'||E.team(B).filter(q=>q.cls!=='doc').length<3||P().length>1)&&(b.landed||lp.kind==='box')&&!E.team(B).some(q=>q.carry===lp.id)){goTo(u,lp,true);if(E.lift(B,u,lp)){const g=b.landed?b:lzBest(lp);goTo(u,g,false);E.load(B,u);continue;}}
    const hp=P().find(p=>p.st==='ok'&&E.open(p).some(i=>GS.INJ[i.k].hold));
    if(hp&&u.cls==='lotse'&&!E.open(hp).some(i=>i.k==='crush')){goTo(u,hp,true);if(E.dist(u,hp)<=1.6)tr(u);}
    for(const k of ['last','ramme']){if(GS.CLS[u.cls].ab.includes(k)&&!E.abOk(B,u,k)){const L=E.abTargets(B,u,k).sort((a,c)=>(c.mech?5:0)-(a.mech?5:0)||a.hp-c.hp);if(L[0])E.use(B,u,k,L[0]);}}
    if(self.BOTAB!==false)neu(u);
    shoot(u,55);
    if(u.ap>1&&u.hp>0&&!B.over){const g=P()[0]||b;if(E.dist(u,g)>4){const sv=u.ap;goTo(u,b.landed&&!P().length?b:g,false);}shoot(u,40);}
    if(u.ap>0&&u.hp>0&&!B.over&&!u.carry)E.use(B,u,'sichern',u);}
  if(!close)docTurn();
  const g=E.canGo(B);if(g&&!g.left){if(!g.miss.length||B.turn>22)E.depart(B);else for(const u of g.miss){if(u.ap>0)goTo(u,b,false);}const h=E.canGo(B);if(!B.over&&h&&!h.miss.length)E.depart(B);}
}

self.botTurn=botTurn})()