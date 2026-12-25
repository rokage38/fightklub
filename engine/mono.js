/* Black and white on demand. One number turns every material that was given to mono() grey, so the drawn fighters can stay in colour in front of a black and white place. */
export const GREY = { value: 0 };
export function mono(m) {
  m.onBeforeCompile = s => { s.uniforms.uGrey = GREY; s.fragmentShader = 'uniform float uGrey;\n' + s.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight = mix(outgoingLight, vec3(dot(outgoingLight, vec3(.2126, .7152, .0722))) * vec3(1., .985, .96), uGrey);\n#include <opaque_fragment>'); };
  m.customProgramCacheKey = () => 'mono'; return m;
}
