import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import Chatbot from '../chatbot/Chatbot';

const videoCards = [
  { src: 'https://pub-86dc5b5484314368ac5436a674b0d919.r2.dev/aaaf/oraciteslArea.mp4', name: 'SOC / home lab', detail: 'Wazuh SIEM\nmonitoring' },
  { src: 'https://pub-86dc5b5484314368ac5436a674b0d919.r2.dev/aaaf/facet-glass-hero.mp4', name: 'Cyber / ReconX', detail: 'Bash + Python\nrecon' },
  { src: 'https://pub-86dc5b5484314368ac5436a674b0d919.r2.dev/aaaf/stellarmind-hero.mp4', name: 'Airport / network', detail: 'Cisco\nVLANs + ACLs' },
  { src: 'https://pub-86dc5b5484314368ac5436a674b0d919.r2.dev/aaaf/thedropthroughArea.mp4', name: 'IT / intern', detail: 'Dish TV India\nFeb–May 2026' },
];
type RoadmapStep = { label: string; title: string; description: string };
type ProjectDetails = {
  fullTitle: string; category: string; summary: string; tools: string[];
  roadmapTitle: string; steps: RoadmapStep[];
};
const projectDetails: ProjectDetails[] = [
  {
    fullTitle: 'SOC Home Lab', category: 'SECURITY OPERATIONS / PROJECT 01',
    summary: 'A hands-on monitoring environment for collecting endpoint and network telemetry, investigating security events, and documenting findings.',
    tools: ['Wazuh SIEM', 'Kali Linux', 'Ubuntu', 'Sysmon', 'Wireshark', 'MITRE ATT&CK', 'VMware'],
    roadmapTitle: 'From raw telemetry to a security report',
    steps: [
      { label: '01 / ENVIRONMENT', title: 'Build the lab', description: 'Set up the virtual security workspace with Ubuntu, Kali Linux, and VMware; prepare Wazuh for centralized monitoring.' },
      { label: '02 / VISIBILITY', title: 'Connect the signals', description: 'Configure endpoint and network log monitoring with Sysmon and Wireshark so activity is available for review.' },
      { label: '03 / SIMULATION', title: 'Generate test activity', description: 'Simulate brute-force attempts, network reconnaissance, and unauthorized access inside the lab.' },
      { label: '04 / INVESTIGATION', title: 'Triage and correlate', description: 'Review alerts, correlate events, inspect packets, and identify what happened across monitored systems.' },
      { label: '05 / REPORTING', title: 'Map and document', description: 'Map observed behavior to MITRE ATT&CK and prepare findings with IOCs, root cause analysis, and remediation recommendations.' },
    ],
  },
  {
    fullTitle: 'CyberReconX', category: 'RECONNAISSANCE / PROJECT 02',
    summary: 'A modular Bash and Python framework for automated asset discovery and information gathering, with results consolidated into readable reports.',
    tools: ['Linux', 'Bash', 'Python', 'Nmap NSE', 'Wireshark', 'TCP/IP', 'JSON', 'Markdown'],
    roadmapTitle: 'A staged reconnaissance pipeline',
    steps: [
      { label: '01 / DISCOVERY', title: 'Find the assets', description: 'Run modular discovery routines to identify target hosts and organize scope for follow-on checks.' },
      { label: '02 / FINGERPRINT', title: 'Map exposed services', description: 'Use staged Nmap NSE pipelines to inspect ports and identify service fingerprints.' },
      { label: '03 / TELEMETRY', title: 'Capture network evidence', description: 'Record packet captures, handshake details, and network telemetry for later analysis.' },
      { label: '04 / ENUMERATION', title: 'Probe application surfaces', description: 'Use asynchronous fuzzing to look for hidden directories, parameters, and API endpoints.' },
      { label: '05 / OUTPUT', title: 'Collect the findings', description: 'Aggregate pipeline output into JSON and Markdown reports for review.' },
    ],
  },
  {
    fullTitle: 'Airport Networking', category: 'NETWORK DESIGN / PROJECT 03',
    summary: 'A hierarchical airport network topology designed and tested in Cisco Packet Tracer, with segmented networks and controlled traffic between them.',
    tools: ['Cisco Packet Tracer', 'CCNA Routing & Switching', 'VLANs', 'Inter-VLAN routing', 'ACLs', 'Port security'],
    roadmapTitle: 'From topology map to tested network',
    steps: [
      { label: '01 / ARCHITECTURE', title: 'Plan the hierarchy', description: 'Lay out a hierarchical topology for airport operations and identify the network segments to separate.' },
      { label: '02 / SEGMENTATION', title: 'Create VLANs', description: 'Separate network groups into VLANs to organize traffic and establish clear boundaries.' },
      { label: '03 / CONNECTIVITY', title: 'Route between segments', description: 'Configure inter-VLAN routing so required network areas can communicate.' },
      { label: '04 / ACCESS CONTROL', title: 'Apply safeguards', description: 'Add access control lists and port security to control traffic and switch access.' },
      { label: '05 / VALIDATION', title: 'Simulate and test', description: 'Use Cisco Packet Tracer to check the topology, routing paths, and security configuration.' },
    ],
  },
  {
    fullTitle: 'IT Internship', category: 'PROFESSIONAL EXPERIENCE / DISH TV INDIA',
    summary: 'A three-month internship in the IT Department in Noida, supporting day-to-day operations and building exposure to enterprise IT infrastructure.',
    tools: ['Enterprise IT', 'Operations support', 'Teamwork', 'Problem solving'],
    roadmapTitle: 'A three-month experience path',
    steps: [
      { label: '01 / ONBOARDING', title: 'Join the IT team', description: 'Get oriented with the IT Department and its day-to-day operating environment.' },
      { label: '02 / OPERATIONS', title: 'Support daily work', description: 'Assist with routine IT operations and take on assigned technical responsibilities.' },
      { label: '03 / PRACTICE', title: 'Build workplace skills', description: 'Develop teamwork and technical problem-solving through assigned work.' },
      { label: '04 / COMPLETION', title: 'Complete objectives', description: 'Successfully complete the objectives assigned during the internship.' },
    ],
  },
];
const projectCards = videoCards.map((card, index) => ({ ...card, ...projectDetails[index] }));

