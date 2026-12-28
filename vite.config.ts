import { defineConfig, type Plugin } from 'vite'
import { gzipSync, gunzipSync } from 'node:zlib'
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'

// Each Blender record has a 36-byte header and 20 bytes per vertex.
// Split whole records without resampling or re-encoding any coordinates.
function prepareMeshes() {
  const source = gunzipSync(readFileSync('assets/equipment.bin.gz'))
  const core: Buffer[] = [],
    detail: Buffer[] = []
  for (let offset = 0; offset < source.length; ) {
    const name = source.toString('ascii', offset, offset + 32).split('\0')[0]
    const end = offset + 36 + source.readUInt32LE(offset + 32) * 20
    if (!name || end > source.length) throw new Error('Invalid Blender record at ' + offset)
    const group = /(?:Wood|Leaves)0$/.test(name) ? detail : core
    group.push(source.subarray(offset, end))
    offset = end
  }
  mkdirSync('generated', { recursive: true })
  for (const [key, group] of Object.entries({ equipment: core, trees: detail })) {
    if (!group.length) throw new Error('Missing mesh group ' + key)
    writeFileSync('generated/' + key + '.r3d', gzipSync(Buffer.concat(group)))
  }
}

function packageSite(offline: boolean): Plugin {
  return {
    name: 'recafco-release',
    apply: 'build',
    enforce: 'post',
    generateBundle(_, bundle) {
      const licenses = ['LICENSE', 'Inter-LICENSE', 'NotoArabic-LICENSE']
        .map((file) => readFileSync(file, 'utf8'))
        .join('\n')
      if (!offline) {
        this.emitFile({ type: 'asset', fileName: 'web.config', source: readFileSync('web.config') })
        this.emitFile({ type: 'asset', fileName: 'licenses.txt', source: licenses })
        return
      }
      const page = bundle['index.html']
      if (page?.type !== 'asset') throw new Error('Missing HTML entry')
      let html = String(page.source)
      for (const [key, item] of Object.entries(bundle)) {
        if (item.type === 'asset' && key.endsWith('.svg')) {
          const content = Buffer.from(item.source).toString('base64')
          html = html.replace('./' + key, 'data:image/svg+xml;base64,' + content)
          delete bundle[key]
        }
        if (item.type === 'chunk') {
          if (!item.isEntry || !html.includes(key)) throw new Error('Unexpected script ' + key)
          html = html.replace(
            /<script\b[^>]*src="[^"]+"[^>]*><\/script>/,
            () => '<script type="module">' + item.code.replace(/<\/script/gi, '<\\/script') + '</script>',
          )
          delete bundle[key]
        }
      }
      // A favicon may have been emitted before Vite processes the same SVG
      // for the 3D textures. Resolve the module URL in the finished HTML too.
      html = html.replace(/new URL\("logo-[\w-]+\.svg",import\.meta\.url\)\.href/g, () =>
        JSON.stringify('data:image/svg+xml;base64,' + readFileSync('assets/logo.svg').toString('base64')),
      )
      if (/new URL\("[^"]+\.svg",import\.meta\.url\)/.test(html)) throw new Error('External SVG in offline build')
      page.source = html + '\n<!--' + licenses + '-->'
    },
  }
}

export default defineConfig(({ mode }) => {
  const offline = mode === 'offline'
  prepareMeshes()
  return {
    base: './',
    assetsInclude: ['**/*.r3d'],
    plugins: [packageSite(offline)],
    build: {
      outDir: offline ? 'offline' : 'dist',
      target: 'es2022',
      modulePreload: offline ? false : { polyfill: false },
      assetsInlineLimit: offline ? Number.MAX_SAFE_INTEGER : 0,
      rollupOptions: {
        output: offline
          ? { inlineDynamicImports: true }
          : {
              manualChunks(id: string) {
                if (id.includes('/node_modules/three/')) return 'three'
              },
            },
      },
    },
  }
})
