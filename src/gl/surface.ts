/** Тонкая обёртка над WebGL: один шейдер на весь холст, без библиотек. */
export interface Surface {
  canvas: HTMLCanvasElement
  resize: (width: number, height: number) => void
  draw: (uniforms: Record<string, number | number[]>) => void
  destroy: () => void
}

const VERTEX = 'attribute vec2 a;varying vec2 v;void main(){v=a;gl_Position=vec4(a,0.,1.);}'

/** Возвращает null, если WebGL нет или он программный: тогда остаётся вариант на CSS. */
export function createSurface(host: HTMLElement, fragment: string, onLost: () => void): Surface | null {
  const canvas = document.createElement('canvas')
  const gl = canvas.getContext('webgl', {
    alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false,
    failIfMajorPerformanceCaveat: true, powerPreference: 'low-power',
  })
  if (!gl) return null

  const program = gl.createProgram()!
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(type)!
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
    if (import.meta.env.DEV && !gl.getShaderParameter(shader, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(shader))
  }
  gl.linkProgram(program)
  const release = () => gl.getExtension('WEBGL_lose_context')?.loseContext()
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    release()
    return null
  }
  gl.useProgram(program)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const corner = gl.getAttribLocation(program, 'a')
  gl.enableVertexAttribArray(corner)
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0)

  const locations = new Map<string, WebGLUniformLocation | null>()
  const locate = (name: string) => {
    if (!locations.has(name)) locations.set(name, gl.getUniformLocation(program, name))
    return locations.get(name)!
  }
  const lost = (event: Event) => {
    event.preventDefault()
    onLost()
  }
  canvas.addEventListener('webglcontextlost', lost)
  host.append(canvas)

  return {
    canvas,
    resize(width, height) {
      const w = Math.max(1, Math.round(width))
      const h = Math.max(1, Math.round(height))
      if (canvas.width === w && canvas.height === h) return
      canvas.width = w
      canvas.height = h
      gl.viewport(0, 0, w, h)
    },
    draw(uniforms) {
      for (const [name, value] of Object.entries(uniforms)) {
        if (typeof value === 'number') gl.uniform1f(locate(name), value)
        else if (value.length === 2) gl.uniform2fv(locate(name), value)
        else gl.uniform3fv(locate(name), value)
      }
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    },
    destroy() {
      canvas.removeEventListener('webglcontextlost', lost)
      canvas.remove()
      release()
    },
  }
}

/** Цвет токена (#RRGGBB) как три числа от 0 до 1. */
export function tokenColor(styles: CSSStyleDeclaration, name: string): number[] {
  const raw = styles.getPropertyValue(name).trim().slice(1)
  // Сборщик сокращает #FFFFFF до #fff.
  const hex = raw.length === 3 ? [...raw].map((c) => c + c).join('') : raw
  return [0, 2, 4].map((i) => (parseInt(hex.slice(i, i + 2), 16) || 0) / 255)
}

/**
 * Следит за средним временем кадра и просит снизить чёткость, если телефон не успевает.
 * Картинки мягкие, поэтому потерю разрешения почти не видно.
 */
export function createGovernor(onSlow: () => void) {
  let frames = 0
  let sum = 0
  return (delta: number) => {
    if (delta > 250) return
    sum += delta
    if (++frames < 60) return
    if (sum / frames > 22) onSlow()
    frames = sum = 0
  }
}
