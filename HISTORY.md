# RECAFCO in 3D

**Windows and GitHub** · See [WINDOWS.md](WINDOWS.md) for the local build, IIS setup, updates and rollback. Run `py -3 publish.py` to build the static site in `dist`.

Start a local static server in this directory with `python3 -m http.server 3000 --bind 127.0.0.1` and open http://127.0.0.1:3000/ in a WebGL-enabled browser. To rebuild the self-contained RECAFCO-3D.html with the local assets, run `python3 bundle.py`.

- **Start walking** starts a third-person walk at the main gate. Use WASD or arrows to walk, Shift to run and drag to turn. Touch users can move with the joystick.
- **From above** lets you turn the view, move across the site and zoom. Select a label or search the menu to change destinations. The minimap follows the center of the view.
- **Guided tour** shows the whole site and then visits ten places. Space toggles pause.
- M opens the source map. P opens **Places visited**. Your progress is saved in this browser when storage is available. Escape toggles the menu or closes a dialog.
- Choose Menu → Live to follow the Kuwait clock and local weather, or use the slider and weather presets for a simulation. The photo button saves the scene without interface elements.

## Sources and scope

The site diagram from page 67 of the 2025 RECAFCO company profile provides relative positions. Model coordinates approximate image pixels at a diagram width of 730. They are not surveyed meters. Building heights, layouts of equipment, entry gate, roads, landscaping and surrounding industries are illustrative. This exterior visualization is unsuitable for engineering, routing or safety decisions. The avatar and its clothes are illustrative.

- https://www.recafco.com/about
- https://www.instagram.com/recafco.kw/reel/DbX6U2vB-zo/ (opening aerial view of silos)
- https://www.instagram.com/recafco.kw/reel/DddmihFB8At/ (production and yard views, marked AI content on Instagram)

The logo and site map originate from RECAFCO. Check permissions before distributing brand assets or the map. Three.js and OrbitControls are provided under the MIT license in LICENSE. Inter is supplied under the license in Inter-LICENSE.

## Version 3 · Hollowcore and storage yard

Open /#hollowcore, /#casting, /#extruder, /#slabs, /#yard or /#loading on the local server for a direct inspection view. Use /?still#yard for an initially paused scene. The Photo button opens the relevant reference photograph. The photos come from the 2025 company profile, PDF pages 61–64. The batching photo shows the silos and aggregate bays. The storage photo shows the type of gantry on the haul road. The truck is an illustrative flatbed design. Photo and model camera poses can differ.

This build uses WebGL 2, WebAssembly and DecompressionStream in a modern browser. The static scene and depth buffer are reused on software rendering devices. Software rendering reduces moving shadows. A hardware-accelerated browser is recommended.

### Rebuild the equipment

The archive includes the prebuilt equipment and compiled controller. To regenerate them, run `bash build.sh` from this directory on Linux with g++, Zig 0.13.0, Blender 4.3 and Python 3 on PATH. Set ZIG to the full path to the Zig executable if necessary. The Blender file is written in the parent directory. The build generates RECAFCO-3D.html here.

1. g++ builds factory.cpp as a native program to generate hollowcore.csv, a six-duct cross section. It checks the motion controller over 600 simulated seconds for finite values, gantry separation, lift bounds and tractor position bounds. These tests do not validate physical operations.
2. The same C++ source compiles into factory.wasm with Zig's Clang driver. The browser calls update(seconds, plantOffset) for the plant and gate(seconds, id) for the single moving flatbed and its loading crane.
3. Blender executes assets.py to build the equipment. The editable .blend file contains representative asset instances on display pads. The full site layout, repeated equipment, cables and animation are assembled at runtime in scene.js. The Blender meshes export to equipment.bin.gz as triangle positions, normals and face colors.
4. bundle.py embeds textures, reference photos, controller, geometry, font and scripts in one HTML file.

The simulation repeats illustrative cycles. Loads travel with the moving cranes. Loading and unloading, collision behavior, route timing and exact machinery counts have not been verified against operating data. These are visual references only.

## Version 4 · Precast and GRC walkthroughs

