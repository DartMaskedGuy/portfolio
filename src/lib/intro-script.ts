export const INTRO_SESSION_KEY = "mo-intro-seen";
export const THEME_STORAGE_KEY = "mo-theme";

/**
 * Inline <head> script — runs before first paint so returning visitors (same
 * session) and reduced-motion users never see the preloader flash, and the
 * saved theme (light | dim | dark) is applied without a flash.
 */
export const introBootScript = `try{var d=document.documentElement;if(sessionStorage.getItem("${INTRO_SESSION_KEY}")||matchMedia("(prefers-reduced-motion: reduce)").matches){d.dataset.intro="done"}var t=localStorage.getItem("${THEME_STORAGE_KEY}");d.dataset.theme=(t==="light"||t==="dim"||t==="dark")?t:"dark"}catch(e){}`;
