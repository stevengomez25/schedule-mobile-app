"use client";
import React, { useState, useEffect } from "react";
import { submitBooking, getAvailableSlots } from "./actions";

interface StatBarProps {
  label: string;
  value: number;
}

const StatBar = ({ label, value }: StatBarProps) => (
  <div className="flex items-center text-sm mb-1.5">
    <span className="w-36 text-slate-400 font-medium">{label}</span>
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((i) => (
        <div
          key={i}
          className={`h-2.5 w-6 rounded-sm ${i <= value ? "bg-lime-400 shadow-[0_0_8px_rgba(163,230,53,0.4)]" : "bg-slate-700"}`}
        />
      ))}
    </div>
  </div>
);

const interestsData = [
  {
    id: "fuerza",
    title: "Fuerza & Hipertrofia",
    icon: "🏋️‍♂️",
    idealFor:
      "Personas que buscan ganar masa muscular, mejorar su postura, fortalecer articulaciones y aumentar su metabolismo basal. Excelente para estilos de vida sedentarios que necesitan estructura física sólida.",
    stats: [
      { label: "Densidad Ósea", value: 5 },
      { label: "Fuerza Pura", value: 5 },
      { label: "Potencia", value: 4 },
      { label: "Gasto Calórico", value: 2 },
    ],
  },
  {
    id: "hiit",
    title: "HIIT & Explosividad",
    icon: "🔥",
    idealFor:
      "Ejecutivos, madres/padres y personas con agendas apretadas que buscan resultados rápidos. Ideal para detonar la pérdida de grasa y mejorar la salud cardiovascular en sesiones cortas y extremas.",
    stats: [
      { label: "Quema de Grasa", value: 5 },
      { label: "Ahorro de Tiempo", value: 5 },
      { label: "Resist. Anaeróbica", value: 4 },
      { label: "Hipertrofia", value: 2 },
    ],
  },
  {
    id: "cardio",
    title: "Cardio & Resistencia",
    icon: "🏃‍♂️",
    idealFor:
      "Corredores, ciclistas o personas que buscan despejar la mente. Perfecto para quienes desean mejorar su resistencia general para actividades al aire libre y maximizar su capacidad pulmonar.",
    stats: [
      { label: "Capacidad Pulmonar", value: 5 },
      { label: "Salud Cardiovascular", value: 5 },
      { label: "Resistencia Mental", value: 4 },
      { label: "Fuerza Pura", value: 1 },
    ],
  },
  {
    id: "funcional",
    title: "Entrenamiento Funcional",
    icon: "🤸‍♂️",
    idealFor:
      "Deportistas amateurs y personas que buscan agilidad para su día a día. Si te aburren las rutinas estáticas y quieres un cuerpo atlético, coordinado y preparado para movimientos reales, este es para ti.",
    stats: [
      { label: "Agilidad & Movilidad", value: 5 },
      { label: "Fuerza del Core", value: 5 },
      { label: "Coordinación", value: 4 },
      { label: "Quema de Grasa", value: 3 },
    ],
  },
  {
    id: "flexibilidad",
    title: "Movilidad & Recuperación",
    icon: "🧘‍♂️",
    idealFor:
      "Trabajadores de oficina con dolor de espalda, deportistas en fase de recuperación o cualquiera que sufra de altos niveles de estrés. Enfoque total en relajación profunda y alineación corporal.",
    stats: [
      { label: "Prevención Lesiones", value: 5 },
      { label: "Rango de Movimiento", value: 5 },
      { label: "Reducción de Estrés", value: 4 },
      { label: "Gasto Calórico", value: 1 },
    ],
  },
];

const mockSlots = [
  { id: "c_slot_001", date: "Sábado, 6 de Junio", time: "08:00 AM - 10:00 AM" },
  { id: "c_slot_002", date: "Sábado, 6 de Junio", time: "04:00 PM - 05:00 PM" },
  { id: "c_slot_003", date: "Lunes, 8 de Junio", time: "06:00 AM - 07:30 AM" },
];