const tags = ['All', 'SOC', 'SIEM', 'Incident', 'Threats', 'Network', 'Linux', 'Python', 'Web Sec', 'Cloud'];
const tagDetails: Record<string, { summary: string; related: string }> = {
  All: { summary: 'A quick guide to Mayank’s cybersecurity work, tools, and projects.', related: 'SOC HOME LAB · CYBERRECONX · AIRPORT NETWORKING' },
  SOC: { summary: 'Built a home SOC lab with centralized log collection, endpoint monitoring, and hands-on alert investigation.', related: 'WAZUH · SYSMON · WIRESHARK · MITRE ATT&CK' },
  SIEM: { summary: 'Used Wazuh to collect security events, review alerts, and correlate endpoint and network activity.', related: 'WAZUH · LOG ANALYSIS · ALERT MANAGEMENT' },
  Incident: { summary: 'Investigated simulated brute-force, reconnaissance, and unauthorized-access activity; documented findings and remediation ideas.', related: 'EVENT ANALYSIS · IOCS · ROOT CAUSE · REMEDIATION' },
  Threats: { summary: 'Mapped observed attack behavior to MITRE ATT&CK and explored threat detection through practical lab scenarios.', related: 'MITRE ATT&CK · THREAT DETECTION · ATTACK SIMULATION' },
  Network: { summary: 'Worked with packet inspection and network discovery, and designed a segmented airport network with routing and access controls.', related: 'WIRESHARK · NMAP · VLAN · ACL' },
  Linux: { summary: 'Uses Kali Linux and Ubuntu for security labs, command-line work, and cybersecurity practice.', related: 'KALI LINUX · UBUNTU · LINUX SECURITY' },
  Python: { summary: 'Uses Python and Bash in CyberReconX, a modular framework for asset discovery and security reconnaissance.', related: 'PYTHON · BASH · NMAP · JSON REPORTS' },
  'Web Sec': { summary: 'Studies web application security, including OWASP Top 10 topics, with tools such as Burp Suite.', related: 'OWASP TOP 10 · BURP SUITE · VULNERABILITY ASSESSMENT' },
  Cloud: { summary: 'Cloud security fundamentals are part of Mayank’s current skill set and ongoing learning.', related: 'SECURITY FUNDAMENTALS · CONTINUOUS LEARNING' },
};
type TopicPanel = { category: string; title: string; facts: { title: string; detail: string }[] };
const topicPanels: Record<string, TopicPanel> = {
  All: { category: 'PORTFOLIO / OVERVIEW', title: 'The security workbench', facts: [
    { title: 'SOC Home Lab', detail: 'Centralized monitoring, alert triage, event correlation, and MITRE ATT&CK mapping.' },
    { title: 'CyberReconX', detail: 'Modular asset discovery, service fingerprinting, endpoint fuzzing, and reports.' },
    { title: 'Airport Networking', detail: 'A hierarchical topology with VLANs, inter-VLAN routing, ACLs, and port security.' },
  ] },
  SOC: { category: 'SECURITY OPERATIONS / HOME LAB', title: 'Inside the SOC lab', facts: [
    { title: 'Collect', detail: 'Bring endpoint and network events together with Wazuh, Sysmon, and Wireshark.' },
    { title: 'Investigate', detail: 'Simulate brute-force attempts, reconnaissance, and unauthorized access; inspect alerts and packets.' },
    { title: 'Report', detail: 'Map activity to MITRE ATT&CK and document IOCs, root cause, and remediation ideas.' },
  ] },
  SIEM: { category: 'DETECTION / EVENT OPERATIONS', title: 'Signals into detections', facts: [
    { title: 'Centralize logs', detail: 'Use Wazuh to collect monitoring events from lab endpoints.' },
    { title: 'Review alerts', detail: 'Inspect alert data and correlate events across endpoint and network activity.' },
    { title: 'Add context', detail: 'Use packet inspection and event analysis to understand what an alert means.' },
  ] },
  Incident: { category: 'RESPONSE / INVESTIGATION', title: 'From alert to finding', facts: [
    { title: 'Observe', detail: 'Review simulated brute-force, network reconnaissance, and unauthorized-access activity.' },
    { title: 'Correlate', detail: 'Compare logs, alerts, and packet evidence to build a sequence of events.' },
    { title: 'Document', detail: 'Prepare findings with IOCs, root cause analysis, and remediation recommendations.' },
  ] },
  Threats: { category: 'THREAT RESEARCH / MITRE ATT&CK', title: 'Map behavior to technique', facts: [
    { title: 'Simulate', detail: 'Generate safe lab activity such as brute-force attempts and network reconnaissance.' },
    { title: 'Analyze', detail: 'Review telemetry and identify the behavior represented by the events.' },
    { title: 'Map', detail: 'Relate observed attack behavior to the MITRE ATT&CK framework.' },
  ] },
  Network: { category: 'NETWORK DEFENSE / DESIGN', title: 'Secure paths through the network', facts: [
    { title: 'Inspect traffic', detail: 'Use Wireshark and Nmap for packet inspection and network discovery.' },
    { title: 'Segment', detail: 'Build airport network VLANs and connect required segments with inter-VLAN routing.' },
    { title: 'Control access', detail: 'Configure ACLs and port security, then test the topology in Packet Tracer.' },
  ] },
  Linux: { category: 'LINUX / SECURITY ENVIRONMENTS', title: 'Work close to the system', facts: [
    { title: 'Practice in Linux', detail: 'Use Kali Linux and Ubuntu in cybersecurity lab environments.' },
    { title: 'Build workflows', detail: 'Use the command line with Bash and Python for practical security tasks.' },
    { title: 'Explore security', detail: 'Continue learning Linux security and the tools used across the portfolio projects.' },
  ] },
  Python: { category: 'AUTOMATION / CYBERRECONX', title: 'Automate the reconnaissance flow', facts: [
    { title: 'Discover', detail: 'Use Bash and Python modules for automated asset discovery and information gathering.' },
    { title: 'Enumerate', detail: 'Chain Nmap service checks with asynchronous directory, parameter, and API endpoint fuzzing.' },
    { title: 'Summarize', detail: 'Aggregate findings into structured JSON and Markdown reports.' },
  ] },
  'Web Sec': { category: 'APPLICATION SECURITY / LEARNING', title: 'Explore the application surface', facts: [
    { title: 'Learn the risks', detail: 'Study web application security topics, including the OWASP Top 10.' },
    { title: 'Assess', detail: 'Use tools such as Burp Suite as part of vulnerability assessment practice.' },
    { title: 'Keep building', detail: 'Develop practical understanding of how web application weaknesses are found and analyzed.' },
  ] },
  Cloud: { category: 'CLOUD SECURITY / FUNDAMENTALS', title: 'Build the foundations', facts: [
    { title: 'Understand the basics', detail: 'Cloud security fundamentals are part of Mayank’s current technical skill set.' },
    { title: 'Connect the concepts', detail: 'Relate security monitoring, access control, and reliable system design to cloud environments.' },
    { title: 'Continue learning', detail: 'Develop deeper cloud security knowledge as part of ongoing technical growth.' },
  ] },
};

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

