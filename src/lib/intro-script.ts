export const INTRO_SESSION_KEY = "mo-intro-seen";

/**
 * Inline <head> script — runs before first paint so returning visitors (same
 * session) and reduced-motion users never see the preloader flash.
 */
export const introBootScript = `try{var d=document.documentElement;if(sessionStorage.getItem("${INTRO_SESSION_KEY}")||matchMedia("(prefers-reduced-motion: reduce)").matches){d.dataset.intro="done"}}catch(e){}`;
