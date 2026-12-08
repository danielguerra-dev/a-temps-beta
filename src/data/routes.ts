// MOCK DATA: all connections, coordinates, addresses and schedules are illustrative.
import type { RouteRecord } from './models';

export const routeRecords: RouteRecord[] = [
  {
    "id": "sants-campus-train",
    "title": "Amb Rodalies",
    "originId": "barcelona-sants",
    "destinationId": "campus-del-baix-llobregat",
    "departureMinutes": 485,
    "targetArrivalMinutes": 540,
    "legs": [
      {
        "fromId": "barcelona-sants",
        "toId": "castelldefels",
        "lineId": "r2-sud",
        "minutes": 22,
        "wait": 3,
        "transfer": 0,
        "sectionIds": [
          "r2-prat-gava",
          "r2-bellvitge-prat"
        ],
        "initialAccessMinutes": 4,
        "walkingMeters": 240
      },
      {
        "fromId": "castelldefels",
        "toId": "campus-del-baix-llobregat",
        "lineId": null,
        "minutes": 15,
        "wait": 0,
        "transfer": 0,
        "sectionIds": [],
        "initialAccessMinutes": 0,
        "walkingMeters": 900
      }
    ]
  },
  {
    "id": "sants-campus-bus",
    "title": "Amb autobús directe",
    "originId": "barcelona-sants",
    "destinationId": "campus-del-baix-llobregat",
    "departureMinutes": 485,
    "targetArrivalMinutes": 540,
    "legs": [
      {
        "fromId": "barcelona-sants",
        "toId": "parada-l95-sants",
        "lineId": null,
        "minutes": 5,
        "wait": 0,
        "transfer": 0,
        "sectionIds": [],
        "initialAccessMinutes": 0,
        "walkingMeters": 300
      },
      {
        "fromId": "parada-l95-sants",
        "toId": "parada-l95-castelldefels",
        "lineId": "l95",
        "minutes": 32,
        "wait": 5,
        "transfer": 0,
        "sectionIds": [
          "l95-gava"
        ],
        "initialAccessMinutes": 0,
        "walkingMeters": 300
      },
      {
        "fromId": "parada-l95-castelldefels",
        "toId": "campus-del-baix-llobregat",
        "lineId": null,
        "minutes": 8,
        "wait": 0,
        "transfer": 0,
        "sectionIds": [],
        "initialAccessMinutes": 0,
        "walkingMeters": 480
      }
    ]
  },
  {
    "id": "sants-campus-metro",
    "title": "Amb metro i autobús",
    "originId": "barcelona-sants",
    "destinationId": "campus-del-baix-llobregat",
    "departureMinutes": 485,
    "targetArrivalMinutes": 540,
    "legs": [
      {
        "fromId": "barcelona-sants",
        "toId": "zona-universitaria",
        "lineId": "l3",
        "minutes": 12,
        "wait": 2,
        "transfer": 0,
        "sectionIds": [
          "l3-sants-zona"
        ],
        "initialAccessMinutes": 4,
        "walkingMeters": 240
      },
      {
        "fromId": "zona-universitaria",
        "toId": "aeroport-t1",
        "lineId": "l9-sud",
        "minutes": 18,
        "wait": 3,
        "transfer": 4,
        "sectionIds": [],
        "initialAccessMinutes": 0,
        "walkingMeters": 240
      },
      {
        "fromId": "aeroport-t1",
        "toId": "castelldefels",
        "lineId": "l99",
        "minutes": 14,
        "wait": 3,
        "transfer": 3,
        "sectionIds": [],
        "initialAccessMinutes": 0,
        "walkingMeters": 180
      },
      {
        "fromId": "castelldefels",
        "toId": "campus-del-baix-llobregat",
        "lineId": null,
        "minutes": 6,
        "wait": 0,
        "transfer": 0,
        "sectionIds": [],
        "initialAccessMinutes": 0,
        "walkingMeters": 360
      }
    ]
  },
  {
    "id": "sants-campus-demo",
    "title": "Amb dos autobusos",
    "originId": "barcelona-sants",
    "destinationId": "campus-del-baix-llobregat",
    "departureMinutes": 485,
    "targetArrivalMinutes": 540,
    "legs": [
      {
        "fromId": "barcelona-sants",
        "toId": "gava-centre",
        "lineId": "bus-a-mock",
        "minutes": 30,
        "wait": 4,
        "transfer": 0,
        "sectionIds": [],
        "initialAccessMinutes": 4,
        "walkingMeters": 240
      },
      {
        "fromId": "gava-centre",
        "toId": "campus-del-baix-llobregat",
        "lineId": "bus-b-mock",
        "minutes": 18,
        "wait": 5,
        "transfer": 3,
        "sectionIds": [],
        "initialAccessMinutes": 0,
        "walkingMeters": 180
      }
    ]
  },
  {
    "id": "sants-diagonal-metro",
    "title": "Amb metro directe",
    "originId": "barcelona-sants",
    "destinationId": "diagonal",
    "departureMinutes": 485,
    "targetArrivalMinutes": 540,
    "legs": [
      {
        "fromId": "barcelona-sants",
        "toId": "diagonal",
        "lineId": "l5",
        "minutes": 10,
        "wait": 3,
        "transfer": 0,
        "sectionIds": [
          "l5-sants-diagonal"
        ],
        "initialAccessMinutes": 4,
        "walkingMeters": 240
      }
    ]
  },
  {
    "id": "sants-diagonal-l3",
    "title": "Amb l’L3",
    "originId": "barcelona-sants",
    "destinationId": "diagonal",
    "departureMinutes": 485,
    "targetArrivalMinutes": 540,
    "legs": [
      {
        "fromId": "barcelona-sants",
        "toId": "diagonal",
        "lineId": "l3",
        "minutes": 17,
        "wait": 3,
        "transfer": 0,
        "sectionIds": [
          "l3-sants-diagonal"
        ],
        "initialAccessMinutes": 4,
        "walkingMeters": 240
      }
    ]
  },
  {
    "id": "sants-diagonal-bus",
    "title": "Amb autobús",
    "originId": "barcelona-sants",
    "destinationId": "diagonal",
    "departureMinutes": 485,
    "targetArrivalMinutes": 540,
    "legs": [
      {
        "fromId": "barcelona-sants",
        "toId": "parada-sants-bus-c",
        "lineId": null,
        "minutes": 4,
        "wait": 0,
        "transfer": 0,
        "sectionIds": [],
        "initialAccessMinutes": 0,
        "walkingMeters": 240
      },
      {
        "fromId": "parada-sants-bus-c",
        "toId": "diagonal",
        "lineId": "bus-c-mock",
        "minutes": 18,
        "wait": 5,
        "transfer": 0,
        "sectionIds": [],
        "initialAccessMinutes": 0,
        "walkingMeters": 240
      }
    ]
  },
  {
    "id": "sants-diagonal-walk",
    "title": "A peu fins a Diagonal",
    "originId": "barcelona-sants",
    "destinationId": "diagonal",
    "departureMinutes": 485,
    "targetArrivalMinutes": 540,
    "legs": [
      {
        "fromId": "barcelona-sants",
        "toId": "diagonal",
        "lineId": null,
        "minutes": 42,
        "wait": 0,
        "transfer": 0,
        "sectionIds": [],
        "initialAccessMinutes": 0,
        "walkingMeters": 2520
      }
    ]
  },
  {
    "id": "cast-diagonal-train",
    "title": "Amb Rodalies i metro",
    "originId": "castelldefels",
    "destinationId": "diagonal",
    "departureMinutes": 485,
    "targetArrivalMinutes": 540,
    "legs": [
      {
        "fromId": "castelldefels",
        "toId": "barcelona-sants",
        "lineId": "r2-sud",
        "minutes": 22,
        "wait": 3,
        "transfer": 0,
        "sectionIds": [
          "r2-prat-gava",
          "r2-bellvitge-prat"
        ],
        "initialAccessMinutes": 4,
        "walkingMeters": 240
      },
      {
        "fromId": "barcelona-sants",
        "toId": "diagonal",
        "lineId": "l5",
        "minutes": 10,
        "wait": 2,
        "transfer": 5,
        "sectionIds": [
          "l5-sants-diagonal"
        ],
        "initialAccessMinutes": 0,
        "walkingMeters": 300
      }
    ]
  },
  {
    "id": "cast-diagonal-bus",
    "title": "Amb autobús i metro",
    "originId": "castelldefels",
    "destinationId": "diagonal",
    "departureMinutes": 485,
    "targetArrivalMinutes": 540,
    "legs": [
      {
        "fromId": "castelldefels",
        "toId": "barcelona-sants",
        "lineId": "l95",
        "minutes": 32,
        "wait": 5,
        "transfer": 0,
        "sectionIds": [
          "l95-gava"
        ],
        "initialAccessMinutes": 4,
        "walkingMeters": 240
      },
      {
        "fromId": "barcelona-sants",
        "toId": "diagonal",
        "lineId": "l3",
        "minutes": 17,
        "wait": 3,
        "transfer": 4,
        "sectionIds": [
          "l3-sants-diagonal"
        ],
        "initialAccessMinutes": 0,
        "walkingMeters": 240
      }
    ]
  },
  {
    "id": "cast-diagonal-direct",
    "title": "Amb autobús directe",
    "originId": "castelldefels",
    "destinationId": "diagonal",
    "departureMinutes": 485,
    "targetArrivalMinutes": 540,
    "legs": [
      {
        "fromId": "castelldefels",
        "toId": "diagonal",
        "lineId": "bus-d-mock",
        "minutes": 48,
        "wait": 7,
        "transfer": 0,
        "sectionIds": [],
        "initialAccessMinutes": 4,
        "walkingMeters": 240
      }
    ]
  },
  {
    "id": "cast-diagonal-transfer",
    "title": "Amb dos autobusos",
    "originId": "castelldefels",
    "destinationId": "diagonal",
    "departureMinutes": 485,
    "targetArrivalMinutes": 540,
    "legs": [
      {
        "fromId": "castelldefels",
        "toId": "placa-d-espanya",
        "lineId": "bus-e-mock",
        "minutes": 32,
        "wait": 4,
        "transfer": 0,
        "sectionIds": [],
        "initialAccessMinutes": 4,
        "walkingMeters": 240
      },
      {
        "fromId": "placa-d-espanya",
        "toId": "diagonal",
        "lineId": "bus-f-mock",
        "minutes": 15,
        "wait": 4,
        "transfer": 4,
        "sectionIds": [],
        "initialAccessMinutes": 0,
        "walkingMeters": 240
      }
    ]
  },
  {
    "id": "sabadell-catalunya-fgc",
    "title": "Amb FGC",
    "originId": "sabadell-placa-major",
    "destinationId": "barcelona-placa-de-catalunya",
    "departureMinutes": 450,
    "targetArrivalMinutes": 540,
    "legs": [
      {
        "fromId": "sabadell-placa-major",
        "toId": "barcelona-placa-de-catalunya",
        "lineId": "s2",
        "minutes": 48,
        "wait": 5,
        "transfer": 0,
        "sectionIds": [
          "s2-sabadell-santcugat"
        ],
        "initialAccessMinutes": 4,
        "walkingMeters": 240
      }
    ]
  },
  {
    "id": "sabadell-catalunya-train",
    "title": "A peu i amb Rodalies",
    "originId": "sabadell-placa-major",
    "destinationId": "barcelona-placa-de-catalunya",
    "departureMinutes": 450,
    "targetArrivalMinutes": 540,
    "legs": [
      {
        "fromId": "sabadell-placa-major",
        "toId": "sabadell-centre",
        "lineId": null,
        "minutes": 10,
        "wait": 0,
        "transfer": 0,
        "sectionIds": [],
        "initialAccessMinutes": 0,
        "walkingMeters": 600
      },
      {
        "fromId": "sabadell-centre",
        "toId": "barcelona-placa-de-catalunya",
        "lineId": "r4",
        "minutes": 42,
        "wait": 6,
        "transfer": 0,
        "sectionIds": [
          "r4-montcada-barcelona"
        ],
        "initialAccessMinutes": 0,
        "walkingMeters": 600
      }
    ]
  },
  {
    "id": "sabadell-catalunya-bus",
    "title": "Amb autobús directe",
    "originId": "sabadell-placa-major",
    "destinationId": "barcelona-placa-de-catalunya",
    "departureMinutes": 450,
    "targetArrivalMinutes": 540,
    "legs": [
      {
        "fromId": "sabadell-placa-major",
        "toId": "barcelona-placa-de-catalunya",
        "lineId": "bus-v1-mock",
        "minutes": 62,
        "wait": 6,
        "transfer": 0,
        "sectionIds": [],
        "initialAccessMinutes": 4,
        "walkingMeters": 240
      }
    ]
  },
  {
    "id": "badalona-zona-metro",
    "title": "Amb metro",
    "originId": "badalona-pompeu-fabra",
    "destinationId": "zona-universitaria",
    "departureMinutes": 475,
    "targetArrivalMinutes": 550,
    "legs": [
      {
        "fromId": "badalona-pompeu-fabra",
        "toId": "passeig-de-gracia",
        "lineId": "l2",
        "minutes": 22,
        "wait": 3,
        "transfer": 0,
        "sectionIds": [
          "l2-badalona-sagrada"
        ],
        "initialAccessMinutes": 4,
        "walkingMeters": 240
      },
      {
        "fromId": "passeig-de-gracia",
        "toId": "zona-universitaria",
        "lineId": "l3",
        "minutes": 26,
        "wait": 3,
        "transfer": 4,
        "sectionIds": [
          "l3-sants-zona"
        ],
        "initialAccessMinutes": 0,
        "walkingMeters": 240
      }
    ]
  },
  {
    "id": "badalona-zona-tram",
    "title": "Amb autobús i tramvia",
    "originId": "badalona-pompeu-fabra",
    "destinationId": "zona-universitaria",
    "departureMinutes": 475,
    "targetArrivalMinutes": 550,
    "legs": [
      {
        "fromId": "badalona-pompeu-fabra",
        "toId": "francesc-macia",
        "lineId": "bus-m1-mock",
        "minutes": 35,
        "wait": 5,
        "transfer": 0,
        "sectionIds": [],
        "initialAccessMinutes": 4,
        "walkingMeters": 240
      },
      {
        "fromId": "francesc-macia",
        "toId": "zona-universitaria",
        "lineId": "t1",
        "minutes": 17,
        "wait": 4,
        "transfer": 3,
        "sectionIds": [
          "t1-francesc-zona"
        ],
        "initialAccessMinutes": 0,
        "walkingMeters": 180
      }
    ]
  },
  {
    "id": "badalona-zona-bus",
    "title": "Amb autobús directe",
    "originId": "badalona-pompeu-fabra",
    "destinationId": "zona-universitaria",
    "departureMinutes": 475,
    "targetArrivalMinutes": 550,
    "legs": [
      {
        "fromId": "badalona-pompeu-fabra",
        "toId": "zona-universitaria",
        "lineId": "bus-m2-mock",
        "minutes": 64,
        "wait": 4,
        "transfer": 0,
        "sectionIds": [],
        "initialAccessMinutes": 4,
        "walkingMeters": 240
      }
    ]
  }
];
