// MOCK DATA: all connections, coordinates, addresses and schedules are illustrative.
import type { Line, Stop } from './models';

export const transportLines: Line[] = [
  {
    "id": "r2-sud",
    "name": "R2 Sud",
    "modeId": "train",
    "operator": "Rodalies (demo)"
  },
  {
    "id": "l95",
    "name": "L95",
    "modeId": "bus",
    "operator": "Autobusos metropolitans (demo)"
  },
  {
    "id": "l3",
    "name": "L3",
    "modeId": "metro",
    "operator": "Metro Barcelona (demo)"
  },
  {
    "id": "l9-sud",
    "name": "L9 Sud",
    "modeId": "metro",
    "operator": "Metro Barcelona (demo)"
  },
  {
    "id": "l99",
    "name": "L99",
    "modeId": "bus",
    "operator": "Autobusos metropolitans (demo)"
  },
  {
    "id": "bus-a-mock",
    "name": "Bus A · mock",
    "modeId": "bus",
    "operator": "Autobusos metropolitans (demo)"
  },
  {
    "id": "bus-b-mock",
    "name": "Bus B · mock",
    "modeId": "bus",
    "operator": "Autobusos metropolitans (demo)"
  },
  {
    "id": "l5",
    "name": "L5",
    "modeId": "metro",
    "operator": "Metro Barcelona (demo)"
  },
  {
    "id": "bus-c-mock",
    "name": "Bus C · mock",
    "modeId": "bus",
    "operator": "Autobusos metropolitans (demo)"
  },
  {
    "id": "bus-d-mock",
    "name": "Bus D · mock",
    "modeId": "bus",
    "operator": "Autobusos metropolitans (demo)"
  },
  {
    "id": "bus-e-mock",
    "name": "Bus E · mock",
    "modeId": "bus",
    "operator": "Autobusos metropolitans (demo)"
  },
  {
    "id": "bus-f-mock",
    "name": "Bus F · mock",
    "modeId": "bus",
    "operator": "Autobusos metropolitans (demo)"
  },
  {
    "id": "s2",
    "name": "S2",
    "modeId": "fgc",
    "operator": "FGC (demo)"
  },
  {
    "id": "r4",
    "name": "R4",
    "modeId": "train",
    "operator": "Rodalies (demo)"
  },
  {
    "id": "bus-v1-mock",
    "name": "Bus V1 · mock",
    "modeId": "bus",
    "operator": "Autobusos metropolitans (demo)"
  },
  {
    "id": "l2",
    "name": "L2",
    "modeId": "metro",
    "operator": "Metro Barcelona (demo)"
  },
  {
    "id": "bus-m1-mock",
    "name": "Bus M1 · mock",
    "modeId": "bus",
    "operator": "Autobusos metropolitans (demo)"
  },
  {
    "id": "t1",
    "name": "T1",
    "modeId": "tram",
    "operator": "TRAM (demo)"
  },
  {
    "id": "bus-m2-mock",
    "name": "Bus M2 · mock",
    "modeId": "bus",
    "operator": "Autobusos metropolitans (demo)"
  }
];

