// Made from the film's own spec. "ends" are the darkest and lightest greys of each shot.
export const SHOTS = [
  {"id": "opening", "at": 0, "dur": 6.4, "ends": [0.217, 0.933]},
  {"id": "mini-machine", "at": 6.4, "dur": 6.3, "ends": [0.219, 0.906]},
  {"id": "laser", "at": 12.7, "dur": 4.0, "ends": [0.228, 0.989]},
  {"id": "my-channel", "at": 16.7, "dur": 10.7, "ends": [0.217, 0.912]},
  {"id": "spokes", "at": 27.4, "dur": 18.5, "ends": [0.217, 0.94]},
  {"id": "lemon-soap", "at": 45.9, "dur": 12.6, "ends": [0.23, 0.897]},
  {"id": "heartbeat-wide", "at": 58.5, "dur": 12.4, "ends": [0.233, 0.9]},
  {"id": "heartbeat-close", "at": 70.9, "dur": 12.9, "ends": [0.23, 0.879]},
  {"id": "assembly", "at": 83.8, "dur": 6.0, "ends": [0.228, 0.894]},
  {"id": "spinning", "at": 89.8, "dur": 9.5, "ends": [0.237, 0.939]},
  {"id": "walkthrough", "at": 99.3, "dur": 15.4, "ends": [0.221, 0.913]},
  {"id": "in-progress", "at": 114.7, "dur": 10.9, "ends": [0.221, 0.94]},
  {"id": "elise", "at": 125.6, "dur": 5.6, "ends": [0.217, 0.962]},
  {"id": "three-am", "at": 131.2, "dur": 13.9, "ends": [0.217, 0.93]},
  {"id": "the-name", "at": 145.1, "dur": 7.0, "ends": [0.217, 0.919]},
  {"id": "running", "at": 152.1, "dur": 11.0, "ends": [0.241, 0.903]},
];
export const MOMENTS = [
  {"id": "opening", "name": "Opening title", "at": 0, "color": "Blue", "from": 0, "to": 4.2},
  {"id": "laser", "name": "Laser cutter", "at": 12.7, "color": "Pink", "from": 11.4, "to": 14.6},
  {"id": "my-channel", "name": "Welcome to my channel", "at": 16.7, "color": "Yellow", "from": 15.4, "to": 18.6},
  {"id": "spokes", "name": "The wand with spokes", "at": 27.4, "color": "Lavender", "from": 26.1, "to": 29.3},
  {"id": "lemon-soap", "name": "Midterm, the lemon soap", "at": 45.9, "color": "Mint", "from": 44.6, "to": 47.8},
  {"id": "heartbeat-wide", "name": "Heartbeat", "at": 58.5, "color": "Pink", "from": 57.2, "to": 60.4},
  {"id": "assembly", "name": "Putting the shell together", "at": 83.8, "color": "Lavender", "from": 82.5, "to": 85.7},
  {"id": "spinning", "name": "It’s spinning", "at": 89.8, "color": "Yellow", "from": 88.5, "to": 91.7},
  {"id": "walkthrough", "name": "The new design", "at": 99.3, "color": "Pink", "from": 98.0, "to": 101.2},
  {"id": "elise", "name": "Teaching Elise to solder", "at": 125.6, "color": "Mint", "from": 124.3, "to": 127.5},
  {"id": "three-am", "name": "3 a.m.", "at": 131.2, "color": "Lavender", "from": 129.9, "to": 133.1},
  {"id": "running", "name": "Running on the table", "at": 152.1, "color": "Pink", "from": 150.8, "to": 154.0},
  {"id": "closing", "name": "Ending title", "at": 159.6, "color": "Blue", "from": 158.1, "to": 163.02},
];
export const CLIPS = [
  {"id": "clip-laser", "name": "Laser cutting", "color": "Yellow", "src": "laser-clean.mp4", "size": [540, 960], "dur": 10.0, "ends": [0.229, 0.987]},
  {"id": "clip-shell", "name": "The shell turning", "color": "Blue", "src": "shell-clean.mp4", "size": [540, 960], "dur": 8.0, "ends": [0.221, 0.881]},
  {"id": "clip-assembly", "name": "Assembly time lapse", "color": "Mint", "src": "assembly-clean.mp4", "size": [1280, 720], "dur": 12.0, "ends": [0.212, 0.893]},
];
