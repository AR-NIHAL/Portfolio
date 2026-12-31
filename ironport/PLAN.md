# Aster • 3D portfolio production plan

## Brief

Build a portfolio in which native scrolling directs a cinematic sequence. The visitor should quickly learn who the creator is, what they make, how to explore the work, and where to contact them. Deliver a runnable, static React application, original art and models, repeatable checks and a handoff guide.

## Reference study

I inspected the public one-second timeline previews from [Devini’s 90-second video](https://www.youtube.com/watch?v=H2a3PpniX-c). They show the actual website mostly in the opening 20 seconds. This study covers composition, order and approximate motion. The preview sheets do not establish exact timing, typefaces, audio or implementation.

| Reference moment | What is visible | Portfolio treatment |
| --- | --- | --- |
| 00–01 s and 18–19 s | Tight, smoky, high-contrast armored bust on black. White and gold headline, low on the left. Fine corner marks, slim header and footer. | Introduce the creator with an original pilot helmet, warm light reflected in the visor, a concise role and a visible scroll cue. |
| 02–04 s and 12–14 s | Subject turns and recedes to the right. The left type grows. Small annotations change with the scroll. | Orbit into a three-quarter portrait, introduce the practice and make the specialties easy to read. |
| 05–07 s and 11 s | Wide shot of a figure emerging from red light and cool fog, with flying debris. Copy moves right. | Pull into a wide shot and present three selectable projects. A focused detail view shows the work without losing scroll position. |
| 08–10 s | Bright backdrop, close profile looking up, gold disintegration. | End on a high-key profile with drifting fragments, a clear email action, copy control and a return path. |
| 11–19 s | Scrolling backward reproduces earlier compositions. | Derive the camera, visual effects and active scene from scroll position, so the sequence works in both directions. |

Use the reference for pacing, framing, lighting and typography. Create an original armored pilot with a continuous dark visor, its own silhouette and markings. Use original project imagery. Do not bundle video frames, franchise assets, a celebrity likeness, or the tutorial’s source code.

## Inputs and decisions

- The workspace starts empty. Node and npm are installed. Use TypeScript, React, Vite and Three.js. Keep the build static and assets local, with no backend, hosting account, credentials or paid APIs required at runtime.
- The owner supplied **Nihal**, **Software Engineer**, and **arnihal.cs@gmail.com** for the public portfolio. With no prior project links provided, build three original, working examples of interactive software and keep the copy editable. Avoid claims about clients, employers or results.
- The owner uploaded a portrait for a personalized reveal. Use it as an image-generation reference for the closing portrait. Keep the original upload outside the source and static build. The original pilot wears dark garnet armor with a smoked panoramic visor and amber optics.
- Target the available integrated graphics as well as smaller screens. Budget for a lightweight first render, adaptive resolution and an immediate visual fallback on devices with WebGL disabled. Respect reduced motion and never autoplay audio.
- Use a real 3D scene, modeled components, lighting, spatial particles, camera movement and art-directed stills where they add photographic detail. Keep the portfolio text and controls in accessible HTML.

## Milestones and acceptance checks

### 1. Reference and direction
- [x] Verify the video, log the four main compositions, identify missing inputs and write this plan before coding.
- [x] Establish a consistent visual identity and scene storyboard. Use garnet, champagne, charcoal and ivory, with a close cinematic portrait, side orbit, wide shot and bright finale. On narrow screens, keep the face above the headline and move project or contact controls below the focal area.

### 2. Foundation and art
- [x] Create a typed React project with pinned dependencies, local type, icon and data conventions.
- [x] Create the original pilot, environment and project artwork. Save the selected assets and document their provenance and prompts.
- [x] Define camera positions, lighting, interaction targets and the common scroll timeline. Check the first scene in a real browser.

### 3. Cinematic experience
- [x] Build the 3D geometry, materials, depth, atmospheric layers, particles, scroll choreography and pointer response.
- [x] Fit the introduction, profile, work and contact scenes to desktop and phone viewports. Preserve each focal point and legibility during transitions.
- [x] Add restrained navigation, accessible progress feedback and optional sound with an explicit mute control. Ensure all links and buttons have a working action.

### 4. Portfolio features
- [x] Write concise portfolio content. Add three project views with original visuals, technical details and a keyboard-friendly close / next flow.
- [x] Support email composition, copy with failure handling, section deep links, back navigation and a return to the opening.
- [x] Check keyboard operation, focus, touch, reduced motion, resizing, unavailable graphics and graceful loading.

### 5. Review and refinement
- [x] Run the type check, production build, automated interaction checks and a runtime error audit.
- [x] Inspect desktop and phone screenshots for all four poses and intermediate transitions. Compare with the reference moments and revise weak areas.
- [x] Exercise the production output, broken-asset handling, project dialogs, browser history, motion controls and the static fallback.
- [x] Review bundle sizes and rendering costs. Keep art crisp and remove avoidable work while idle or hidden.

### 6. Handoff
- [x] Include installation, local preview, testing, customization, credits, deployment instructions and known limitations.
- [x] Record evidence for completed checks here or in the linked verification report. Provide a working preview and the project files without making a public deployment.

## Definition of done

A new checkout can install from its lockfile, pass checks and build. A visitor can navigate from the first portrait through the work to contact and back on keyboard, mouse or touch. Scroll changes the composition continuously, the hero remains legible across widths, and real portfolio content stays available without WebGL. All sample details and any deviations from the reference are explicit in the handoff.

## Handoff map

- [README](README.md) covers setup, authoring, local preview and static deployment.
- [Verification](docs/VERIFICATION.md) records the checks, constraints and reproducible commands.
- [Art direction and prompts](docs/artwork.json) describes the six optimized images.
- [Four scene previews](docs/preview/) show the final composition in a 1440 × 900 Chromium viewport.
- The delivery folder contains the portable page, hosted build ZIP, source ZIP, standalone animated model and a silent scroll recording. The downloadable outputs are generated from source and are excluded from the source ZIP.
