# Giovanni Tommasi

**Product & Design Engineer · Media platforms, design systems, interactive web** · Milan, IT

Product and design-minded engineer shipping media-heavy web and mobile products end to end. Product Engineer (Full Stack) at Fankee (public fan-engagement web libraries, audio playback, and artist experiences) and previously Design-System / Full-Stack Expert at Mia-Platform. Bridges UI craft, product logic, and prototyping — with a supporting background in WebGL, computer vision, and creative tools. Open to remote (EU) or relocation across Europe.

**Looking for:** Product Engineer, Design Engineer, or frontend-leaning Full-Stack roles in media, audio, or visual/creative tools.
**Work preferences:** Open to remote (EU) or relocation across Europe.

Email: giovannitommasi95@gmail.com  
Phone: +39 392 400 4397  
GitHub: https://github.com/Giogia  
LinkedIn: https://www.linkedin.com/in/giovanni-tommasi/  
Portfolio: https://giogia.github.io/portfolio/  
CV (HTML): https://giogia.github.io/portfolio/cv/Giovanni-Tommasi-CV.html  
CV (PDF): https://giogia.github.io/portfolio/cv/Giovanni-Tommasi-CV.pdf

## Experience

### Fankee — Product Engineer (Full Stack)
*2024-01 — Present*

- Built and shipped publicly visible web and mobile fan-engagement experiences for artists including HUGEL and David Guetta.
- Focused on responsive browsing, accessible audio playback ergonomics, and visual consistency across web and mobile surfaces.
- Delivered iterative UI polish for fast-loading, media-rich screens across desktop and mobile viewports.

Stack: React, React Native, Expo, TypeScript, Next.js, Tailwind CSS, Figma

### Mia-Platform — Full-Stack Developer · Expert
*2020-09 — 2024-01*

- Maintainer of the open-source design-system component library (Storybook, Figma design tokens).
- Led platform themification (dark mode) and modular back-office microfrontends (Web Components, StencilJS, micro-lc).
- Product engineering on a digital integration hub — microservices and composable UI on Kubernetes.
- Mentored junior developers; integrated Git providers (Azure DevOps, Bitbucket).

Stack: React, Redux, Ant Design, Stencil, Storybook, Node.js, Fastify, MongoDB, Kubernetes

## Projects & Engineering Breakdowns

### Fankee — Web & Mobile (2024 — Present · Product Engineer (Full Stack))
Public-facing fan-engagement platform spanning web and mobile experiences. Focuses on browsing artist releases, responsive media-library navigation, and accessible audio playback ergonomics across screen sizes.
- Stack: react, reactnative, expo, typescript, nextjs, tailwind, css, figma, supabase, vercel, jest, maestro, posthog, sentry, amplitude, firebase, gsap, radix, zustand, aws
- Note: Publicly visible web & mobile functionality and generic engineering ownership only. No internal product decisions, private metrics, or proprietary infrastructure are disclosed.
- Key Highlights:
  - Built responsive browsing and track-playback interfaces across mobile and desktop viewports.
  - Maintained visual consistency and accessible controls across public artist experiences.
  - Delivered iterative UI polish for fast-loading, media-rich screens spanning web and mobile.
