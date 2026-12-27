/** Vite's `?raw` import: the text of a file, exactly as it is in the repository. */
declare module "*?raw" {
  const text: string;
  export default text;
}
