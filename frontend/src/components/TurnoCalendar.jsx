import { useState, useMemo } from 'react';
import { CalendarDays } from 'lucide-react';
import { getToday } from '../utils/dateUtils';

const TurnoCalendar = ({
    turnosPorDia = {},
    fechaSeleccionada,
    onSelectFecha,
    highlightColor = 'blue',
    label = 'turnos',
    totalLabel = 'Total de turnos',
    showTotal = true,
    inline = false
}) => {
    const [abierto, setIsOpen] = useState(false);
    const isOpen = inline || abierto;
    const [mesActual, setMesActual] = useState(() => {
        if (fechaSeleccionada) {
            const [y, m] = fechaSeleccionada.split('-');
            return new Date(parseInt(y), parseInt(m) - 1, 1);
        }
        return new Date(new Date().getFullYear(), new Date().getMonth(), 1);
    });

    const colorConfig = {
        blue: {
            bg: 'bg-accent',
            bgLight: 'bg-accent-soft',
            bgHover: 'hover:bg-accent-soft',
            text: 'text-accent-ink',
            badge: 'bg-accent text-white',
            ring: 'ring-accent',
            totalBg: 'bg-accent',
            dot: 'bg-accent'
        },
        green: {
            bg: 'bg-success',
            bgLight: 'bg-success-soft',
            bgHover: 'hover:bg-success-soft',
            text: 'text-success-ink',
            badge: 'bg-success text-white',
            ring: 'ring-success-line',
            totalBg: 'bg-success',
            dot: 'bg-success'
        }
    };

    const colors = colorConfig[highlightColor] || colorConfig.blue;

    // Total general de turnos
    const totalTurnos = useMemo(() => {
        return Object.values(turnosPorDia).reduce((sum, count) => sum + count, 0);
    }, [turnosPorDia]);

    // Generar días del mes
    const diasDelMes = useMemo(() => {
        const year = mesActual.getFullYear();
        const month = mesActual.getMonth();

        const primerDia = new Date(year, month, 1);
        const ultimoDia = new Date(year, month + 1, 0);

        // Ajustar para que la semana empiece en lunes (0=Lun, 6=Dom)
        let startDay = primerDia.getDay() - 1;
        if (startDay < 0) startDay = 6;

        const dias = [];

        // Días del mes anterior (relleno)
        const diasMesAnterior = new Date(year, month, 0).getDate();
        for (let i = startDay - 1; i >= 0; i--) {
            dias.push({
                day: diasMesAnterior - i,
                date: null,
                isCurrentMonth: false
            });
        }

        // Días del mes actual
        for (let d = 1; d <= ultimoDia.getDate(); d++) {
            const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
            dias.push({
                day: d,
                date: dateStr,
                isCurrentMonth: true,
                turnos: turnosPorDia[dateStr] || 0
            });
        }

        // Días del mes siguiente (relleno para completar la grilla)
        const remaining = 7 - (dias.length % 7);
        if (remaining < 7) {
            for (let i = 1; i <= remaining; i++) {
                dias.push({
                    day: i,
                    date: null,
                    isCurrentMonth: false
                });
            }
        }

        return dias;
    }, [mesActual, turnosPorDia]);

    const mesAnterior = () => {
        setMesActual(prev => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
    };

    const mesSiguiente = () => {
        setMesActual(prev => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));
    };

    const handleSelectDia = (dateStr) => {
        if (!dateStr) return;
        onSelectFecha(dateStr);
        setIsOpen(false);
    };

    const hoyStr = getToday();

    const nombreMes = (() => {
        const t = mesActual.toLocaleDateString('es-AR', { month: 'long', year: 'numeric' }).replace(' de ', ' ');
        return t.charAt(0).toUpperCase() + t.slice(1);
    })();

    const diasSemana = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

    return (
        <div className={inline ? '' : 'mb-4'}>
            {/* Botón toggle + total */}
            {!inline && (<div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 mb-3">
                <button
                    onClick={() => setIsOpen(!isOpen)}
                    className="flex items-center gap-2 px-4 py-2 bg-surface rounded-lg shadow-sm border border-line hover:bg-hover transition-colors text-sm font-medium text-ink-2"
                >
                    <CalendarDays className="w-4 h-4" aria-hidden="true" />
                    <span>{isOpen ? 'Cerrar Calendario' : 'Ver Calendario'}</span>
                    <svg
                        className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                        fill="none" stroke="currentColor" viewBox="0 0 24 24"
                    >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                </button>

                {showTotal && totalTurnos > 0 && totalLabel && (
                    <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-white text-sm font-medium ${colors.totalBg}`}>
                        <span>{totalLabel}:</span>
                        <span className="bg-subtle px-2 py-0.5 rounded-full font-semibold">{totalTurnos}</span>
                    </div>
                )}
            </div>)}

            {/* Calendario */}
            {isOpen && (
                <div className={inline ? '' : 'bg-surface rounded-lg shadow-sm border border-line p-4 animate-fadeIn max-w-sm'}>
                    {/* Header del mes */}
                    <div className="flex items-center justify-between mb-4">
                        <button
                            onClick={mesAnterior}
                            aria-label="Mes anterior"
                            className="p-1.5 rounded-lg hover:bg-hover transition-colors text-ink-3"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                            </svg>
                        </button>
                        <h3 className="text-sm font-semibold text-ink">{nombreMes}</h3>
                        <button
                            onClick={mesSiguiente}
                            aria-label="Mes siguiente"
                            className="p-1.5 rounded-lg hover:bg-hover transition-colors text-ink-3"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                            </svg>
                        </button>
                    </div>

                    {/* Días de la semana */}
                    <div className="grid grid-cols-7 gap-1 mb-2">
                        {diasSemana.map(dia => (
                            <div key={dia} className="text-center text-xs font-medium text-ink-3 py-1">
                                {dia}
                            </div>
                        ))}
                    </div>

                    {/* Grilla de días */}
                    <div className="grid grid-cols-7 gap-1">
                        {diasDelMes.map((dia, idx) => {
                            const isSelected = dia.date === fechaSeleccionada;
                            const isToday = dia.date === hoyStr;
                            const hasTurnos = dia.turnos > 0;

                            if (!dia.isCurrentMonth) {
                                return (
                                    <div key={idx} className="aspect-square flex items-center justify-center">
                                        <span className="text-xs text-ink-4">{dia.day}</span>
                                    </div>
                                );
                            }

                            return (
                                <button
                                    key={idx}
                                    onClick={() => handleSelectDia(dia.date)}
                                    className={`
                    aspect-square flex flex-col items-center justify-center rounded-md text-sm relative transition-colors cursor-pointer
                    ${isSelected
                                            ? `${colors.bg} text-white font-semibold`
                                            : hasTurnos
                                                ? `text-ink font-medium hover:bg-hover`
                                                : isToday
                                                    ? 'bg-subtle text-ink hover:bg-hover font-semibold'
                                                    : 'text-ink-2 hover:bg-hover'
                                        }
                  
                  `}
                                >
                                    <span className="text-xs leading-none">{dia.day}</span>
                                    {hasTurnos && !isSelected && (
                                        <span className={`w-1.5 h-1.5 rounded-full ${colors.dot} mt-0.5`}></span>
                                    )}
                                    {hasTurnos && isSelected && (
                                        <span className="text-[10px] font-medium leading-none mt-0.5 opacity-90">
                                            {dia.turnos}
                                        </span>
                                    )}
                                </button>
                            );
                        })}
                    </div>

                    {/* Leyenda */}
                    <div className="flex items-center gap-4 mt-3 pt-3 border-t border-line text-xs text-ink-3">
                        <div className="flex items-center gap-1.5">
                            <span className={`w-2 h-2 rounded-full ${colors.dot}`}></span>
                            <span>Con {label}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-hover"></span>
                            <span>Sin {label}</span>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default TurnoCalendar;
