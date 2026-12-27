# Ashikur Rahman Nihal — portfolio plan

**বর্তমান অবস্থা** — প্রথম সংস্করণ তৈরি হয়েছে। স্থানীয়ভাবে চালানো ও পরীক্ষা করার নির্দেশনা [README.md](./README.md)-এ আছে। লাইভ হোস্টিং করা হয়নি।

| ধাপ | পরিকল্পনা ও ফলাফল | অবস্থা |
| --- | --- | --- |
| ১ | CV থেকে পরিচয়, কাজের অভিজ্ঞতা, শিক্ষা ও লিংক নিয়ে React ও TypeScript প্রজেক্ট তৈরি | সম্পন্ন |
| ২ | গ্রাফাইট, অ্যাম্বার ও সায়ান রঙের গেমিং রুম তৈরি। Three.js দিয়ে ডেস্ক, পিসি, মনিটর, চেয়ার ও রাতের শহর বানানো | সম্পন্ন |
| ৩ | ঘর ঘোরানো, বড় করে দেখা, মনিটর থেকে প্রজেক্ট ও ML Lab খোলা এবং পিসি থেকে দক্ষতার অংশে যাওয়া | সম্পন্ন |
| ৪ | নমুনা যোগ করে ও প্রতিবেশীর সংখ্যা বদলে KNN-এর ফল পরীক্ষা করার ব্যবস্থা | সম্পন্ন |
| ৫ | বিভিন্ন স্ক্রিনে পরীক্ষা, কিবোর্ড নিয়ন্ত্রণ, মোশন কমানো, WebGL ছাড়া স্থির ছবি ও CV ডাউনলোড যাচাই | সম্পন্ন |
| ৬ | প্রোডাকশন বিল্ড ও স্থানীয় প্রিভিউ। ডোমেইন ও হোস্টিং বেছে প্রকাশ করা পরবর্তী সিদ্ধান্ত | প্রকাশের জন্য প্রস্তুত |

Build a fast personal site for a software implementation engineer in Dhaka who is exploring AI and machine learning. The first screen should make the projects and CV easy to reach, even on a device without 3D support. English is the site language, matching the CV.

## Design

Use an after-hours gaming studio. Pair graphite (#090E11) and blue-black steel (#131F25) with warm amber (#FFAA54), cool cyan (#55DEEA) and ivory (#F5F4EF). Leave violet out. Use amber on the primary action, warm desk lights and case fans. Reserve cyan for the monitor, edge lighting and selected details. Use a bold sans serif for the name and compact monospaced type for labels.

Show one carefully framed corner of the room. A wooden desk, glass PC case with lit cooling fans, keyboard, displays and an evening skyline tell the story. Use real 3D geometry and subtle camera movement. Offer clear controls to explore, reset and pause movement. Keep the text outside the canvas. Carry the materials and color balance through the page.

## Delivery order

1. **Content and foundation.** Verify the supplied CV and project links. Set up Vite, React and TypeScript, local typography, semantic navigation, metadata and an accessible page structure. Present the AI/ML direction as an interest. Keep phone and precise location out of the web copy.
2. **Workspace.** Block out a custom room in Three.js and React Three Fiber. Add detailed hardware, monitor graphics, city lights, shadows and animated fans. Test the camera framing before polishing. Use procedural assets for this version so no local Blender install or third-party model license is needed.
3. **Interaction and content.** Connect the room to project, skills and lab content. Provide equivalent links outside the scene. Add the two real project repositories, experience, education, a downloadable CV and direct contact. Check mobile navigation, visible focus and reduced motion.
4. **Learning demo.** Build a small in-browser classification experiment with editable examples, a transparent algorithm and a reset control. Separate it from the projects listed in the CV. No external API or user data collection.
5. **Performance and QA.** Lazy-load WebGL behind a static preview. Pause rendering offscreen, limit pixel density, and keep a working fallback. Test layout, navigation, scene controls, demo, download and links on desktop and mobile sizes. Run type checks and a production build. Record results and local instructions.
6. **Release preparation.** Provide a local preview and deployable static build. Review the public CV, chosen domain and hosting destination before publishing. No public deployment as part of this local implementation.

## Acceptance

- The home screen identifies Nihal and offers direct access to his work and CV without a loading gate.
- The room has visible depth, a recognizable RGB desktop and a purposeful interaction with the portfolio.
- A visitor using a phone, keyboard, reduced motion or a browser without WebGL can reach the same information.
- The two repositories and contact links match the source CV. No unverified metrics, testimonials or ML credentials.
- The build is reproducible from a lockfile and documented commands.

## Verification record

- The TypeScript check and Vite production build passed. Three.js and the room load separately from the main interface. The image fallback uses a WebP capture of the same 3D geometry.
- The Playwright smoke test passed against both the development server and the production build in Chrome. It covers dragging and keyboard rotation, pause, reset, the enlarged view, Escape, navigation, the CV download, link targets, the lab and a simulated browser without WebGL.
- Layout checks passed at 320, 360, 393, 430, 768, 850, 910, 1024, 1280, 1536 and 1920 CSS pixels. These are emulated viewport sizes. Physical phone GPU performance and other browsers remain unmeasured.
- The original CV stays outside the site. The public version retains email, GitHub and LinkedIn and omits the phone number and specific address. The project artwork is illustrative. No live model training or third-party backend is required.

## দ্বিতীয় সংস্করণ — 3D রুম

রাতের আলো, কাঠের টেক্সচার, কাচে প্রতিফলন আর কাছ থেকে দেখা যায় এমন সূক্ষ্ম যন্ত্রাংশের ওপর জোর দেওয়া হয়েছে। ক্যামেরা ঘোরালে এখন দৃষ্টিকোণ বদলায়। বড় ভিউয়ের ম্যাগনিফায়ার ডেস্কের কাছে নিয়ে যায়।

- জানালা, মনিটর, লাইট স্ট্রিপ ও পিসির আলো দিয়ে পাঁচটি পৃষ্ঠের নরম ছায়া ও আলোর মানচিত্র আগে থেকে তৈরি করা হয়েছে।
- চেয়ারে আলাদা কুশন ও চাকা, পিসিতে কাচ, কেবল, গ্রাফিক্স কার্ড এবং চারটি সচল ফ্যান যুক্ত হয়েছে।
- জানালার বৃষ্টি, স্ক্রিনে সিগন্যাল ও কোডের কার্সর থামাতে Pause ব্যবহার করা যায়। ব্রাউজারে reduced motion চালু থাকলে শুরুতে অ্যানিমেশন বন্ধ থাকে।
