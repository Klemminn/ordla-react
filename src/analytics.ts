const ID = "G-GNGPE89Y7V";

/** Counts visits on the real site only, never in development or previews. */
export const startAnalytics = () => {
  if (location.hostname !== "ordla.is") return;
  const layer: unknown[] = ((window as any).dataLayer ??= []);
  // gtag only understands real `arguments` objects, not arrays.
  function gtag(..._args: unknown[]) {
    layer.push(arguments);
  }
  gtag("js", new Date());
  gtag("config", ID);
  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${ID}`;
  document.head.append(script);
};
