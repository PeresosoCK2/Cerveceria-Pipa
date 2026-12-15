export function PrivacidadWindow() {
  return (
    <div className="space-y-5 max-w-2xl">
      <div>
        <p className="text-xs font-medium tracking-wide text-[#E59826]">
          Aviso Legal &amp; Privacidad
        </p>
        <h1 className="font-display mt-1.5 text-3xl font-bold tracking-tight text-white">
          Política de Privacidad — PIPA BAR
        </h1>
      </div>

      <p className="text-sm leading-relaxed text-white/80">
        En PIPA BAR (Av. J. P. Tormey 580, Rojas, Buenos Aires) utilizamos los datos enviados a
        través del formulario de contacto únicamente para responder consultas sobre reservas, mesas y
        eventos privados. No comercializamos ni cedemos información personal a terceros.
      </p>

      <p className="text-sm leading-relaxed text-white/80">
        Este sitio integra herramientas de medición estadística (Google Analytics 4, Google Tag
        Manager y Meta Pixel) y funciones interactivas de mapas proporcionadas por Google Maps
        Platform, sujetas a los{' '}
        <a
          href="https://maps.google.com/help/terms_maps/?utm_campaign=gmp_mcp_codeassist_v1_aistudio"
          target="_blank"
          rel="noopener noreferrer"
          className="text-[#E59826] underline"
        >
          Términos de Servicio de Google Maps
        </a>{' '}
        y la{' '}
        <a
          href="https://policies.google.com/privacy?utm_campaign=gmp_mcp_codeassist_v1_aistudio"
          target="_blank"
          rel="noopener noreferrer"
          className="text-[#E59826] underline"
        >
          Política de Privacidad de Google
        </a>
        .
      </p>
    </div>
  );
}
