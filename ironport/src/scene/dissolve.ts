import { BufferGeometry, Float32BufferAttribute, Material, Mesh, Points, ShaderMaterial, Vector3 } from 'three'
import type { Group, Scene } from 'three'
import { randomSource } from './atmosphere'
import { clamp, curve } from './timeline'

// Shared by the suit material and the sparks. Both are evaluated in metres, so
// a specific point releases its fragments as the cut passes through it in 3D.
const field = /* glsl */ `
  uniform float sweep;
  float breakup(vec3 pos) {
    vec3 cell = floor(pos * 205.);
    float scatter = fract(sin(dot(cell, vec3(13.31, 93.12, 58.03))) * 1213.429);
    float ripple = sin(pos.x * 44. + sin(pos.z * 38.)) * cos(pos.y * 54.0)
                 + 0.38 * sin(pos.x * 180. + pos.y * 127.);
    return 2.096 - pos.y - pos.x * 0.26 + pos.z * 0.125
         + 0.032 * ripple + (scatter - 0.5) * 0.057 - sweep;
  }
`

/** Attach erosion to the real mesh surfaces; varyings work for both enamel and visor materials. */
export function makeDissolve(root: Group, scene: Scene) {
  const sweep = { value: -0.25 }
  const cyan = { value: 0 }
  const density = { value: 1 }
  const source: number[] = []
  const seeds: number[] = []
  const applied = new Set<Material>()
  const random = randomSource(82963)
  const point = new Vector3()
  root.updateMatrixWorld(true)
  root.traverse(node => {
    if (!(node instanceof Mesh)) return
    const material = node.material as Material
    if (!applied.has(material)) {
      applied.add(material)
      const optics = node.name.endsWith('/ filament') || node.name.endsWith('/ bloom')
      material.customProgramCacheKey = () => optics ? 'suit-optic' : 'suit-plate'
      material.onBeforeCompile = shader => {
        shader.uniforms.sweep = sweep
        shader.uniforms.cyan = cyan
        shader.vertexShader = 'varying vec3 suitPosition;\n' + shader.vertexShader.replace(
          '#include <project_vertex>',
          '#include <project_vertex>\n suitPosition = (modelMatrix * vec4(transformed, 1.0)).xyz;',
        )
        shader.fragmentShader = field + 'varying vec3 suitPosition; uniform float cyan;\n' + shader.fragmentShader
          .replace('#include <clipping_planes_fragment>', /* glsl */ `
            #include <clipping_planes_fragment>
            float shell = sweep < -0.08 ? 1.0 : breakup(suitPosition);
            if (shell < 0.0) discard;
          `)
          .replace('#include <opaque_fragment>', /* glsl */ `
            ${optics ? 'outgoingLight = mix(outgoingLight, vec3(0.26,0.83,1.0) * outgoingLight.r, cyan);' : ''}
            outgoingLight += vec3(5.9, 2.41, 0.32) * (1.0 - smoothstep(0.0, 0.012, shell));
            #include <opaque_fragment>
          `)
      }
    }
    if (!node.castShadow) return
    const positions = node.geometry.getAttribute('position')
    for (let i = 0; i < positions.count; i++) {
      if (random() > 0.22) continue
      point.fromBufferAttribute(positions, i).applyMatrix4(node.matrixWorld)
      if (point.y < 1.31) continue
      source.push(point.x, point.y, point.z)
      seeds.push(random(), random(), random())
    }
  })
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(source, 3))
  geometry.setAttribute('wind', new Float32BufferAttribute(seeds, 3))
  const material = new ShaderMaterial({
    uniforms: { sweep, density },
    vertexShader: field + /* glsl */ `
      attribute vec3 wind;
      uniform float density;
      varying vec4 ember;
      void main() {
        float age = -breakup(position);
        float t = clamp(age * 1.72, 0.0, 1.0);
        vec3 p = position;
        // A leftward gust carries flakes into a loose arc under gravity.
        p.x -= t * (0.13 + wind.x * 0.92);
        p.y += t * (wind.y - 0.29) * 0.7 - 0.27 * t * t;
        p.z += sin(t * 7.0 + wind.x * 12.0) * 0.043 * t + t * (wind.z - 0.4) * 0.45;
        vec4 eye = modelViewMatrix * vec4(p, 1.);
        gl_Position = projectionMatrix * eye;
        float size = 1.3 + pow(wind.z, 7.0) * 6.2;
        gl_PointSize = (age > 0.0 && age < 0.6) ? size * density * 1.35 / max(0.8, -eye.z) : 0.0;
        vec3 ash = mix(vec3(0.132,0.029,0.018), vec3(0.923,0.573,0.116), step(0.50,wind.y));
        ember = vec4(mix(vec3(1.0,0.92,0.58), ash, smoothstep(0.,0.27,t)), step(0.,age) * (1.0 - t));
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec4 ember;
      void main() {
        vec2 c = gl_PointCoord - 0.5;
        if (ember.a < 0.015 || abs(c.x) + abs(c.y) > 0.49) discard;
        gl_FragColor = ember;
      }
    `,
    transparent: true, depthWrite: false, toneMapped: false,
  })
  const flecks = new Points(geometry, material)
  flecks.frustumCulled = false
  scene.add(flecks)
  function update(p: number, pixelRatio: number) {
    cyan.value = curve(0.43, 0.78, p) * (1 - curve(1.29, 1.66, p))
    sweep.value = -0.115 + 1.64 * clamp((p - 2.536) / 0.412)
    density.value = Math.min(1.7, pixelRatio)
    flecks.visible = p > 2.55 && p < 2.96
  }
  return {
    update,
    dispose() {
      flecks.removeFromParent()
      material.dispose()
      geometry.dispose()
    },
  }
}