function Brand({ onHover }: { onHover: () => void }) {
  return <div className="brand" onPointerEnter={onHover}>
    <svg className="brand-mark" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18.5" fill="none" stroke="white" strokeWidth="1.6"/><path d="M20 8.1 22.2 16l7.8-4.1-4.1 7.8 7.9 2.3-7.9 2.2 4.1 7.8-7.8-4.1-2.2 7.9-2.3-7.9-7.8 4.1 4.1-7.8-7.9-2.2 7.9-2.3-4.1-7.8 7.8 4.1z" fill="white"/></svg>
    <div><div className="brand-name">MAYANK</div><div className="brand-sub">Cybersecurity</div></div>
  </div>;
}

function HakiIntro({ opening = false }: { opening?: boolean }) {
  return <div className={opening ? 'haki-intro haki-opening' : 'haki-intro'} aria-hidden="true">
    <img className="haki-reference-animation" src="https://media.tenor.com/HNGSkAlJCRkAAAAC/luffy-gear-5-gear-5.gif" alt="" />
    <div className="haki-aura" />
    <div className="haki-ring haki-ring-one" /><div className="haki-ring haki-ring-two" />
    {opening && <svg className="haki-ray" viewBox="0 0 100 100" preserveAspectRatio="none">
      <defs><linearGradient id="haki-ray-gradient" x1="1" y1="1" x2="0" y2="0"><stop stopColor="#ff245e" stopOpacity="0" /><stop offset=".72" stopColor="#ff527e" /><stop offset="1" stopColor="#fff4ff" /></linearGradient></defs>
      <path className="haki-ray-glow" d="M50 50 C40 54 24 21 5 5" pathLength="100" />
      <path className="haki-ray-core" d="M50 50 C40 54 24 21 5 5" pathLength="100" />
      <circle className="haki-ray-hit" cx="5" cy="5" r="1.1" />
      <circle className="haki-ray-dot" cx="50" cy="50" r="1.15">
        <animateMotion dur=".78s" begin="1s" calcMode="spline" keyTimes="0;1" keySplines=".2 .65 .25 1" path="M0 0 C-10 4 -28 -19 -45 -45" fill="freeze" />
      </circle>
    </svg>}
    {!opening && <div className="haki-caption"><span>WILL / UNLEASHED</span><i /><span>PORTFOLIO ACCESS GRANTED</span></div>}
  </div>;
}

