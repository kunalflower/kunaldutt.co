// The one entrance for pages drawn by code: the page comes in as a single fade, like the Framer pages do.
// Opacity only, nothing moves (DESIGN.md rule 9). `draw` renders into `root` and resolves once the letters are
// spaced. The page stays clear until then, and always shows in the end, even if `draw` fails or stalls.
const FADE = { duration: 400, easing: "ease-out" };
const LONGEST = 2500; // ms to wait for `ready` once the words are on the page

export async function reveal(root, draw) {
  const turn = root._reveal = (root._reveal || 0) + 1; // a newer mount of the same root takes over
  root.style.opacity = "0";
  try {
    const { ready } = (await draw()) || {};
    await Promise.race([ready, new Promise(r => setTimeout(r, LONGEST))]);
  } finally {
    if (root._reveal === turn) {
      root.style.opacity = "";
      if (root.animate && !matchMedia("(prefers-reduced-motion:reduce)").matches) {
        // A page's own entrance (the ceramics bloom) starts with the fade, not while it was hidden.
        for (const a of root.getAnimations ? root.getAnimations({ subtree: true }) : []) if (a.animationName === "cs-bloom") a.currentTime = 0;
        root.animate([{ opacity: 0 }, { opacity: 1 }], FADE);
      }
    }
  }
}
