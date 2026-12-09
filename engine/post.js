// kartun-v3 look: world ink from normal+depth, grade, then depth-of-field. Characters keep their own outlines.
import { THREE } from './toon.js';
export function makePost(renderer, W, H) {
  const rtColor = new THREE.WebGLRenderTarget(W, H, { samples: 4, type: THREE.HalfFloatType });
  const rtNd = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
  const rtInk = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType });
  const nd = (card) => new THREE.ShaderMaterial({ side: THREE.DoubleSide,
    vertexShader: 'varying vec3 vN; varying float vD; void main(){ vN=normalize(normalMatrix*normal); vec4 mv=modelViewMatrix*vec4(position,1.); vD=-mv.z; gl_Position=projectionMatrix*mv; }',
    fragmentShader: card ? 'varying float vD; void main(){ gl_FragColor=vec4(0.,0.,0.,vD); }' : 'varying vec3 vN; varying float vD; void main(){ vec3 n=normalize(vN); if(!gl_FrontFacing) n=-n; gl_FragColor=vec4(n*.5+.5,vD); }' });
  const ndWorld = nd(false), ndCard = nd(true);
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), geo = new THREE.PlaneGeometry(2, 2);
  const vs = 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }';
  const pass = (uniforms, fragmentShader) => { const s = new THREE.Scene(); s.add(new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms, vertexShader: vs, fragmentShader }))); return s; };
  const inkU = { col: { value: rtColor.texture }, nd: { value: rtNd.texture }, res: { value: new THREE.Vector2(W, H) }, sat: { value: 1.08 }, lift: { value: new THREE.Color(0, 0, 0) }, gain: { value: new THREE.Color(1, 1, 1) }, vig: { value: 0.24 } };
  const ink = pass(inkU, `uniform sampler2D col, nd; uniform vec2 res; uniform float sat, vig; uniform vec3 lift, gain; varying vec2 vUv;
    float edgeAt(vec2 uv, float r){ vec4 c=texture2D(nd,uv); if(dot(c.rgb,c.rgb)<.01) return 0.; float d=c.a; vec3 n=c.rgb*2.-1.; float e=0.; float rr=r*clamp(7./d,.62,1.25);
      for(int i=0;i<16;i++){ float a=float(i)*.785398+(i>7?.39:0.); float k=i>7?.5:1.; vec4 s=texture2D(nd,uv+vec2(cos(a),sin(a))*rr*k/res);
        float ds=s.a; bool card=dot(s.rgb,s.rgb)<.01; if(card&&ds>0.) continue; if(card) ds=1e4;
        e=max(e,smoothstep(.006,.02,(ds-d)/d)); if(!card&&abs(ds-d)/d<.06) e=max(e,smoothstep(.88,.72,dot(n,s.rgb*2.-1.))*.9); }
      return e*(1.-smoothstep(60.,200.,d)*.8); }
    void main(){ vec3 c=texture2D(col,vUv).rgb; c=mix(c,vec3(.012,.01,.014),edgeAt(vUv,2.5)); float l=dot(c,vec3(.299,.587,.114)); c=mix(vec3(l),c,sat); c=c*gain+lift;
      vec2 q=vUv-.5; c*=1.-vig*dot(q*vec2(1.,.75),q*vec2(1.,.75))*2.2; gl_FragColor=vec4(c,1.); }`);
  const dofU = { src: { value: rtInk.texture }, nd: { value: rtNd.texture }, res: { value: new THREE.Vector2(W, H) }, focus: { value: 5 }, cinf: { value: 0 } };
  const dof = pass(dofU, `uniform sampler2D src, nd; uniform vec2 res; uniform float focus, cinf; varying vec2 vUv;
    float coc(vec2 uv){ float d=texture2D(nd,uv).a; if(d<=0.) d=2000.; float k=1.-focus/d; return k>0.?cinf*k:min(-k*cinf,cinf*1.4); }
    void main(){ float c0=coc(vUv); if(cinf<.5||c0<.8){ gl_FragColor=linearToOutputTexel(vec4(texture2D(src,vUv).rgb,1.)); return; }
      vec3 acc=vec3(0.); float ws=0.;
      for(int i=0;i<32;i++){ float fi=float(i); float r=sqrt((fi+.5)/32.); float a=fi*2.39996; vec2 o=vec2(cos(a),sin(a))*r*c0/res; float w=smoothstep(r*c0-1.5,r*c0+.5,coc(vUv+o)+.5); acc+=texture2D(src,vUv+o).rgb*w; ws+=w; }
      gl_FragColor=linearToOutputTexel(vec4(acc/max(ws,1e-3),1.)); }`);
  return function render(scene, camera, { focus, cinf, grade }) {
    inkU.sat.value = grade.sat; inkU.gain.value.set(grade.gain); inkU.lift.value.set(grade.lift); dofU.focus.value = focus; dofU.cinf.value = cinf;
    renderer.setRenderTarget(rtColor); renderer.setClearColor(0, 1); renderer.clear(); renderer.render(scene, camera);
    const swapped = [], bg = scene.background; scene.background = null; renderer.shadowMap.autoUpdate = false;
    scene.traverse((o) => { if (!o.isMesh) return; swapped.push([o, o.material, o.visible]); if (o.material.transparent || o.material.isShaderMaterial && o.material.side === THREE.BackSide || o.userData.sky || o.material.side === THREE.BackSide) o.visible = false; else o.material = o.userData.card ? ndCard : ndWorld; });
    renderer.setRenderTarget(rtNd); renderer.setClearColor(0, 0); renderer.clear(); renderer.render(scene, camera);
    for (const [o, m, v] of swapped) { o.material = m; o.visible = v; } scene.background = bg; renderer.shadowMap.autoUpdate = true;
    renderer.setRenderTarget(rtInk); renderer.render(ink, cam);
    renderer.setRenderTarget(null); renderer.render(dof, cam);
  };
}