function RoadmapArtwork({ category, index }: { category: string; index: number }) {
  const isSoc = category.includes('SECURITY OPERATIONS');
  const isRecon = category.includes('RECONNAISSANCE');
  const isNetwork = category.includes('NETWORK DESIGN') || category.includes('OVERVIEW');
  const isExperience = category.includes('PROFESSIONAL EXPERIENCE');
  return <svg className="roadmap-art" viewBox="0 0 420 210" role="img" aria-label={`${category} phase illustration`}>
    <defs>
      <linearGradient id="art-glow" x1="0" y1="1" x2="1" y2="0"><stop stopColor="#2a1b40"/><stop offset=".55" stopColor="#121018"/><stop offset="1" stopColor="#17101d"/></linearGradient>
      <linearGradient id="art-screen" x1="0" x2="1"><stop stopColor="#211732"/><stop offset="1" stopColor="#111018"/></linearGradient>
      <filter id="art-soft-glow" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="5" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    </defs>
    <rect width="420" height="210" fill="url(#art-glow)" />
    <path className="art-grid" d="M0 35H420M0 70H420M0 105H420M0 140H420M0 175H420M35 0V210M70 0V210M105 0V210M140 0V210M175 0V210M210 0V210M245 0V210M280 0V210M315 0V210M350 0V210M385 0V210" />
    <circle className="art-halo" cx="310" cy="60" r="88" />
    {isSoc && <g className="art-scene">
      {index < 2 && <><rect className="art-window" x="78" y="42" width="264" height="126" rx="4"/><path className="art-line" d="M78 62H342M92 78H178M92 90H154M92 102H201M92 122H151"/><path className="art-trace" d="M194 145L215 136 229 145 244 113 257 124 273 83 288 98 304 76 328 86"/><circle className="art-dot" cx="328" cy="86" r="4"/></>}
      {index === 2 && <><circle className="art-ring" cx="210" cy="105" r="58"/><circle className="art-ring art-ring-two" cx="210" cy="105" r="36"/><path className="art-trace" d="M105 153L149 126 180 135 210 72 243 107 274 76 320 55"/><path className="art-alert" d="M210 62L224 88H196Z"/><circle className="art-dot" cx="320" cy="55" r="4"/></>}
      {index === 3 && <><circle className="art-ring" cx="189" cy="91" r="43"/><path className="art-trace" d="M219 122L281 167"/><path className="art-line" d="M93 56H140M86 72H127M293 48H336M291 61H327M83 150H135M300 137H344"/><circle className="art-dot" cx="189" cy="91" r="3"/></>}
      {index >= 4 && <><rect className="art-window" x="116" y="28" width="190" height="154" rx="3"/><path className="art-line" d="M137 55H249M137 68H278M137 112H199M137 126H261M137 140H238M137 154H276"/><path className="art-trace" d="M214 92L229 80 240 88 256 68 272 77 289 54"/><circle className="art-dot" cx="289" cy="54" r="4"/></>}
    </g>}
    {isRecon && <g className="art-scene">
      {index === 0 && <><path className="art-link" d="M109 126L181 76 236 132 305 70M181 76L287 116M109 126L201 156"/><circle className="art-node" cx="109" cy="126" r="13"/><circle className="art-node" cx="181" cy="76" r="17"/><circle className="art-node" cx="236" cy="132" r="12"/><circle className="art-node" cx="305" cy="70" r="15"/><circle className="art-node" cx="287" cy="116" r="9"/><circle className="art-node" cx="201" cy="156" r="8"/></>}
      {index === 1 && <><rect className="art-window" x="74" y="42" width="272" height="126" rx="4"/><path className="art-line" d="M94 66H155M94 83H244M94 100H192M94 117H278M94 145H215"/><path className="art-trace" d="M253 145L266 126 276 134 291 94 302 106 321 69"/><circle className="art-dot" cx="321" cy="69" r="4"/></>}
      {index === 2 && <><path className="art-trace" d="M68 109H106L120 101 132 116 147 78 161 141 177 91 193 111H229L244 96 258 121 272 69 288 145 304 103H352"/><path className="art-line" d="M70 61H350M70 157H350"/><circle className="art-dot" cx="272" cy="69" r="5"/></>}
      {index === 3 && <><circle className="art-ring" cx="210" cy="101" r="65"/><circle className="art-ring art-ring-two" cx="210" cy="101" r="43"/><path className="art-cross" d="M210 26V176M135 101H285"/><rect className="art-target" x="190" y="81" width="40" height="40"/><circle className="art-dot" cx="273" cy="58" r="4"/></>}
      {index >= 4 && <><rect className="art-window" x="104" y="36" width="212" height="138" rx="3"/><path className="art-trace" d="M131 143L159 115 181 126 207 83 234 105 256 70 287 88"/><path className="art-line" d="M130 56H189M130 67H218M130 151H287"/><circle className="art-dot" cx="256" cy="70" r="4"/></>}
    </g>}
    {isNetwork && <g className="art-scene">
      {index === 0 && <><path className="art-link" d="M210 51V88M210 88L118 142M210 88L210 142M210 88L302 142"/><rect className="art-router" x="185" y="32" width="50" height="34" rx="7"/><circle className="art-node" cx="118" cy="145" r="16"/><circle className="art-node" cx="210" cy="145" r="16"/><circle className="art-node" cx="302" cy="145" r="16"/></>}
      {index === 1 && <>{[0,1,2].map(lane => <g key={lane}><rect className="art-lane" x="70" y={49 + lane * 46} width="280" height="34" rx="4"/><path className="art-line" d={`M92 ${66 + lane * 46}H${145 + lane * 44}`} /><circle className="art-dot" cx={295 - lane * 54} cy={66 + lane * 46} r="5"/></g>)}</>}
      {index === 2 && <><circle className="art-ring" cx="210" cy="105" r="35"/><rect className="art-router" x="185" y="83" width="50" height="44" rx="7"/><path className="art-link" d="M210 66V31M244 105H331M210 144V180M176 105H89"/><path className="art-trace" d="M101 105H160M260 105H319M210 39V71M210 139V171"/><circle className="art-node" cx="210" cy="27" r="8"/><circle className="art-node" cx="338" cy="105" r="8"/><circle className="art-node" cx="210" cy="184" r="8"/><circle className="art-node" cx="82" cy="105" r="8"/></>}
      {index === 3 && <><path className="art-shield" d="M210 35L281 59V104C281 140 253 163 210 183 167 163 139 140 139 104V59Z"/><path className="art-check" d="M181 105L201 125 242 82"/><path className="art-line" d="M89 55H121M299 55H331M89 155H121M299 155H331"/></>}
      {index >= 4 && <><rect className="art-window" x="75" y="34" width="270" height="145" rx="4"/><path className="art-link" d="M210 61V96M210 96L139 142M210 96L281 142"/><rect className="art-router" x="194" y="48" width="32" height="25" rx="4"/><circle className="art-node" cx="139" cy="145" r="12"/><circle className="art-node" cx="210" cy="145" r="12"/><circle className="art-node" cx="281" cy="145" r="12"/><path className="art-line" d="M96 52H155M96 164H167M253 164H325"/></>}
    </g>}
    {isExperience && <g className="art-scene">
      {index === 0 && <><path className="art-building" d="M130 174V66L210 35 290 66V174Z"/><path className="art-line" d="M154 83H183M154 104H183M154 125H183M237 83H266M237 104H266M237 125H266M193 174V142H227V174"/><path className="art-trace" d="M210 45V28"/><circle className="art-dot" cx="210" cy="23" r="5"/></>}
      {index === 1 && <><rect className="art-window" x="102" y="43" width="216" height="126" rx="8"/><rect className="art-screen" x="114" y="55" width="192" height="100" rx="3"/><path className="art-trace" d="M136 124L160 105 181 117 205 82 229 101 249 72 282 89"/><path className="art-line" d="M174 177H246M210 169V177"/></>}
      {index === 2 && <><circle className="art-person" cx="144" cy="91" r="22"/><circle className="art-person" cx="210" cy="75" r="22"/><circle className="art-person" cx="276" cy="91" r="22"/><path className="art-body" d="M105 165C109 133 120 118 144 118S179 133 182 165ZM171 165C175 122 188 103 210 103S245 122 249 165ZM238 165C241 133 252 118 276 118S311 133 315 165Z"/><path className="art-link" d="M165 96H189M231 96H255"/></>}
      {index >= 3 && <><rect className="art-window" x="133" y="29" width="154" height="152" rx="5"/><path className="art-check" d="M156 68L164 76 178 59M156 105L164 113 178 96M156 142L164 150 178 133"/><path className="art-line" d="M194 69H264M194 106H264M194 143H264"/><circle className="art-dot" cx="290" cy="52" r="4"/></>}
    </g>}
  </svg>;
}

