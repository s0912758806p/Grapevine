/** Fonts and the no-flash theme script, shared by [lang]/layout.tsx and global-not-found.tsx. */
import { Inter, JetBrains_Mono } from "next/font/google";

export const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
export const mono = JetBrains_Mono({ variable: "--font-mono", subsets: ["latin"] });

// Applies a saved theme before first paint (see docs: preventing flash before hydration).
export const THEME_SCRIPT = `(function(){try{var t=localStorage.getItem("theme");if(t==="dark"||t==="light")document.documentElement.setAttribute("data-theme",t)}catch(e){}})()`;