Choose Precast or GRC at the start, in the site menu or on an exterior location label. The two central doors are also open for walk-in access. These factories use a first-person view. Follow the marked aisles using WASD, the arrow keys or the touch joystick. Drag to look around. The card follows your progress through each bay. Use its arrows and progress marks or press 0 for the entrance and 1 through 4 for the stations. **View photo** opens a related source photograph. The other factory button switches halls. Use the machinery button to pause or resume the animation.

- /#precast-entry and /#grc-entry start just outside the open doors.
- /#precast and /#grc take you to the first machine. Append -2, -3 or -4 to go to later stations. For example, /#grc-4 opens at the decorative screen lift.
- /?still#precast-2 starts with the hopper paused.
- The existing Hollowcore, storage and exterior tour routes remain available.

The Precast line shows mesh welding, placement from a travelling hopper, surface levelling and lifting a cured panel. The GRC line shows mortar mixing, fibre spraying, roller consolidation and the lifting of cured openwork. The four bays show separate specimens at successive stages. Curing time is omitted. Machine movements are independent looping demonstrations. No equipment telemetry or live factory data is used.

### References and limits

The 2025 company profile supplies the relative factory footprints and photographs. See pages 61–66 of the profile, particularly the precast production yard and storage images, the steel cage and reinforcement work, and the GRC workshop, moulds, curved forms and openwork panel. The Photo controls include images of related products and work areas. The photographs do not document every process step or show an exact match for the machinery at each station.

- https://www.instagram.com/recafco.kw/reel/DddmihFB8At/ shows production hall and storage imagery. Instagram flagged AI content. Used for visual context only.
- https://www.instagram.com/recafco.kw/reel/Db-vs8ZB9X9/ and https://www.instagram.com/recafco.kw/reel/DgpcQHABP4F/ show architectural and decorative product examples.

The station locations, doorway dimensions, structural details, equipment type and automation, personnel, operating speeds, mechanical connections and handling sequences are illustrative. This is a visualization for exploration, unsuitable for training, safety, routing or engineering decisions. The full model is assembled by scene.js. The editable equipment library includes the Blender meshes for moulds, mesh reinforcement, tooling, mixer, hopper, decorative screen, arch and shop personnel. The C++ controller supplies their motion channels to the browser. It also continues to drive the yard traffic, gantries and Hollowcore line.

## Version 5 · Hollowcore walkthrough

Choose Hollowcore to open the extruder view. Choose **Outside** to see the batching plant and yard, then Walk inside to return. The north entrance is at the open end of the roofed hall, facing the red columns in the stacking yard. The first-person route runs in the opposite direction to the other factories. Follow the white floor arrows. Use 0 for the entrance, 1–4 for production stations, or use the navigation card. **View photo** opens a reference image from RECAFCO's 2025 profile.

| Direct link | View |
| --- | --- |
| /#hollowcore-entry | Yard entrance looking down the marked aisle |
| /#hollowcore-1 | Strand anchorage and hydraulic stressing jack |
| /#hollowcore or /#hollowcore-2 | Rail-mounted green extruder and newly formed six-core slab |
| /#hollowcore-3 | Cross-cutting saw and cooling spray |
| /#hollowcore-4 | Twin overhead bridges, travelling trolleys and lifting clamps |
| /#batching-overview | Exterior silos and aggregate bays |
| /#casting, /#extruder, /#slabs | Exterior reference views |

The hall occupies the existing factory footprint. The corrugated upper shutters, recessed side bays, roof panels and rails draw on the Hollowcore hall photograph, PDF page 62 (ref008.jpg). The machine's green frame, inclined pale hood and bank of six ports follow the adjacent extruder photograph (ref009.jpg). The red stacking bays, yellow bridges and slab ends follow the views on pages 63–64 (ref015, ref017, ref021). The aerial and factory Reels listed above informed the surrounding plant and lifting context. The production Reel has an AI label and the company photographs are the principal visual sources.

The model shows separate specimens at different stages. The extrusion pass resets between batches and curing is omitted. The saw photo shows the cut product. Its machine design, the stressing system, crane attachments, rail spacing, number and positions of machines and cycle times are illustrative. Animations use compressed time and repeat. The walkthrough is not an operating or safety guide.

