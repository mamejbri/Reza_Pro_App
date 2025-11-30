export interface AnalyticsPayload {
  totalRdv: {
    total: number;
    enligne: number;
    direct: number;
  };

  avgNote: { average: number };
  caTotal: { totalCA: number };
  prestationsCompleted: { totalCompleted: number };

  sourceByPrest: Array<{
    prestationName: string;
    enligne: number;
    direct: number;
  }>;

  prestByCollab: Array<{
    Nom: string;
    Prenom: string;
    prestationsCount: number;
  }>;

  caByCollab: Array<{
    Nom: string;
    Prenom: string;
    totalCA: number;
  }>;

  hoursByCollab: Array<{
    Nom: string;
    Prenom: string;
    totalMinutes: number;
  }>;

  topClientsCa: Array<{
    Nom: string;
    Prenom: string;
    totalCA: number;
  }>;

  topClientsFreq: Array<{
    Nom: string;
    Prenom: string;
    reservationsCount: number;
  }>;
}

export interface CollabRow {
  collaborateurName: string;
  total: number;
  revenue: number;
  hours: number;
}

export interface PrestRow {
  prestationName: string;
  pctOnline: number;
  pctDirect: number;
  total: number;
}

export interface TopClientSpend {
  clientName: string;
  totalCA: number;
}

export interface TopClientFreq {
  clientName: string;
  nbRDV: number;
}

export interface TopClients {
  bySpend: TopClientSpend[];
  byFreq: TopClientFreq[];
}