function TopicViewer({ topic, onSelect, onClose }: { topic: string; onSelect: (next: string) => void; onClose: () => void }) {
  const content = topicPanels[topic];
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === 'Escape') onClose(); };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => { document.body.style.overflow = previousOverflow; window.removeEventListener('keydown', onKeyDown); };
  }, [onClose]);
  return <div className="topic-viewer" id="topic-viewer" role="dialog" aria-modal="true" aria-label={`${topic} portfolio details`}>
    <aside className="topic-sidebar">
      <div className="topic-sidebar-brand"><span className="project-viewer-mark">M<span>.</span></span><span>INDEX / 10</span></div>
      <div className="topic-sidebar-label">SELECT A SIGNAL</div>
      <nav aria-label="Portfolio topics">{tags.map((item, index) => <button type="button" key={item} className={`topic-nav-item ${item === topic ? 'selected' : ''}`} onClick={() => item === topic ? onClose() : onSelect(item)} aria-current={item === topic ? 'page' : undefined}>
        <span>{String(index + 1).padStart(2, '0')}</span><b>{item}</b><i>{item === topic ? '×' : '↗'}</i>
      </button>)}</nav>
      <div className="topic-sidebar-foot">CLICK THE ACTIVE TOPIC<br />TO CLOSE THIS VIEW</div>
    </aside>
    <main className="topic-main">
      <header className="topic-main-top"><span>PORTFOLIO SIGNAL / {topic.toUpperCase()}</span><button type="button" onClick={onClose}><span>ESC</span> CLOSE <b>×</b></button></header>
      <section className="topic-main-hero">
        <div className="topic-main-copy"><div className="project-viewer-kicker"><i /> {content.category}</div><h1 key={topic}>{content.title}</h1><p>{tagDetails[topic].summary}</p><div className="topic-related">{tagDetails[topic].related}</div></div>
        <div className="topic-main-visual"><RoadmapArtwork category={content.category} index={topic.length % 5} /><span className="topic-visual-chip">LIVE FIELD / {String(tags.indexOf(topic) + 1).padStart(2, '0')}</span><span className="topic-visual-cross">+</span></div>
      </section>
      <section className="topic-facts" aria-label={`${topic} details`}>
        <div className="topic-facts-heading"><span>[ SIGNAL BREAKDOWN ]</span><span>{String(content.facts.length).padStart(2, '0')} INSIGHTS</span></div>
        <div className="topic-facts-grid">{content.facts.map((fact, index) => <article className="topic-fact" style={{ '--step': index } as React.CSSProperties} key={fact.title}><span className="topic-fact-index">0{index + 1}</span><h2>{fact.title}</h2><p>{fact.detail}</p><span className="topic-fact-line" /></article>)}</div>
      </section>
      <footer className="topic-footer"><span>FIELD NOTES / MAYANK SHARMA</span><span>EXPLORE ANOTHER TOPIC FROM THE LEFT INDEX</span></footer>
    </main>
  </div>;
}

