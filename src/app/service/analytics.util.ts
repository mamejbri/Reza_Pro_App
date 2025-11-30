import { AnalyticsPayload, CollabRow, PrestRow, TopClients } from "../model/analytics.models";

/* ---------------------------
   1) KPIs for Overview
--------------------------- */
export function mapKpis(pl: AnalyticsPayload) {
  const t = pl.totalRdv;
  return {
    totalRDV: t.total,
    onlineRate: t.total === 0 ? 0 : (t.enligne / t.total) * 100,
    avgRating: pl.avgNote?.average ?? 0,
    revenue: pl.caTotal?.totalCA ?? 0
  };
}

/* ---------------------------
   2) Channel doughnut
--------------------------- */
export function mapChannel(pl: AnalyticsPayload) {
  return {
    ONLINE: { count: pl.totalRdv.enligne },
    DIRECT: { count: pl.totalRdv.direct }
  };
}

/* ---------------------------
   3) Prestations table
--------------------------- */
export function mapPrestTable(pl: AnalyticsPayload): PrestRow[] {
  return (pl.sourceByPrest || []).map(p => {
    const tot = p.enligne + p.direct;
    return {
      prestationName: p.prestationName,
      total: tot,
      pctOnline: tot === 0 ? 0 : (p.enligne / tot) * 100,
      pctDirect: tot === 0 ? 0 : (p.direct / tot) * 100
    };
  });
}

/* ---------------------------
   4) Collaborateurs merged table
--------------------------- */
export function mapCollabTable(pl: AnalyticsPayload): CollabRow[] {
  const byPrest = pl.prestByCollab || [];
  const byCa = pl.caByCollab || [];
  const byHours = pl.hoursByCollab || [];

  const keys = new Set<string>();
  byPrest.forEach(c => keys.add(`${c.Nom}|${c.Prenom}`));
  byCa.forEach(c => keys.add(`${c.Nom}|${c.Prenom}`));
  byHours.forEach(c => keys.add(`${c.Nom}|${c.Prenom}`));

  const merged: CollabRow[] = [];

  keys.forEach(k => {
    const [Nom, Prenom] = k.split("|");

    const p = byPrest.find(x => x.Nom === Nom && x.Prenom === Prenom);
    const ca = byCa.find(x => x.Nom === Nom && x.Prenom === Prenom);
    const h = byHours.find(x => x.Nom === Nom && x.Prenom === Prenom);

    merged.push({
      collaborateurName: `${Prenom} ${Nom}`,
      total: p?.prestationsCount ?? 0,
      revenue: ca?.totalCA ?? 0,
      hours: Math.round(((h?.totalMinutes ?? 0) / 60) * 10) / 10
    });
  });

  return merged;
}

/* ---------------------------
   5) Top Clients
--------------------------- */
export function mapTopClients(pl: AnalyticsPayload): TopClients {
  return {
    bySpend: (pl.topClientsCa || []).map(c => ({
      clientName: `${c.Prenom} ${c.Nom}`,
      totalCA: c.totalCA
    })),
    byFreq: (pl.topClientsFreq || []).map(c => ({
      clientName: `${c.Prenom} ${c.Nom}`,
      nbRDV: c.reservationsCount
    }))
  };
}
