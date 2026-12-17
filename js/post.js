// Scene -> bloom -> screen, with as few full-screen passes as possible.
// EffectComposer would blend the bloom into the multisampled target and resolve it a second time,
// and keep a spare multisampled target around; here the bloom is added while tone mapping instead.
import * as THREE from '../vendor/three/three.module.min.js';
import { FullScreenQuad } from '../vendor/three/postprocessing/Pass.js';
import { UnrealBloomPass } from '../vendor/three/postprocessing/UnrealBloomPass.js';
import { OutputShader } from '../vendor/three/shaders/OutputShader.js';

export function createPost(renderer, { strength, radius, threshold }) {
  const target = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 });
  const bloom = new UnrealBloomPass(new THREE.Vector2(2, 2), strength, radius, threshold);
  const quad = new FullScreenQuad(null);
  const pass = (material, to) => { quad.material = material; renderer.setRenderTarget(to); quad.render(renderer); };

  bloom.highPassUniforms.tDiffuse.value = target.texture;
  bloom.compositeMaterial.uniforms.bloomRadius.value = radius;
  const glow = bloom.renderTargetsHorizontal[0];

  const output = new THREE.RawShaderMaterial({
    name: 'Output',
    defines: { SRGB_TRANSFER: '', ACES_FILMIC_TONE_MAPPING: '' },
    uniforms: { ...THREE.UniformsUtils.clone(OutputShader.uniforms), tBloom: { value: glow.texture } },
    vertexShader: OutputShader.vertexShader,
    fragmentShader: OutputShader.fragmentShader
      .replace('uniform sampler2D tDiffuse;', 'uniform sampler2D tDiffuse;\nuniform sampler2D tBloom;')
      .replace('gl_FragColor = texture2D( tDiffuse, vUv );', 'gl_FragColor = texture2D( tDiffuse, vUv );\nvec4 bloom = texture2D( tBloom, vUv );\ngl_FragColor.rgb += bloom.rgb * bloom.a;'),
    depthTest: false, depthWrite: false,
  });
  output.uniforms.tDiffuse.value = target.texture;

  return {
    target,
    // prepares the shaders below ahead of the first frame
    compile(camera) {
      const prepare = (materials, to) => {
        const batch = new THREE.Scene();
        for (const m of materials) batch.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m));
        renderer.setRenderTarget(to);
        return renderer.compileAsync(batch, camera);
      };
      return [prepare([bloom.materialHighPassFilter, ...bloom.separableBlurMaterials, bloom.compositeMaterial], glow), prepare([output], null)];
    },
    setSize(w, h) { target.setSize(w, h); bloom.setSize(w, h); },
    render(scene, camera) {
      renderer.setRenderTarget(target);
      renderer.render(scene, camera);

      const autoClear = renderer.autoClear;
      renderer.autoClear = false;                       // every pass below covers its whole target
      pass(bloom.materialHighPassFilter, bloom.renderTargetBright);
      let from = bloom.renderTargetBright;
      for (let i = 0; i < bloom.nMips; i++) {
        const blur = bloom.separableBlurMaterials[i], across = bloom.renderTargetsHorizontal[i], down = bloom.renderTargetsVertical[i];
        blur.uniforms.colorTexture.value = from.texture; blur.uniforms.direction.value = UnrealBloomPass.BlurDirectionX;
        pass(blur, across);
        blur.uniforms.colorTexture.value = across.texture; blur.uniforms.direction.value = UnrealBloomPass.BlurDirectionY;
        pass(blur, down);
        from = down;
      }
      pass(bloom.compositeMaterial, glow);
      output.uniforms.toneMappingExposure.value = renderer.toneMappingExposure;
      pass(output, null);
      renderer.autoClear = autoClear;
    },
  };
}

// A 2D canvas shown in the scene. Uploading a canvas straight into an sRGB texture takes 15+ ms on
// some systems; uploading it raw and letting the GPU convert gives the same texels in well under 1 ms.
export function createCanvasScreen(renderer, canvas) {
  const raw = new THREE.CanvasTexture(canvas);
  raw.generateMipmaps = false; raw.minFilter = raw.magFilter = THREE.NearestFilter;
  const target = new THREE.WebGLRenderTarget(canvas.width, canvas.height, {
    colorSpace: THREE.SRGBColorSpace, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter,
    anisotropy: renderer.capabilities.getMaxAnisotropy(), depthBuffer: false,
  });
  const quad = new FullScreenQuad(new THREE.ShaderMaterial({
    uniforms: { map: { value: raw } },
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4( position.xy, 0.0, 1.0 ); }',
    fragmentShader: 'uniform sampler2D map; varying vec2 vUv; void main() { gl_FragColor = sRGBTransferEOTF( texture2D( map, vUv ) ); }',
    depthTest: false, depthWrite: false, toneMapped: false,
  }));
  return {
    texture: target.texture,
    update() { raw.needsUpdate = true; renderer.setRenderTarget(target); quad.render(renderer); renderer.setRenderTarget(null); },
  };
}
