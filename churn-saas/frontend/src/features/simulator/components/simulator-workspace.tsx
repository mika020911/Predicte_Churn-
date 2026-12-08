"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/features/auth/context/auth-context";
import { canWrite } from "@/features/auth/permissions";
import { getCustomer, getCustomers } from "@/features/customers/api/customers-api";
import { ScoreSimulator } from "@/features/customers/components/score-simulator";
import { formatScore, zoneLabel, zoneTone } from "@/features/customers/risk";
import type {
  Customer,
  CustomerDetail,
} from "@/features/customers/types";
import { Alert, Badge, Card, Input, Label, PageHeader, Skeleton, cn } from "@/shared/ui";

/** Sélecteur de client : recherche par nom, e-mail ou identifiant. */
function CustomerPicker({
  selectedId,
  onSelect,
}: {
  selectedId: number | null;
  onSelect: (id: number) => void;
}) {
  const { token } = useAuth();
  const [search, setSearch] = useState("");
  const [items, setItems] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    setLoading(true);
    const timer = setTimeout(() => {
      getCustomers(token, { search, page_size: 8 })
        .then((response) => {
          if (!cancelled) {
            setItems(response.items);
            setError(null);
          }
        })
        .catch((err) => {
          if (!cancelled) {
            setError(
              err instanceof Error
                ? err.message
                : "Impossible de charger les clients.",
            );
          }
        })
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
    }, 250);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [token, search]);

  return (
    <Card className="lg:sticky lg:top-24">
      <Label htmlFor="simulator-search">Choisir un client</Label>
      <Input
        id="simulator-search"
        type="search"
        placeholder="Nom, e-mail ou identifiant"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        className="mt-2"
      />

      {error ? (
        <Alert tone="danger" className="mt-4">
          {error}
        </Alert>
      ) : null}

      <ul className="mt-4 space-y-1.5" aria-busy={loading}>
        {loading && items.length === 0
          ? Array.from({ length: 4 }).map((_, index) => (
              <li key={index}>
                <Skeleton className="h-14 w-full" />
              </li>
            ))
          : items.map((customer) => {
              const active = customer.customer_id === selectedId;
              return (
                <li key={customer.customer_id}>
                  <button
                    type="button"
                    onClick={() => onSelect(customer.customer_id)}
                    aria-pressed={active}
                    className={cn(
                      "flex w-full items-center justify-between gap-3 rounded-xl border px-3 py-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-700",
                      active
                        ? "border-brand-300 bg-brand-50"
                        : "border-transparent hover:border-line hover:bg-cream",
                    )}
                  >
                    <span className="min-w-0">
                      <span className="block truncate font-medium text-ink">
                        {customer.name ?? customer.external_id}
                      </span>
                      <span className="block truncate text-xs text-ink-soft">
                        {customer.external_id}
                      </span>
                    </span>
                    <Badge tone={zoneTone(customer.risk_level)} dot>
                      {formatScore(customer.score)}
                    </Badge>
                  </button>
                </li>
              );
            })}
        {!loading && !error && items.length === 0 ? (
          <li className="px-1 py-3 text-sm text-ink-soft">
            Aucun client ne correspond à cette recherche.
          </li>
        ) : null}
      </ul>
    </Card>
  );
}

export function SimulatorWorkspace() {
  const { token, user } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const rawId = Number(searchParams.get("customer"));
  const selectedId = Number.isInteger(rawId) && rawId > 0 ? rawId : null;

  const [customer, setCustomer] = useState<CustomerDetail | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token || selectedId === null) {
      setCustomer(null);
      return;
    }
    let cancelled = false;
    setLoading(true);
    setError(null);
    getCustomer(token, selectedId)
      .then((detail) => {
        if (!cancelled) setCustomer(detail);
      })
      .catch((err) => {
        if (!cancelled) {
          setCustomer(null);
          setError(
            err instanceof Error
              ? err.message
              : "Impossible de charger ce client.",
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [token, selectedId]);

  function selectCustomer(id: number) {
    router.replace(`${pathname}?customer=${id}`, { scroll: false });
  }

  if (user && !canWrite(user.role)) {
    return (
      <div className="space-y-6">
        <PageHeader eyebrow="Outils" title="Simulateur" />
        <Alert tone="warning">
          Le simulateur est réservé aux administrateurs et aux analystes.
        </Alert>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Outils"
        title="Simulateur de scénarios"
        description="Choisissez un client, modifiez ses données et voyez immédiatement comment son score de risque évoluerait."
      />

      <div className="grid gap-6 lg:grid-cols-[320px_minmax(0,1fr)]">
        {/* Sur mobile, le simulateur passe avant la liste une fois un client choisi. */}
        <div className={selectedId !== null ? "order-last lg:order-none" : undefined}>
          <CustomerPicker selectedId={selectedId} onSelect={selectCustomer} />
        </div>

        <div className="min-w-0 space-y-6">
          {error ? <Alert tone="danger">{error}</Alert> : null}

          {selectedId === null ? (
            <Card className="flex min-h-[280px] flex-col items-center justify-center text-center">
              <p className="font-display text-xl font-semibold text-ink">
                Aucun client sélectionné
              </p>
              <p className="mt-2 max-w-sm text-ink-soft">
                Sélectionnez un client dans la liste pour lancer une
                simulation à partir de sa dernière observation.
              </p>
            </Card>
          ) : loading || !customer ? (
            error ? null : <Skeleton className="h-[420px] w-full" />
          ) : (
            <>
              <Card className="flex flex-wrap items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="truncate font-display text-xl font-semibold text-ink">
                    {customer.name ?? customer.external_id}
                  </p>
                  <p className="text-sm text-ink-soft">
                    {customer.external_id} · score actuel{" "}
                    <span className="font-semibold text-ink">
                      {formatScore(customer.score)}
                    </span>
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <Badge tone={zoneTone(customer.risk_level)} dot>
                    {zoneLabel(customer.risk_level)}
                  </Badge>
                  <Link
                    href={`/dashboard/customers/${customer.customer_id}`}
                    className="text-sm font-semibold text-brand-700 hover:text-brand-800"
                  >
                    Voir la fiche
                  </Link>
                </div>
              </Card>
              <ScoreSimulator
                key={customer.customer_id}
                customerId={customer.customer_id}
                observation={customer.observation}
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
