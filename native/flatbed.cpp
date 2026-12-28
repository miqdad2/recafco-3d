// Freestanding C++ for the loading screen. The browser samples this motion
// into compositor keyframes so a busy WebGL thread won't stall the wheels.
extern "C" {
// A monotone cubic with a continuous entry speed and zero exit speed.
// entry is the initial speed relative to the average for this segment.
double travel(double t, double entry) {
  return t*t*(3.-2.*t) + entry*t*(1.-t)*(1.-t);
}
double speed(double t, double entry) {
  return 6.*t*(1.-t) + entry*(1.-t)*(1.-3.*t);
}
// Blender tractor tyre radius .55 m, orthographic field width 16.42 m.
// Correct for the road's projection onto the camera plane (17 degrees).
double roll(double pixels, double width) {
  return pixels * 16.42 / (width*.55*.956304756);
}
// Sub-pixel compression as the loaded tractor accelerates and brakes.
double suspension(double t, double width) {
  double pulse=4.*t*(1.-t);
  return width*.0028*pulse*pulse*(1.-2.*t)*3.;
}
}