The Blender library includes HCExtruder, RailRoller, SawPortal, SawGuard, DiamondBlade, HCBridge, HCWinch and HCClamps. The browser assembles the equipment and hall. factory.cpp supplies the extrusion, cross-cut and bridge travel channels through WebAssembly. The native build also checks the travel limits and verifies that the suspended units are raised during horizontal transfer.

## Version 6 · Batching plant

Select Batching from the start screen or Batching plant from the site menu. To walk the entire process, press 0 and move forward along the white arrows. Drag to look around. The card follows your position. Keys 1 through 4 start the corresponding demonstration. **Places visited** tracks all ten destinations.

| Link | View |
| --- | --- |
| /#batching-entry | Entrance to the walkthrough |
| /#batching-1 | Aggregate bins, gates, horizontal and inclined conveyors |
| /#batching-2 | Four cement silos, valves and screw feeders |
| /#batching or /#batching-3 | Twin-shaft mixers, water jets and material flow |
| /#batching-4 | Discharge gates and concrete transfer bucket |
| /#batching-overview | Exterior orbit view |

Close-up switches to an inspection camera. Select Walk or start walking to return to ground level. **Hide covers** lets you see inside the machines. **Show covers** puts the covers back. **Watch again** resets the simulated time of the two batching lines to the current operation and resumes machinery. Pause machines stops the whole site's motion. **View photo** opens the corresponding RECAFCO image. The two lines run staggered 20-second cycles. The phase label follows line B at the aggregate, cement and mixing stations, then line A at the discharge station. Each shortcut presents the relevant phase immediately. The two lines demonstrate separate batches.

### Sources and scope

RECAFCO's 2025 profile, PDF pages 61–62, shows four white silos, the aggregate bays and orange material handling equipment. The three reference photographs in the model are ref001.jpg, ref007.jpg and ref010.jpg. The aerial view from https://www.instagram.com/recafco.kw/reel/DbX6U2vB-zo/ provided exterior context. The site map on page 67 supplied relative placement. The company photos show exterior equipment. They do not establish the internal mixer design, feeder paths or exact plant dimensions.

The two mixer lines, internal mechanisms, aggregate grades, gate movements, relative volumes, timings, visitor path and transfer buckets are illustrative. A truck lane passes behind the bins in the model to keep the viewing path clear. The elevated inspection cameras and cutaways are for visualization. This simulation has no live telemetry, mix recipe, operating instructions or safety guidance.

### Build details

The Blender equipment library includes AggregateBin, Silo, Auger, BatchTower, BatchRotor, BatchCover and BatchSkip. The full plant is assembled by scene.js with belts, pipes, water jets and animated particles. factory.cpp drives the gates, weighing, rotor angles, water dosing, mixing, discharge and skip motion via factory.wasm. The native check runs through 600 simulated seconds and tests for finite values, actuator ranges, bucket travel during discharge and conflicting gate openings. Rebuild with the commands in the build section above.

## Version 7 · Maintenance workshop

Choose Maintenance on the start screen or enter through the west door or the vehicle bay. For a full walk, press 0 and move forward on the white arrows. Drag to look left at the repair bays or right at the parts racks. Select Close-up for a closer view or Tools for the nearby bench. Select Walk or start moving to return to the aisle. Use Pause machines to freeze the demonstration. Use the arrows on the card or keys 1 to 4 for individual stations.

| Link | View |
| --- | --- |
| /#maintenance-entry | Entrance facing down the aisle |
| /#maintenance or /#maintenance-1 | Bridge hoist lifting and moving the geared drive |
| /#maintenance-2 | Lathe turning a shaft, with travelling cutter and chips |
| /#maintenance-3 | Welder repairing a bracket in a screened bay |
| /#maintenance-4 | Roller test with speed and vibration indicators |
| /#maintenance-exterior | Exterior orbit camera |

The stations show related conveyor repairs on independent loops. Each has a bench with spanners, a vise, sockets and hand tools. The gauges show simulated values. These demonstrations are for visualization only. They omit real working procedures, safety controls and machine specifications.

### Reference material

