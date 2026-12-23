import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { brl, fmtDuration, type Service } from "@/lib/booking/data";
import { emptyServiceForm, parseServiceForm, serviceToForm, type ServiceForm } from "@/lib/booking/service-form";
import { useBooking } from "@/lib/booking/store";
import { createFileRoute } from "@tanstack/react-router";
import { Clock3, Pencil, Plus } from "lucide-react";
import { useState } from "react";

export const Route = createFileRoute("/admin/servicos")({
  head: () => ({ meta: [
    { title: "Serviços e preços — Ateliê Lume" },
    { name: "description", content: "Gerencie os serviços, preços e durações oferecidos pelo Ateliê Lume." },
    { property: "og:title", content: "Serviços e preços — Ateliê Lume" },
    { property: "og:description", content: "Gerencie os serviços, preços e durações oferecidos pelo Ateliê Lume." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Servicos,
});

function ServiceFields({ form, setForm, prefix }: { form: ServiceForm; setForm: (form: ServiceForm) => void; prefix: string }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <label htmlFor={`${prefix}-name`} className="mb-1.5 block text-sm font-medium">Nome do serviço</label>
        <input id={`${prefix}-name`} className="field" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
      </div>
      <div className="sm:col-span-2">
        <label htmlFor={`${prefix}-description`} className="mb-1.5 block text-sm font-medium">Descrição</label>
        <textarea id={`${prefix}-description`} rows={2} className="field py-2" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
      </div>
      <div>
        <label htmlFor={`${prefix}-price`} className="mb-1.5 block text-sm font-medium">Preço (R$)</label>
        <input id={`${prefix}-price`} type="number" min="0" step="0.01" inputMode="decimal" className="field" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
      </div>
      <div>
        <label htmlFor={`${prefix}-duration`} className="mb-1.5 block text-sm font-medium">Duração (minutos)</label>
        <input id={`${prefix}-duration`} type="number" min="1" step="1" inputMode="numeric" className="field" value={form.duration} onChange={(e) => setForm({ ...form, duration: e.target.value })} />
      </div>
    </div>
  );
}

function Servicos() {
  const { services, addService, updateService, setServiceActive } = useBooking();
  const [adding, setAdding] = useState(false);
  const [newForm, setNewForm] = useState<ServiceForm>(emptyServiceForm);
  const [newError, setNewError] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<ServiceForm>(emptyServiceForm);
  const [editError, setEditError] = useState("");
  const [toDeactivate, setToDeactivate] = useState<Service | null>(null);
  const [feedback, setFeedback] = useState("");

  const saveNew = () => {
    const parsed = parseServiceForm(newForm);
    if (!parsed.values) { setNewError(parsed.error ?? "Revise os campos."); return; }
    addService(parsed.values);
    setNewForm(emptyServiceForm());
    setNewError("");
    setAdding(false);
    setFeedback("Serviço adicionado e disponível para agendamentos.");
  };

  const startEdit = (service: Service) => {
    setEditingId(service.id);
    setEditForm(serviceToForm(service));
    setEditError("");
    setFeedback("");
  };

  const saveEdit = () => {
    if (!editingId) return;
    const parsed = parseServiceForm(editForm);
    if (!parsed.values) { setEditError(parsed.error ?? "Revise os campos."); return; }
    updateService(editingId, parsed.values);
    setEditingId(null);
    setEditError("");
    setFeedback("Alterações salvas. O catálogo público já foi atualizado.");
  };

  return (
    <div className="mx-auto max-w-4xl">
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-3xl">Serviços e preços</h1>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">Gerencie o catálogo oferecido às clientes. Serviços inativos não aparecem em novos agendamentos.</p>
        </div>
        <Button variant="plain" size="auto" type="button" className="btn btn-primary" onClick={() => { setAdding(true); setFeedback(""); }} disabled={adding}><Plus className="size-4" /> Adicionar serviço</Button>
      </div>

      {feedback && <p role="status" className="mt-5 rounded-lg bg-sage p-3 text-sm text-sage-foreground">✓ {feedback}</p>}

      {adding && (
        <section className="card mt-6 border-primary/40 p-5" aria-labelledby="new-service-title">
          <h2 id="new-service-title" className="text-2xl">Novo serviço</h2>
          <div className="mt-4"><ServiceFields form={newForm} setForm={setNewForm} prefix="new-service" /></div>
          {newError && <p role="alert" className="mt-3 text-sm text-destructive">{newError}</p>}
          <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button variant="plain" size="auto" type="button" className="btn btn-outline" onClick={() => { setAdding(false); setNewError(""); }}>Cancelar</Button>
            <Button variant="plain" size="auto" type="button" className="btn btn-primary" onClick={saveNew}>Salvar serviço</Button>
          </div>
        </section>
      )}

      <div className="mt-6 space-y-4">
        {services.map((service) => (
          <article key={service.id} className={`card p-5 ${service.active ? "" : "bg-muted/50"}`}>
            {editingId === service.id ? (
              <div>
                <h2 className="text-2xl">Editar serviço</h2>
                <div className="mt-4"><ServiceFields form={editForm} setForm={setEditForm} prefix={`edit-${service.id}`} /></div>
                {editError && <p role="alert" className="mt-3 text-sm text-destructive">{editError}</p>}
                <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                  <Button variant="plain" size="auto" type="button" className="btn btn-outline" onClick={() => { setEditingId(null); setEditError(""); }}>Cancelar</Button>
                  <Button variant="plain" size="auto" type="button" className="btn btn-primary" onClick={saveEdit}>Salvar alterações</Button>
                </div>
              </div>
            ) : (
              <>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="text-2xl">{service.name}</h2>
                    <p className="mt-1 text-sm text-muted-foreground">{service.description}</p>
                  </div>
                  <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${service.active ? "bg-sage text-sage-foreground" : "bg-muted text-muted-foreground"}`}>{service.active ? "● Ativo" : "○ Inativo"}</span>
                </div>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t pt-4">
                  <p className="flex flex-wrap items-center gap-3 text-sm"><span className="font-medium">{brl(service.price)}</span><span className="flex items-center gap-1.5 text-muted-foreground"><Clock3 className="size-4" /> {fmtDuration(service.duration)}</span></p>
                  <div className="flex flex-wrap gap-2">
                    <Button variant="plain" size="auto" type="button" className="btn btn-ghost min-h-10 px-3 text-sm" onClick={() => startEdit(service)}><Pencil className="size-4" /> Editar</Button>
                    <Button variant="plain" size="auto" type="button" className={`btn min-h-10 px-4 text-sm ${service.active ? "btn-outline" : "btn-primary"}`} onClick={() => {
                      if (service.active) setToDeactivate(service);
                      else { setServiceActive(service.id, true); setFeedback(`${service.name} está ativo novamente.`); }
                    }}>{service.active ? "Desativar" : "Ativar"}</Button>
                  </div>
                </div>
              </>
            )}
          </article>
        ))}
      </div>

      <p className="mt-6 text-sm text-muted-foreground">Para preservar o histórico, os serviços não são excluídos. Desative aqueles que não deseja mais oferecer.</p>
      <ConfirmDialog
        open={!!toDeactivate}
        title="Desativar serviço?"
        text={`${toDeactivate?.name ?? "Este serviço"} deixará de aparecer no catálogo e em novos agendamentos. Os agendamentos existentes serão preservados.`}
        confirmLabel="Sim, desativar"
        onConfirm={() => {
          if (toDeactivate) {
            setServiceActive(toDeactivate.id, false);
            setFeedback(`${toDeactivate.name} foi desativado.`);
          }
        }}
        onClose={() => setToDeactivate(null)}
      />
    </div>
  );
}
