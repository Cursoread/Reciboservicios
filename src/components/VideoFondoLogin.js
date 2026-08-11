/**
 * Fondo de video para la pantalla de login: embebe un video de YouTube
 * (silenciado, en loop, sin controles) que cubre toda la pantalla detrás
 * de la tarjeta de login. Solo se usa en "/".
 */
const ID_VIDEO = "MdctOzQxSeU";

export default function VideoFondoLogin() {
  const src = `https://www.youtube.com/embed/${ID_VIDEO}?autoplay=1&mute=1&loop=1&playlist=${ID_VIDEO}&controls=0&showinfo=0&modestbranding=1&playsinline=1&rel=0&disablekb=1&iv_load_policy=3`;

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden bg-black">
      <iframe
        src={src}
        title="Video de fondo"
        allow="autoplay; encrypted-media"
        frameBorder="0"
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
        style={{
          width: "177.78vh", // 16:9 calculado desde el alto, para no dejar franjas negras
          height: "100vh",
          minWidth: "100vw",
          minHeight: "56.25vw", // 16:9 calculado desde el ancho
        }}
      />
      <div className="absolute inset-0 bg-white/35 dark:bg-slate-950/55" />
    </div>
  );
}
