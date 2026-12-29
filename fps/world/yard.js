// Piazzale: asfalto bagnato, tracce di gomme, pozzanghere con riflessi simulati.
import * as T from "../vendor/three.module.min.js";
import { Batch } from "./batch.js";
import * as tex from "../textures/ps1.js";

const inside = (x, z, m = 0) => x > -18.2 - m && x < -1.8 + m && z > -12.2 - m && z < 6.2 + m;

// Curva di Bézier cubica sul piano XZ → fascia di larghezza costante.
function ribbon(batch, [a, b, c, d], offset, width, steps = 18) {
  const curve = new T.CubicBezierCurve(...[a, b, c, d].map((p) => new T.Vector2(...p))),
    white = new T.Color(0xffffff),
    p = new T.Vector2(),
    q = new T.Vector2(),
    length = curve.getLength();
  let last;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    curve.getPoint(t, p);
    curve.getTangent(t, q);
    const v = (t * length) / 0.7,
      row = [-1, 1].map((s) => {
        const o = offset + (s * width) / 2;
        return batch.vertex([p.x - q.y * o, 0.011, p.y + q.x * o], [0, 1, 0], (s + 1) / 2, v, white);
      });
    if (last) batch.index.push(last[0], row[1], row[0], last[0], last[1], row[1]);
    last = row;
  }
}

const VERTEX = `
attribute float strength;
varying float vStrength;
varying vec3 vWorld;
#include <fog_pars_vertex>
void main(){
  vStrength=strength;
  vWorld=position;
  vec4 mvPosition=viewMatrix*vec4(position,1.);
  gl_Position=projectionMatrix*mvPosition;
  #include <fog_vertex>
}`;
// Riflessi: il raggio specchiato interseca i volumi noti della scena.
// Colori già nello spazio di uscita, come la nebbia di Three.js.
const FRAGMENT = `
uniform float time;
uniform vec3 boxMin[BOXES],boxMax[BOXES],boxColor[BOXES];
uniform vec3 lampPos[LAMPS],lampColor[LAMPS];
varying float vStrength;
varying vec3 vWorld;
#include <fog_pars_fragment>
float hash(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*4375.85);}
float blur(vec2 p){
  vec2 i=floor(p),f=fract(p);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
vec2 ripple(vec2 p){
  vec2 cell=floor(p*1.7),f=fract(p*1.7)-.5;
  float h=hash(cell),age=fract(time*.9+h*7.);
  vec2 q=f-(vec2(hash(cell+3.),hash(cell+9.))-.5)*.4;
  float d=length(q),ring=smoothstep(.07,.0,abs(d-age*.42))*(1.-age);
  return ring*q/max(d,.02);
}
float bayer(vec2 p){
  vec2 a=mod(floor(p),2.),b=mod(floor(p*.5),2.);
  return (mod(2.*a.x+3.*a.y,4.)*4.+mod(2.*b.x+3.*b.y,4.))/16.;
}
void main(){
  // Bordo a texel di 6 cm, retinato
  float dither=bayer(gl_FragCoord.xy);
  vec3 p=vec3(floor(vWorld.x*16.)/16.,0.,floor(vWorld.z*16.)/16.);
  float edge=vStrength-.55*blur(p.xz*2.3)*(1.-vStrength)-.12*hash(p.xz);
  vec3 view=normalize(p-cameraPosition);
  vec2 wave=ripple(p.xz)*.09+vec2(sin(p.z*5.+time*1.3),sin(p.x*4.-time))*.006;
  vec3 r=normalize(vec3(view.x+wave.x,-view.y,view.z+wave.y));
  vec3 inv=1./(r+vec3(1e-5));
  float hit=1e4; vec3 col=mix(fogColor*.98,fogColor*.6,clamp(r.y*1.3,0.,1.));
  vec3 sky=col;
  for(int i=0;i<BOXES;i++){
    vec3 a=(boxMin[i]-p)*inv,b=(boxMax[i]-p)*inv,lo=min(a,b),hi=max(a,b);
    float n=max(max(lo.x,lo.y),lo.z),f=min(min(hi.x,hi.y),hi.z);
    if(n>0.&&n<f&&n<hit){
      hit=n; vec3 h=p+r*n; col=boxColor[i];
      col*=.8+.2*step(.5,fract((h.x+h.z)*2.));
      // Varco del magazzino: interno caldo
      if(i==0&&h.z>5.9&&h.x>-12.&&h.x<-4.&&h.y<4.) col=mix(vec3(.24,.19,.15),vec3(.10,.12,.13),h.y*.25);
    }
  }
  if(hit<1e4){
    float d=(hit+distance(p,cameraPosition))*fogDensity;
    col=mix(sky,col,exp(-d*d));
  }
  for(int i=0;i<LAMPS;i++){
    vec3 l=lampPos[i]-p; float t=dot(l,r);
    if(t>0.&&t<hit+1.5){
      vec3 o=l-r*t; o.y*=.3; // scia verticale sull'acqua mossa
      col+=lampColor[i]*exp(-dot(o,o)*1.6)*exp(-t*.03);
    }
  }
  float fresnel=pow(1.-clamp(-view.y,0.,1.),2.2);
  float alpha=smoothstep(.0,.35,edge)*mix(.42,.94,fresnel);
  alpha=floor(alpha*8.+dither)/8.;
  if(alpha<.05) discard;
  gl_FragColor=vec4(floor(col*31.+dither)/31.,alpha);
  #include <fog_fragment>
}`;

