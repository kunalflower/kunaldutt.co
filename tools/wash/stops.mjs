// Prints the colour wash for a preset or a hex as JSON, for wash.py (and anything else that renders a wash).
//   node tools/wash/stops.mjs pink        node tools/wash/stops.mjs "#2C3983"
import { washFor } from "../../assets/palette.js";
console.log(JSON.stringify(washFor(process.argv[2] || "blue")));
