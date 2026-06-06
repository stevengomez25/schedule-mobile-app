"use server";

import { prisma } from "../lib/prisma";
import { revalidatePath } from "next/cache";

export async function submitBooking(formData: any) {
  try {
    // 1. Verificamos que el slot exista y siga disponible
    const slot = await prisma.slot.findUnique({
      where: { id: formData.slotId },
    });

    if (!slot || slot.status !== "available") {
      return { success: false, error: "Este horario ya fue reservado o no existe." };
    }

    // 2. Transacción: Actualizamos el Slot a "reserved" y creamos el Booking al mismo tiempo
    await prisma.slot.update({
      where: { id: formData.slotId },
      data: {
        status: "reserved",
        booking: {
          create: {
            clientName: formData.clientName,
            clientPhone: formData.clientPhone,
            clientAddress: formData.clientAddress,
            clientAge: parseInt(formData.clientAge),
            paymentMethod: formData.paymentMethod,
            interest: formData.interest,
          },
        },
      },
    });

    // 3. Limpiamos el caché de Next.js para que la página muestre los datos frescos
    revalidatePath("/");

    return { success: true };
  } catch (error) {
    console.error("Error guardando en BD:", error);
    return { success: false, error: "Error de conexión con la base de datos." };
  }
}

// Añadir al final de SkedleWeb/app/actions.ts

export async function confirmSlot(slotId: string) {
  try {
    const slot = await prisma.slot.findUnique({
      where: { id: slotId },
    });

    if (!slot) {
      return { success: false, error: "La reserva no existe." };
    }

    if (slot.status === "confirmed") {
      return { success: true, message: "¡Esta reserva ya había sido confirmada!" };
    }

    await prisma.slot.update({
      where: { id: slotId },
      data: { status: "confirmed" },
    });

    revalidatePath("/");
    return { success: true, message: "¡Asistencia confirmada exitosamente!" };
  } catch (error) {
    console.error("Error confirmando slot:", error);
    return { success: false, error: "Ocurrió un error en la base de datos." };
  }
}

export async function getAvailableSlots() {
  try {
    const slots = await prisma.slot.findMany({
      where: { status: 'available' },
      orderBy: { startTime: 'asc' }
    });
    return { success: true, data: slots };
  } catch (error) {
    return { success: false, error: "Error al cargar slots" };
  }
}