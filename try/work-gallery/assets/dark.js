// Dark mode follows the visitor's device until they use the theme switch (DESIGN.md rule 19).
// The pages write each dark rule once, for the switch: body[framestack-theme="dark"] .x{...}. The switch only sets
// that attribute after someone has used it, so on its own a phone in dark mode got a dark page with light-mode words.
// This adds the same rule for the device setting, right after the original so the order stays the same.
// Choosing light on the switch still wins. Pages on GitHub (site.css) are always light, so they are left alone.
const RULE = /body\[(?:framestack|data-framer)-theme="dark"\][^{}]*\{[^{}]*\}/g;
const SWITCH = 'body[framestack-theme="dark"]';
const DEVICE = 'body:not([framestack-theme="light"],[data-framer-theme="light"])';
const alwaysLight = () => !!document.querySelector('link[rel="stylesheet"][href*="assets/site.css"]');

export function followDevice(css) {
  if (alwaysLight()) return css;
  return css.replace(RULE, rule => {
    const at = rule.indexOf("{");
    const sel = rule.slice(0, at).split(/,\s*(?=body\[)/).filter(s => s.startsWith(SWITCH)).map(s => s.replace(SWITCH, DEVICE));
    return sel.length ? `${rule}\n@media (prefers-color-scheme:dark){${sel.join(",")}${rule.slice(at)}}` : rule;
  });
}

// Is the page dark right now? For scripts that draw their own colours.
export function isDark() {
  if (document.querySelector('[framestack-theme="dark"],[data-framer-theme="dark"]')) return true;
  if (document.querySelector('[framestack-theme="light"],[data-framer-theme="light"]') || alwaysLight()) return false;
  return matchMedia("(prefers-color-scheme:dark)").matches;
}
