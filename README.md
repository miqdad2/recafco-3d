# RECAFCO 3D · v24

This edition runs the bilingual factory tour with TypeScript, Three.js r160 and Vite. The C++ WebAssembly controller and Blender equipment library are included. Use a separate folder, repository branch and IIS site while comparing it with v23.

## Open it on Windows

1. Install Node.js 22.12 or newer, preferably Node 24 LTS. Extract the **v24 source** ZIP into a new folder such as `C:\Projects\RECAFCO-v24`.
2. Open the folder containing `package.json` in VS Code. In its terminal run the commands below. On a PC that restricts PowerShell scripts use `npm.cmd`.
3. Open [the tour](http://127.0.0.1:5124/) in Edge or Chrome with graphics acceleration enabled. Stop the development server with Ctrl+C.

```powershell
npm ci
npm run dev -- --host 127.0.0.1 --port 5124 --strictPort
```

The supplied 3D assets are ready to use. Ordinary edits require only Node and your editor.

| Task | Command or file |
| --- | --- |
| Check TypeScript | `npm run check` |
| Build the IIS files | `npm run build` |
| Preview the finished site | `npm run preview` |
| Make the single-file tour | `npm run offline` generates `offline/index.html` |
| Layout and styles | `index.html` |
| Start the app | `src/main.ts` |
| Scene, tours, machines, navigation and camera | `src/scene.ts` |
| Controls and translations | `src/ui.ts`, `src/language.ts` |
| Live Kuwait weather and local time | `src/weather.ts` |
| Saved progress and language | `src/preferences.ts` |
| Geometry and WebAssembly interface | `src/runtime.ts` |
| Photos, logo, fonts, compiled code and geometry | `assets/` |
| Blender scene, Python generators and C++ | `native/` |

Every page opens in Live mode with Kuwait time (UTC+3) and current weather for Mina Abdullah from Open-Meteo. The clock keeps running offline. If weather is unavailable, the model retries every minute and when the browser reconnects. Manual time and weather choices apply only to the current session.

Useful paths include `/?lang=en#menu`, `/?lang=ar#hollowcore-2`, `/#trailer`, `/#operations-1`, `/#hq-parking` and `/#map`. Add `?still` before the hash to pause machines for comparisons. If v23 preferences exist on the same origin, v24 can initially read them. All new writes go to v24 keys.

## How the build works

Vite separates the renderer from application code and uses relative, fingerprinted URLs for static assets. Close-up tree records are split from the Blender data at build time. Pictures inside offices and the original map are requested on demand. The offline edition embeds those same assets, so expect a larger initial download. Live weather requires network access to Open-Meteo. The original map and production scenarios are illustrative and unsuitable for operational or safety decisions.

TypeScript checks all application modules. The large scene and its entry point still allow implicit parameter types and relaxed null checks. The second configuration also checks the support modules and Vite configuration with full strictness. The default chunk advisory refers to the separately cached Three.js renderer.

## Rebuild equipment only when needed

`native/RECAFCO-Equipment.blend` is an editable copy of the original Blender library. The browser uses the exported binary geometry. Manual changes to the .blend file do not automatically change the browser scene. Edit the corresponding generators in `native/` for reproducible changes. The generators write to `native/generated/` and preserve the supplied Blender file.

On Linux or WSL with g++, Zig 0.13.0 and Blender 4.3.2, run `bash native/build.sh` from the project root. For controller changes alone run `bash native/build.sh --wasm-only`. Set the ZIG environment variable if Zig is outside PATH. The native program checks parking and simulation behavior and regenerates the section profile. Restart Vite or run `npm run build` after a native rebuild. Commit updated binaries with the sources.

## Verification

These optional checks use Python 3, Playwright for Python and Chromium. Install Playwright with `python -m pip install playwright` and its browser with `python -m playwright install chromium`. Run from the project root.

- With the dev server on port 5124, run `python tests/verify_language.py` and `python tests/verify_trailer.py`. Test hooks run only in the browser test process.
- After a production build, run `python tests/verify_build.py`. The test serves dist on loopback and checks lazy resources, a sample weather response, Arabic, English and recovery after a blocked geometry request.
- After the offline build, run `python tests/verify_offline.py` to exercise the standalone HTML with networking disabled.

See [Windows deployment](WINDOWS.md) for GitHub and IIS. [Earlier project notes](HISTORY.md) record model sources, assumptions and past changes. Earlier build commands in that history apply only to past versions.

## Batching plant

Open `/#batching-overview` to see the three silos by the Precast factory. Use `/#batching-side` for the control cabin, stairs and red transfer conveyor. The four walk stops are `/#batching-1` through `/#batching-4`. The comparison photos show the former equipment.

The location and dimensions are visual estimates based on the drone images. The mixer timing and shared silo feed are simulated. The assembly uses `native/batching.py`, `native/assets.py`, `native/factory.cpp` and the plant section of `src/scene.ts`. To regenerate the Blender library in Linux or WSL, run `bash native/build.sh`. The editable file produced in `native/generated` can be compared with the supplied `native/RECAFCO-Equipment.blend`.

## Batching yard

Open `/#batching-yard` for the aerial overview, `/#batching-road` for the access roads or `/#batching-load` for the mobile crane. Choose Walk in any of these views to stand beside the loading area. Start machines resumes the animated lift if paused.

The shed positions, road widths and material stacks are estimates from the drone images. The crane demonstration transfers a strapped bundle of kerbs to the flatbed and reverses to repeat the cycle. The scenery is in `src/loading.ts`, the Blender assets are in `native/loading.py` and the crane path is in `native/factory.cpp`.

## Shed storage and crane apron

Open `/#batching-stock` for the storage area around the mobile crane, `/#batching-load` for a lower view of the lift, or `/#batching-yard` for the full three-silo yard. The stock groups, material profiles, moulds and their map footprints are in `src/craneStock.ts`. Their placement and quantities are visual estimates based on the drone photographs.
