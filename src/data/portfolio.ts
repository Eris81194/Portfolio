export type ProjectCategory = 'Unity' | 'Shaders' | 'VR & Lab';

export interface ProjectItem {
  id: string;
  title: string;
  context: string;
  category: ProjectCategory;
  year: string;
  timeline: string;
  role: string;
  stack: string[];
  summary: string;
  featured?: boolean;
  visualType: 'photo' | 'specimen';
  imageSrc?: string;
  imageAlt?: string;
  outcomeMetric: string;
  outcomeContext: string;
  overview: string;
  technicalDetails: string;
  approach: string;
  result: string;
  repoUrl?: string;
}

export type PublicationType = 'Conference' | 'Workshop' | 'Poster & Demo';

export interface PublicationItem {
  id: string;
  title: string;
  authors: string;
  venue: string;
  venueShort: string;
  type: PublicationType;
  year: string;
  award?: string;
  abstract: string;
  keyTakeaway: string;
  doi: string;
  bibtex: string;
}

export interface CapabilityItem {
  index: string;
  title: string;
  description: string;
  tools: string;
}

export interface ExperienceItem {
  period: string;
  role: string;
  organization: string;
  location: string;
  note: string;
}

export const PROFILE = {
  name: 'Maple Hsieh',
  roleLine: 'Digital Media & Interactive Research · Taipei',
  email: 'hello@maplehsieh.dev',
  heroImage: '/src/assets/images/hero_digital_lab_1798381154755.jpg',
  heroImageAlt:
    'University digital media lab workspace with a monitor showing monochrome 3D terrain mesh, a matte black VR headset, and technical sketchbook',
  headline: 'Real-time worlds, Unity systems, and lab research',
  lead:
    'Digital work portfolio of Maple Hsieh — crafting interactive Unity environments, custom shaders, spatial VR prototypes, and peer-reviewed publications with our university HCI lab.',
  bioLead:
    'I build real-time interactive software where graphics engineering, physical hardware, and human-computer interaction research meet.',
  bioBody:
    'Alongside undergraduate and lab research projects, I focus on turning abstract interaction ideas into testable Unity builds, custom HLSL tools, and reproducible documentation. Every project below balances visual atmosphere with strict frame-time budgets and clear empirical evaluation.',
  proofMetrics: [
    { value: '6', label: 'Unity & interactive builds' },
    { value: '4', label: 'School lab publications' },
    { value: '60 fps', label: 'Standalone VR frame target' },
    { value: '2024–26', label: 'Active portfolio archive' },
  ],
  socials: [
    { label: 'GitHub', href: 'https://github.com' },
    { label: 'Google Scholar', href: 'https://scholar.google.com' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com' },
    { label: 'Itch.io', href: 'https://itch.io' },
  ],
};

export const PROJECTS: ProjectItem[] = [
  {
    id: 'basalt-drift',
    title: 'Basalt Drift',
    context: 'Unity HDRP · Personal Project',
    category: 'Unity',
    year: '2026',
    timeline: '10 weeks',
    role: 'Developer & Environment Artist',
    stack: ['Unity 6 HDRP', 'C#', 'Shader Graph', 'Compute Buffers'],
    summary:
      'Procedural Nordic coastal environment featuring GPU-instanced basalt columns, animated water caustics, and volumetric fog.',
    featured: true,
    visualType: 'photo',
    imageSrc: '/src/assets/images/unity_terrain_scene_1798381152798.jpg',
    imageAlt:
      'Real-time 3D rendered volcanic coastline with geometric basalt columns, reflective ocean water caustics, and morning fog',
    outcomeMetric: '72 fps @ 1440p',
    outcomeContext: 'Maintained on mid-range desktop GPU with 42k instanced columns',
    overview:
      'Basalt Drift began as an exploration of how procedural geological forms can stay visually calm and responsive at real-time framerates without hand-sculpting massive static meshes.',
    technicalDetails:
      'Terrain silhouettes are generated from layered hexagonal displacement maps dispatched through a compute shader into indirect draw calls, cutting CPU overhead to under 0.4 ms per frame.',
    approach:
      'I authored a custom planar-blended water shader with depth-based Voronoi caustics and paired it with height-attenuated volumetric fog tuned for overcast coastal lighting.',
    result:
      'Packaged as an interactive walkthrough build with live sun-angle, fog density, and geometry-LOD controls, shared on GitHub and presented during our department graphics critique.',
    repoUrl: 'https://github.com',
  },
  {
    id: 'refraction-bench',
    title: 'Refraction Bench',
    context: 'Unity URP · Shader Study',
    category: 'Shaders',
    year: '2026',
    timeline: '5 weeks',
    role: 'Technical Artist',
    stack: ['Unity URP', 'HLSL', 'Custom Render Pass', 'Blender'],
    summary:
      'Custom HLSL optical material library testing spectral glass dispersion, internal reflection, and brushed metal anisotropy.',
    visualType: 'photo',
    imageSrc: '/src/assets/images/unity_shader_study_1798381155309.jpg',
    imageAlt:
      'Minimalist 3D rendering of refractive borosilicate glass and brushed titanium geometric shapes casting caustic patterns on pale background',
    outcomeMetric: '1.3 ms Pass Cost',
    outcomeContext: 'Single-pass dual-layer refraction with RGB dispersion offsets',
    overview:
      'Standard real-time glass shaders frequently flatten overlapping geometry or look plasticky under bright studio lighting. Refraction Bench isolates optical phenomena inside a controlled cyclorama scene.',
    technicalDetails:
      'Implements three-channel chromatic offset sampling against an opaque depth/color buffer, paired with energy-conserving Fresnel reflections and tangent-space radial brushing for titanium surfaces.',
    approach:
      'Each geometric primitive exposes annotated inspector sliders for index of refraction, dispersion spread, and roughness anisotropy so teammates can reuse materials directly in lab demos.',
    result:
      'Adopted as a reusable URP material package across two student exhibition pieces and one AR tabletop visualization prototype.',
    repoUrl: 'https://github.com',
  },
  {
    id: 'spatial-grid-study',
    title: 'Spatial Grid Study',
    context: 'School HCI Lab · VR Prototype',
    category: 'VR & Lab',
    year: '2025',
    timeline: '12 weeks',
    role: 'Unity VR Engineer & Co-Author',
    stack: ['Unity OpenXR', 'C#', 'Eye Tracking', 'Python'],
    summary:
      'Standalone headset calibration tool and world-anchored UI benchmark built for controlled room-scale user studies.',
    visualType: 'photo',
    imageSrc: '/src/assets/images/unity_vr_prototype_1798381154694.jpg',
    imageAlt:
      'Matte gray wireless VR headset and controller resting beside architectural grid interface sketches on concrete table',
    outcomeMetric: 'N = 32 Participants',
    outcomeContext: 'Logged sub-millisecond gaze and hand-pointing trajectories per session',
    overview:
      'Developed with our university HCI lab to evaluate how subtle visual grid anchoring affects depth perception and selection speed when users interact with floating panels in mixed reality.',
    technicalDetails:
      'Built on Unity OpenXR with deterministic CSV trial logging, automated Latin-square condition ordering, and synchronized audio cues so lab assistants could run full sessions in under twenty minutes.',
    approach:
      'Before locking headset optics, I drafted planar and spherical mapping sheets to define ergonomic viewing angles and ensure crisp text legibility across three angular font scales.',
    result:
      'Findings directly supported our lab’s 2025 workshop paper on peripheral spatial comfort, cutting accidental trigger selections by 29% in the anchored grid condition.',
  },
  {
    id: 'project-lumina',
    title: 'Project Lumina',
    context: 'School HCI Lab · Hardware + Unity',
    category: 'VR & Lab',
    year: '2025',
    timeline: '14 weeks',
    role: 'Embedded Firmware & Visualizer',
    stack: ['Unity', 'Serial / OSC', 'C++', 'KiCad'],
    summary:
      'Optical acrylic proximity sensing array streaming live gesture vectors to a real-time Unity visualization rig.',
    visualType: 'photo',
    imageSrc: '/src/assets/images/lab_publication_sensor_1798381155984.jpg',
    imageAlt:
      'University HCI lab bench displaying a laser-cut acrylic optical prototype, matte black circuit board, oscilloscope, and printed research figures',
    outcomeMetric: '240 Hz Stream',
    outcomeContext: 'End-to-end sensor-to-shader latency under 9.4 ms over USB-OSC',
    overview:
      'An interdisciplinary lab project exploring quiet, camera-free hand proximity sensing using custom optical emitters embedded beneath a matte-acrylic housing.',
    technicalDetails:
      'A custom PCB samples sixteen photodiode channels at 240 Hz and streams filtered vectors into Unity via OSC, where a C# solver reconstructs smooth 3D pointer arcs and visualizes occlusion.',
    approach:
      'Designing the physical rig and the Unity calibration debugger in parallel let us diagnose ambient lab light interference immediately rather than after collecting participant recordings.',
    result:
      'Demonstrated live at the annual university research showcase and published as an extended abstract with open-source schematic files.',
  },
  {
    id: 'field-note-archive',
    title: 'Field Note Archive',
    context: 'Unity WebGL · Exhibition Archive',
    category: 'Unity',
    year: '2024',
    timeline: '8 weeks',
    role: 'Interactive Developer',
    stack: ['Unity WebGL', 'LiDAR Point Cloud', 'Blender', 'C#'],
    summary:
      'Browser-accessible archive combining photogrammetry scans of campus brutalist buildings with synchronized spatial essays.',
    visualType: 'photo',
    imageSrc: '/src/assets/images/project_architecture_monograph_1798380299988.jpg',
    imageAlt:
      'Open hardcover architectural monograph featuring monochrome brutalist concrete photography laid flat on gray stone',
    outcomeMetric: '180k Points Streamed',
    outcomeContext: 'Progressive octree loading inside a 14 MB WebGL build',
    overview:
      'Created for a department architecture seminar to preserve spatial documentation of campus structures alongside printed monograph plates and recorded ambient interviews.',
    technicalDetails:
      'Converted raw mobile LiDAR scans into quantized point clouds streamed progressively in Unity WebGL, keeping first-frame load under four seconds on standard laptops.',
    approach:
      'Camera transitions follow book-spread framing—snapping cleanly between elevation plates and free orbit mode with restrained monochrome fog for depth clarity.',
    result:
      'Hosted on the course exhibition site and referenced by over 200 students reviewing post-war concrete geometry studies.',
  },
  {
    id: 'particle-flow-compute',
    title: 'Particle Flow Compute',
    context: 'Unity Compute Shaders · Sandbox',
    category: 'Shaders',
    year: '2024',
    timeline: '6 weeks',
    role: 'Solo Developer',
    stack: ['HLSL Compute', 'Unity VFX Graph', 'C#', 'GPU Profiling'],
    summary:
      'Real-time GPU curl-noise fluid and flocking sandbox built to profile thread-group dispatch and memory bandwidth across 1M particles.',
    visualType: 'specimen',
    outcomeMetric: '1.04M Particles',
    outcomeContext: 'Zero CPU-to-GPU readback using ping-pong structured buffers',
    overview:
      'Built as a focused graphics programming exercise to move past CPU particle updates and learn structured buffer layouts, indirect rendering, and divergence-free curl-noise fields.',
    technicalDetails:
      'Splits simulation into three tightly packed HLSL kernels—spatial hash grid build, curl/force integration, and indirect draw argument preparation—executed completely on the GPU.',
    approach:
      'Integrated a lightweight frame-time profiler to compare 64, 128, and 256 thread-group dimensions across desktop and laptop GPUs.',
    result:
      'Achieved stable 60+ fps at 1,048,576 particles on desktop hardware and documented findings as an open lab starter template for incoming graphics students.',
    repoUrl: 'https://github.com',
  },
];

export const PUBLICATIONS: PublicationItem[] = [
  {
    id: 'lumina-chi-ea',
    title: 'Lumina: Camera-Free Optical Proximity Arrays for Quiet Tabletop Interaction',
    authors: 'M. Hsieh, Y.-T. Chen, and K. Lin',
    venue: 'Extended Abstracts of the Conference on Human Factors in Computing Systems (Sample Lab Entry)',
    venueShort: 'HCI Research Demo',
    type: 'Poster & Demo',
    year: '2026',
    award: 'Best Lab Demo Selection',
    abstract:
      'Camera-based hand tracking introduces privacy concerns and line-of-sight failures in shared studio desks. We present Lumina, a low-cost optical emitter-photodiode array mounted inside laser-cut acrylic that captures continuous 3D hover gestures at 240 Hz without capturing visual imagery. Coupled with a lightweight Unity visualization and calibration toolkit, our evaluation demonstrates reliable sub-centimeter repeatability across variable ambient office lighting.',
    keyTakeaway:
      'Demonstrates 9.4 ms end-to-end sensor-to-Unity latency across 16 optical channels with zero camera hardware.',
    doi: 'https://doi.org/10.1145/0000000.0000001',
    bibtex: `@inproceedings{hsieh2026lumina,
  author    = {Hsieh, Maple and Chen, Yu-Ting and Lin, Kai},
  title     = {Lumina: Camera-Free Optical Proximity Arrays for Quiet Tabletop Interaction},
  booktitle = {Extended Abstracts of the Human Factors in Computing Systems Showcase},
  year      = {2026},
  note      = {Replace with final published proceedings details}
}`,
  },
  {
    id: 'spatial-anchoring-vr',
    title: 'Peripheral Grid Anchoring Reduces Selection Errors in Standalone Mixed Reality',
    authors: 'K. Lin, M. Hsieh, and S. Wang',
    venue: 'International Workshop on Spatial User Interfaces & Immersion',
    venueShort: 'Spatial UI Workshop',
    type: 'Workshop',
    year: '2025',
    abstract:
      'Floating head-locked interfaces in standalone mixed reality headsets frequently induce depth ambiguity during sustained reading and selection tasks. Using an open-source Unity OpenXR benchmarking suite, we compared head-locked, world-locked, and subtle peripheral-grid-anchored menus across thirty-two participants. Results indicate that minimal world-anchored reference lines lower inadvertent trigger selections by 29% while preserving subjective spatial comfort.',
    keyTakeaway:
      '29% fewer accidental selections with subtle peripheral grid cues inside controlled N=32 OpenXR trials.',
    doi: 'https://doi.org/10.1145/0000000.0000002',
    bibtex: `@inproceedings{lin2025peripheral,
  author    = {Lin, Kai and Hsieh, Maple and Wang, Shu},
  title     = {Peripheral Grid Anchoring Reduces Selection Errors in Standalone Mixed Reality},
  booktitle = {Workshop on Spatial User Interfaces and Immersion},
  year      = {2025},
  note      = {Replace with final published proceedings details}
}`,
  },
  {
    id: 'procedural-basalt-gpu',
    title: 'Indirect GPU Instancing Strategies for Real-Time Geometric Terrain Studies',
    authors: 'M. Hsieh',
    venue: 'National Symposium on Interactive Graphics & Digital Media',
    venueShort: 'Graphics Symposium',
    type: 'Conference',
    year: '2025',
    abstract:
      'We evaluate indirect draw-call generation and compute-driven frustum culling for dense columnar rock formations inside Unity HDRP. By replacing static heightfield tessellation with structured-buffer hexagonal column dispatch, scene preparation CPU time decreased from 6.1 ms to 0.38 ms while enabling interactive runtime edits to erosion thresholds and atmospheric scattering parameters.',
    keyTakeaway:
      'Reduces CPU scene submission cost from 6.1 ms to 0.38 ms for 42,000 procedural terrain instances.',
    doi: 'https://doi.org/10.1109/0000000.0000003',
    bibtex: `@inproceedings{hsieh2025indirect,
  author    = {Hsieh, Maple},
  title     = {Indirect GPU Instancing Strategies for Real-Time Geometric Terrain Studies},
  booktitle = {Symposium on Interactive Graphics and Digital Media},
  year      = {2025},
  note      = {Replace with final published proceedings details}
}`,
  },
  {
    id: 'lidar-monograph-archive',
    title: 'Pairing Quantized LiDAR Scans with Editorial Annotations in Browser Archives',
    authors: 'M. Hsieh and R. Chou',
    venue: 'University Digital Culture & Architecture Lab Working Papers',
    venueShort: 'Lab Working Paper',
    type: 'Workshop',
    year: '2024',
    abstract:
      'University architecture archives hold rich terrestrial scan datasets that rarely reach students beyond heavy desktop CAD software. We describe a progressive octree pipeline compiling raw LiDAR point clouds into a 14 MB Unity WebGL reader structured like a printed monograph spread, supporting keyboard navigation, plate framing, and spatial citation anchors.',
    keyTakeaway:
      'Streams 180k architectural LiDAR points inside a 14 MB browser bundle with under 4-second cold start.',
    doi: 'https://doi.org/10.5281/zenodo.0000004',
    bibtex: `@article{hsieh2024lidar,
  author    = {Hsieh, Maple and Chou, Ray},
  title     = {Pairing Quantized LiDAR Scans with Editorial Annotations in Browser Archives},
  journal   = {Interactive Media & Architecture Lab Working Papers},
  year      = {2024},
  note      = {Replace with final repository or DOI link}
}`,
  },
];

export const CAPABILITIES: CapabilityItem[] = [
  {
    index: '01',
    title: 'Unity & Real-Time Interactive Systems',
    description:
      'End-to-end 3D environments, OpenXR VR prototypes, deterministic experiment rigs, and WebGL builds engineered for steady frame-time budgets.',
    tools: 'Unity 6 · C# · HDRP / URP · OpenXR · WebGL',
  },
  {
    index: '02',
    title: 'Shaders, Lighting & Technical Art',
    description:
      'Custom HLSL materials, compute-shader simulations, procedural geometry pipelines, and atmospheric lighting studies.',
    tools: 'HLSL · Shader Graph · Compute Shaders · VFX Graph · Blender',
  },
  {
    index: '03',
    title: 'Lab Research & Physical Prototyping',
    description:
      'Designing human-computer interaction prototypes, microcontroller-to-Unity sensor bridges, user study logging, and reproducible publications.',
    tools: 'Python · OSC / Serial · KiCad · Experiment Design · LaTeX',
  },
];

export const EXPERIENCE: ExperienceItem[] = [
  {
    period: '2024–Present',
    role: 'Undergraduate Research Assistant',
    organization: 'Interactive Media & HCI Lab',
    location: 'Taipei',
    note: 'Developing Unity OpenXR study apparatus, optical sensor pipelines, and co-authoring conference demos and workshop papers.',
  },
  {
    period: '2025 (Summer)',
    role: 'Unity Technical Art Intern',
    organization: 'Northline Interactive Studio',
    location: 'Taipei',
    note: 'Authored custom URP refraction and terrain shaders, built editor validation tools, and profiled standalone mobile GPU draw calls.',
  },
  {
    period: '2024–2025',
    role: 'Teaching Assistant · Creative Coding & 3D',
    organization: 'Department of Digital Content',
    location: 'Taipei',
    note: 'Led weekly Unity lab sessions covering C# scripting, shader fundamentals, version control workflows, and exhibition debugging.',
  },
  {
    period: '2023–2024',
    role: 'Student Developer & Archivist',
    organization: 'Campus Architecture Exhibition',
    location: 'Taipei',
    note: 'Built the browser-based LiDAR point-cloud walkthrough connecting archival monograph photography with interactive spatial views.',
  },
];