export default function BookingWizard() {
  const [step, setStep] = useState(1);
  const [slots, setSlots] = useState<any[]>([]); // Estado para los slots reales
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    interest: "",
    customInterest: "",
    slotId: "",
    slotDetails: "",
    clientName: "",
    clientPhone: "",
    clientAddress: "",
    clientAge: "",
    paymentMethod: "",
  });
  const [myBookings, setMyBookings] = useState<any[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  // Efecto para cargar los slots al entrar al componente
  // Efecto para cargar los slots al entrar al componente
  useEffect(() => {
    const loadSlots = async () => {
      const result = await getAvailableSlots();
      if (result.success && result.data) {
        const formatted = result.data.map((s: any) => {
          // 1. Aseguramos que sea un objeto Date válido
          const originalStart = new Date(s.startTime);
          const originalEnd = new Date(s.endTime);

          // 2. Lo convertimos a ISO (2026-06-18T08:00:00.000Z) y le cortamos la "Z"
          // Al crear un new Date() sin la Z, el navegador lo respeta como hora local.
          const startLocal = new Date(originalStart.toISOString().slice(0, -1));
          const endLocal = new Date(originalEnd.toISOString().slice(0, -1));
          
          return {
            id: s.id,
            date: startLocal.toLocaleDateString("es-ES", {
              weekday: "long",
              day: "numeric",
              month: "long",
            }),
            time: `${startLocal.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} - ${endLocal.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`,
          };
        });
        setSlots(formatted);
      }
    };
    loadSlots();
  }, []);

  useEffect(() => {
    const savedBookings = JSON.parse(
      localStorage.getItem("skedle_bookings") || "[]",
    );
    setMyBookings(savedBookings);
  }, [step]);

  const updateForm = (data: Partial<typeof formData>) => {
    setFormData((prev) => ({ ...prev, ...data }));
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    setErrorMsg("");

    const finalInterest =
      formData.interest === "other"
        ? formData.customInterest
        : formData.interest;

    // Llamamos al Server Action
    const result = await submitBooking({
      ...formData,
      interest: finalInterest,
    });

    if (result.success) {
      // Guardamos en LocalStorage para el historial del cliente
      const newBooking = {
        ...formData,
        interest: finalInterest,
        id: Math.random().toString(36).substr(2, 9),
        createdAt: new Date().toISOString(),
      };
      const updatedBookings = [...myBookings, newBooking];
      localStorage.setItem("skedle_bookings", JSON.stringify(updatedBookings));

      setStep(4); // Pantalla de éxito
    } else {
      setErrorMsg(result.error || "Ocurrió un error inesperado.");
    }

    setIsSubmitting(false);
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 p-4 md:p-8 font-sans">
      <div className="max-w-2xl mx-auto">
        {step < 4 && (
          <div className="w-full bg-slate-800 h-2 rounded-full mb-8 overflow-hidden">
            <div
              className="bg-lime-400 h-full transition-all duration-500 ease-out"
              style={{ width: `${(step / 3) * 100}%` }}
            />
          </div>
        )}

        {/* PASO 1: INTERÉS */}
        {step === 1 && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <h1 className="text-3xl font-black mb-2 tracking-tight">
              ¿Qué te gustaría entrenar?
            </h1>
            <p className="text-slate-400 mb-8">
              Selecciona un enfoque para ver sus beneficios
            </p>

            <div className="grid gap-4">
              {interestsData.map((item) => {
                const isExpanded = expandedId === item.id;
                return (
                  <div
                    key={item.id}
                    className={`w-full text-left bg-slate-800 rounded-2xl border transition-all duration-300 overflow-hidden ${isExpanded ? "border-lime-400 shadow-[0_0_20px_rgba(163,230,53,0.1)]" : "border-slate-700 hover:border-slate-500"}`}
                  >
                    <button
                      onClick={() => setExpandedId(isExpanded ? null : item.id)}
                      className="w-full p-5 flex items-center justify-between"
                    >
                      <div className="flex items-center gap-4">
                        <span className="text-4xl">{item.icon}</span>
                        <h3 className="text-xl font-bold">{item.title}</h3>
                      </div>
                      <span
                        className={`text-slate-400 transition-transform duration-300 ${isExpanded ? "rotate-180" : ""}`}
                      >
                        ▼
                      </span>
                    </button>

                    {isExpanded && (
                      <div className="px-5 pb-5 animate-in fade-in slide-in-from-top-2 duration-300">
                        <div className="bg-slate-900/50 p-4 rounded-xl mb-5 border border-slate-700/50">
                          <h4 className="text-lime-400 font-bold mb-2 text-sm uppercase tracking-wider">
                            Ideal para:
                          </h4>
                          <p className="text-slate-300 text-sm leading-relaxed">
                            {item.idealFor}
                          </p>
                        </div>

                        <div className="space-y-1 mb-6">
                          {item.stats.map((stat, idx) => (
                            <StatBar
                              key={idx}
                              label={stat.label}
                              value={stat.value}
                            />
                          ))}
                        </div>

                        <button
                          onClick={() => {
                            updateForm({ interest: item.title });
                            setStep(2);
                          }}
                          className="w-full bg-lime-400 text-slate-900 font-bold p-4 rounded-xl hover:bg-lime-300 transition-colors"
                        >
                          Seleccionar este enfoque
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}

              {/* Opción Otro */}
              <div
                className={`w-full bg-slate-800 rounded-2xl border transition-all duration-300 overflow-hidden ${expandedId === "other" ? "border-lime-400 shadow-[0_0_20px_rgba(163,230,53,0.1)]" : "border-slate-700 hover:border-slate-500"}`}
              >
                <button
                  className="w-full p-5 flex items-center justify-between"
                  onClick={() =>
                    setExpandedId(expandedId === "other" ? null : "other")
                  }
                >
                  <div className="flex items-center gap-4">
                    <span className="text-4xl">🎯</span>
                    <h3 className="text-xl font-bold">Otro / Personalizado</h3>
                  </div>
                  <span
                    className={`text-slate-400 transition-transform duration-300 ${expandedId === "other" ? "rotate-180" : ""}`}
                  >
                    ▼
                  </span>
                </button>

                {expandedId === "other" && (
                  <div className="px-5 pb-5 animate-in fade-in slide-in-from-top-2 duration-300">
                    <p className="text-slate-400 text-sm mb-4">
                      ¿Tienes una meta específica, te recuperas de una lesión o
                      preparas un evento deportivo? Escríbelo aquí:
                    </p>
                    <div className="flex flex-col sm:flex-row gap-3">
                      <input
                        type="text"
                        placeholder="Ej. Preparación para maratón..."
                        className="flex-1 bg-slate-900 border border-slate-600 rounded-xl p-4 text-white focus:outline-none focus:border-lime-400"
                        value={formData.customInterest}
                        onChange={(e) =>
                          updateForm({ customInterest: e.target.value })
                        }
                      />
                      <button
                        className="bg-lime-400 text-slate-900 font-bold px-8 py-4 rounded-xl disabled:opacity-50 hover:bg-lime-300 transition-colors"
                        disabled={!formData.customInterest}
                        onClick={() => {
                          updateForm({ interest: "other" });
                          setStep(2);
                        }}
                      >
                        Continuar
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* PASO 2: HORARIO */}
        {step === 2 && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <button
              onClick={() => setStep(1)}
              className="text-slate-400 mb-6 hover:text-white"
            >
              ← Volver
            </button>
            <h1 className="text-3xl font-black mb-2 tracking-tight">
              Elige tu horario
            </h1>

            <div className="grid gap-3">
              {slots.length === 0 ? (
                <p className="text-slate-500 text-center py-10">
                  No hay horarios disponibles en este momento.
                </p>
              ) : (
                slots.map((slot) => (
                  <button
                    key={slot.id}
                    onClick={() => {
                      updateForm({
                        slotId: slot.id,
                        slotDetails: `${slot.date} | ${slot.time}`,
                      });
                      setStep(3);
                    }}
                    className="w-full text-left bg-slate-800 p-5 rounded-xl border border-slate-700 hover:border-lime-400 transition-colors flex justify-between items-center"
                  >
                    <div>
                      <p className="font-bold text-lg capitalize">
                        {slot.date}
                      </p>
                      <p className="text-lime-400 font-medium">{slot.time}</p>
                    </div>
                    <span className="text-2xl">📅</span>
                  </button>
                ))
              )}
            </div>
          </div>
        )}

        {/* PASO 3: TUS DATOS */}
        {step === 3 && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <button
              onClick={() => setStep(2)}
              className="text-slate-400 mb-6 hover:text-white flex items-center gap-2"
            >
              <span>←</span> Volver
            </button>
            <h1 className="text-3xl font-black mb-2 tracking-tight">
              Últimos detalles
            </h1>
            <p className="text-slate-400 mb-8">
              Resumen:{" "}
              <span className="text-lime-400 font-bold">
                {formData.slotDetails}
              </span>
            </p>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">
                  Nombre Completo
                </label>
                <input
                  type="text"
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl p-4 text-white focus:outline-none focus:border-lime-400 transition-colors"
                  value={formData.clientName}
                  onChange={(e) => updateForm({ clientName: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-400 mb-1">
                    WhatsApp
                  </label>
                  <input
                    type="tel"
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl p-4 text-white focus:outline-none focus:border-lime-400 transition-colors"
                    value={formData.clientPhone}
                    onChange={(e) =>
                      updateForm({ clientPhone: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-400 mb-1">
                    Edad
                  </label>
                  <input
                    type="number"
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl p-4 text-white focus:outline-none focus:border-lime-400 transition-colors"
                    value={formData.clientAge}
                    onChange={(e) => updateForm({ clientAge: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">
                  Dirección de Entrenamiento
                </label>
                <input
                  type="text"
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl p-4 text-white focus:outline-none focus:border-lime-400 transition-colors"
                  value={formData.clientAddress}
                  onChange={(e) =>
                    updateForm({ clientAddress: e.target.value })
                  }
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">
                  Método de Pago
                </label>
                <select
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl p-4 text-white focus:outline-none focus:border-lime-400 appearance-none transition-colors"
                  value={formData.paymentMethod}
                  onChange={(e) =>
                    updateForm({ paymentMethod: e.target.value })
                  }
                >
                  <option value="">Selecciona un método...</option>
                  <option value="Efectivo">Efectivo</option>
                  <option value="Transferencia">Transferencia / Nequi</option>
                  <option value="Tarjeta">Tarjeta</option>
                </select>
              </div>

              {errorMsg && (
                <p className="text-red-400 font-bold text-sm mt-2">
                  {errorMsg}
                </p>
              )}

              <button
                className="w-full flex justify-center items-center bg-lime-400 text-slate-900 text-lg font-black p-5 rounded-xl mt-6 hover:bg-lime-300 transition-colors disabled:opacity-50 disabled:hover:bg-lime-400"
                onClick={handleSubmit}
                disabled={
                  !formData.clientName ||
                  !formData.clientPhone ||
                  !formData.clientAddress ||
                  !formData.clientAge ||
                  !formData.paymentMethod ||
                  isSubmitting
                }
              >
                {isSubmitting ? (
                  <span className="animate-pulse">Procesando reserva...</span>
                ) : (
                  "Confirmar Entrenamiento"
                )}
              </button>
            </div>
          </div>
        )}

        {/* PASO 4: SUCCESS */}
        {step === 4 && (
          <div className="text-center animate-in zoom-in-95 duration-500 mt-12 bg-slate-800 p-8 rounded-3xl border border-slate-700 shadow-2xl shadow-lime-900/20">
            <div className="text-7xl mb-6">✅</div>
            <h1 className="text-4xl font-black mb-4 tracking-tight">
              ¡Reserva Exitosa!
            </h1>
            <p className="text-slate-300 text-lg mb-8 leading-relaxed">
              Tan pronto el entrenador sea notificado de tu reserva,{" "}
              <strong className="text-lime-400">
                te enviará un mensaje al WhatsApp
              </strong>{" "}
              para confirmar la asistencia y los detalles.
            </p>
            <button
              onClick={() => {
                setStep(1);
                setExpandedId(null);
                setFormData({
                  interest: "",
                  customInterest: "",
                  slotId: "",
                  slotDetails: "",
                  clientName: "",
                  clientPhone: "",
                  clientAddress: "",
                  clientAge: "",
                  paymentMethod: "",
                });
              }}
              className="px-8 py-4 bg-slate-700 hover:bg-slate-600 rounded-xl font-bold transition-colors w-full sm:w-auto"
            >
              Hacer otra reserva
            </button>
          </div>
        )}

        {/* HISTORIAL PERSISTENTE */}
        {myBookings.length > 0 && step === 1 && (
          <div className="mt-20 border-t border-slate-800 pt-10 animate-in fade-in duration-700">
            <h3 className="text-xl font-bold mb-6 text-slate-400">
              Tus Entrenamientos Programados
            </h3>
            <div className="grid gap-4">
              {myBookings.map((booking: any) => (
                <div
                  key={booking.id}
                  className="bg-slate-800/50 p-5 rounded-xl border border-slate-700/50 flex flex-col sm:flex-row justify-between sm:items-center gap-4"
                >
                  <div>
                    <p className="font-bold text-white text-lg">
                      {booking.interest}
                    </p>
                    <p className="text-sm text-lime-400 mt-1">
                      {booking.slotDetails}
                    </p>
                    <p className="text-sm text-slate-400 mt-2">
                      Atleta:{" "}
                      <span className="text-slate-300">
                        {booking.clientName}
                      </span>
                    </p>
                  </div>
                  <div className="bg-amber-500/20 text-amber-400 border border-amber-500/30 px-4 py-2 rounded-lg text-xs font-bold text-center self-start sm:self-auto">
                    Pendiente Confirmación
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