function ProjectOverlay({ project, index, onClose }: {
  project: (typeof projectCards)[number]; index: number; onClose: () => void;
}) {
  const [pinnedStep, setPinnedStep] = useState<number | null>(null);
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === 'Escape') onClose(); };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => { document.body.style.overflow = previousOverflow; window.removeEventListener('keydown', onKeyDown); };
  }, [onClose]);

  return <div className="project-viewer" role="dialog" aria-modal="true" aria-labelledby="project-viewer-title">
    <video className="project-viewer-video" src={project.src} autoPlay muted loop playsInline preload="metadata" aria-hidden="true" />
    <div className="project-viewer-shade" />
    <div className="project-viewer-scroll">
      <header className="project-viewer-top">
        <div className="project-viewer-brand"><span className="project-viewer-mark">M<span>.</span></span><span>PROJECT FILE / 0{index + 1}</span></div>
        <button type="button" className="project-viewer-close" onClick={onClose}><span>ESC</span><b>×</b><span>CLOSE</span></button>
      </header>
      <section className="project-viewer-hero">
        <div className="project-viewer-kicker"><i /> {project.category}</div>
        <h1 id="project-viewer-title">{project.fullTitle}</h1>
        <p>{project.summary}</p>
        <div className="project-viewer-tools">{project.tools.map(tool => <span key={tool}>{tool}</span>)}</div>
      </section>
      <section className="project-roadmap" aria-label={`${project.fullTitle} roadmap`}>
        <div className="roadmap-heading"><div><span className="project-viewer-kicker">[ EXECUTION MAP ]</span><h2>{project.roadmapTitle}</h2></div><span className="roadmap-count">{String(project.steps.length).padStart(2, '0')} PHASES</span></div>
        <div className="roadmap-track" aria-hidden="true"><span /></div>
        <div className="roadmap-steps">{project.steps.map((step, stepIndex) => <button type="button" className={`roadmap-step ${pinnedStep === stepIndex ? 'is-pinned' : ''}`} style={{ '--step': stepIndex } as React.CSSProperties} key={step.label} onClick={() => setPinnedStep(pinnedStep === stepIndex ? null : stepIndex)} aria-expanded={pinnedStep === stepIndex} aria-label={`${step.title}: show phase description`}>
          <span className="roadmap-picture"><RoadmapArtwork category={project.category} index={stepIndex} /><span className="roadmap-picture-number">{String(stepIndex + 1).padStart(2, '0')}</span><span className="roadmap-picture-hint">HOVER TO SCAN <b>↗</b></span></span>
          <span className="roadmap-caption"><span className="roadmap-label">{step.label}</span><strong>{step.title}</strong><b>↗</b></span>
          <span className="roadmap-reveal"><span className="roadmap-label">{step.label}</span><strong>{step.title}</strong><span>{step.description}</span></span>
        </button>)}</div>
      </section>
      <footer className="project-viewer-foot"><span>FIELD NOTES / MAYANK SHARMA</span><button type="button" onClick={onClose}>RETURN TO PORTFOLIO <b>↗</b></button></footer>
    </div>
  </div>;
}

