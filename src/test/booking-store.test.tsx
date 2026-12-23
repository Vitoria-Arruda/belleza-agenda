import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi, afterEach } from "vitest";
import { BookingProvider, useBooking } from "@/lib/booking/store";

afterEach(() => vi.useRealTimers());

describe("booking confirmation", () => {
  it("rejects a second overlapping confirmation in the same action", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2030, 0, 1, 8));
    const { result } = renderHook(() => useBooking(), { wrapper: BookingProvider });
    const booking = { serviceId: "sobrancelha", date: "2030-01-07", time: "09:00", duration: 30, clientName: "Cliente Teste" };
    let first, second;
    act(() => {
      first = result.current.addBooking(booking);
      second = result.current.addBooking(booking);
    });
    expect(first).toMatchObject({ status: "confirmado", time: "09:00" });
    expect(second).toBeNull();
    expect(result.current.bookings.filter((b) => b.clientName === "Cliente Teste")).toHaveLength(1);
  });

  it("rejects confirmation after administrative day blocking", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2030, 0, 1, 8));
    const { result } = renderHook(() => useBooking(), { wrapper: BookingProvider });
    act(() => result.current.addBlock({ id: "", kind: "day", date: "2030-01-07" }));
    let booking;
    act(() => { booking = result.current.addBooking({ serviceId: "sobrancelha", date: "2030-01-07", time: "09:00", duration: 30, clientName: "Cliente Teste" }); });
    expect(booking).toBeNull();
  });

  it("adds a service as active and applies edits to the shared catalog", () => {
    const { result } = renderHook(() => useBooking(), { wrapper: BookingProvider });
    let id = "";
    act(() => {
      id = result.current.addService({ name: "Spa facial", description: "Cuidado personalizado.", duration: 45, price: 120 }).id;
    });
    expect(result.current.services.find((service) => service.id === id)).toMatchObject({ active: true, price: 120 });
    act(() => result.current.updateService(id, { name: "Spa facial premium", description: "Cuidado completo.", duration: 60, price: 145 }));
    expect(result.current.services.find((service) => service.id === id)).toMatchObject({ name: "Spa facial premium", duration: 60, price: 145 });
  });

  it("rejects new bookings for an inactive service", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2030, 0, 1, 8));
    const { result } = renderHook(() => useBooking(), { wrapper: BookingProvider });
    let booking;
    act(() => {
      result.current.setServiceActive("sobrancelha", false);
      booking = result.current.addBooking({ serviceId: "sobrancelha", date: "2030-01-07", time: "09:00", duration: 30, clientName: "Cliente Teste" });
    });
    expect(booking).toBeNull();
  });

  it("preserves the original price and duration after a service edit", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2030, 0, 1, 8));
    const { result } = renderHook(() => useBooking(), { wrapper: BookingProvider });
    let id = "";
    act(() => {
      id = result.current.addBooking({ serviceId: "sobrancelha", date: "2030-01-07", time: "09:00", duration: 30, clientName: "Cliente Teste" })?.id ?? "";
    });
    act(() => result.current.updateService("sobrancelha", { name: "Design de sobrancelhas", description: "Novo formato.", duration: 60, price: 95 }));
    expect(result.current.bookings.find((booking) => booking.id === id)).toMatchObject({ duration: 30, price: 70 });
  });
});