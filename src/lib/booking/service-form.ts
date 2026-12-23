import type { Service, ServiceValues } from "./data";

export type ServiceForm = { name: string; description: string; price: string; duration: string };

export const emptyServiceForm = (): ServiceForm => ({ name: "", description: "", price: "", duration: "60" });

export const serviceToForm = (service: Service): ServiceForm => ({
  name: service.name,
  description: service.description,
  price: String(service.price),
  duration: String(service.duration),
});

export function parseServiceForm(form: ServiceForm): { values?: ServiceValues; error?: string } {
  if (!form.name.trim()) return { error: "Informe o nome do serviço." };
  if (!form.description.trim()) return { error: "Informe a descrição do serviço." };
  const price = Number(form.price.replace(",", "."));
  if (!form.price.trim() || !Number.isFinite(price) || price < 0) return { error: "Informe um preço válido." };
  const duration = Number(form.duration);
  if (!form.duration.trim() || !Number.isInteger(duration) || duration <= 0) return { error: "Informe uma duração inteira maior que zero." };
  return { values: { name: form.name.trim(), description: form.description.trim(), price, duration } };
}