export const stops: Stop[] = [
  {
    "id": "barcelona-sants",
    "name": "Barcelona Sants",
    "address": "Plaça dels Països Catalans, Barcelona",
    "coordinates": {
      "lat": 41.28,
      "lon": 2.02
    },
    "lineIds": [
      "r2-sud",
      "l3",
      "bus-a-mock",
      "l5",
      "l95"
    ],
    "accesses": {
      "r2-sud": {
        "station": "Barcelona Sants · Rodalies",
        "address": "Plaça dels Països Catalans, Barcelona",
        "entrance": "Entrada principal de Rodalies",
        "reference": "Vestíbul de Rodalies · andana 9 (simulada)"
      },
      "l3": {
        "station": "Sants Estació",
        "address": "Plaça dels Països Catalans, Barcelona",
        "entrance": "Entrada de metro de la plaça",
        "reference": "Vestíbul de metro · segueix el rètol de la línia indicada"
      },
      "bus-a-mock": {
        "station": "Sants · Plaça dels Països Catalans",
        "address": "Plaça dels Països Catalans, costat carrer de Tarragona, Barcelona",
        "entrance": "Marquesina al costat de la plaça",
        "reference": "Pal de parada amb el nom de la línia"
      },
      "l5": {
        "station": "Sants Estació",
        "address": "Plaça dels Països Catalans, Barcelona",
        "entrance": "Entrada de metro de la plaça",
        "reference": "Vestíbul de metro · segueix el rètol de la línia indicada"
      },
      "l95": {
        "station": "Barcelona Sants",
        "address": "Plaça dels Països Catalans, Barcelona",
        "entrance": "Accés principal (simulat)",
        "reference": "Rètol L95 · punt d’arribada simulat"
      }
    },
    "walkingAccess": {
      "station": "Barcelona Sants · Sortida de la plaça",
      "address": "Plaça dels Països Catalans, Barcelona",
      "entrance": "Sortida cap a la plaça",
      "reference": "Punt de trobada davant de l’entrada principal"
    }
  },
  {
    "id": "campus-del-baix-llobregat",
    "name": "Campus del Baix Llobregat",
    "address": "Entorn de Campus del Baix Llobregat · ubicació simulada",
    "coordinates": {
      "lat": 41.288000000000004,
      "lon": 2.026
    },
    "lineIds": [
      "bus-b-mock"
    ],
    "accesses": {
      "bus-b-mock": {
        "station": "Campus del Baix Llobregat",
        "address": "Entorn de Campus del Baix Llobregat · ubicació simulada",
        "entrance": "Accés principal (simulat)",
        "reference": "Rètol Bus B · mock · punt d’arribada simulat"
      }
    },
    "walkingAccess": {
      "station": "Campus del Baix Llobregat",
      "address": "Entorn de Campus del Baix Llobregat · ubicació simulada",
      "entrance": "Accés de la plaça",
      "reference": "Punt de trobada exterior (simulat)"
    }
  },
  {
    "id": "castelldefels",
    "name": "Castelldefels",
    "address": "Plaça de l’Estació, Castelldefels",
    "coordinates": {
      "lat": 41.296,
      "lon": 2.032
    },
    "lineIds": [
      "r2-sud",
      "l99",
      "l95",
      "bus-d-mock",
      "bus-e-mock"
    ],
    "accesses": {
      "r2-sud": {
        "station": "Castelldefels · Rodalies",
        "address": "Plaça de l’Estació, Castelldefels",
        "entrance": "Entrada de la plaça",
        "reference": "Vestíbul de Rodalies · andana 2 (simulada)"
      },
      "l95": {
        "station": "Castelldefels · Estació",
        "address": "Plaça de l’Estació, Castelldefels",
        "entrance": "Marquesina davant de l’estació",
        "reference": "Costat de la plaça · pal amb el nom de la línia"
      },
      "bus-d-mock": {
        "station": "Castelldefels · Estació",
        "address": "Plaça de l’Estació, Castelldefels",
        "entrance": "Marquesina davant de l’estació",
        "reference": "Costat de la plaça · pal amb el nom de la línia"
      },
      "bus-e-mock": {
        "station": "Castelldefels · Estació",
        "address": "Plaça de l’Estació, Castelldefels",
        "entrance": "Marquesina davant de l’estació",
        "reference": "Costat de la plaça · pal amb el nom de la línia"
      },
      "l99": {
        "station": "Castelldefels",
        "address": "Plaça de l’Estació, Castelldefels",
        "entrance": "Accés principal (simulat)",
        "reference": "Rètol L99 · punt d’arribada simulat"
      }
    },
    "walkingAccess": {
      "station": "Castelldefels · Sortida de l’estació",
      "address": "Plaça de l’Estació, Castelldefels",
      "entrance": "Sortida cap al campus",
      "reference": "Exterior de l’estació · costat de la plaça"
    }
  },
  {
    "id": "parada-l95-sants",
    "name": "Parada L95 · Sants",
    "address": "Plaça dels Països Catalans, costat carrer de Tarragona, Barcelona",
    "coordinates": {
      "lat": 41.304,
      "lon": 2.038
    },
    "lineIds": [
      "l95"
    ],
    "accesses": {
      "l95": {
        "station": "Sants · Plaça dels Països Catalans",
        "address": "Plaça dels Països Catalans, costat carrer de Tarragona, Barcelona",
        "entrance": "Marquesina al costat de la plaça",
        "reference": "Pal de parada amb el nom de la línia"
      }
    },
    "walkingAccess": {
      "station": "Parada L95 · Sants",
      "address": "Entorn de Parada L95 · Sants · ubicació simulada",
      "entrance": "Accés de la plaça",
      "reference": "Punt de trobada exterior (simulat)"
    }
  },
  {
    "id": "parada-l95-castelldefels",
    "name": "Parada L95 · Castelldefels",
    "address": "Passeig del Ferrocarril, costat plaça de l’Estació, Castelldefels",
    "coordinates": {
      "lat": 41.312,
      "lon": 2.044
    },
    "lineIds": [
      "l95"
    ],
    "accesses": {
      "l95": {
        "station": "Parada L95 · Castelldefels",
        "address": "Passeig del Ferrocarril, costat plaça de l’Estació, Castelldefels",
        "entrance": "Accés principal (simulat)",
        "reference": "Rètol L95 · punt d’arribada simulat"
      }
    },
    "walkingAccess": {
      "station": "Castelldefels · Parada L95",
      "address": "Passeig del Ferrocarril, costat plaça de l’Estació, Castelldefels",
      "entrance": "Vorera de la parada",
      "reference": "Pal L95 · punt de baixada simulat"
    }
  },
  {
    "id": "zona-universitaria",
    "name": "Zona Universitària",
    "address": "Avinguda Diagonal, costat avinguda del Doctor Marañón, Barcelona",
    "coordinates": {
      "lat": 41.32,
      "lon": 2.05
    },
    "lineIds": [
      "l3",
      "l9-sud",
      "t1",
      "bus-m2-mock"
    ],
    "accesses": {
      "l9-sud": {
        "station": "Zona Universitària · L9 Sud",
        "address": "Avinguda Diagonal, costat avinguda del Doctor Marañón, Barcelona",
        "entrance": "Enllaç interior des de l’L3",
        "reference": "Vestíbul inferior · accés senyalitzat L9 Sud"
      },
      "l3": {
        "station": "Zona Universitària",
        "address": "Avinguda Diagonal, costat avinguda del Doctor Marañón, Barcelona",
        "entrance": "Accés principal (simulat)",
        "reference": "Rètol L3 · punt d’arribada simulat"
      },
      "t1": {
        "station": "Zona Universitària",
        "address": "Avinguda Diagonal, costat avinguda del Doctor Marañón, Barcelona",
        "entrance": "Accés principal (simulat)",
        "reference": "Rètol T1 · punt d’arribada simulat"
      },
      "bus-m2-mock": {
        "station": "Zona Universitària",
        "address": "Avinguda Diagonal, costat avinguda del Doctor Marañón, Barcelona",
        "entrance": "Accés principal (simulat)",
        "reference": "Rètol Bus M2 · mock · punt d’arribada simulat"
      }
    },
    "walkingAccess": {
      "station": "Zona Universitària",
      "address": "Avinguda Diagonal, costat avinguda del Doctor Marañón, Barcelona",
      "entrance": "Accés de l’avinguda Diagonal",
      "reference": "Punt de sortida de l’estació (simulat)"
    }
  },
  {
    "id": "aeroport-t1",
    "name": "Aeroport T1",
    "address": "Zona d’autobusos de la Terminal T1, El Prat de Llobregat",
    "coordinates": {
      "lat": 41.328,
      "lon": 2.056
    },
    "lineIds": [
      "l9-sud",
      "l99"
    ],
    "accesses": {
      "l99": {
        "station": "Aeroport · Terminal T1 · Autobusos",
        "address": "Zona d’autobusos de la Terminal T1, El Prat de Llobregat",
        "entrance": "Sortida del metro cap a autobusos",
        "reference": "Terminal T1 · marquesina 3 (simulada)"
      },
      "l9-sud": {
        "station": "Aeroport T1",
        "address": "Zona d’autobusos de la Terminal T1, El Prat de Llobregat",
        "entrance": "Accés principal (simulat)",
        "reference": "Rètol L9 Sud · punt d’arribada simulat"
      }
    },
    "walkingAccess": {
      "station": "Aeroport T1",
      "address": "Entorn de Aeroport T1 · ubicació simulada",
      "entrance": "Accés de la plaça",
      "reference": "Punt de trobada exterior (simulat)"
    }
  },
  {
    "id": "gava-centre",
    "name": "Gavà · Centre",
    "address": "Rambla de Joaquim Vayreda, costat plaça de Jaume Balmes, Gavà",
    "coordinates": {
      "lat": 41.336,
      "lon": 2.062
    },
    "lineIds": [
      "bus-a-mock",
      "bus-b-mock"
    ],
    "accesses": {
      "bus-b-mock": {
        "station": "Gavà · Centre · Bus B",
        "address": "Rambla de Joaquim Vayreda, costat plaça de Jaume Balmes, Gavà",
        "entrance": "Marquesina de la rambla",
        "reference": "Parada B2 (simulada) · costat de la plaça"
      },
      "bus-a-mock": {
        "station": "Gavà · Centre",
        "address": "Rambla de Joaquim Vayreda, costat plaça de Jaume Balmes, Gavà",
        "entrance": "Accés principal (simulat)",
        "reference": "Rètol Bus A · mock · punt d’arribada simulat"
      }
    },
    "walkingAccess": {
      "station": "Gavà · Centre",
      "address": "Entorn de Gavà · Centre · ubicació simulada",
      "entrance": "Accés de la plaça",
      "reference": "Punt de trobada exterior (simulat)"
    }
  },
  {
    "id": "diagonal",
    "name": "Diagonal",
    "address": "Entorn de Diagonal · ubicació simulada",
    "coordinates": {
      "lat": 41.344,
      "lon": 2.068
    },
    "lineIds": [
      "l5",
      "l3",
      "bus-c-mock",
      "bus-d-mock",
      "bus-f-mock"
    ],
    "accesses": {
      "l5": {
        "station": "Diagonal",
        "address": "Entorn de Diagonal · ubicació simulada",
        "entrance": "Accés principal (simulat)",
        "reference": "Rètol L5 · punt d’arribada simulat"
      },
      "l3": {
        "station": "Diagonal",
        "address": "Entorn de Diagonal · ubicació simulada",
        "entrance": "Accés principal (simulat)",
        "reference": "Rètol L3 · punt d’arribada simulat"
      },
      "bus-c-mock": {
        "station": "Diagonal",
        "address": "Entorn de Diagonal · ubicació simulada",
        "entrance": "Accés principal (simulat)",
        "reference": "Rètol Bus C · mock · punt d’arribada simulat"
      },
      "bus-d-mock": {
        "station": "Diagonal",
        "address": "Entorn de Diagonal · ubicació simulada",
        "entrance": "Accés principal (simulat)",
        "reference": "Rètol Bus D · mock · punt d’arribada simulat"
      },
      "bus-f-mock": {
        "station": "Diagonal",
        "address": "Entorn de Diagonal · ubicació simulada",
        "entrance": "Accés principal (simulat)",
        "reference": "Rètol Bus F · mock · punt d’arribada simulat"
      }
    },
    "walkingAccess": {
      "station": "Diagonal",
      "address": "Entorn de Diagonal · ubicació simulada",
      "entrance": "Accés de la plaça",
      "reference": "Punt de trobada exterior (simulat)"
    }
  },
  {
    "id": "parada-sants-bus-c",
    "name": "Parada Sants · Bus C",
    "address": "Plaça dels Països Catalans, costat carrer de Tarragona, Barcelona",
    "coordinates": {
      "lat": 41.352000000000004,
      "lon": 2.074
    },
    "lineIds": [
      "bus-c-mock"
    ],
    "accesses": {
      "bus-c-mock": {
        "station": "Sants · Plaça dels Països Catalans",
        "address": "Plaça dels Països Catalans, costat carrer de Tarragona, Barcelona",
        "entrance": "Marquesina al costat de la plaça",
        "reference": "Pal de parada amb el nom de la línia"
      }
    },
    "walkingAccess": {
      "station": "Parada Sants · Bus C",
      "address": "Entorn de Parada Sants · Bus C · ubicació simulada",
      "entrance": "Accés de la plaça",
      "reference": "Punt de trobada exterior (simulat)"
    }
  },
  {
    "id": "placa-d-espanya",
    "name": "Plaça d’Espanya",
    "address": "Avinguda de la Reina Maria Cristina, Barcelona",
    "coordinates": {
      "lat": 41.36,
      "lon": 2.08
    },
    "lineIds": [
      "bus-e-mock",
      "bus-f-mock"
    ],
    "accesses": {
      "bus-f-mock": {
        "station": "Plaça d’Espanya · Bus F",
        "address": "Avinguda de la Reina Maria Cristina, Barcelona",
        "entrance": "Marquesina al costat de la plaça",
        "reference": "Parada F1 (simulada) · costat de les torres"
      },
      "bus-e-mock": {
        "station": "Plaça d’Espanya",
        "address": "Avinguda de la Reina Maria Cristina, Barcelona",
        "entrance": "Accés principal (simulat)",
        "reference": "Rètol Bus E · mock · punt d’arribada simulat"
      }
    },
    "walkingAccess": {
      "station": "Plaça d’Espanya",
      "address": "Entorn de Plaça d’Espanya · ubicació simulada",
      "entrance": "Accés de la plaça",
      "reference": "Punt de trobada exterior (simulat)"
    }
  },
  {
    "id": "sabadell-placa-major",
    "name": "Sabadell Plaça Major",
    "address": "Plaça Major, Sabadell",
    "coordinates": {
      "lat": 41.368,
      "lon": 2.086
    },
    "lineIds": [
      "s2",
      "bus-v1-mock"
    ],
    "accesses": {
      "s2": {
        "station": "Sabadell Plaça Major",
        "address": "Plaça Major, Sabadell",
        "entrance": "Entrada de FGC de la plaça",
        "reference": "Vestíbul S2 · andana cap a Barcelona (simulada)"
      },
      "bus-v1-mock": {
        "station": "Sabadell Plaça Major",
        "address": "Plaça Major, Sabadell",
        "entrance": "Marquesina exterior de la plaça",
        "reference": "Pal amb el rètol Bus V1 · mock (simulat)"
      }
    },
    "walkingAccess": {
      "station": "Sabadell Plaça Major",
      "address": "Plaça Major, Sabadell",
      "entrance": "Entrada de FGC de la plaça",
      "reference": "Vestíbul S2 · andana cap a Barcelona (simulada)"
    }
  },
  {
    "id": "barcelona-placa-de-catalunya",
    "name": "Barcelona · Plaça de Catalunya",
    "address": "Plaça de Catalunya, Barcelona",
    "coordinates": {
      "lat": 41.376,
      "lon": 2.092
    },
    "lineIds": [
      "s2",
      "r4",
      "bus-v1-mock"
    ],
    "accesses": {
      "s2": {
        "station": "Barcelona · Plaça de Catalunya",
        "address": "Plaça de Catalunya, Barcelona",
        "entrance": "Accés principal (simulat)",
        "reference": "Rètol S2 · punt d’arribada simulat"
      },
      "r4": {
        "station": "Barcelona · Plaça de Catalunya",
        "address": "Plaça de Catalunya, Barcelona",
        "entrance": "Accés principal (simulat)",
        "reference": "Rètol R4 · punt d’arribada simulat"
      },
      "bus-v1-mock": {
        "station": "Barcelona · Plaça de Catalunya",
        "address": "Plaça de Catalunya, Barcelona",
        "entrance": "Accés principal (simulat)",
        "reference": "Rètol Bus V1 · mock · punt d’arribada simulat"
      }
    },
    "walkingAccess": {
      "station": "Barcelona · Plaça de Catalunya",
      "address": "Plaça de Catalunya, Barcelona",
      "entrance": "Sortida cap al centre de la plaça",
      "reference": "Punt de trobada davant de la sortida (simulat)"
    }
  },
  {
    "id": "sabadell-centre",
    "name": "Sabadell Centre",
    "address": "Plaça d’Antoni Llonch, Sabadell",
    "coordinates": {
      "lat": 41.384,
      "lon": 2.098
    },
    "lineIds": [
      "r4"
    ],
    "accesses": {
      "r4": {
        "station": "Sabadell Centre",
        "address": "Plaça d’Antoni Llonch, Sabadell",
        "entrance": "Entrada de Rodalies de la plaça",
        "reference": "Vestíbul R4 · andana cap a Barcelona (simulada)"
      }
    },
    "walkingAccess": {
      "station": "Sabadell Centre",
      "address": "Plaça d’Antoni Llonch, Sabadell",
      "entrance": "Entrada de Rodalies de la plaça",
      "reference": "Vestíbul R4 · andana cap a Barcelona (simulada)"
    }
  },
  {
    "id": "badalona-pompeu-fabra",
    "name": "Badalona Pompeu Fabra",
    "address": "Plaça de Pompeu Fabra, Badalona",
    "coordinates": {
      "lat": 41.392,
      "lon": 2.104
    },
    "lineIds": [
      "l2",
      "bus-m1-mock",
      "bus-m2-mock"
    ],
    "accesses": {
      "l2": {
        "station": "Badalona Pompeu Fabra",
        "address": "Plaça de Pompeu Fabra, Badalona",
        "entrance": "Entrada de la plaça",
        "reference": "Vestíbul L2 · sentit Barcelona (simulat)"
      },
      "bus-m1-mock": {
        "station": "Badalona Pompeu Fabra",
        "address": "Plaça de Pompeu Fabra, Badalona",
        "entrance": "Marquesina exterior de la plaça",
        "reference": "Pal amb el rètol Bus M1 · mock (simulat)"
      },
      "bus-m2-mock": {
        "station": "Badalona Pompeu Fabra",
        "address": "Plaça de Pompeu Fabra, Badalona",
        "entrance": "Marquesina exterior de la plaça",
        "reference": "Pal amb el rètol Bus M2 · mock (simulat)"
      }
    },
    "walkingAccess": {
      "station": "Badalona Pompeu Fabra",
      "address": "Plaça de Pompeu Fabra, Badalona",
      "entrance": "Entrada de la plaça",
      "reference": "Vestíbul L2 · sentit Barcelona (simulat)"
    }
  },
  {
    "id": "passeig-de-gracia",
    "name": "Passeig de Gràcia",
    "address": "Passeig de Gràcia, costat Gran Via, Barcelona",
    "coordinates": {
      "lat": 41.4,
      "lon": 2.11
    },
    "lineIds": [
      "l2",
      "l3"
    ],
    "accesses": {
      "l3": {
        "station": "Passeig de Gràcia",
        "address": "Passeig de Gràcia, costat Gran Via, Barcelona",
        "entrance": "Enllaç interior L2–L3",
        "reference": "Vestíbul de connexió (simulat)"
      },
      "l2": {
        "station": "Passeig de Gràcia",
        "address": "Passeig de Gràcia, costat Gran Via, Barcelona",
        "entrance": "Accés principal (simulat)",
        "reference": "Rètol L2 · punt d’arribada simulat"
      }
    },
    "walkingAccess": {
      "station": "Passeig de Gràcia",
      "address": "Passeig de Gràcia, costat Gran Via, Barcelona",
      "entrance": "Enllaç interior L2–L3",
      "reference": "Vestíbul de connexió (simulat)"
    }
  },
  {
    "id": "francesc-macia",
    "name": "Francesc Macià",
    "address": "Plaça de Francesc Macià, avinguda Diagonal, Barcelona",
    "coordinates": {
      "lat": 41.408,
      "lon": 2.116
    },
    "lineIds": [
      "bus-m1-mock",
      "t1"
    ],
    "accesses": {
      "t1": {
        "station": "Francesc Macià",
        "address": "Plaça de Francesc Macià, avinguda Diagonal, Barcelona",
        "entrance": "Pas de vianants cap a la plataforma central",
        "reference": "Parada de Tram · plataforma sentit Zona Universitària (simulada)"
      },
      "bus-m1-mock": {
        "station": "Francesc Macià",
        "address": "Plaça de Francesc Macià, avinguda Diagonal, Barcelona",
        "entrance": "Accés principal (simulat)",
        "reference": "Rètol Bus M1 · mock · punt d’arribada simulat"
      }
    },
    "walkingAccess": {
      "station": "Francesc Macià",
      "address": "Plaça de Francesc Macià, avinguda Diagonal, Barcelona",
      "entrance": "Pas de vianants cap a la plataforma central",
      "reference": "Parada de Tram · plataforma sentit Zona Universitària (simulada)"
    }
  }
];
