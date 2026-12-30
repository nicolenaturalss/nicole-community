'use strict';

(() => {
  // All coordinates and per-object seeds match design/film/citrus.mm.
  // Rebuild only the one frame needed by a pointer query. No video readback.
  const { abs, sin, cos, floor, sqrt, min, max, hypot, fround } = Math;
  const camera = 6.6, tau = 2 * Math.PI;
  const names = ['lime', 'orange', 'grapefruit', 'blueberry', 'leaf', 'celery', 'currant', 'lemon'];
  const fract = x => x - floor(x);
  const clamp = (x, a, b) => min(b, max(a, x));
  const sq = x => x * x;
  const smooth = (a, b, x) => {
    const t = clamp((x - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  };

  // Same first 228 draws as std::mt19937(313022), shared by both layouts.
  const random = new Float32Array(228);
  {
    const mt = new Uint32Array(624);
    mt[0] = 313022;
    for (let i = 1; i < mt.length; ++i) {
      const n = mt[i - 1];
      mt[i] = Math.imul(1812433253, n ^ (n >>> 30)) + i;
    }
    for (let i = 0; i < random.length; ++i) {
      const pair = (mt[i] & 0x80000000) | (mt[i + 1] & 0x7fffffff);
      let n = mt[(i + 397) % mt.length] ^ (pair >>> 1) ^ ((pair & 1) ? 0x9908b0df : 0);
      mt[i] = n;
      n ^= n >>> 11;
      n ^= (n << 7) & 0x9d2c5680;
      n ^= (n << 15) & 0xefc60000;
      random[i] = ((n ^ (n >>> 18)) >>> 0) / 4294967296;
    }
  }

  function choreography(frame, portrait) {
    // At 60 fps, 720 frames span eight model seconds. Trace the shutter midpoint.
    const time = (frame + .4) / 90, th = time * tau / 8;
    const phase = peak => time - peak - 8 * floor((time - peak + 4) / 8);
    const cx = portrait ? .004 : .776, cy = portrait ? -.398 : .047, s = portrait ? .616 : 1;
    const actors = [];
    let index = 0;
    const rnd = () => random[index++];
    function place(x, y, z, radius, kind, a, b, c, seed) {
      if (abs(y) > 1.14 + radius * 1.3 || abs(x) > (portrait ? .586 : 1.778) + .19 + radius * 1.3) return;
      const d = 1 - z / camera;
      const ca = cos(a), sa = sin(a), cb = cos(b), sb = sin(b), cc = cos(c), sc = sin(c);
      // Columns of Rx Ry Rz. Transform the camera origin once per actor.
      const m = [cb*cc, ca*sc+sa*sb*cc, sa*sc-ca*sb*cc,
        -cb*sc, ca*cc-sa*sb*sc, sa*cc+ca*sb*sc, sb, -sa*cb, ca*cb];
      const origin = [0, 3, 6].map(i => (camera*m[i+2]-x*m[i]-y*m[i+1]) / radius);
      const actor = { x, y, radius, kind, seed, m, origin, r: radius*d, bound: sq(radius*1.14) };
      if (kind === 3 || kind === 6) actor.axes = berryAxes(kind, seed);
      actors.push(actor);
    }
    for (let i = 0; i < 4; i++) {
      const f = phase(2*i+.10), side = i >= 2 ? -1 : 1;
      const x = cx+s*side*(.35*f+.03*cos(2*i)), y = cy+s*(.026-.506*f*f), z = .28-.59*f;
      if (i === 3) place(x,y,z,(portrait?.849:.82)*s,5,.23-.26*f,.22+.4*f,.37+.54*f,4);
      else place(x,y,z,s*(.562+.034*i),i,i===1?.22-.56*f:-.30+.54*f,
        i===0?.17+.85*f:i===1?-.22-.94*f:.29+.88*f,1.61*i+.68*f,i*.6);
    }
    for (let i = 0; i < 5; i++) {
      const f = phase(.61+i*1.6), side = i%2 ? -1 : 1;
      place(cx+side*s*(.90-.266*f)+(portrait||side>0?0:.148),cy+s*(.45-.50*f*f+.11*cos(i*2)),
        -6.9-.93*i+.25*f,s*(.325+.10*rnd()),i===2?7:(i+1)%3,.5+f*.42,-.2+1.24*f,i+.52*f,10+i);
    }
    for (let i = 0; i < 4; i++) {
      const f = phase(.05+i*1.6), side = i%2 ? -1 : 1;
      place(cx+side*s*(.665+.144*f+.06*cos(i*2))+(portrait||side>0?0:.108),
        cy+s*(.113-.489*f*f+.187*sin(i*1.8)),-2.14-.83*(i%3)+.19*f,
        s*(.54+.055*sin(i*2.52)),5,-.13-.34*f,.30+.45*f,side*(-.54+.70*f)+.18*cos(i*1.8),40+i);
    }
    for (let i = 0; i < 27; i++) {
      const f = phase(8*i/27+.19*rnd()), sign = i%2 ? -1 : 1;
      let x = cx+sign*s*(.455+.527*rnd()-f*(.135+.145*rnd()));
      const y = cy+s*(.07+.89*rnd()-.68*f*f);
      let z = i%3===0 ? -4.77+.12*f : 1.82-.11*f+.34*(i%4);
      if (i===1 || i===19) z = -1.38-.15*f;
      if ([4,11,14,17,26].includes(i)) x += sign*s*.14;
      place(x,y,z,s*(.047+.063*rnd()),i%4===2?6:3,.12+f*(.65+.54*rnd()),-.65+.43*f+1.2*rnd(),.5*i-1.05*f,60+i);
    }
    for (let i = 0; i < 8; i++) {
      const f = phase(i+.12), side = i%2 ? -1 : 1;
      place(cx+s*(side*(.71+.33*rnd())+.18*f),cy+s*(.21+rnd()*.66-.47*f*f),
        -5.22+.18*f,s*(.216+.128*rnd()),4,.45-.69*f,-.44+f*1.57,side*(.56+f*.76)+i*3.13,100+i);
    }
    const f = phase(6.32);
    place(cx+s*(.75-.18*f),cy+s*(.34-.54*f*f),-1.95,.38*s,4,.34-.75*f,-.34+.58*f,-.87+.83*f,116);
    if (!portrait) {
      place(-1.65+.14*cos(th),-.937+.10*sin(2*th),-.44,.56,5,.18+.36*sin(th),.24*cos(th),-.95+.22*sin(th),117);
      place(-.45+.21*sin(th),1.145+.1*cos(2*th),-.79,.50,5,.28,.38*sin(th),2.29+.11*cos(th),118);
      place(-1.65+.05*sin(2*th),.92+.092*cos(th),-.92,.33,4,.27+.51*cos(th),-.38,-.46+.40*sin(th),119);
    } else {
      place(.538+.041*cos(th),1.032+.055*sin(2*th),-.44,.309,5,.18+.36*sin(th),.24*cos(th),2.82+.22*sin(th),117);
      place(-.553+.05*sin(2*th),.81+.081*cos(th),-.72,.195,4,.27+.51*cos(th),-.38,-.86+.40*sin(th),119);
    }
    for (let i = 0; i < 10; i++) {
      const m = th*(i%2+1)+i*.79, d = i%2 ? -1 : 1;
      const x = portrait ? d*(.507+.058*sin(m)) : -1.55+1.49*floor(i/2)*.25+.169*sin(m);
      const y = portrait ? .983-.129*floor(i/2)+.058*cos(m) : d*(.875+.099*cos(m)+.051*sin(th+i));
      place(x,y,.84+.70*cos(m),(.044+.053*rnd())*(portrait?.57:1),i%4===1?6:3,
        .19+.59*cos(m),-.57+.6*sin(m),i*.45+th*(i%2?1:-1),120+i);
    }
    return actors;
  }

  // Geometry-only counterparts of fruit.metal, berries.metal and celery.metal.
  // Distances are in local radii until the final nearest-surface comparison.
  function berryAxes(kind, seed) {
    function hash(s) {
      let x = fract(fround(seed*fround(.1031))), y = fract(fround(fround(s)*fround(.1030)));
      const z = fract(fround(seed*fround(.0973)));
      const dot = fround(x*fround(y+33.33)+y*fround(z+33.33)+z*fround(x+33.33));
      x = fround(x+dot); y = fround(y+dot);
      return fract(fround(fround(x+y)*fround(z+dot))) - .5;
    }
    const a=hash(17.1), b=hash(39.7);
    return kind===3 ? [.965+.028*a,.948+.034*b,.820+.045*a,2*hash(23.8)]
      : [.960+.026*b,.938+.036*a,.969+.037*b,2*hash(23.8)];
  }
  function berryHit([x,y,z],[dx,dy,dz],[sx,sy,sz,asym]) {
    const b = x*dx+y*dy+z*dz;
    const disc = b*b-x*x-y*y-z*z+1.03*1.03;
    if (disc<0) return Infinity;
    let t = -b-sqrt(disc);
    // The recess at the blossom is well inside the projected silhouette.
    for (let k=0;k<48 && t<=-b+1.03;k++) {
      const u=(x+t*dx)/sx, v=(y+t*dy)/sy, w=(z+t*dz)/sz;
      const d=(sqrt(u*u+v*v+w*w)-1)*.82-.013*u*(u*u-3*v*v)-.022*asym*w*(v+.6*u);
      if (d<.0013) return t;
      t+=max(.0012,d*.92);
    }
    return Infinity;
  }
  function citrusHit([x,y,z],[dx,dy,dz],kind) {
    const height=kind===0?.12:kind===2?.105:.094;
    const e=kind===0?.016:kind===1?-.012:.008;
    x*=1+e; dx*=1+e; y*=1-e; dy*=1-e;
    let t=(-Math.sign(dz)*height-z)/dz;
    if (sq(x+t*dx)+sq(y+t*dy)<=1) return t;
    const a=dx*dx+dy*dy,b=x*dx+y*dy;
    const d=b*b-a*(x*x+y*y-1);
    if (d<0 || !a) return Infinity;
    t=(-b-sqrt(d))/a;
    return abs(z+t*dz)<=height ? t : Infinity;
  }
  function roots(a,b,c) {
    const disc=b*b-4*a*c;
    if (disc<0) return [];
    const q=-.5*(b+(b<0?-1:1)*sqrt(disc));
    return a ? [c/q,q/a] : [-c/b];
  }
  function leafHit([x,y,z],[dx,dy,dz]) {
    let hit=Infinity;
    for (const t of roots(.25*dx*dx,dz+.5*x*dx,z+.25*x*x)) {
      const w=1-sq(x+t*dx);
      if (t>0 && w>0 && abs(y+t*dy-.032*w)<=.341*w**.84) hit=min(hit,t);
    }
    return hit;
  }
  // Stem endpoints, curvature, and leaf offsets from celery.metal.
  const foot = [
    [-.102,-.874,.056,.084], [.020,-.905,.103,.093],
    [.121,-.881,.024,.079], [-.042,-.892,-.040,.085],
    [.069,-.888,-.072,.081],[-.117,-.868,-.041,.066],
    [.027,-.898,.022,.069]
  ];
  const crown = [
    [-.207,.322,.108,.009],[.012,.417,.153,.008],
    [.238,.337,.065,.010],[-.079,.579,-.071,.009],
    [.134,.553,-.102,.008],[-.245,.505,-.119,.008],
    [.070,.269,.032,.010]
  ];
  const arc = [
    [.031,.020],[-.034,.017],[-.031,-.018],
    [.024,-.014],[-.046,.028],[.048,-.014],[.028,-.017]
  ];
  const blade = [
    [-.271,.173,.285,-.39],[.153,.215,.228,.60],[-.242,.156,.085,.35],[.130,.283,.048,-.41],[-.055,.312,.004,.52],
    [.210,.172,.291,-.29],[-.196,.167,.224,.52],[.233,.214,.106,.47],[-.207,.201,.068,-.47],[-.049,.325,.004,.10],
    [.242,.118,.292,.41],[-.130,.241,.205,-.57],[.192,.186,.134,-.43],[-.194,.216,.072,.16],[.079,.305,.008,-.25],
    [-.173,.241,.285,.48],[.205,.198,.213,-.41],[-.238,.174,.129,-.50],[.172,.246,.059,.42],[-.019,.344,.008,-.22],
    [.214,.246,.286,-.52],[-.227,.203,.201,.31],[.261,.164,.112,.41],[-.096,.284,.063,-.51],[.118,.316,.003,.48],
    [-.251,.120,.252,.36],[.148,.213,.231,-.43],[-.199,.186,.108,-.61],[.161,.240,.051,.23],[-.073,.292,.004,-.33],
    [-.231,.168,.201,-.21],[.202,.142,.181,.45],[.181,.251,.086,-.51],[-.194,.245,.018,.49],[.066,.312,.004,.14]
  ];
  function stem(i,y) {
    const a=foot[i], b=crown[i], inv=1/(b[1]-a[1]), u=(y-a[1])*inv;
    const q=max(0,1-4.9*u), ax=arc[i][0]*4, az=arc[i][1]*4;
    return [a[0]+u*(b[0]-a[0]+ax*(1-u)),a[2]+u*(b[2]-a[2]+az*(1-u)),
      a[3]+u*(b[3]-a[3]+.079*(1-u))+.011*q*q,
      (b[0]-a[0]+ax*(1-2*u))*inv,(b[2]-a[2]+az*(1-2*u))*inv,
      (b[3]-a[3]+.079*(1-2*u)-.1078*q)*inv];
  }
  const leaves = new Map();
  function branches(seed) {
    if (!leaves.has(seed)) leaves.set(seed, blade.map(([a,b,drop,twist],i) => {
      const j=floor(i/5), y=crown[j][1]-drop, [x,z]=stem(j,y);
      const q=fract(.618*seed+.311*i)-.5, v=fract(i*.618+seed*.723+.226);
      const u=a*(.974+.079*q)-b*.217*q, w=b*(.974+.079*q)+a*.217*q;
      const l=hypot(u,w);
      return {x,y,z,u:u/(l*l),w:w/(l*l),l,v,twist,tilt:(v-.51)*.49,arch:.35+.44*v};
    }));
    return leaves.get(seed);
  }
  function outline(u,v,s) {
    if (u<0 || u>1.08 || abs(v)>.49) return false;
    v+=(s-.49)*.33*u*(1-u);
    u+=.15*v*(s-.36);
    v*=1+.086*sin(u*11+s*9);
    const h=abs(v);
    if (h<=max(.046*(1-u),.109*smooth(.23,.39,u)*(1-smooth(.59,.83,u)))) return true;
    const side=Math.sign(v), a=u+side*(.018+.016*s);
    function lobe(t,y,f,w) {
      if (t<=0 || t>=1) return false;
      const scallop=.904+.51*abs(fract(t*f-2*abs(y)+side*.23+s)-.5)-.22*abs(fract(t*2.7+s)-.5);
      return abs(y)<t*(1-t)*(.58+.32*t)*w*(.81+.31*s)*scallop;
    }
    return lobe(((a-.234)*.629+h*.777)/.433,-(a-.234)*.777+h*.629,5.3,.82)
      || lobe(((a-.441)*.752+h*.659)/.402,-(a-.441)*.659+h*.752,4.7,.74)
      || lobe((u-.454)/.546,v,6.1,.72);
  }
  function celeryHit([x,y,z],[dx,dy,dz],seed) {
    const travel=-(x*dx+y*dy+z*dz);
    x+=travel*dx; y+=travel*dy; z+=travel*dz;
    let best=Infinity;
    for (let j=0;j<7;j++) {
      const a=foot[j], b=crown[j];
      const est=y+dy*(a[2]+.53*(b[2]-a[2])-z)*(abs(dz)>.08?1/dz:0);
      if (est<a[1]-.28 || est>b[1]+.28) continue;
      const cy=clamp(est,a[1],b[1]), line=stem(j,cy), denom=dz-line[4]*dy;
      const h=abs(denom)>.06?(line[1]-z+line[4]*(y-cy))/denom:0;
      const py=y+h*dy, sy=clamp(py,a[1],b[1]);
      if (abs(py-sy)>.16) continue;
      const [cx,cz,r,ax,az,ar]=stem(j,sy);
      const px=x+dx*h-cx-ax*(py-sy), pz=(z+dz*h-cz-az*(py-sy))*1.43;
      const rr=r+ar*(py-sy), vx=dx-ax*dy, vz=(dz-az*dy)*1.43, vr=ar*dy;
      const A=vx*vx+vz*vz-vr*vr, B=px*vx+pz*vz-rr*vr, D=B*B-A*(px*px+pz*pz-rr*rr);
      if (D<0) continue;
      let t=h+(-B-sqrt(D))/A;
      const cut=.14*(fract(.612*j+.27)-.5), low=y+dy*t<a[1]+cut*(x+t*dx-a[0]);
      if (low || y+dy*t>b[1]) {
        const d=dy-(low?cut*dx:0);
        if (abs(d)<.00001) continue;
        const rim=d>0?a:b;
        t=(rim[1]-y+(d>0?cut*(x-a[0]):0))/d;
        if (sq(x+t*dx-rim[0])+sq(1.43*(z+t*dz-rim[2]))>sq(rim[3]+(dy>0?.011:0))) continue;
      }
      best=min(best,t);
    }
    if (sq(x)+sq(y-.468)+sq(z)-sq(.468*dy)<.493) {
      for (const petal of branches(seed)) {
        const {u,w,l,v,arch,twist,tilt}=petal;
        const rx=x-petal.x, ry=y-petal.y, rz=z-petal.z;
        const p=rx*u+ry*w, q=ry*u-rx*w, m=dx*u+dy*w, n=dy*u-dx*w;
        for (const t of roots(arch*m*m,dz/l-twist*n-(tilt+arch-2*arch*p)*m,rz/l-twist*q-(tilt+arch-arch*p)*p)){
          if (t<best && outline(p+m*t,q+n*t,v)) best=t;
        }
      }
    }
    return best+travel;
  }

  function hit(objects,x,y) {
    const scale=1/hypot(x,y,camera);
    let distance=Infinity, result=null;
    for (const actor of objects) {
      const {kind,m,origin,r}=actor;
      if (sq(x-actor.x)+sq(y-actor.y)>actor.bound) continue;
      // The movie also clips against a conservative sphere in world space.
      const along=(actor.x*x+actor.y*y+camera*camera)*scale;
      if (sq(actor.x)+sq(actor.y)+camera*camera-along*along>sq(actor.radius)*1.065) continue;
      const dir=[(x*m[0]+y*m[1]-camera*m[2])*scale,
        (x*m[3]+y*m[4]-camera*m[5])*scale,(x*m[6]+y*m[7]-camera*m[8])*scale];
      const t=kind===5 ? celeryHit(origin,dir,actor.seed) :
        kind===4 ? leafHit(origin,dir) : actor.axes ? berryHit(origin,dir,actor.axes) : citrusHit(origin,dir,kind);
      if (t>0 && t*r<distance) {
        distance=t*r;
        result=names[kind];
      }
    }
    return result;
  }

  // A sequence-mode MediaSource keeps advancing beyond the original 12 s.
  // Prefer presentation timestamps over the playback clock when available.
  let presented=null, cache=null;
  const video=document.querySelector('#morning');
  if (video?.requestVideoFrameCallback) {
    const track=(_,frame) => {
      presented={src:video.currentSrc,time:frame.mediaTime};
      video.requestVideoFrameCallback(track);
    };
    video.requestVideoFrameCallback(track);
  }
  window.heroIngredientAt = function(clientX,clientY,slop=0) {
    if (!document.documentElement.classList.contains('orchard') ||
        !Number.isFinite(clientX) || !Number.isFinite(clientY)) return null;
    const playing=video?.classList.contains('ready') && video.readyState>=2 &&
      video.videoWidth>0 && Number(getComputedStyle(video).opacity)>=.5;
    const media=playing ? video : document.querySelector('.hero-art img');
    if (!media) return null;
    const w=playing ? media.videoWidth : media.naturalWidth;
    const h=playing ? media.videoHeight : media.naturalHeight;
    if (!w || !h) return null;
    const box=media.getBoundingClientRect();
    const x=clientX-box.left,y=clientY-box.top;
    if (x<0 || y<0 || x>=box.width || y>=box.height) return null;
    const css=getComputedStyle(media);
    const zoom=css.objectFit==='contain' ? min(box.width/w,box.height/h) : max(box.width/w,box.height/h);
    const width=w*zoom,height=h*zoom;
    const [px,py]=css.objectPosition.split(/\s+/);
    const offset=(v,delta)=>v.endsWith('%')?parseFloat(v)*.01*delta:parseFloat(v);
    const left=offset(px,box.width-width), top=offset(py,box.height-height);
    const time=playing ? media.currentTime : 0;
    const measured=playing && presented && presented.src===video.currentSrc && abs(presented.time-time)<.08;
    const frame=(measured ? Math.round(presented.time*60) : floor(time*60+.0001))%720;
    const portrait=w<h;
    if (!cache || cache.frame!==frame || cache.portrait!==portrait)
      cache={frame,portrait,objects:choreography(frame,portrait)};
    let candidates=cache.objects;
    function sample(u,v) {
      if (u<0 || v<0 || u>=box.width || v>=box.height ||
          u<left || u>left+width || v<top || v>top+height) return null;
      return hit(candidates,(2*(u-left)-width)/height,1-2*(v-top)/height);
    }
    const exact=sample(x,y);
    if (exact || !Number.isFinite(slop) || slop<=0) return exact;
    // Search near misses in outward rings only. Never let a nearby berry
    // displace the ingredient directly under the finger.
    const sx=(2*(x-left)-width)/height, sy=1-2*(y-top)/height;
    candidates=candidates.filter(a=>sq(sx-a.x)+sq(sy-a.y)<=sq(sqrt(a.bound)+2*slop/height));
    if (!candidates.length) return null;
    const rings=min(12,Math.ceil(slop/2));
    for (let k=1;k<=rings;k++) {
      const radius=k*slop/rings, n=8*k;
      for (let j=0;j<n;j++) {
        const a=tau*j/n;
        const nearby=sample(x+radius*cos(a),y+radius*sin(a));
        if (nearby) return nearby;
      }
    }
    return null;
  };
})();
