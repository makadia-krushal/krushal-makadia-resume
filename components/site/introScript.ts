// Shared by the root layout (a server component) and the client components
// that wait for the homepage loading screen (components/site/Intro.tsx).

/** Runs `fn` once the loading screen has cleared (or straight away if none). */
export function afterIntro(fn: () => void): () => void {
  const root = document.documentElement;
  if (!root.classList.contains("is-loading")) {
    fn();
    return () => {};
  }
  window.addEventListener("intro:done", fn, { once: true });
  return () => window.removeEventListener("intro:done", fn);
}

/**
 * Runs before first paint (inline in the root layout). Shows the intro on a
 * first open or a refresh of the homepage only. A failsafe clears it after 8s
 * in case the script that drives it never loads.
 */
export const INTRO_SCRIPT = `(function(){try{
var d=document.documentElement;if(location.pathname!=="/")return;
var n=performance.getEntriesByType&&performance.getEntriesByType("navigation")[0];var t=n&&n.type;
if(t==="back_forward")return;
if(t!=="reload"&&document.referrer){try{if(new URL(document.referrer).origin===location.origin)return}catch(e){}}
d.classList.add("is-loading");
setTimeout(function(){if(d.classList.contains("is-loading")){d.classList.remove("is-loading");window.dispatchEvent(new Event("intro:done"))}},8000);
}catch(e){}})();`;