// boxes: [x,y,z,w,h,d,colore] · lights: [x,y,z,colore]
export function buildYard({ scene, boxes, lights }) {
  // Griglia da 1,5 m: il colore per vertice rompe la ripetizione della texture
  const ground = new Batch(new T.MeshLambertMaterial({ map: tex.asphalt() }), { tile: 4 }),
    n = tex.noise(5, 16),
    N = 44,
    c = new T.Color();
  for (let j = 0; j <= N; j++)
    for (let i = 0; i <= N; i++) {
      const x = -33 + i * 1.5,
        z = -33 + j * 1.5,
        damp = n(i / 3.1 + 2, j / 3.1) * 0.6 + n(i / 1.3, j / 1.3 + 5) * 0.4,
        k = 1.25 - damp * 0.75;
      c.setRGB(k * 0.96, k, k * 1.05);
      ground.vertex([x, 0, z], [0, 1, 0], x / 4, z / 4, c);
      if (i && j) {
        const e = j * (N + 1) + i,
          f = e - N - 1;
        ground.index.push(f - 1, e - 1, e, f - 1, e, f);
      }
    }
  ground.build(scene);

  // Gomme: ingressi e uscite dal magazzino, curva verso nord-est
  const tyres = new Batch(
    new T.MeshLambertMaterial({ map: tex.tread(), transparent: true, depthWrite: false }),
  );
  for (const path of [
    [[-8, 0], [-8, 9], [-5, 14], [2, 23]],
    [[-7, 1.5], [-7, 10], [0, 12], [3, 3]],
    [[3, 3], [5, -4], [4, -9], [9, -15]],
    [[-9.4, 5], [-9.4, 13], [-14, 15], [-17, 26]],
  ])
    for (const side of [-0.85, 0.85]) ribbon(tyres, path, side, 0.34);
  tyres.build(scene).renderOrder = 1;

  // Linee di carico sbiadite davanti al varco
  const paint = new Batch(
    new T.MeshLambertMaterial({
      map: tex.metal(41),
      polygonOffset: true,
      polygonOffsetFactor: -1,
    }),
    { tile: 2 },
  );
  for (const x of [-12.2, -3.8])
    for (let z = 8.2; z < 15; z += 1.7) {
      const y = 0.009,
        w = 0.09;
      paint.quad(
        [[x - w, y, z + 0.55], [x + w, y, z + 0.55], [x + w, y, z - 0.55], [x - w, y, z - 0.55]],
        [0, 1, 0],
        [[0, 0], [0.1, 0], [0.1, 0.55], [0, 0.55]],
        0xa88a48,
      );
    }
  paint.build(scene);

  // Pozzanghere: poligoni irregolari a due anelli, bordo a forza zero
  const r = tex.rng(1717),
    position = [],
    strength = [],
    index = [];
  const puddle = (x, z, rx, rz, indoor = false) => {
    const start = position.length / 3,
      S = 22,
      a1 = r() * 6,
      a2 = r() * 6,
      turn = r() * 3;
    position.push(x, 0.017, z);
    strength.push(1);
    for (let i = 0; i < S; i++) {
      const a = (i / S) * Math.PI * 2,
        k = 1 + 0.24 * Math.sin(a * 2 + a1) + 0.17 * Math.sin(a * 5 + a2) + (r() - 0.5) * 0.14;
      for (const [s, f] of [[0.8, 1], [1, 0]]) {
        const u = Math.cos(a) * rx * k * s,
          v = Math.sin(a) * rz * k * s;
        let px = x + u * Math.cos(turn) - v * Math.sin(turn),
          pz = z + u * Math.sin(turn) + v * Math.cos(turn);
        // Mai attraverso le pareti del capannone
        if (!indoor && inside(px, pz)) pz = 6.2;
        position.push(px, 0.017, pz);
        strength.push(f);
      }
      const e = start + 1 + i * 2,
        g = start + 1 + ((i + 1) % S) * 2;
      index.push(start, g, e, e, g, g + 1, e, g + 1, e + 1);
    }
  };
  for (const p of [
    [-5.2, 11.2, 2.7, 1.5],
    [-10.6, 9.6, 1.9, 1],
    [1.6, 13.2, 1.5, 0.8],
    [2.6, 6.4, 2.3, 1.2],
    [-1.2, 19.6, 1.3, 0.7],
    [-14.6, 12.6, 2, 1.1],
    [4.3, -3.2, 1.7, 1],
    [1.4, -9.8, 1.5, 1.1],
    [15.6, 3.2, 2.2, 1.2],
    [16.4, -12.4, 2.6, 1.3],
    [8.4, -20.8, 1.9, 1.1],
    [22.4, -17.6, 1.8, 1],
    [-6.2, -18.6, 2.4, 1.1],
    [-21.6, -13.8, 1.6, 1],
    [-20.8, -21.4, 1.7, 1],
    [14.6, 20.4, 2.4, 1.2],
    [-22.6, 5, 1.8, 1.3],
  ])
    puddle(...p);
  // Sotto la lastra mancante del tetto
  puddle(-13.2, -6.7, 1.2, 0.7, true);
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(position, 3));
  g.setAttribute("strength", new T.Float32BufferAttribute(strength, 1));
  g.setIndex(index);
  const vec = (list, f) => list.map((o) => new T.Vector3(...f(o))),
    srgb = (hex) => [(hex >> 16) / 255, ((hex >> 8) & 255) / 255, (hex & 255) / 255],
    water = new T.ShaderMaterial({
      defines: { BOXES: boxes.length, LAMPS: lights.length },
      uniforms: {
        ...T.UniformsUtils.clone(T.UniformsLib.fog),
        time: { value: 0 },
        boxMin: { value: vec(boxes, ([x, y, z, w, h, d]) => [x - w / 2, y - h / 2, z - d / 2]) },
        boxMax: { value: vec(boxes, ([x, y, z, w, h, d]) => [x + w / 2, y + h / 2, z + d / 2]) },
        boxColor: { value: vec(boxes, (o) => srgb(o[6])) },
        lampPos: { value: vec(lights, (o) => o.slice(0, 3)) },
        lampColor: { value: vec(lights, (o) => srgb(o[3])) },
      },
      vertexShader: VERTEX,
      fragmentShader: FRAGMENT,
      transparent: true,
      depthWrite: false,
      fog: true,
    }),
    mesh = new T.Mesh(g, water);
  mesh.renderOrder = 2;
  scene.add(mesh);
  // Modulo: conserva la precisione dei float sui telefoni
  return (t) => (water.uniforms.time.value = t % 600);
}
