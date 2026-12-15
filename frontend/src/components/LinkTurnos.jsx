import { useState } from 'react';
import { Copy, Check, ExternalLink, MessageCircle } from 'lucide-react';
import { trackEvent } from '../utils/analytics';

/** Link público para que los pacientes saquen turno sin registrarse. `compacto` para columnas laterales. */
const LinkTurnos = ({ userData, compacto = false }) => {
  const [copiado, setCopiado] = useState(false);
  const suscripcion = userData?.suscripcion;
  if (!suscripcion?.slug_turnos || !suscripcion.acepta_turnos_online) return null;

  const url = `${window.location.origin}/turnos/${suscripcion.slug_turnos}`;
  const urlVisible = url.replace(/^https?:\/\//, '');
  const mensaje = `¡Hola! Ya podés sacar turno conmigo online, sin registrarte: ${url}`;

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiado(true);
      trackEvent('link_turnos_copiado');
      setTimeout(() => setCopiado(false), 2000);
    } catch {
      window.prompt('Copiá tu link:', url);
    }
  };

  const botonCopiar = (
    <button
      type="button"
      onClick={copiar}
      className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-md border border-line-strong bg-surface px-3 text-sm font-medium text-ink hover:bg-hover transition-colors cursor-pointer"
    >
      {copiado ? <Check className="w-4 h-4 text-success-ink" aria-hidden="true" /> : <Copy className="w-4 h-4" aria-hidden="true" />}
      {copiado ? 'Copiado' : 'Copiar'}
    </button>
  );

  const acciones = (
    <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
      <a
        href={`https://wa.me/?text=${encodeURIComponent(mensaje)}`}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => trackEvent('link_turnos_whatsapp')}
        className="inline-flex items-center gap-1.5 font-medium text-accent-ink hover:underline"
      >
        <MessageCircle className="w-4 h-4" aria-hidden="true" />
        Compartir por WhatsApp
      </a>
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1.5 font-medium text-accent-ink hover:underline"
      >
        <ExternalLink className="w-4 h-4" aria-hidden="true" />
        Ver mi página
      </a>
    </div>
  );

  if (compacto) {
    return (
      <section className="rounded-lg border border-line bg-surface p-4 space-y-3">
        <div>
          <h2 className="text-sm font-semibold text-ink">Link de turnos online</h2>
          <p className="mt-1 text-sm text-ink-3">Tus pacientes reservan los horarios libres y visibles, sin registrarse.</p>
        </div>
        <div className="flex gap-2">
          <p className="min-w-0 flex-1 truncate rounded-md border border-line-strong px-2.5 py-2 font-mono text-xs text-ink-2" title={url}>
            {urlVisible}
          </p>
          {botonCopiar}
        </div>
        {acciones}
      </section>
    );
  }

  return (
    <section className="rounded-lg border border-line bg-surface p-5 space-y-3">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
        <h2 className="text-base font-semibold text-ink">Tu link de turnos online</h2>
        <p className="text-xs text-ink-3">Solo se ven los horarios libres que marcaste como visibles.</p>
      </div>
      <p className="text-sm text-ink-3">
        Tus pacientes eligen un horario libre y reservan solos, sin registrarse. Ponelo en la bio de Instagram o mandalo por WhatsApp.
      </p>
      <div className="flex gap-2">
        <p className="min-w-0 flex-1 truncate rounded-md border border-line-strong px-3 py-2 font-mono text-sm text-ink-2" title={url}>
          {urlVisible}
        </p>
        {botonCopiar}
      </div>
      {acciones}
    </section>
  );
};

export default LinkTurnos;
