import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

const videoCards = [
  { src: 'https://pub-86dc5b5484314368ac5436a674b0d919.r2.dev/aaaf/oraciteslArea.mp4', name: 'SOC / home lab', detail: 'Wazuh SIEM\nmonitoring' },
  { src: 'https://pub-86dc5b5484314368ac5436a674b0d919.r2.dev/aaaf/facet-glass-hero.mp4', name: 'Cyber / ReconX', detail: 'Bash + Python\nrecon' },
  { src: 'https://pub-86dc5b5484314368ac5436a674b0d919.r2.dev/aaaf/stellarmind-hero.mp4', name: 'Airport / network', detail: 'Cisco\nVLANs + ACLs' },
  { src: 'https://pub-86dc5b5484314368ac5436a674b0d919.r2.dev/aaaf/thedropthroughArea.mp4', name: 'IT / intern', detail: 'Dish TV India\nFeb–May 2026' },
];
const tags = ['All', 'SOC', 'SIEM', 'Incident', 'Threats', 'Network', 'Linux', 'Python', 'Web Sec', 'Cloud'];

function ParticleField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 1);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(30, 1, .1, 1000);
    const base = new THREE.Vector3(-1.17, 0, 6);
    camera.position.copy(base);
    const cloud = new THREE.Group();
    cloud.position.set(.343, .16, -1);
    cloud.rotation.set(THREE.MathUtils.degToRad(-28.4), THREE.MathUtils.degToRad(390), THREE.MathUtils.degToRad(4.92));
    cloud.scale.set(5, 5, 6);
    scene.add(cloud);

    const mobile = window.matchMedia('(max-width: 760px)').matches;
    const count = mobile ? 16384 : 262144;
    const positions = new Float32Array(count * 3);
    const random = new Float32Array(count * 4);
    // Cloud of points sampled around a bent, twisted torus with an open center.
    for (let i = 0; i < count; i++) {
      const u = Math.random() * Math.PI * 2;
      const v = Math.random() * Math.PI * 2;
      const twist = .42 * Math.sin(u * 1.5) + .12 * Math.sin(u * 3.0);
      const major = .43 + .035 * Math.sin(u * 2.0 + .6);
      const tube = .145 + .025 * Math.sin(u * 3 + v * 2);
      const r = major + tube * Math.cos(v + twist);
      positions[i * 3] = Math.cos(u) * r;
      positions[i * 3 + 1] = Math.sin(u) * r * .88 + .045 * Math.sin(u * 2.0);
      positions[i * 3 + 2] = tube * Math.sin(v + twist);
      random.set([Math.random(), Math.random(), Math.random(), Math.random()], i * 4);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('random', new THREE.BufferAttribute(random, 4));
    const material = new THREE.ShaderMaterial({
      uniforms: { time: { value: 0 }, dpr: { value: renderer.getPixelRatio() }, mouse: { value: new THREE.Vector2(-10, -10) }, trails: { value: Array.from({ length: 8 }, () => new THREE.Vector3(-20, -20, -20)) }, trailAge: { value: new Float32Array(8) } },
      vertexShader: `attribute vec4 random; uniform float time; uniform float dpr; uniform vec2 mouse; uniform vec3 trails[8]; uniform float trailAge[8]; varying float vRand; varying float vScale; varying float vAlpha; varying vec3 vColor;
        void main(){ vec3 p=position; p*=mix(1.0,1.5,pow(random.y,150.0));
          float wave=sin(p.x*13.0+time*.5)*.004+cos(p.y*11.0-time*.3)*.004; p.z+=wave;
          float push=0.0; for(int i=0;i<8;i++){float dist=length(p.xy-trails[i].xy); float age=max(0.0,1.0-trailAge[i]/1.7); push+=exp(-dist*dist*80.0)*age*age;}
          vec2 md=(p.xy-mouse)*vec2(1.0,1.4); float nearMouse=exp(-dot(md,md)*28.0); push+=nearMouse*.55;
          float phase=atan(p.y,p.x); p.z += push*(.1+sin(phase*4.0+time*2.0)*.075); p.xy+=normalize(p.xy+vec2(.0001))*push*.025;
          vec4 mv=modelViewMatrix*vec4(p,1.0); gl_Position=projectionMatrix*mv; float distCam=length(mv.xyz); float pointScale=smoothstep(3.0,15.0,distCam)*mix(.5,1.0,random.z); vScale=pointScale; vRand=random.z;
          gl_PointSize=.04*dpr*2.0*pointScale*(1000.0/max(1.0,-mv.z)); vAlpha=.54+random.x*.32;
          vec3 grey=vec3(mix(.015,.2,random.x)); vec3 lavender=vec3(.6,.45,1.0); vColor=mix(grey,lavender,pow(random.z,100.0));
        }`,
      fragmentShader: `uniform float time; varying float vRand; varying float vScale; varying float vAlpha; varying vec3 vColor; void main(){vec2 q=gl_PointCoord-.5; float r=length(q); if(r>.5||vScale<.1) discard; float sphere=smoothstep(.5,.05,r); float sparkle=.5+(.4+sin(time*4.0+vRand*20.0))*pow(vRand,10.0)*2.5; vec3 lit=vColor*(.75+sphere*.6)*sparkle; gl_FragColor=vec4(lit,sphere*vAlpha);}`,
      transparent: true, depthTest: true, depthWrite: false, blending: THREE.AdditiveBlending,
    });
    cloud.add(new THREE.Points(geometry, material));
    const pointer = new THREE.Vector2(.5, .5);
    const gazeTarget = new THREE.Vector3();
    const gaze = new THREE.Vector3();
    const trailPoints = Array.from({ length: 8 }, () => new THREE.Vector3(-20, -20, -20));
    const trailAges = new Float32Array(8).fill(99);
    let trailHead = 0;
    let lastX = -1, lastY = -1, lastTime = 0;
    const onPointer = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const x = event.clientX - rect.left, y = event.clientY - rect.top;
      pointer.set(x / rect.width, y / rect.height);
      if (lastX >= 0 && Math.hypot(x - lastX, y - lastY) > 3) {
        const now = performance.now() / 1000;
        trailHead = (trailHead + 1) % 8;
        trailPoints[trailHead].set((pointer.x - .5) * .92, (.5 - pointer.y) * .75, now);
        trailAges[trailHead] = Math.min(.5, (performance.now() - lastTime) / 1000);
      }
      lastX = x; lastY = y; lastTime = performance.now();
    };
    const onTouch = (event: TouchEvent) => { const touch = event.touches[0]; if (touch) onPointer({ clientX: touch.clientX, clientY: touch.clientY } as PointerEvent); };
    window.addEventListener('pointermove', onPointer, { passive: true });
    window.addEventListener('touchmove', onTouch, { passive: true });
    const resize = () => { const w = window.innerWidth, h = window.innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); material.uniforms.dpr.value = renderer.getPixelRatio(); };
    resize(); window.addEventListener('resize', resize);
    let frame = 0; let previous = performance.now(); let active = true;
    const animate = (now: number) => {
      if (!active) return;
      const dt = Math.min(.05, (now - previous) / 1000); previous = now;
      material.uniforms.time.value = now / 1000;
      const ageUniform = material.uniforms.trailAge.value as Float32Array;
      for (let i = 0; i < 8; i++) { trailAges[i] += dt; ageUniform[i] = trailAges[i]; }
      material.uniforms.trails.value = trailPoints;
      material.uniforms.mouse.value.set((pointer.x - .5) * .92, (.5 - pointer.y) * .75);
      gazeTarget.set(base.x - (pointer.x * 2 - 1), base.y + (pointer.y * 2 - 1) * 2, base.z);
      gaze.lerp(gazeTarget, .05); camera.position.copy(gaze); camera.lookAt(0, 0, 0);
      renderer.render(scene, camera); frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);
    return () => { active = false; cancelAnimationFrame(frame); window.removeEventListener('pointermove', onPointer); window.removeEventListener('touchmove', onTouch); window.removeEventListener('resize', resize); geometry.dispose(); material.dispose(); renderer.dispose(); };
  }, []);
  return <canvas id="bg" ref={canvasRef} aria-label="Interactive particle cloud" />;
}

