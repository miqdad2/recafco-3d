# RECAFCO v24 · Precast and open casting yard

On Windows, extract the source to a separate folder, then open that folder in VS Code.
Run these two commands in the terminal.

```powershell
npm.cmd ci
npm.cmd run dev -- --host 127.0.0.1 --port 5124 --strictPort
```

[Open the casting yard](http://127.0.0.1:5124/#pc-view). Choose **Walk** to start in front of the green bridges. Use the arrow keys to walk and drag to look around. **Pause machines** holds the current positions.
In the site map, select **Factories** and **Casting yard**. Cycle through the camera views using the button above the walking controls.

| View | URL ending |
|---|---|
| Open casting yard | #pc-view |
| Wider view with flatbed | #pc-wide |
| Yellow forklift and parked red cab | #pc-forklift |
| Green overhead cranes | #pc-cranes |
| Moulds and workers | #pc-beds |
| Adjacent yellow cranes | #pc-yellow |
| Inside the hall | #precast-entry |
| Rebar tables | #precast-rebar |
| Steel moulds | #precast-forms |
| Tying rebar close-up | #precast-ties |
| Mould clamps close-up | #precast-clamps |
| Moving crane hook | #precast-crane |
| Looking into the yard | #precast-out |

Choose Precast on the home screen to start in the casting hall. The camera button switches between these seven views. Drag to turn, use the arrow keys to walk, and use the step controls for the four production demonstrations. Pause machines stops the cranes and crew together.

## Workers across the site

Open **Menu** and select **See the workers**. Use the arrows to switch tasks and **Walk** to leave a close-up. You can pause the work and drag the view to inspect a tool. The same controls are available in Arabic.

| Work area | URL ending |
|---|---|
| GRC roller | #crew-grc |
| Hollowcore gauge | #crew-hollowcore |
| Weld pass | #crew-weld |
| Batching valve | #crew-batch |
| Material samples | #crew-sample |
| Precast finishing | #crew-precast |
| Outdoor moulds | #crew-yard |
| GRC yard | #crew-grc-yard |
| Stock check | #crew-stock |
| Forklift operator | #crew-forklift |
| Lathe controls | #crew-lathe |
| Gate pass check | #crew-gate |

The 12 views show examples of work at the factory. Jobs and workbench locations outside the photographed hall are illustrative. Each operator uses an animated 3D model. The tablet readings, controls and work cycles are simulated.

## Editing

The yellow forklift serves the parked flatbed in the Precast yard. The orange forklift remains in the storage yard. Both run when motion is on. Use **Wide view** and then **Yellow forklift** to see the two new angles.

- The precast roof profile lives in `src/factories.ts`. The outdoor casting lines are in `src/casting.ts`. The west hall, rebar tables and crane fittings are in `src/hall.ts`.
- `native/crew.py` creates the workers and tools in Blender. `src/crew.ts` positions the crew, prints the RECAFCO uniforms and matches each arm to the tool handle.
- `src/teams.ts` assigns tool positions and hand targets. `src/scene.ts` and `src/casting.ts` place the stations. The WebAssembly controller uses channels 220 through 267 for staggered work cycles. Keep the new assets and TypeScript files together.
- `native/casting.py` builds the new equipment parts with Blender. `native/RECAFCO-Equipment.blend` includes the editable parts. TypeScript places and animates these assets in the full site.
- `native/factory.cpp` controls travel limits, hoisting, screeds and worker cycles. The browser uses the compiled version in `assets/factory.wasm`. The matching Blender mesh bundle is `assets/equipment.bin.gz`. Both files are included.
- Use the native rebuild instructions in README.md only if you change these assets. The Python generators are the source for regenerated geometry. Save hand edits separately.
- Run `npm.cmd run build` to check TypeScript and create the static site in `dist`.

The reference photographs establish the visible arrangement. Dimensions, equipment clearances, hidden areas, loads and work sequences are estimates for the visual tour. This model is unsuitable for lift planning or safety decisions.