The workshop position and relative footprint follow the company map on PDF page 67 of the RECAFCO 2025 profile. The Photo control opens related company photographs of lifting equipment (ref017), steelwork (ref016), welding (ref014) and Hollowcore equipment (ref009). The exterior uses ref002 for factory context. The production and storage Reel at https://www.instagram.com/recafco.kw/reel/DddmihFB8At/ was marked as AI content and provides general visual context only. None of these references establishes the workshop interior. The doors, headroom, finishes, tool selection, equipment, staff and sequence are artistic interpretations.

### Build details

The Blender library contains the workbenches, tool carts, drive and lifting rig, lathe, welding jig, welder and roller test equipment. The browser assembles the shop, renders the welding arc, articulated arms, retracting cables, chips and gauges, and connects the animated parts to the C++ controller. The native test checks the motion ranges over 600 simulated seconds, including full lift before lateral travel and torch reset with the arc off. The browser tour and standalone HTML include all earlier production areas.

## Version 8 · Opening screen

The landing page uses the bilingual RECAFCO logo in logo.svg, including the founding year. The **Start walking** button, location marker and selection rings use the logo red (#EA262A). The supporting text uses charcoal (#393939). The safety equipment colors remain selectable. The standalone HTML embeds the same logo and requires no external image hosting.

## Version 9 · Site branding and interactive map

The original logo.svg supplies the bilingual RECAFCO mark for the interface and the Three.js signs. The CSS brand variables supply the red (#EA262A) and charcoal (#393939) used for map markers and sign textures. Safety stripes, protective clothing choices, machine finishes and the original photographs retain their own colors.

- /#gate now opens the main entrance in Walk mode.
- /#menu opens the location menu over the site overview.
- /#map opens the interactive site diagram. Select a red number or its matching directory entry to visit a destination. Choose 2025 reference to see the original company map. The M key and the minimap open the same dialog.
- /#batching-overview shows the Batching plant and Hollowcore signs. /#maintenance-1 opens the first repair bay. All earlier workshop and production routes remain available.

The new branded signboards are design proposals. The diagram and minimap share schematic geometry based on the model. Neither the signs nor the diagram establish the current physical layout of the real facility.

## Version 10 · Headquarters and Administration

Both buildings are available from the opening screen, Explore menu, site map and **Places visited**. Each has four destinations on a walkable ground floor. Select Entrance or press 0 to start outside. Walk forward with W, the up arrow or the touch joystick. The two entrance doors slide apart as you approach. Drag to turn or press 1 through 4 to jump to the corresponding space. The HQ and Admin buttons switch buildings. The minimap highlights the current area.

| Headquarters | Administration |
| --- | --- |
| /#headquarters-entry · Front doors | /#administration-entry · Front doors |
| /#headquarters · Reception | /#administration · Visitor reception |
| /#headquarters-2 · Client lounge | /#administration-2 · Open office |
| /#headquarters-3 · Boardroom | /#administration-3 · Document control |
| /#headquarters-4 · Design studio | /#administration-4 · Meeting room |

From the headquarters desk, take the opening on the right to reach the boardroom and the one on the left for the design studio. In Administration, follow the central aisle through each glazed partition. The two buildings keep their relative positions and footprints from the site diagram. Upper floors are represented on the exterior only.

### Sources and interpretation

- The 2025 RECAFCO profile, page 67, identifies the two buildings at Mina Abdullah. The Contacts page at https://www.recafco.com/contacts lists the factory and head office at the same site.
- The official About page at https://www.recafco.com/about provides photographs of measuring steelwork, a production team, architectural lighting and the Kuwait skyline. The originals in the site's assets-front/images/about/ folder are mission.PNG, legancy.PNG, about-quality.PNG and about-recafco.PNG respectively. Their local display copies are ref201.jpg through ref204.jpg.
- The boardroom, studio and meeting room display company profile images of the yard, decorative screens and lifting equipment. Select Photo in a room to view a related original image. These pictures show RECAFCO's work and projects.
- The factory and architectural Reel references listed above supplied general company context. The publicly available photographs and Reel material reviewed did not verify the actual rooms. The architecture, partitions, furniture placement, computers, doors, departments, finishes, lighting and signage are illustrative choices. The model contains no private office records. It is unsuitable for engineering or safety decisions.

The editable Blender library adds TaskChair, Settee, Desktop, OfficePalm and Copier. The browser builds the room shells, furniture layout, surfaces, photographs, lighting, door motion and visitor navigation in scene.js. The C++ controller continues to drive factory machinery. Use the build commands above to rebuild. The standalone HTML bundles the complete 3D site and local photo assets.

## Version 11 · Operations

Choose Operations on the start screen or destination 08 on the site map. Press 0 to approach from outdoors. Walk forward until the glass doors open, then turn left for planning and production or right for quality review and dispatch. Press 1–4 to jump to the desks. Drag to look around, use WASD or the touch joystick to move and select **View order** to read the screens.

| Destination | Direct link | What to try |
| --- | --- | --- |
| Entrance | /#operations-entry | Walk through the glass doors and along the aisle. |
| Shift planning | /#operations | Schedule order HC-08 for eight Hollowcore slabs. |
| Production monitoring | /#operations-2 | Follow the mixers, extruder and cross-cut saw, then record completion. This skips elapsed production and curing time. |
| Quality review | /#operations-3 | Place the lot on hold, complete the recheck and release it. |
| Yard and dispatch | /#operations-4 | Choose a truck, issue a sample ticket and start over. |

The exercise advances to the next desk after each step. Use **View order** again to continue. Starting at a different desk allows you to view its display and return to the current task. The production and dispatch displays use the C++ simulation state shared with the 3D machinery, one moving truck and six cranes. Pausing equipment stops the moving data. The demonstration order is independent of those machinery cycles. It stays in memory until reset or page reload. No company systems, operational feeds, records or real vehicles are connected or controlled.

### Reference material and modeling choices

- The 2025 RECAFCO company profile identifies the Operational Building on page 67. Its approximate footprint and position follow that diagram. Space was cleared near the doorway in the modeled storage area. The upper floor is exterior only.
- Production and yard images from the profile illustrate the project work on the desks and displays. Select Photo to see the reference for each desk. Additional context comes from https://www.recafco.com/production and the public company Reel covers and captions at https://www.instagram.com/recafco.kw/reel/DbX6U2vB-zo/ and https://www.instagram.com/recafco.kw/reel/DddmihFB8At/ . Local files ref301.jpg and ref302.jpg are preview thumbnails. Opening Instagram requires an internet connection. The second Reel carries an AI label.
- These sources do not establish the real interior or operating procedures. The room layout, architectural details, furniture, control screens, shift times, inspection records, lot and workflow are illustrative. This tour is unsuitable for operating equipment, performing inspections or issuing dispatch instructions.
- The Blender asset library adds ControlDesk, MonitorPair, SampleKit and DispatchRadio. The browser assembles the building and interactive boards in scene.js. Run build.sh as described above to regenerate assets. Run python3 bundle.py after interface or script changes.


## Version 12 · Live time and weather

Open /#live to enter the aerial overview with Live enabled. Open /#menu to start in manual mode. The menu offers three options.

- Live follows the Kuwait clock and current weather estimates for the Mina Abdullah district. Use the button again to return to the last manual time and weather.
- Kuwait time uses the device clock at UTC+3 and lets you select weather manually. Choosing a weather preset during Live keeps the Kuwait clock running.
- Adjusting the time slider switches to manual time and weather. These controls also work offline.

Current conditions come from [Open-Meteo](https://open-meteo.com/) at an approximate district location of 29.00° N, 48.14° E. The app sends no device coordinates. Model estimates may differ from site observations. The card displays the weather timestamp in Kuwait time, temperature, sky conditions and wind. The renderer approximates seasonal solar direction, cloud cover, visibility and wind-driven precipitation. Reduced visibility can suggest haze but does not establish the presence of dust. Factory equipment remains simulated.

The browser requests current conditions on activation and shortly after each 15-minute weather interval. It checks again when the page becomes visible. If a request fails or data is older than 30 minutes, the Kuwait clock continues and the interface identifies the fallback simulation. Retry manually, reconnect, or wait for the automatic retry after one minute. The standalone HTML needs an internet connection for weather. Check [Open-Meteo terms](https://open-meteo.com/en/terms) before commercial deployment.

## Version 13 · Main gate and security office

**Start walking** starts on the marked center walkway. Choose Main gate from the menu, map or **Places visited** to return there. Click **Security** or walk straight through the sliding doors. Press 0 to return to the entrance, then use 1–4 or the on-screen arrows to switch positions.

| Link | View |
| --- | --- |
| /#gate | Entrance from the public side |
| /#gate-1 | Inbound lane |
| /#security or /#gate-2 | Security desk with a lane display, radios and pass reader |
| /#gate-3 | Outbound lane |
| /#gate-4 | Factory side of the entrance |

Version 14 replaces the old forecourt loop with the continuous pickup routes below. The gate controller stops the vehicles for simulated checks, raises an articulated barrier, turns the signal green, lets the truck pass, then closes the gate after the rear clears. Press Pause machines to freeze equipment and traffic.

Use **Check truck** at the entrance, inbound lane or desk to replay the empty pickup example. Use it at the exit lane or factory side for the departure example. The camera and traffic reset to a staged stop for the exercise. Select both items to enable **Let truck pass**. Hold truck pauses the active trip. Select **Check again** and complete the checklist to resume. Cancelling an unheld exercise returns to the automatic sequence. All identities, documents, checks and staffing in the demonstration are fictional. The weather feature remains available through Menu → Live. There are no real security systems, access controls, dispatch records or cameras connected to the model.

### Visual references and limitations

- The 2025 company profile's aerial map on page 67 shows an opening between the parking rows on the frontage. This informed the approximate placement of the gate. A few parking spaces, kerbs, palms and a lamp were moved or omitted for the simulated turning path.
- The factory and storage images in the profile supplied yard, equipment and precast-product context. The security office's Photo button also displays a company photograph of a site team from https://www.recafco.com/assets-front/images/production/contact.PNG . The original photograph depicts a work site.
- The RECAFCO Hollowcore Reel cover and caption at https://www.instagram.com/recafco.kw/reel/DbX6U2vB-zo/ provided visual context for the brand and concrete sections. A preview thumbnail is bundled. Instagram needs a connection to open the original.
- These materials did not establish the gatehouse exterior, interior, vehicles, lane arrangement or actual procedures. The architecture and activity here are illustrative. Do not use the tour for physical access, site navigation, training or safety decisions.

### Build details

The Blender library adds BarrierDrive, BarrierArm, BarrierTip, GateSignal, GateOfficer, GateFlatbed, AggregateBody and PassReader. The existing tractor and axle meshes are reused. The C++ gate export drives stop timing, steering, wheel rotation and boom movement. Its native test checks two-way motion and clearance each frame over 600 simulated seconds. The browser assembles the canopy and office, operates the folding tips and traffic lights, animates the doors, and mirrors the lane states on the desk screens. Use the build script to regenerate the assets and the standalone HTML.


## Version 16 · Articulated trailer from entry to dispatch

Open /#dispatch or choose **Follow a truck** at the entrance. Select a stage, drag the timeline or use Play and Pause to review a movement. The three playback speeds are 1×, 2× and 4×. Select **From above** for a high view, Next truck to start the next vehicle's trip, the camera icon to see reference imagery, or × to return to the entrance. The full trip takes about a minute at the default 2× rate on a device that can keep up with playback.

| Link | Starting point |
| --- | --- |
| /#dispatch | Empty Truck 01 checks in at security |
| /#trailer | Follow the rig at 1× just before the first turn. The Yard button replays this section. |
| /#crane-loading | Gantry 03 lowers the empty spreader over the stack |
| /#delivery | The secured load begins its return journey |
| /#departure | The loaded flatbed stops at the exit lane |

One tractor and its three-axle lowbed complete the entire 144-second cycle. The four vehicle numbers are alternative runs. Selecting Next truck restarts the same chassis at the entry with the selected plates and bay. Trucks 01 and 03 use Gantry 03. Trucks 02 and 04 use Gantry 06. Each truck enters with an empty deck and lines up in a marked bay. The trolley and bridge position the spreader for two individual pickups. The same slab meshes move from the stack into the grips and onto timber supports on the truck. Tie-downs appear before the truck drives off. The exit light switches to green after the load check and the arm opens. The dispatch player ends beyond the gate. The simulation resets cargo inside a covered off-site area and replenishes the stack for the next pickup. It does not model delivery to a project.

The Operations display, security desk, barriers and active gantry follow the same truck. Entry and exit use the same truck number. **Check truck** replays a staged stop. A manual hold pauses the truck and its loading gantry until both checkboxes are completed. The Operations ticket is still a separate example.

### References and scope

The transport photo from RECAFCO’s 2025 company profile (ref107.jpg) shows a GRC panel on a cream three-axle trailer with a raised gooseneck. Select Photo before loading to view it. The cab is only partially visible. The modeled cab, markings, wheelbase, load supports and use of this trailer for Hollowcore are approximations. The reference does not establish which unit makes this trip.

The aerial site map guided the location of the gate and yard. Company profile photographs ref000.jpg, ref017.jpg and ref021.jpg show red steel rail gantries, yellow lifting equipment and the profiles of stacked Hollowcore slabs. The cover and caption of the public Hollowcore Reel at https://www.instagram.com/recafco.kw/reel/DbX6U2vB-zo/ supplied product and brand context. They do not verify a continuous vehicle route. The roads, bay assignments, loading gear, straps, cargo count, timing, paperwork, checks and off-site shed are illustrative. Parking, trees and stored products were rearranged to give the modeled trucks turning clearance. This is a visual demonstration only. It is unsuitable for any lifting, securement, traffic, operating or safety decision.

### Rebuilding and testing

Run the existing build script after editing factory.cpp or assets.py. The native C++ test samples ten minutes of traffic at 30 Hz, including a single route clock, mutually exclusive gates, arm clearance, cargo state, pickup timing and truck alignment. The WebAssembly gate export returns a vehicle pose and handling state indexed by time and vehicle. The Blender library adds YardSpreader, YardGrip and LoadBolsters. scene.js assembles the site, moves the grips and payload and implements the camera, route display and controls.


### Articulation

The C++ controller samples the fifth-wheel path by distance and integrates trailer yaw using the no-slip constraint at the centre of the rear axle group. The model uses 11.5 scene units between the pin and the middle axle. The side axles approximate the small amount of tyre scrub on a three-axle trailer. The two route tables are built once and can be read in any order. Slow playback, replay and timeline seeking use the same poses. The trailer heading, wheel rotation, spreader yaw, support offset and deck height occupy values 18–22 of the gate result.

The Blender assets include a separate GateFlatbed, LowbedWheel and SteeringWheel. The scene maintains independent cab and trailer frames with a common pivot. Cargo follows the spreader until contact, then follows the deck. The crane rotates to the parked trailer's heading. Yard cones, stack positions and the off-site shed were adjusted to clear the longer rig.

Run python verify_trailer.py from the model folder with the preview server on port 3000, Python Playwright and Chromium installed. The test checks the two swept paths against modeled obstacle bounds, plate identity, hinge alignment, crane handoffs and payload placement.

## Version 17 · Roadside planting

Choose **Trees & palms** in the Explore menu. The **Date palms** and **Shade trees** buttons switch between the main gate and the parking row along the yard road. Orbit with the mouse or touch, zoom to examine the bark and leaflets, or choose Walk to start at eye level nearby. Choosing Walk a second time outdoors returns to the normal third-person camera.

| Preview | View |
| --- | --- |
| /#palms | Palm at the entrance to the parking row |
| /#trees | Trees beside the yard road |
| /#trailer | Follow the articulated truck through the same area |

The outdoor date palms and broadleaf shade trees are artistic reconstructions based on the locations shown in the supplied screenshots. Species, height, spacing, fruit, planting rings and parked vehicles are illustrative. These details have not been verified against a planting survey.

The Blender build runs planting.py from assets.py to generate separate trunk, branch, frond and leaf meshes at three detail levels. All vegetation and vehicle meshes ship inside equipment.bin.gz. The Blender library includes the editable meshes for each viewing distance and two parked car models. The browser shares geometry between plants and uses instancing for the cars.

The C++ wind function receives simulation time, wind speed in km/h and direction in degrees. Its WebAssembly output drives the foliage shader. The Live option uses the existing weather estimate when available. Manual settings and fallback conditions use an illustrative 14 km/h breeze or 35 km/h during dust. Pausing machinery also freezes the wind. On software rendering, distant foliage can remain static while the background is cached.

## Version 18 · Main gate parking

Use **Menu → Gate parking** or the **P** marker on the site map. Open **Cars** and use the arrows to see each vehicle. Select **Walk** to step into the aisle facing that vehicle. **Car shades** gives a view from above. Direct links are `/#parking`, `/#cars` and `/#shades`.

The 2025 company diagram guides the approximate positions on either side of the gate. The number and arrangement of bays, the shade system and the vehicle mix are visual estimates. The vehicles are original generic models with fictional Kuwait-style plates. The parked cars remain stationary while the existing delivery truck simulation runs.

| Model | Count |
| --- | ---: |
| Large 4×4 | 25 |
| Sedan | 23 |
| Crossover | 23 |
| Double-cab pickup | 13 |
| Sport coupe | 7 |
| Work van | 8 |

The modeled lot has 120 numbered spaces with 30 three-bay canopies covering 90 spaces. Both banks have wheel stops, marked aisles and pedestrian crossings. In the Blender library, look for Dune, Saloon, Crossover, CrewCab, GT and Van. Each model has Body, Glass and Trim objects. TensileRoof, ShadeFrame and BayStop form the parking kit.

- Run `bash build.sh` from this directory with g++, Zig, Blender 4.3 and Python installed. The build includes parking.py through assets.py. It writes the editable Blender library to the parent directory and generates RECAFCO-3D.html here.
- The C++ layout in parking.hpp is compiled into factory.wasm. Its native checks cover vehicle envelopes, aisle and gate clearance, and representation of all six types. Run `python verify_trailer.py` with the local server up for an additional check of the articulated truck.
- scene.js instances the kit using the C++ layout and adds painted lines, signs, contact shadows and reflective materials. Glass and paint use a shared reflection captured in modeled bay B07. Reflections follow the camera and approximate the lighting. They do not track moving objects. The optional `python bake_parking.py` refreshes parking-atlas.jpg from the local preview using Playwright and Chromium. Run `python bundle.py` after rebaking.

## Version 19 · Open parking at headquarters

Open `/#hq-parking`, select **Headquarters parking** from the menu, or choose it from the parking toolbar. Select **Walk** to start at the central crossing facing reception. Walk straight ahead to enter the lobby. The original `/#hq-entry` and `/#headquarters` destinations still open the entrance and reception.

The screenshot of the headquarters frontage guided the placement. Two groups of five open bays flank the walkway, with eight stationary cars and two empty spaces. The counts, vehicle placement, palms, road markings and connection to the yard road are illustrative. This adds to the existing main gate parking, giving 130 modeled spaces and 107 parked vehicles in total.

The headquarters uses the existing Blender vehicle and wheel stop meshes. The parking.hpp plan supplies the locations and verifies clearances. Run `python bake_parking.py --hq` from the model folder with the server running to update the open-sky reflection capture. Then run `python bundle.py` to include it in the standalone copy.

## Version 22 · Arabic and English

Select **العربية** or **English** on the start screen, in the top toolbar or inside a dialog. This switches the current screen in place and keeps your camera, visit history and practice order. The default is English. The last selection is stored in this browser when storage is available. A link with an explicit language takes precedence when opened.

- `/?lang=ar#menu` opens the Arabic menu. `/?lang=en#menu` opens the English menu.
- `/?lang=ar#hollowcore-2` opens the explanation of how a slab is shaped.
- Search accepts Arabic or English regardless of the interface language. For example, try هولوكور, سيارات or truck.
- Changing languages also updates the generated factory signs, operations and security displays. Original photos, the source map, logo, video links, equipment identifiers and keyboard keys remain as supplied.

The interface uses language.js and locally hosted Noto Sans Arabic fonts. The standalone HTML includes both languages, fonts and licenses. Run `python verify_language.py` with the local preview on port 3000 to test the 36 stops and the bilingual controls. After edits, run `python bundle.py` to rebuild the standalone copy.

## Version 23 · Windows publishing and loading

The production build uses content-based asset URLs and splits the close-up tree meshes out of equipment.bin.gz without changing the mesh data. The original map and pictures used inside offices load as needed. The normal source preview and offline bundle still have all tree meshes together. English and Arabic startup messages include a retry button on initialization failure. Use the generated IIS site for hosted visits.
