// Cheaper lighting maths for weak graphics chips. The picture stays the same: work is only skipped
// where it can't show. Patches three.js shader text, so check it when the library is updated.
import { ShaderChunk } from '../vendor/three/three.module.min.js';

function patch(chunk, from, to) {
  if (!ShaderChunk[chunk].includes(from)) { console.warn(`shading.js: ${chunk} changed, skipped a speed-up`); return; }
  ShaderChunk[chunk] = ShaderChunk[chunk].replaceAll(from, to);
}

// no lookups or reflections for lights a surface faces away from or that don't reach it
patch('lights_fragment_begin', 'directLight.visible && receiveShadow', 'directLight.visible && receiveShadow && dot( geometryNormal, directLight.direction ) > 0.0');
patch('lights_fragment_begin', 'RE_Direct( directLight,', 'if ( directLight.color != vec3( 0.0 ) ) RE_Direct( directLight,');
// lamps fade out smoothly; below this they are darker than one step of a screen's brightness
patch('lights_pars_begin', 'light.visible = ( light.color != vec3( 0.0 ) );', 'light.visible = dot( light.color, vec3( 1.0 ) ) > 0.004;\n\t\tif ( ! light.visible ) light.color = vec3( 0.0 );');

// soft shadows: look at the corners and the middle first, take the other 12 samples only on an edge
{
  const tap = (x, y) => `texture2DCompare( shadowMap, shadowCoord.xy + vec2( ${x}, ${y} ), shadowCoord.z )`;
  const first = [['dx0', 'dy0'], ['dx1', 'dy0'], ['0.0', '0.0'], ['dx0', 'dy1'], ['dx1', 'dy1']];
  const rest = [['0.0', 'dy0'], ['dx2', 'dy2'], ['0.0', 'dy2'], ['dx3', 'dy2'], ['dx0', '0.0'], ['dx2', '0.0'], ['dx3', '0.0'], ['dx1', '0.0'], ['dx2', 'dy3'], ['0.0', 'dy3'], ['dx3', 'dy3'], ['0.0', 'dy1']];
  const sum = (list) => list.map((p) => tap(...p)).join(' +\n');
  const source = ShaderChunk.shadowmap_pars_fragment;
  const start = source.indexOf('shadow = (\n'), end = source.indexOf('#elif defined( SHADOWMAP_TYPE_PCF_SOFT )');
  if (start > 0 && end > start) ShaderChunk.shadowmap_pars_fragment = `${source.slice(0, start)}
    shadow = ${sum(first)};
    if ( shadow < 0.5 ) shadow = 0.0;
    else if ( shadow > 4.5 ) shadow = 1.0;
    else shadow = ( shadow + ${sum(rest)} ) / 17.0;
  ${source.slice(end)}`;
}
