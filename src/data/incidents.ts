// MOCK DATA: all connections, coordinates, addresses and schedules are illustrative.
import type { IncidentRecord } from './models';

export const incidentRecords: IncidentRecord[] = [
  {
    "id": "signal",
    "lineId": "r2-sud",
    "sectionIds": [
      "r2-prat-gava"
    ],
    "section": "El Prat de Llobregat — Gavà",
    "severity": "Alta",
    "type": "Avaria de senyalització",
    "delay": 25,
    "description": "Circulació amb retard en tots dos sentits al tram afectat."
  },
  {
    "id": "train",
    "lineId": "r2-sud",
    "sectionIds": [
      "r2-bellvitge-prat"
    ],
    "section": "Bellvitge — El Prat de Llobregat",
    "severity": "Alta",
    "type": "Tren aturat per avaria",
    "delay": 35,
    "description": "Un tren avariat provoca retards en tots dos sentits."
  },
  {
    "id": "bus",
    "lineId": "l95",
    "sectionIds": [
      "l95-gava"
    ],
    "section": "Gavà — Castelldefels",
    "severity": "Moderada",
    "type": "Retencions de trànsit",
    "delay": 20,
    "description": "Els autobusos acumulen retard al pas per Gavà."
  },
  {
    "id": "metro",
    "lineId": "l5",
    "sectionIds": [
      "l5-sants-diagonal"
    ],
    "section": "Sants Estació — Diagonal",
    "severity": "Moderada",
    "type": "Avaria tècnica",
    "delay": 15,
    "description": "La freqüència de pas s’ha reduït en tots dos sentits."
  },
  {
    "id": "l3",
    "lineId": "l3",
    "sectionIds": [
      "l3-sants-zona"
    ],
    "section": "Sants Estació — Zona Universitària",
    "severity": "Moderada",
    "type": "Circulació lenta",
    "delay": 12,
    "description": "Els trens circulen més lentament en aquest tram. El tram Sants — Diagonal no està afectat."
  },
  {
    "id": "s2-delay",
    "lineId": "s2",
    "sectionIds": [
      "s2-sabadell-santcugat"
    ],
    "section": "Sabadell — Sant Cugat",
    "severity": "Moderada",
    "type": "Retard de circulació",
    "delay": 18,
    "description": "La circulació de l’S2 acumula retard en aquest tram, en tots dos sentits."
  },
  {
    "id": "r4-delay",
    "lineId": "r4",
    "sectionIds": [
      "r4-montcada-barcelona"
    ],
    "section": "Montcada — Barcelona",
    "severity": "Alta",
    "type": "Avaria de senyalització",
    "delay": 25,
    "description": "Els trens de l’R4 circulen amb retard en el tram afectat."
  },
  {
    "id": "l2-delay",
    "lineId": "l2",
    "sectionIds": [
      "l2-badalona-sagrada"
    ],
    "section": "Badalona Pompeu Fabra — Passeig de Gràcia",
    "severity": "Moderada",
    "type": "Avaria tècnica",
    "delay": 16,
    "description": "Els trens de l’L2 circulen amb intervals més llargs en aquest tram."
  },
  {
    "id": "t1-delay",
    "lineId": "t1",
    "sectionIds": [
      "t1-francesc-zona"
    ],
    "section": "Francesc Macià — Zona Universitària",
    "severity": "Moderada",
    "type": "Circulació lenta",
    "delay": 12,
    "description": "La circulació del T1 acumula retard en direcció a Zona Universitària."
  }
];