function App() {
  const [activeTag, setActiveTag] = useState('All');
  const [openTag, setOpenTag] = useState<string | null>(null);
  const [selectedProject, setSelectedProject] = useState<(typeof projectCards)[number] | null>(null);
  const [hakiActive, setHakiActive] = useState(false);
  const [openingIntro, setOpeningIntro] = useState(false);
  const introTimer = useRef<number | null>(null);
  const playIntro = () => {
    if (introTimer.current !== null) return;
    setHakiActive(true);
    introTimer.current = window.setTimeout(() => { setHakiActive(false); introTimer.current = null; }, 2600);
  };
  useEffect(() => {
    setOpeningIntro(true);
    const timer = window.setTimeout(() => setOpeningIntro(false), 1800);
    return () => window.clearTimeout(timer);
  }, []);
  useEffect(() => () => { if (introTimer.current !== null) window.clearTimeout(introTimer.current); introTimer.current = null; }, []);
  return <>
    <ParticleField />
    <main className="ui">
      <Brand onHover={playIntro} />
      <div className="tags" aria-label="Project topics">{tags.map((tag) => <button type="button" className={activeTag === tag ? 'chip active' : 'chip'} onClick={() => { setActiveTag(tag); setOpenTag(current => current === tag ? null : tag); }} aria-expanded={openTag === tag} aria-controls="topic-viewer" key={tag}>{tag}</button>)}</div>
      <section className="list" aria-label="Featured work">
        {projectCards.map((card) => <article className="card" key={card.name}><button type="button" className="card-open" onClick={() => setSelectedProject(card)} aria-label={`Open ${card.fullTitle} project roadmap`}><div className="thumb"><video src={card.src} autoPlay muted loop playsInline preload="metadata" aria-label={`${card.name} preview`} /></div><div className="meta"><span>{card.name}</span><span>{card.detail}</span></div><span className="card-hint">OPEN PROJECT <b>↗</b></span></button></article>)}
      </section>
      <aside className="about" aria-label="About Mayank Sharma">
        <section><h2>[info]</h2><p>B.Tech Computer Science, DAV Institute of Engineering and Technology, Jalandhar (2022–2026).</p></section>
        <section><h2>[about]</h2><p>Focused on SOC operations: watching logs, investigating alerts and mapping attacks to MITRE ATT&amp;CK.</p><p>IT intern at Dish TV India, Noida (Feb–May 2026).</p></section>
        <section><h2>[skills]</h2><ul><li>SIEM monitoring</li><li>Incident response</li><li>Network analysis</li><li>Python + Bash</li></ul></section>
        <section><h2>[connect]</h2><a href="https://www.linkedin.com/in/mayank-sharma-64802a390" target="_blank" rel="noopener noreferrer">LinkedIn -&gt; Mayank Sharma</a><a href="mailto:mayanksharmaeq@gmail.com">Mail -&gt; mayanksharmaeq@gmail.com</a><a className="resume" href="Mayank_Sharma_Resume.pdf" download="Mayank_Sharma_Resume.pdf">[ Download resume ↓ ]</a></section>
      </aside>
    </main>
    <Chatbot />
    {openingIntro && <HakiIntro opening />}
    {hakiActive && <HakiIntro />}
    {openTag && <TopicViewer topic={openTag} onSelect={next => { setActiveTag(next); setOpenTag(next); }} onClose={() => setOpenTag(null)} />}
    {selectedProject && <ProjectOverlay project={selectedProject} index={projectCards.indexOf(selectedProject)} onClose={() => setSelectedProject(null)} />}
  </>;
}

export default App;
