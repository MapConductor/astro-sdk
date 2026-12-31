/** Vite's `?worker&url` import (vite/client's declaration; vite is not a direct dependency here). */
declare module '*?worker&url' {
  const url: string;
  export default url;
}
