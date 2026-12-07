/** A visitor's manual theme choice lasts this long. After that the theme follows the system setting again. */
export const THEME_OVERRIDE_TTL_MS = 12 * 60 * 60 * 1000;

export const THEME_OVERRIDE_KEY = "theme-override";

/**
 * Runs before paint so the theme applies without a flash. A manual choice made with `ThemeToggle`
 * wins until it expires, and the script then drops it. Otherwise the theme follows the system
 * setting, live. A value saved under the old `theme` key is ignored.
 */
export const themeScript = `(function(){var d=document.documentElement;d.classList.add("js");var m=window.matchMedia("(prefers-color-scheme: dark)");function o(){try{var v=JSON.parse(localStorage.getItem(${JSON.stringify(THEME_OVERRIDE_KEY)}));if(v&&(v.theme==="light"||v.theme==="dark")&&Date.now()-v.at<${THEME_OVERRIDE_TTL_MS})return v.theme;localStorage.removeItem(${JSON.stringify(THEME_OVERRIDE_KEY)})}catch(e){}return null}function s(){d.dataset.theme=o()||(m.matches?"dark":"light")}s();m.addEventListener("change",s)})()`;
