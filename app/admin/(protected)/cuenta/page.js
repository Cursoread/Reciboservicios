const repo = require("../../../../src/lib/repo");
import SelectorCursor from "../../../../src/components/SelectorCursor";
import RecibosMeses from "../../../../src/components/RecibosMeses";
import IconoEngranaje from "../../../../src/components/IconoEngranaje";
import IconoDinero from "../../../../src/components/IconoDinero";
import IconoEdificio from "../../../../src/components/IconoEdificio";
import FormularioCambioPassword from "../../../../src/components/FormularioCambioPassword";
import { alternarMesCobros, alternarMesApto, alternarPermiteComprobante } from "../../../../src/lib/actions";

const ANIO_RECIBOS = 2026;

export default async function CuentaAdminPage({ searchParams }) {
  const error = searchParams?.error;
  const ok = searchParams?.ok === "1";
  const meses = await repo.getEstadoMesesAnio(ANIO_RECIBOS);
  const apartamentos = await repo.getApartamentos();

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold">
          <IconoEngranaje className="h-6 w-6" />
          Ajustes
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Cambia la contraseña de cualquier usuario del edificio.
        </p>
      </div>

      <div className="flex flex-wrap items-start gap-6">
        <FormularioCambioPassword apartamentos={apartamentos} error={error} ok={ok} />

        <SelectorCursor />
      </div>

      <div className="flex flex-wrap items-start gap-6">
        <RecibosMeses
          anio={ANIO_RECIBOS}
          meses={meses}
          titulo="Cobros/Recibos"
          descripcion={`Activa (verde) o desactiva (rojo) los meses de ${ANIO_RECIBOS} para mostrar u ocultar su sección "Servicios públicos" en Cobros y su enlace "Recibos" en la página Recibos, a la vez. El check debajo de cada mes permite (marcado) u oculta (desmarcado) para el apto la opción de adjuntar comprobante de pago ese mes.`}
          Icono={IconoDinero}
          accion={alternarMesCobros}
          campoActivo="activo"
          campoCheck="permiteComprobante"
          accionCheck={alternarPermiteComprobante}
          tituloCheck="Permite al apto adjuntar comprobante este mes"
        />
        <RecibosMeses
          anio={ANIO_RECIBOS}
          meses={meses}
          titulo="Apto"
          descripcion={`Activa (verde) o desactiva (rojo) los meses de ${ANIO_RECIBOS} para mostrar u ocultar su sección "Habitado en [mes] [año]" en la página Apartamentos.`}
          Icono={IconoEdificio}
          accion={alternarMesApto}
          campoActivo="activoApto"
        />
      </div>
    </div>
  );
}