- Challenge: Keep media-heavy browsing and playback screens fluid and legible across mobile and desktop.
- Approach: Prioritized lightweight layouts, responsive spacing, and progressive media loading.
- Trade-off: Deferred non-essential decorative effects to preserve interaction responsiveness.
- Outcome: Consistent, responsive public browsing experience across web and mobile.
- Links: [Visit fankee.com](https://fankee.com) · [App Store](https://apps.apple.com/app/fankee/id6814910294) · [Google Play](https://play.google.com/store/apps/details?id=com.fankee.app)

### Mia Platform Design System (2020 — 2024 · Design System Maintainer · Full-Stack)
Maintained the public Mia-Platform design-system component library, aligning Figma design tokens, Storybook documentation, and accessible React primitives with platform-wide dark mode themification.
- Stack: figma, react, typescript, storybook, stenciljs, antdesign, kubernetes
- Key Highlights:
  - Maintained reusable React + TypeScript components paired with Figma tokens and public Storybook docs.
  - Led platform themification (light/dark mode) and modular microfrontend back-office UI patterns.
  - Balanced API ergonomics and visual consistency across multiple product engineering squads.
- Challenge: Keep visual craft, theming, and component APIs consistent across independently developed UI surfaces.
- Approach: Standardized semantic CSS tokens, strict TypeScript prop contracts, and documented component states in Storybook.
- Trade-off: Favoring composable primitives over monolithic mega-components required extra integration examples up front.
- Outcome: Predictable theming and shared accessibility defaults across the public design system.
- Links: [Live Design System](https://mia-platform.github.io/design-system/)

### Neural Scene Rendering (MSc Thesis) (2020 · MSc Researcher · Politecnico × SJTU)
Master's thesis exploring novel-view synthesis from synchronized multi-depth-camera captures. Combines variational autoencoders with volumetric raytracing to reconstruct unseen 3D viewpoints.
- Stack: python, pytorch, blender, opencv
- Key Highlights:
  - Built end-to-end synthetic dataset and camera calibration pipeline using Python and Blender.
  - Trained latent-space view-synthesis models in PyTorch evaluated across multi-angle sequences.
  - Published full thesis PDF and open-source training/rendering pipeline.
- Challenge: Synthesize geometrically consistent views from sparse depth-camera positions under single-GPU memory limits.
- Approach: Paired a compact latent encoder with differentiable volumetric ray marching and scheduled learning-rate experiments.
- Trade-off: Lower training resolution enabled rapid iteration and ablation testing at the cost of fine surface sharpness.
- Outcome: Documented failure modes, evaluation setup, open-source code, and full thesis PDF.
- Links: [GitHub Repo](https://github.com/Giogia/Neural-Scene-Rendering) · [Thesis PDF](assets/docs/Giovanni-Tommasi-Thesis.pdf)

### Room Planner (WebGL 2.0) (2019 · Computer Graphics Project · Politecnico di Milano)
Real-time 3D room planner built directly on WebGL 2.0 for placing, rotating, and inspecting furniture layouts in the browser with custom camera controls, lighting, and ray-cast picking.
- Stack: webgl, javascript, threejs, canvas
- Key Highlights:
  - Implemented custom scene graph, coordinate manipulation, ray-cast object picking, and orbit camera math.
  - Optimized shader passes and static geometry buffers for smooth desktop interaction.
  - Shipped as a live browser demo alongside public source code (17 stars, 3 forks on GitHub).
- Challenge: Support real-time object dragging, collision awareness, and shadows inside plain WebGL 2.0.
- Approach: Separated picking passes from lit rendering and cached static room buffers.
- Trade-off: Simplified dynamic shadow filtering to keep shader compilation instant and frame pacing steady.
- Outcome: Fast startup and responsive 3D manipulation without heavy framework overhead.
- Links: [Live Demo](https://giogia.github.io/Room-Planner-WebGL/) · [GitHub Repo](https://github.com/Giogia/Room-Planner-WebGL)

- **Google Hash Code 2022** (2022 · Algorithm Engineer · Team Gophing Around): Ranked 99th worldwide (peak 26th during the live qualification round) with team Gophing Around. — https://github.com/Gophing-Around/qualification-round-2022
- **Abbot — AVI 2018 Publication** (2018 · Co-Author & Prototype Engineer): Accepted paper at the International Conference on Advanced Visual Interfaces combining computer vision, hardware, and a Swift mobile app. — assets/docs/Giovanni-Tommasi-Abbot-AVI-2018.pdf
- **RAG Chatbot (Eloquent AI)** (2025 · Full-Stack Developer): Full-stack TypeScript retrieval-augmented chatbot prototype with live frontend and backend. — https://eloquent-ai-challenge.vercel.app
- **Video Manager (Synthesia)** (2023 · Full-Stack Developer): TypeScript web app designed to stream and organize local video files into folders. — https://github.com/Giogia/video-manager
- **3D Room Reconstruction** (2019 · Computer Vision & Graphics): Computer animation and depth-estimation visualization project in Python. — https://github.com/Giogia/3d_room

## Research & achievements

### Neural Scene Rendering
*MSc Thesis · 2020*

Reconstructing novel viewpoints of realistic 3D scenes filmed with multiple depth cameras; latent-space generation with a Variational Autoencoder and volumetric raytracing.
Stack: Python · PyTorch · Blender · Google Colab
URL: https://github.com/Giogia/Neural-Scene-Rendering
File: assets/docs/Giovanni-Tommasi-Thesis.pdf

### Abbot
*Publication · AVI 2018*

Accepted paper for the International Conference on Advanced Visual Interfaces. Object recognition with Google Cloud Vision, a Swift mobile app, and an exploratory study with 160 children.
Stack: Swift · Google Cloud Vision · Raspberry Pi · Arduino Nano
File: assets/docs/Giovanni-Tommasi-Abbot-AVI-2018.pdf

### Helmate
*Honda Motor @ Polifactory · 2018*

Hands-free voice control in a wearable object designed with car-design students; bone-conduction speakers and laryngophone.
Stack: Linux · PocketSphinx · BlueZ

### Google Hash Code 2022
*Competition · Gophing Around*

99th worldwide — 3,360,259 points (peak 26th near the end).
URL: https://github.com/Gophing-Around/qualification-round-2022

## Education

### Politecnico di Milano
*MSc Computer Science & Engineering* · 2014 — 2020

Master 109/110 · Bachelor 99/110 · Thesis: Neural Scene Rendering

### Shanghai Jiao Tong University
*Researcher — Digital Media & Data Reconstruction Laboratory* · 2018 — 2019

GPA 3.76 / 4.0 · neural scene rendering from multi-depth-camera capture

## Skills

- Primary: TypeScript, JavaScript, React, Next.js, Node.js, Tailwind CSS, Storybook, Figma, Supabase, Vercel, WebGL, Design Systems, AI Coding Tools (Claude / Codex)
- Design systems: Storybook, Figma tokens, Ant Design, MUI, StencilJS
- Backend & data: Fastify, GraphQL, Relay, MongoDB, Postgres
- Media & creative: Final Cut Pro, Premiere Pro, Photoshop, Lightroom, WebGL, Blender, OpenCV
- AI / ML (supporting): PyTorch, TensorFlow, Keras, scikit-learn, Pandas, Claude, Codex
- Other: Docker, Kubernetes, Playwright, Jest, Python, Swift
