export const profile = {
  name: 'Nihal',
  role: 'Software Engineer',
  email: 'arnihal.cs@gmail.com',
  introduction: 'I build interactive software for the web, from visual simulations to musical instruments.',
  about: 'I like making algorithms tangible. Change a velocity, move a wall or add a beat, and you can see or hear what the code does.',
} as const

export const sections = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'projects', label: 'Projects' },
  { id: 'contact', label: 'Contact' },
] as const

export const projects = [
  {
    id: 'orbit',
    name: 'Orbit',
    kind: 'Orbital simulator',
    description: 'Launch a planet around a star. Change its speed to reshape the orbit and see how long a year lasts. Tilt the view to see it from another angle.',
    stack: ['TypeScript', 'Kepler’s equation'],
  },
  {
    id: 'pulse',
    name: 'Pulse',
    kind: 'Beat sequencer',
    description: 'Build a rhythm one step at a time. Layer four synthesized sounds, set the tempo and listen to your pattern loop.',
    stack: ['React', 'Web Audio API'],
  },
  {
    id: 'atlas',
    name: 'Atlas',
    kind: 'Pathfinding visualizer',
    description: 'Draw walls between two points and watch a breadth-first search trace the shortest path through your maze.',
    stack: ['TypeScript', 'Graph search'],
  },
] as const
export type SectionId = typeof sections[number]['id']
export type Project = typeof projects[number]