function Brand() {
  return <div className="brand">
    <svg className="brand-mark" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18.5" fill="none" stroke="white" strokeWidth="1.6"/><path d="M20 8.1 22.2 16l7.8-4.1-4.1 7.8 7.9 2.3-7.9 2.2 4.1 7.8-7.8-4.1-2.2 7.9-2.3-7.9-7.8 4.1 4.1-7.8-7.9-2.2 7.9-2.3-4.1-7.8 7.8 4.1z" fill="white"/></svg>
    <div><div className="brand-name">MAYANK</div><div className="brand-sub">Cybersecurity</div></div>
  </div>;
}

function App() {
  const [activeTag, setActiveTag] = useState('All');
  return <>
    <ParticleField />
    <main className="ui">
      <Brand />
      <div className="counter" aria-label="3 projects">03</div>
      <div className="tags" aria-label="Project topics">{tags.map((tag) => <button type="button" className={activeTag === tag ? 'chip active' : 'chip'} onClick={() => setActiveTag(tag)} key={tag}>{tag}</button>)}</div>
      <section className="list" aria-label="Featured work">
        {videoCards.map((card) => <article className="card" key={card.name}><div className="thumb"><video src={card.src} autoPlay muted loop playsInline preload="metadata" aria-label={`${card.name} preview`} /></div><div className="meta"><span>{card.name}</span><span>{card.detail}</span></div></article>)}
      </section>
      <aside className="about" aria-label="About Mayank Sharma">
        <section><h2>[info]</h2><p>B.Tech Computer Science, DAV Institute of Engineering and Technology, Jalandhar (2022–2026).</p></section>
        <section><h2>[about]</h2><p>Focused on SOC operations: watching logs, investigating alerts and mapping attacks to MITRE ATT&amp;CK.</p><p>IT intern at Dish TV India, Noida (Feb–May 2026).</p></section>
        <section><h2>[skills]</h2><ul><li>SIEM monitoring</li><li>Incident response</li><li>Network analysis</li><li>Python + Bash</li></ul></section>
        <section><h2>[connect]</h2><a href="https://www.linkedin.com/in/mayank-sharma-64802a390" target="_blank" rel="noopener noreferrer">LinkedIn -&gt; Mayank Sharma</a><a href="mailto:mayanksharmaeq@gmail.com">Mail -&gt; mayanksharmaeq@gmail.com</a><a className="resume" href="Mayank_Sharma_Resume.pdf" download="Mayank_Sharma_Resume.pdf">[ Download resume ↓ ]</a></section>
      </aside>
    </main>
  </>;
}

export default App;
