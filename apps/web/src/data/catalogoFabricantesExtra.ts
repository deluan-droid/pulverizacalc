import { BicoCatalogo } from './bicos';

/** Pacotes de fabricantes coletados em 20/12/2026. Fonte e licença em cada modelo. */
export const CATALOGO_FABRICANTES_EXTRA: BicoCatalogo[] = [
  {
    "fabricante": "Lechler",
    "modelo": "IDK 120-01",
    "serie": "IDK",
    "tipo": "lequeInducaoAr",
    "angulo": 120,
    "tamanhoIso": "01",
    "corIsoHex": "#F97316",
    "qRef": 0.39,
    "PRef": 3.0,
    "Pmin": 1.0,
    "Pmax": 6.0,
    "inducaoAr": true,
    "tabelaPressao": [
      {
        "P": 1.0,
        "qLMin": 0.23,
        "classe": "XC"
      },
      {
        "P": 1.5,
        "qLMin": 0.28,
        "classe": "VC"
      },
      {
        "P": 2.0,
        "qLMin": 0.32,
        "classe": "VC"
      },
      {
        "P": 3.0,
        "qLMin": 0.39,
        "classe": "VC"
      },
      {
        "P": 4.0,
        "qLMin": 0.45,
        "classe": "C"
      },
      {
        "P": 6.0,
        "qLMin": 0.55,
        "classe": "M"
      }
    ],
    "classes": [
      {
        "P": 1.0,
        "classe": "XC"
      },
      {
        "P": 1.5,
        "classe": "VC"
      },
      {
        "P": 2.0,
        "classe": "VC"
      },
      {
        "P": 3.0,
        "classe": "VC"
      },
      {
        "P": 4.0,
        "classe": "C"
      },
      {
        "P": 6.0,
        "classe": "M"
      }
    ],
    "observacoes": "Classe ISO 25358; EC da fonte mapeado para XC.",
    "fonteId": "F-LECHLER-IDK",
    "fonteDetalhe": {
      "documento": "Lechler IDK/IDKN technical data sheet",
      "url": "https://www.lechler.com/fileadmin/media/datenblaetter/agrar/EN/lechler_agrar_datenblatt_idk-idkn_en.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "id": "lechler-idk-120-01"
  },
  {
    "fabricante": "Lechler",
    "modelo": "IDK 120-015",
    "serie": "IDK",
    "tipo": "lequeInducaoAr",
    "angulo": 120,
    "tamanhoIso": "015",
    "corIsoHex": "#2E7D32",
    "qRef": 0.59,
    "PRef": 3.0,
    "Pmin": 1.0,
    "Pmax": 6.0,
    "inducaoAr": true,
    "tabelaPressao": [
      {
        "P": 1.0,
        "qLMin": 0.34,
        "classe": "XC"
      },
      {
        "P": 1.5,
        "qLMin": 0.42,
        "classe": "VC"
      },
      {
        "P": 2.0,
        "qLMin": 0.48,
        "classe": "VC"
      },
      {
        "P": 3.0,
        "qLMin": 0.59,
        "classe": "C"
      },
      {
        "P": 4.0,
        "qLMin": 0.68,
        "classe": "C"
      },
      {
        "P": 6.0,
        "qLMin": 0.83,
        "classe": "M"
      }
    ],
    "classes": [
      {
        "P": 1.0,
        "classe": "XC"
      },
      {
        "P": 1.5,
        "classe": "VC"
      },
      {
        "P": 2.0,
        "classe": "VC"
      },
      {
        "P": 3.0,
        "classe": "C"
      },
      {
        "P": 4.0,
        "classe": "C"
      },
      {
        "P": 6.0,
        "classe": "M"
      }
    ],
    "observacoes": "Classe ISO 25358; EC da fonte mapeado para XC.",
    "fonteId": "F-LECHLER-IDK",
    "fonteDetalhe": {
      "documento": "Lechler IDK/IDKN technical data sheet",
      "url": "https://www.lechler.com/fileadmin/media/datenblaetter/agrar/EN/lechler_agrar_datenblatt_idk-idkn_en.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "id": "lechler-idk-120-015"
  },
  {
    "fabricante": "Lechler",
    "modelo": "IDK 120-02",
    "serie": "IDK",
    "tipo": "lequeInducaoAr",
    "angulo": 120,
    "tamanhoIso": "02",
    "corIsoHex": "#EAB308",
    "qRef": 0.8,
    "PRef": 3.0,
    "Pmin": 1.0,
    "Pmax": 6.0,
    "inducaoAr": true,
    "tabelaPressao": [
      {
        "P": 1.0,
        "qLMin": 0.46,
        "classe": "XC"
      },
      {
        "P": 1.5,
        "qLMin": 0.56,
        "classe": "VC"
      },
      {
        "P": 2.0,
        "qLMin": 0.65,
        "classe": "VC"
      },
      {
        "P": 3.0,
        "qLMin": 0.8,
        "classe": "VC"
      },
      {
        "P": 4.0,
        "qLMin": 0.92,
        "classe": "C"
      },
      {
        "P": 6.0,
        "qLMin": 1.13,
        "classe": "M"
      }
    ],
    "classes": [
      {
        "P": 1.0,
        "classe": "XC"
      },
      {
        "P": 1.5,
        "classe": "VC"
      },
      {
        "P": 2.0,
        "classe": "VC"
      },
      {
        "P": 3.0,
        "classe": "VC"
      },
      {
        "P": 4.0,
        "classe": "C"
      },
      {
        "P": 6.0,
        "classe": "M"
      }
    ],
    "observacoes": "Classe ISO 25358; EC da fonte mapeado para XC.",
    "fonteId": "F-LECHLER-IDK",
    "fonteDetalhe": {
      "documento": "Lechler IDK/IDKN technical data sheet",
      "url": "https://www.lechler.com/fileadmin/media/datenblaetter/agrar/EN/lechler_agrar_datenblatt_idk-idkn_en.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "id": "lechler-idk-120-02"
  },
  {
    "fabricante": "Lechler",
    "modelo": "IDK 120-025",
    "serie": "IDK",
    "tipo": "lequeInducaoAr",
    "angulo": 120,
    "tamanhoIso": "025",
    "corIsoHex": "#7E22CE",
    "qRef": 0.99,
    "PRef": 3.0,
    "Pmin": 1.0,
    "Pmax": 6.0,
    "inducaoAr": true,
    "tabelaPressao": [
      {
        "P": 1.0,
        "qLMin": 0.57,
        "classe": "XC"
      },
      {
        "P": 1.5,
        "qLMin": 0.7,
        "classe": "VC"
      },
      {
        "P": 2.0,
        "qLMin": 0.81,
        "classe": "VC"
      },
      {
        "P": 3.0,
        "qLMin": 0.99,
        "classe": "C"
      },
      {
        "P": 4.0,
        "qLMin": 1.15,
        "classe": "C"
      },
      {
        "P": 6.0,
        "qLMin": 1.4,
        "classe": "M"
      }
    ],
    "classes": [
      {
        "P": 1.0,
        "classe": "XC"
      },
      {
        "P": 1.5,
        "classe": "VC"
      },
      {
        "P": 2.0,
        "classe": "VC"
      },
      {
        "P": 3.0,
        "classe": "C"
      },
      {
        "P": 4.0,
        "classe": "C"
      },
      {
        "P": 6.0,
        "classe": "M"
      }
    ],
    "observacoes": "Classe ISO 25358; EC da fonte mapeado para XC.",
    "fonteId": "F-LECHLER-IDK",
    "fonteDetalhe": {
      "documento": "Lechler IDK/IDKN technical data sheet",
      "url": "https://www.lechler.com/fileadmin/media/datenblaetter/agrar/EN/lechler_agrar_datenblatt_idk-idkn_en.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "id": "lechler-idk-120-025"
  },
  {
    "fabricante": "Lechler",
    "modelo": "IDK 120-03",
    "serie": "IDK",
    "tipo": "lequeInducaoAr",
    "angulo": 120,
    "tamanhoIso": "03",
    "corIsoHex": "#2563EB",
    "qRef": 1.19,
    "PRef": 3.0,
    "Pmin": 1.0,
    "Pmax": 6.0,
    "inducaoAr": true,
    "tabelaPressao": [
      {
        "P": 1.0,
        "qLMin": 0.69,
        "classe": "XC"
      },
      {
        "P": 1.5,
        "qLMin": 0.84,
        "classe": "VC"
      },
      {
        "P": 2.0,
        "qLMin": 0.97,
        "classe": "VC"
      },
      {
        "P": 3.0,
        "qLMin": 1.19,
        "classe": "VC"
      },
      {
        "P": 4.0,
        "qLMin": 1.37,
        "classe": "C"
      },
      {
        "P": 6.0,
        "qLMin": 1.68,
        "classe": "M"
      }
    ],
    "classes": [
      {
        "P": 1.0,
        "classe": "XC"
      },
      {
        "P": 1.5,
        "classe": "VC"
      },
      {
        "P": 2.0,
        "classe": "VC"
      },
      {
        "P": 3.0,
        "classe": "VC"
      },
      {
        "P": 4.0,
        "classe": "C"
      },
      {
        "P": 6.0,
        "classe": "M"
      }
    ],
    "observacoes": "Classe ISO 25358; EC da fonte mapeado para XC.",
    "fonteId": "F-LECHLER-IDK",
    "fonteDetalhe": {
      "documento": "Lechler IDK/IDKN technical data sheet",
      "url": "https://www.lechler.com/fileadmin/media/datenblaetter/agrar/EN/lechler_agrar_datenblatt_idk-idkn_en.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "id": "lechler-idk-120-03"
  },
  {
    "fabricante": "Lechler",
    "modelo": "IDKN 120-03",
    "serie": "IDKN",
    "tipo": "lequeInducaoAr",
    "angulo": 120,
    "tamanhoIso": "03",
    "corIsoHex": "#2563EB",
    "qRef": 1.19,
    "PRef": 3.0,
    "Pmin": 1.0,
    "Pmax": 6.0,
    "inducaoAr": true,
    "tabelaPressao": [
      {
        "P": 1.0,
        "qLMin": 0.69,
        "classe": "UC"
      },
      {
        "P": 1.5,
        "qLMin": 0.84,
        "classe": "XC"
      },
      {
        "P": 2.0,
        "qLMin": 0.97,
        "classe": "XC"
      },
      {
        "P": 3.0,
        "qLMin": 1.19,
        "classe": "VC"
      },
      {
        "P": 4.0,
        "qLMin": 1.37,
        "classe": "VC"
      },
      {
        "P": 6.0,
        "qLMin": 1.68,
        "classe": "C"
      }
    ],
    "classes": [
      {
        "P": 1.0,
        "classe": "UC"
      },
      {
        "P": 1.5,
        "classe": "XC"
      },
      {
        "P": 2.0,
        "classe": "XC"
      },
      {
        "P": 3.0,
        "classe": "VC"
      },
      {
        "P": 4.0,
        "classe": "VC"
      },
      {
        "P": 6.0,
        "classe": "C"
      }
    ],
    "observacoes": "Classe ISO 25358; EC da fonte mapeado para XC.",
    "fonteId": "F-LECHLER-IDKN",
    "fonteDetalhe": {
      "documento": "Lechler IDK/IDKN technical data sheet",
      "url": "https://www.lechler.com/fileadmin/media/datenblaetter/agrar/EN/lechler_agrar_datenblatt_idk-idkn_en.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "id": "lechler-idkn-120-03"
  },
  {
    "fabricante": "Lechler",
    "modelo": "IDK 120-04",
    "serie": "IDK",
    "tipo": "lequeInducaoAr",
    "angulo": 120,
    "tamanhoIso": "04",
    "corIsoHex": "#DC2626",
    "qRef": 1.58,
    "PRef": 3.0,
    "Pmin": 1.0,
    "Pmax": 6.0,
    "inducaoAr": true,
    "tabelaPressao": [
      {
        "P": 1.0,
        "qLMin": 0.91,
        "classe": "UC"
      },
      {
        "P": 1.5,
        "qLMin": 1.12,
        "classe": "XC"
      },
      {
        "P": 2.0,
        "qLMin": 1.29,
        "classe": "XC"
      },
      {
        "P": 3.0,
        "qLMin": 1.58,
        "classe": "VC"
      },
      {
        "P": 4.0,
        "qLMin": 1.82,
        "classe": "C"
      },
      {
        "P": 6.0,
        "qLMin": 2.23,
        "classe": "C"
      }
    ],
    "classes": [
      {
        "P": 1.0,
        "classe": "UC"
      },
      {
        "P": 1.5,
        "classe": "XC"
      },
      {
        "P": 2.0,
        "classe": "XC"
      },
      {
        "P": 3.0,
        "classe": "VC"
      },
      {
        "P": 4.0,
        "classe": "C"
      },
      {
        "P": 6.0,
        "classe": "C"
      }
    ],
    "observacoes": "Classe ISO 25358; EC da fonte mapeado para XC.",
    "fonteId": "F-LECHLER-IDK",
    "fonteDetalhe": {
      "documento": "Lechler IDK/IDKN technical data sheet",
      "url": "https://www.lechler.com/fileadmin/media/datenblaetter/agrar/EN/lechler_agrar_datenblatt_idk-idkn_en.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "id": "lechler-idk-120-04"
  },
  {
    "fabricante": "Lechler",
    "modelo": "IDKN 120-04",
    "serie": "IDKN",
    "tipo": "lequeInducaoAr",
    "angulo": 120,
    "tamanhoIso": "04",
    "corIsoHex": "#DC2626",
    "qRef": 1.58,
    "PRef": 3.0,
    "Pmin": 1.0,
    "Pmax": 6.0,
    "inducaoAr": true,
    "tabelaPressao": [
      {
        "P": 1.0,
        "qLMin": 0.91,
        "classe": "UC"
      },
      {
        "P": 1.5,
        "qLMin": 1.12,
        "classe": "XC"
      },
      {
        "P": 2.0,
        "qLMin": 1.29,
        "classe": "XC"
      },
      {
        "P": 3.0,
        "qLMin": 1.58,
        "classe": "VC"
      },
      {
        "P": 4.0,
        "qLMin": 1.82,
        "classe": "VC"
      },
      {
        "P": 6.0,
        "qLMin": 2.23,
        "classe": "C"
      }
    ],
    "classes": [
      {
        "P": 1.0,
        "classe": "UC"
      },
      {
        "P": 1.5,
        "classe": "XC"
      },
      {
        "P": 2.0,
        "classe": "XC"
      },
      {
        "P": 3.0,
        "classe": "VC"
      },
      {
        "P": 4.0,
        "classe": "VC"
      },
      {
        "P": 6.0,
        "classe": "C"
      }
    ],
    "observacoes": "Classe ISO 25358; EC da fonte mapeado para XC.",
    "fonteId": "F-LECHLER-IDKN",
    "fonteDetalhe": {
      "documento": "Lechler IDK/IDKN technical data sheet",
      "url": "https://www.lechler.com/fileadmin/media/datenblaetter/agrar/EN/lechler_agrar_datenblatt_idk-idkn_en.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "id": "lechler-idkn-120-04"
  },
  {
    "fabricante": "Lechler",
    "modelo": "IDK 120-05",
    "serie": "IDK",
    "tipo": "lequeInducaoAr",
    "angulo": 120,
    "tamanhoIso": "05",
    "corIsoHex": "#78350F",
    "qRef": 1.97,
    "PRef": 3.0,
    "Pmin": 1.0,
    "Pmax": 6.0,
    "inducaoAr": true,
    "tabelaPressao": [
      {
        "P": 1.0,
        "qLMin": 1.14,
        "classe": "XC"
      },
      {
        "P": 1.5,
        "qLMin": 1.39,
        "classe": "XC"
      },
      {
        "P": 2.0,
        "qLMin": 1.61,
        "classe": "VC"
      },
      {
        "P": 3.0,
        "qLMin": 1.97,
        "classe": "VC"
      },
      {
        "P": 4.0,
        "qLMin": 2.28,
        "classe": "VC"
      },
      {
        "P": 5.0,
        "qLMin": 2.55,
        "classe": "C"
      },
      {
        "P": 6.0,
        "qLMin": 2.79,
        "classe": "C"
      }
    ],
    "classes": [
      {
        "P": 1.0,
        "classe": "XC"
      },
      {
        "P": 1.5,
        "classe": "XC"
      },
      {
        "P": 2.0,
        "classe": "VC"
      },
      {
        "P": 3.0,
        "classe": "VC"
      },
      {
        "P": 4.0,
        "classe": "VC"
      },
      {
        "P": 5.0,
        "classe": "C"
      },
      {
        "P": 6.0,
        "classe": "C"
      }
    ],
    "observacoes": "Classe ISO 25358; EC da fonte mapeado para XC.",
    "fonteId": "F-LECHLER-IDK",
    "fonteDetalhe": {
      "documento": "Lechler IDK/IDKN technical data sheet",
      "url": "https://www.lechler.com/fileadmin/media/datenblaetter/agrar/EN/lechler_agrar_datenblatt_idk-idkn_en.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "id": "lechler-idk-120-05"
  },
  {
    "fabricante": "Lechler",
    "modelo": "IDK 120-06",
    "serie": "IDK",
    "tipo": "lequeInducaoAr",
    "angulo": 120,
    "tamanhoIso": "06",
    "corIsoHex": "#6B7280",
    "qRef": 2.36,
    "PRef": 3.0,
    "Pmin": 1.0,
    "Pmax": 6.0,
    "inducaoAr": true,
    "tabelaPressao": [
      {
        "P": 1.0,
        "qLMin": 1.36,
        "classe": "XC"
      },
      {
        "P": 1.5,
        "qLMin": 1.67,
        "classe": "VC"
      },
      {
        "P": 2.0,
        "qLMin": 1.93,
        "classe": "VC"
      },
      {
        "P": 3.0,
        "qLMin": 2.36,
        "classe": "VC"
      },
      {
        "P": 4.0,
        "qLMin": 2.73,
        "classe": "C"
      },
      {
        "P": 6.0,
        "qLMin": 3.34,
        "classe": "C"
      }
    ],
    "classes": [
      {
        "P": 1.0,
        "classe": "XC"
      },
      {
        "P": 1.5,
        "classe": "VC"
      },
      {
        "P": 2.0,
        "classe": "VC"
      },
      {
        "P": 3.0,
        "classe": "VC"
      },
      {
        "P": 4.0,
        "classe": "C"
      },
      {
        "P": 6.0,
        "classe": "C"
      }
    ],
    "observacoes": "Classe ISO 25358; EC da fonte mapeado para XC.",
    "fonteId": "F-LECHLER-IDK",
    "fonteDetalhe": {
      "documento": "Lechler IDK/IDKN technical data sheet",
      "url": "https://www.lechler.com/fileadmin/media/datenblaetter/agrar/EN/lechler_agrar_datenblatt_idk-idkn_en.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "id": "lechler-idk-120-06"
  },
  {
    "fabricante": "Lechler",
    "modelo": "IDK 120-10",
    "serie": "IDK",
    "tipo": "lequeInducaoAr",
    "angulo": 120,
    "tamanhoIso": "10",
    "corIsoHex": "#38BDF8",
    "qRef": 3.94,
    "PRef": 3.0,
    "Pmin": 1.0,
    "Pmax": 6.0,
    "inducaoAr": true,
    "tabelaPressao": [
      {
        "P": 1.0,
        "qLMin": 2.27,
        "classe": "UC"
      },
      {
        "P": 1.5,
        "qLMin": 2.79,
        "classe": "XC"
      },
      {
        "P": 2.0,
        "qLMin": 3.22,
        "classe": "XC"
      },
      {
        "P": 3.0,
        "qLMin": 3.94,
        "classe": "VC"
      },
      {
        "P": 4.0,
        "qLMin": 4.55,
        "classe": "VC"
      },
      {
        "P": 6.0,
        "qLMin": 5.57,
        "classe": "C"
      }
    ],
    "classes": [
      {
        "P": 1.0,
        "classe": "UC"
      },
      {
        "P": 1.5,
        "classe": "XC"
      },
      {
        "P": 2.0,
        "classe": "XC"
      },
      {
        "P": 3.0,
        "classe": "VC"
      },
      {
        "P": 4.0,
        "classe": "VC"
      },
      {
        "P": 6.0,
        "classe": "C"
      }
    ],
    "observacoes": "Classe ISO 25358; EC da fonte mapeado para XC.",
    "fonteId": "F-LECHLER-IDK",
    "fonteDetalhe": {
      "documento": "Lechler IDK/IDKN technical data sheet",
      "url": "https://www.lechler.com/fileadmin/media/datenblaetter/agrar/EN/lechler_agrar_datenblatt_idk-idkn_en.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "id": "lechler-idk-120-10"
  },
  {
    "fabricante": "Lechler",
    "modelo": "ID 120-01",
    "serie": "ID3",
    "tipo": "lequeInducaoAr",
    "angulo": 120,
    "tamanhoIso": "01",
    "corIsoHex": "#F97316",
    "qRef": 0.39,
    "PRef": 3.0,
    "Pmin": 3.0,
    "Pmax": 8.0,
    "inducaoAr": true,
    "tabelaPressao": [
      {
        "P": 3.0,
        "qLMin": 0.39,
        "classe": "XC"
      },
      {
        "P": 4.0,
        "qLMin": 0.45,
        "classe": "VC"
      },
      {
        "P": 5.0,
        "qLMin": 0.51,
        "classe": "VC"
      },
      {
        "P": 6.0,
        "qLMin": 0.55,
        "classe": "VC"
      },
      {
        "P": 7.0,
        "qLMin": 0.6,
        "classe": "C"
      },
      {
        "P": 8.0,
        "qLMin": 0.64,
        "classe": "C"
      }
    ],
    "classes": [
      {
        "P": 3.0,
        "classe": "XC"
      },
      {
        "P": 4.0,
        "classe": "VC"
      },
      {
        "P": 5.0,
        "classe": "VC"
      },
      {
        "P": 6.0,
        "classe": "VC"
      },
      {
        "P": 7.0,
        "classe": "C"
      },
      {
        "P": 8.0,
        "classe": "C"
      }
    ],
    "observacoes": "Classe ISO 25358.",
    "fonteId": "F-LECHLER-ID3",
    "fonteDetalhe": {
      "documento": "Lechler ID3 data sheet",
      "url": "https://www.altekinternational.com/wp-content/uploads/2020/01/ID3.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "id": "lechler-id-120-01"
  },
  {
    "fabricante": "Lechler",
    "modelo": "ID 120-015",
    "serie": "ID3",
    "tipo": "lequeInducaoAr",
    "angulo": 120,
    "tamanhoIso": "015",
    "corIsoHex": "#2E7D32",
    "qRef": 0.59,
    "PRef": 3.0,
    "Pmin": 3.0,
    "Pmax": 8.0,
    "inducaoAr": true,
    "tabelaPressao": [
      {
        "P": 3.0,
        "qLMin": 0.59,
        "classe": "VC"
      },
      {
        "P": 4.0,
        "qLMin": 0.68,
        "classe": "VC"
      },
      {
        "P": 5.0,
        "qLMin": 0.76,
        "classe": "VC"
      },
      {
        "P": 6.0,
        "qLMin": 0.83,
        "classe": "C"
      },
      {
        "P": 7.0,
        "qLMin": 0.9,
        "classe": "C"
      },
      {
        "P": 8.0,
        "qLMin": 0.96,
        "classe": "C"
      }
    ],
    "classes": [
      {
        "P": 3.0,
        "classe": "VC"
      },
      {
        "P": 4.0,
        "classe": "VC"
      },
      {
        "P": 5.0,
        "classe": "VC"
      },
      {
        "P": 6.0,
        "classe": "C"
      },
      {
        "P": 7.0,
        "classe": "C"
      },
      {
        "P": 8.0,
        "classe": "C"
      }
    ],
    "observacoes": "Classe ISO 25358.",
    "fonteId": "F-LECHLER-ID3",
    "fonteDetalhe": {
      "documento": "Lechler ID3 data sheet",
      "url": "https://www.altekinternational.com/wp-content/uploads/2020/01/ID3.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "id": "lechler-id-120-015"
  },
  {
    "fabricante": "Lechler",
    "modelo": "ID 120-02",
    "serie": "ID3",
    "tipo": "lequeInducaoAr",
    "angulo": 120,
    "tamanhoIso": "02",
    "corIsoHex": "#EAB308",
    "qRef": 0.8,
    "PRef": 3.0,
    "Pmin": 2.0,
    "Pmax": 8.0,
    "inducaoAr": true,
    "tabelaPressao": [
      {
        "P": 2.0,
        "qLMin": 0.65,
        "classe": "XC"
      },
      {
        "P": 3.0,
        "qLMin": 0.8,
        "classe": "VC"
      },
      {
        "P": 4.0,
        "qLMin": 0.92,
        "classe": "VC"
      },
      {
        "P": 5.0,
        "qLMin": 1.03,
        "classe": "VC"
      },
      {
        "P": 6.0,
        "qLMin": 1.13,
        "classe": "C"
      },
      {
        "P": 7.0,
        "qLMin": 1.22,
        "classe": "C"
      },
      {
        "P": 8.0,
        "qLMin": 1.3,
        "classe": "M"
      }
    ],
    "classes": [
      {
        "P": 2.0,
        "classe": "XC"
      },
      {
        "P": 3.0,
        "classe": "VC"
      },
      {
        "P": 4.0,
        "classe": "VC"
      },
      {
        "P": 5.0,
        "classe": "VC"
      },
      {
        "P": 6.0,
        "classe": "C"
      },
      {
        "P": 7.0,
        "classe": "C"
      },
      {
        "P": 8.0,
        "classe": "M"
      }
    ],
    "observacoes": "Classe ISO 25358.",
    "fonteId": "F-LECHLER-ID3",
    "fonteDetalhe": {
      "documento": "Lechler ID3 data sheet",
      "url": "https://www.altekinternational.com/wp-content/uploads/2020/01/ID3.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "id": "lechler-id-120-02"
  },
  {
    "fabricante": "Lechler",
    "modelo": "ID 120-025",
    "serie": "ID3",
    "tipo": "lequeInducaoAr",
    "angulo": 120,
    "tamanhoIso": "025",
    "corIsoHex": "#7E22CE",
    "qRef": 0.99,
    "PRef": 3.0,
    "Pmin": 2.0,
    "Pmax": 8.0,
    "inducaoAr": true,
    "tabelaPressao": [
      {
        "P": 2.0,
        "qLMin": 0.81,
        "classe": "UC"
      },
      {
        "P": 3.0,
        "qLMin": 0.99,
        "classe": "XC"
      },
      {
        "P": 4.0,
        "qLMin": 1.15,
        "classe": "VC"
      },
      {
        "P": 5.0,
        "qLMin": 1.28,
        "classe": "VC"
      },
      {
        "P": 6.0,
        "qLMin": 1.4,
        "classe": "VC"
      },
      {
        "P": 7.0,
        "qLMin": 1.52,
        "classe": "VC"
      },
      {
        "P": 8.0,
        "qLMin": 1.62,
        "classe": "VC"
      }
    ],
    "classes": [
      {
        "P": 2.0,
        "classe": "UC"
      },
      {
        "P": 3.0,
        "classe": "XC"
      },
      {
        "P": 4.0,
        "classe": "VC"
      },
      {
        "P": 5.0,
        "classe": "VC"
      },
      {
        "P": 6.0,
        "classe": "VC"
      },
      {
        "P": 7.0,
        "classe": "VC"
      },
      {
        "P": 8.0,
        "classe": "VC"
      }
    ],
    "observacoes": "Classe ISO 25358.",
    "fonteId": "F-LECHLER-ID3",
    "fonteDetalhe": {
      "documento": "Lechler ID3 data sheet",
      "url": "https://www.altekinternational.com/wp-content/uploads/2020/01/ID3.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "id": "lechler-id-120-025"
  },
  {
    "fabricante": "Lechler",
    "modelo": "ID 120-03",
    "serie": "ID3",
    "tipo": "lequeInducaoAr",
    "angulo": 120,
    "tamanhoIso": "03",
    "corIsoHex": "#2563EB",
    "qRef": 1.19,
    "PRef": 3.0,
    "Pmin": 2.0,
    "Pmax": 8.0,
    "inducaoAr": true,
    "tabelaPressao": [
      {
        "P": 2.0,
        "qLMin": 0.97,
        "classe": "UC"
      },
      {
        "P": 3.0,
        "qLMin": 1.19,
        "classe": "XC"
      },
      {
        "P": 4.0,
        "qLMin": 1.37,
        "classe": "VC"
      },
      {
        "P": 5.0,
        "qLMin": 1.53,
        "classe": "VC"
      },
      {
        "P": 6.0,
        "qLMin": 1.68,
        "classe": "VC"
      },
      {
        "P": 7.0,
        "qLMin": 1.81,
        "classe": "VC"
      },
      {
        "P": 8.0,
        "qLMin": 1.94,
        "classe": "VC"
      }
    ],
    "classes": [
      {
        "P": 2.0,
        "classe": "UC"
      },
      {
        "P": 3.0,
        "classe": "XC"
      },
      {
        "P": 4.0,
        "classe": "VC"
      },
      {
        "P": 5.0,
        "classe": "VC"
      },
      {
        "P": 6.0,
        "classe": "VC"
      },
      {
        "P": 7.0,
        "classe": "VC"
      },
      {
        "P": 8.0,
        "classe": "VC"
      }
    ],
    "observacoes": "Classe ISO 25358.",
    "fonteId": "F-LECHLER-ID3",
    "fonteDetalhe": {
      "documento": "Lechler ID3 data sheet",
      "url": "https://www.altekinternational.com/wp-content/uploads/2020/01/ID3.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "id": "lechler-id-120-03"
  },
  {
    "fabricante": "Lechler",
    "modelo": "ID 120-04",
    "serie": "ID3",
    "tipo": "lequeInducaoAr",
    "angulo": 120,
    "tamanhoIso": "04",
    "corIsoHex": "#DC2626",
    "qRef": 1.58,
    "PRef": 3.0,
    "Pmin": 2.0,
    "Pmax": 8.0,
    "inducaoAr": true,
    "tabelaPressao": [
      {
        "P": 2.0,
        "qLMin": 1.29,
        "classe": "XC"
      },
      {
        "P": 3.0,
        "qLMin": 1.58,
        "classe": "XC"
      },
      {
        "P": 4.0,
        "qLMin": 1.82,
        "classe": "VC"
      },
      {
        "P": 5.0,
        "qLMin": 2.04,
        "classe": "VC"
      },
      {
        "P": 6.0,
        "qLMin": 2.23,
        "classe": "VC"
      },
      {
        "P": 7.0,
        "qLMin": 2.41,
        "classe": "VC"
      },
      {
        "P": 8.0,
        "qLMin": 2.58,
        "classe": "VC"
      }
    ],
    "classes": [
      {
        "P": 2.0,
        "classe": "XC"
      },
      {
        "P": 3.0,
        "classe": "XC"
      },
      {
        "P": 4.0,
        "classe": "VC"
      },
      {
        "P": 5.0,
        "classe": "VC"
      },
      {
        "P": 6.0,
        "classe": "VC"
      },
      {
        "P": 7.0,
        "classe": "VC"
      },
      {
        "P": 8.0,
        "classe": "VC"
      }
    ],
    "observacoes": "Classe ISO 25358.",
    "fonteId": "F-LECHLER-ID3",
    "fonteDetalhe": {
      "documento": "Lechler ID3 data sheet",
      "url": "https://www.altekinternational.com/wp-content/uploads/2020/01/ID3.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "id": "lechler-id-120-04"
  },
  {
    "fabricante": "Lechler",
    "modelo": "ID 120-05",
    "serie": "ID3",
    "tipo": "lequeInducaoAr",
    "angulo": 120,
    "tamanhoIso": "05",
    "corIsoHex": "#78350F",
    "qRef": 1.97,
    "PRef": 3.0,
    "Pmin": 2.0,
    "Pmax": 8.0,
    "inducaoAr": true,
    "tabelaPressao": [
      {
        "P": 2.0,
        "qLMin": 1.61,
        "classe": "UC"
      },
      {
        "P": 3.0,
        "qLMin": 1.97,
        "classe": "XC"
      },
      {
        "P": 4.0,
        "qLMin": 2.28,
        "classe": "VC"
      },
      {
        "P": 5.0,
        "qLMin": 2.55,
        "classe": "VC"
      },
      {
        "P": 6.0,
        "qLMin": 2.79,
        "classe": "VC"
      },
      {
        "P": 7.0,
        "qLMin": 3.01,
        "classe": "VC"
      },
      {
        "P": 8.0,
        "qLMin": 3.22,
        "classe": "VC"
      }
    ],
    "classes": [
      {
        "P": 2.0,
        "classe": "UC"
      },
      {
        "P": 3.0,
        "classe": "XC"
      },
      {
        "P": 4.0,
        "classe": "VC"
      },
      {
        "P": 5.0,
        "classe": "VC"
      },
      {
        "P": 6.0,
        "classe": "VC"
      },
      {
        "P": 7.0,
        "classe": "VC"
      },
      {
        "P": 8.0,
        "classe": "VC"
      }
    ],
    "observacoes": "Classe ISO 25358.",
    "fonteId": "F-LECHLER-ID3",
    "fonteDetalhe": {
      "documento": "Lechler ID3 data sheet",
      "url": "https://www.altekinternational.com/wp-content/uploads/2020/01/ID3.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "id": "lechler-id-120-05"
  },
  {
    "fabricante": "Lechler",
    "modelo": "ID 120-06",
    "serie": "ID3",
    "tipo": "lequeInducaoAr",
    "angulo": 120,
    "tamanhoIso": "06",
    "corIsoHex": "#6B7280",
    "qRef": 2.36,
    "PRef": 3.0,
    "Pmin": 2.0,
    "Pmax": 8.0,
    "inducaoAr": true,
    "tabelaPressao": [
      {
        "P": 2.0,
        "qLMin": 1.93,
        "classe": "XC"
      },
      {
        "P": 3.0,
        "qLMin": 2.36,
        "classe": "XC"
      },
      {
        "P": 4.0,
        "qLMin": 2.73,
        "classe": "VC"
      },
      {
        "P": 5.0,
        "qLMin": 3.05,
        "classe": "VC"
      },
      {
        "P": 6.0,
        "qLMin": 3.34,
        "classe": "VC"
      },
      {
        "P": 7.0,
        "qLMin": 3.61,
        "classe": "VC"
      },
      {
        "P": 8.0,
        "qLMin": 3.86,
        "classe": "VC"
      }
    ],
    "classes": [
      {
        "P": 2.0,
        "classe": "XC"
      },
      {
        "P": 3.0,
        "classe": "XC"
      },
      {
        "P": 4.0,
        "classe": "VC"
      },
      {
        "P": 5.0,
        "classe": "VC"
      },
      {
        "P": 6.0,
        "classe": "VC"
      },
      {
        "P": 7.0,
        "classe": "VC"
      },
      {
        "P": 8.0,
        "classe": "VC"
      }
    ],
    "observacoes": "Classe ISO 25358.",
    "fonteId": "F-LECHLER-ID3",
    "fonteDetalhe": {
      "documento": "Lechler ID3 data sheet",
      "url": "https://www.altekinternational.com/wp-content/uploads/2020/01/ID3.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "id": "lechler-id-120-06"
  },
  {
    "fabricante": "Lechler",
    "modelo": "ID 120-08",
    "serie": "ID3",
    "tipo": "lequeInducaoAr",
    "angulo": 120,
    "tamanhoIso": "08",
    "corIsoHex": "#FFFFFF",
    "qRef": 3.16,
    "PRef": 3.0,
    "Pmin": 2.0,
    "Pmax": 8.0,
    "inducaoAr": true,
    "tabelaPressao": [
      {
        "P": 2.0,
        "qLMin": 2.58,
        "classe": "XC"
      },
      {
        "P": 3.0,
        "qLMin": 3.16,
        "classe": "XC"
      },
      {
        "P": 4.0,
        "qLMin": 3.65,
        "classe": "VC"
      },
      {
        "P": 5.0,
        "qLMin": 4.08,
        "classe": "VC"
      },
      {
        "P": 6.0,
        "qLMin": 4.47,
        "classe": "VC"
      },
      {
        "P": 7.0,
        "qLMin": 4.83,
        "classe": "VC"
      },
      {
        "P": 8.0,
        "qLMin": 5.16,
        "classe": "VC"
      }
    ],
    "classes": [
      {
        "P": 2.0,
        "classe": "XC"
      },
      {
        "P": 3.0,
        "classe": "XC"
      },
      {
        "P": 4.0,
        "classe": "VC"
      },
      {
        "P": 5.0,
        "classe": "VC"
      },
      {
        "P": 6.0,
        "classe": "VC"
      },
      {
        "P": 7.0,
        "classe": "VC"
      },
      {
        "P": 8.0,
        "classe": "VC"
      }
    ],
    "observacoes": "Classe ISO 25358.",
    "fonteId": "F-LECHLER-ID3",
    "fonteDetalhe": {
      "documento": "Lechler ID3 data sheet",
      "url": "https://www.altekinternational.com/wp-content/uploads/2020/01/ID3.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "id": "lechler-id-120-08"
  },
  {
    "fabricante": "Lechler",
    "modelo": "ID 120-10",
    "serie": "ID3",
    "tipo": "lequeInducaoAr",
    "angulo": 120,
    "tamanhoIso": "10",
    "corIsoHex": "#38BDF8",
    "qRef": 3.94,
    "PRef": 3.0,
    "Pmin": 2.0,
    "Pmax": 8.0,
    "inducaoAr": true,
    "tabelaPressao": [
      {
        "P": 2.0,
        "qLMin": 3.22,
        "classe": "UC"
      },
      {
        "P": 3.0,
        "qLMin": 3.94,
        "classe": "XC"
      },
      {
        "P": 4.0,
        "qLMin": 4.55,
        "classe": "XC"
      },
      {
        "P": 5.0,
        "qLMin": 5.09,
        "classe": "VC"
      },
      {
        "P": 6.0,
        "qLMin": 5.57,
        "classe": "VC"
      },
      {
        "P": 7.0,
        "qLMin": 6.02,
        "classe": "VC"
      },
      {
        "P": 8.0,
        "qLMin": 6.43,
        "classe": "VC"
      }
    ],
    "classes": [
      {
        "P": 2.0,
        "classe": "UC"
      },
      {
        "P": 3.0,
        "classe": "XC"
      },
      {
        "P": 4.0,
        "classe": "XC"
      },
      {
        "P": 5.0,
        "classe": "VC"
      },
      {
        "P": 6.0,
        "classe": "VC"
      },
      {
        "P": 7.0,
        "classe": "VC"
      },
      {
        "P": 8.0,
        "classe": "VC"
      }
    ],
    "observacoes": "Classe ISO 25358.",
    "fonteId": "F-LECHLER-ID3",
    "fonteDetalhe": {
      "documento": "Lechler ID3 data sheet",
      "url": "https://www.altekinternational.com/wp-content/uploads/2020/01/ID3.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "id": "lechler-id-120-10"
  },
  {
    "fabricante": "Lechler",
    "modelo": "AD 90-01",
    "serie": "AD",
    "tipo": "lequePreOrificio",
    "angulo": 120,
    "tamanhoIso": "03",
    "corIsoHex": "#2563EB",
    "qRef": 0.39,
    "PRef": 3.0,
    "Pmin": 1.5,
    "Pmax": 6.0,
    "inducaoAr": false,
    "tabelaPressao": [
      {
        "P": 1.5,
        "qLMin": 0.28,
        "classe": "M"
      },
      {
        "P": 2.0,
        "qLMin": 0.32,
        "classe": "M"
      },
      {
        "P": 2.5,
        "qLMin": 0.36,
        "classe": "M"
      },
      {
        "P": 3.0,
        "qLMin": 0.39,
        "classe": "M"
      },
      {
        "P": 4.0,
        "qLMin": 0.45,
        "classe": "F"
      },
      {
        "P": 5.0,
        "qLMin": 0.51,
        "classe": "F"
      },
      {
        "P": 6.0,
        "qLMin": 0.55,
        "classe": "F"
      }
    ],
    "classes": [
      {
        "P": 1.5,
        "classe": "M"
      },
      {
        "P": 2.0,
        "classe": "M"
      },
      {
        "P": 2.5,
        "classe": "M"
      },
      {
        "P": 3.0,
        "classe": "M"
      },
      {
        "P": 4.0,
        "classe": "F"
      },
      {
        "P": 5.0,
        "classe": "F"
      },
      {
        "P": 6.0,
        "classe": "F"
      }
    ],
    "observacoes": "Classe BCPC da ficha, não declarar ISO 25358.",
    "fonteId": "F-LECHLER-AD",
    "fonteDetalhe": {
      "documento": "Lechler AD data sheet (BCPC)",
      "url": "https://documents.kramp.com/AD120015C_DK.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "id": "lechler-ad-90-01"
  },
  {
    "fabricante": "Lechler",
    "modelo": "AD 120-015",
    "serie": "AD",
    "tipo": "lequePreOrificio",
    "angulo": 120,
    "tamanhoIso": "015",
    "corIsoHex": "#2E7D32",
    "qRef": 0.59,
    "PRef": 3.0,
    "Pmin": 1.5,
    "Pmax": 6.0,
    "inducaoAr": false,
    "tabelaPressao": [
      {
        "P": 1.5,
        "qLMin": 0.42,
        "classe": "M"
      },
      {
        "P": 2.0,
        "qLMin": 0.48,
        "classe": "M"
      },
      {
        "P": 2.5,
        "qLMin": 0.54,
        "classe": "M"
      },
      {
        "P": 3.0,
        "qLMin": 0.59,
        "classe": "M"
      },
      {
        "P": 3.5,
        "qLMin": 0.63,
        "classe": "F"
      },
      {
        "P": 4.0,
        "qLMin": 0.68,
        "classe": "F"
      },
      {
        "P": 4.5,
        "qLMin": 0.72,
        "classe": "F"
      },
      {
        "P": 5.0,
        "qLMin": 0.76,
        "classe": "F"
      },
      {
        "P": 6.0,
        "qLMin": 0.83,
        "classe": "F"
      }
    ],
    "classes": [
      {
        "P": 1.5,
        "classe": "M"
      },
      {
        "P": 2.0,
        "classe": "M"
      },
      {
        "P": 2.5,
        "classe": "M"
      },
      {
        "P": 3.0,
        "classe": "M"
      },
      {
        "P": 3.5,
        "classe": "F"
      },
      {
        "P": 4.0,
        "classe": "F"
      },
      {
        "P": 4.5,
        "classe": "F"
      },
      {
        "P": 5.0,
        "classe": "F"
      },
      {
        "P": 6.0,
        "classe": "F"
      }
    ],
    "observacoes": "Classe BCPC da ficha, não declarar ISO 25358.",
    "fonteId": "F-LECHLER-AD",
    "fonteDetalhe": {
      "documento": "Lechler AD data sheet (BCPC)",
      "url": "https://documents.kramp.com/AD120015C_DK.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "id": "lechler-ad-120-015"
  },
  {
    "fabricante": "Lechler",
    "modelo": "AD 120-02",
    "serie": "AD",
    "tipo": "lequePreOrificio",
    "angulo": 120,
    "tamanhoIso": "02",
    "corIsoHex": "#EAB308",
    "qRef": 0.8,
    "PRef": 3.0,
    "Pmin": 1.5,
    "Pmax": 6.0,
    "inducaoAr": false,
    "tabelaPressao": [
      {
        "P": 1.5,
        "qLMin": 0.56,
        "classe": "C"
      },
      {
        "P": 2.0,
        "qLMin": 0.65,
        "classe": "M"
      },
      {
        "P": 2.5,
        "qLMin": 0.73,
        "classe": "M"
      },
      {
        "P": 3.0,
        "qLMin": 0.8,
        "classe": "M"
      },
      {
        "P": 3.5,
        "qLMin": 0.86,
        "classe": "M"
      },
      {
        "P": 4.0,
        "qLMin": 0.92,
        "classe": "M"
      },
      {
        "P": 4.5,
        "qLMin": 0.98,
        "classe": "F"
      },
      {
        "P": 5.0,
        "qLMin": 1.03,
        "classe": "F"
      },
      {
        "P": 6.0,
        "qLMin": 1.13,
        "classe": "F"
      }
    ],
    "classes": [
      {
        "P": 1.5,
        "classe": "C"
      },
      {
        "P": 2.0,
        "classe": "M"
      },
      {
        "P": 2.5,
        "classe": "M"
      },
      {
        "P": 3.0,
        "classe": "M"
      },
      {
        "P": 3.5,
        "classe": "M"
      },
      {
        "P": 4.0,
        "classe": "M"
      },
      {
        "P": 4.5,
        "classe": "F"
      },
      {
        "P": 5.0,
        "classe": "F"
      },
      {
        "P": 6.0,
        "classe": "F"
      }
    ],
    "observacoes": "Classe BCPC da ficha, não declarar ISO 25358.",
    "fonteId": "F-LECHLER-AD",
    "fonteDetalhe": {
      "documento": "Lechler AD data sheet (BCPC)",
      "url": "https://documents.kramp.com/AD120015C_DK.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "id": "lechler-ad-120-02"
  },
  {
    "fabricante": "Lechler",
    "modelo": "AD 120-03",
    "serie": "AD",
    "tipo": "lequePreOrificio",
    "angulo": 120,
    "tamanhoIso": "03",
    "corIsoHex": "#2563EB",
    "qRef": 1.19,
    "PRef": 3.0,
    "Pmin": 1.5,
    "Pmax": 6.0,
    "inducaoAr": false,
    "tabelaPressao": [
      {
        "P": 1.5,
        "qLMin": 0.84,
        "classe": "C"
      },
      {
        "P": 2.0,
        "qLMin": 0.97,
        "classe": "C"
      },
      {
        "P": 2.5,
        "qLMin": 1.08,
        "classe": "C"
      },
      {
        "P": 3.0,
        "qLMin": 1.19,
        "classe": "M"
      },
      {
        "P": 3.5,
        "qLMin": 1.28,
        "classe": "M"
      },
      {
        "P": 4.0,
        "qLMin": 1.37,
        "classe": "M"
      },
      {
        "P": 4.5,
        "qLMin": 1.46,
        "classe": "M"
      },
      {
        "P": 5.0,
        "qLMin": 1.53,
        "classe": "M"
      },
      {
        "P": 6.0,
        "qLMin": 1.68,
        "classe": "F"
      }
    ],
    "classes": [
      {
        "P": 1.5,
        "classe": "C"
      },
      {
        "P": 2.0,
        "classe": "C"
      },
      {
        "P": 2.5,
        "classe": "C"
      },
      {
        "P": 3.0,
        "classe": "M"
      },
      {
        "P": 3.5,
        "classe": "M"
      },
      {
        "P": 4.0,
        "classe": "M"
      },
      {
        "P": 4.5,
        "classe": "M"
      },
      {
        "P": 5.0,
        "classe": "M"
      },
      {
        "P": 6.0,
        "classe": "F"
      }
    ],
    "observacoes": "Classe BCPC da ficha, não declarar ISO 25358.",
    "fonteId": "F-LECHLER-AD",
    "fonteDetalhe": {
      "documento": "Lechler AD data sheet (BCPC)",
      "url": "https://documents.kramp.com/AD120015C_DK.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "id": "lechler-ad-120-03"
  },
  {
    "fabricante": "Lechler",
    "modelo": "AD 120-04",
    "serie": "AD",
    "tipo": "lequePreOrificio",
    "angulo": 120,
    "tamanhoIso": "04",
    "corIsoHex": "#DC2626",
    "qRef": 1.58,
    "PRef": 3.0,
    "Pmin": 1.5,
    "Pmax": 6.0,
    "inducaoAr": false,
    "tabelaPressao": [
      {
        "P": 1.5,
        "qLMin": 1.12,
        "classe": "C"
      },
      {
        "P": 2.0,
        "qLMin": 1.29,
        "classe": "C"
      },
      {
        "P": 2.5,
        "qLMin": 1.44,
        "classe": "C"
      },
      {
        "P": 3.0,
        "qLMin": 1.58,
        "classe": "C"
      },
      {
        "P": 3.5,
        "qLMin": 1.71,
        "classe": "C"
      },
      {
        "P": 4.0,
        "qLMin": 1.82,
        "classe": "M"
      },
      {
        "P": 4.5,
        "qLMin": 1.94,
        "classe": "M"
      },
      {
        "P": 5.0,
        "qLMin": 2.04,
        "classe": "M"
      },
      {
        "P": 6.0,
        "qLMin": 2.23,
        "classe": "M"
      }
    ],
    "classes": [
      {
        "P": 1.5,
        "classe": "C"
      },
      {
        "P": 2.0,
        "classe": "C"
      },
      {
        "P": 2.5,
        "classe": "C"
      },
      {
        "P": 3.0,
        "classe": "C"
      },
      {
        "P": 3.5,
        "classe": "C"
      },
      {
        "P": 4.0,
        "classe": "M"
      },
      {
        "P": 4.5,
        "classe": "M"
      },
      {
        "P": 5.0,
        "classe": "M"
      },
      {
        "P": 6.0,
        "classe": "M"
      }
    ],
    "observacoes": "Classe BCPC da ficha, não declarar ISO 25358.",
    "fonteId": "F-LECHLER-AD",
    "fonteDetalhe": {
      "documento": "Lechler AD data sheet (BCPC)",
      "url": "https://documents.kramp.com/AD120015C_DK.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "id": "lechler-ad-120-04"
  },
  {
    "fabricante": "Albuz",
    "modelo": "AVI 11001",
    "serie": "AVI",
    "tipo": "lequeInducaoAr",
    "angulo": 110,
    "tamanhoIso": "01",
    "corIsoHex": "#F97316",
    "qRef": 0.4,
    "PRef": 3.0,
    "Pmin": 3.0,
    "Pmax": 5.0,
    "inducaoAr": true,
    "tabelaPressao": [
      {
        "P": 3.0,
        "qLMin": 0.4,
        "classe": "VC"
      },
      {
        "P": 4.0,
        "qLMin": 0.46,
        "classe": "C"
      },
      {
        "P": 5.0,
        "qLMin": 0.52,
        "classe": "C"
      }
    ],
    "classes": [
      {
        "P": 3.0,
        "classe": "VC"
      },
      {
        "P": 4.0,
        "classe": "C"
      },
      {
        "P": 5.0,
        "classe": "C"
      }
    ],
    "observacoes": "Altura de barra 50/60 cm.",
    "fonteId": "F-ALBUZ-AVI",
    "fonteDetalhe": {
      "documento": "Albuz catalogue 2024 AVI 110",
      "url": "https://albuz-spray.com/en/product/agricultural-nozzles/low-crops/low-crops-iso-avi-110.html",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "id": "albuz-avi-11001"
  },
  {
    "fabricante": "Albuz",
    "modelo": "AVI 110015",
    "serie": "AVI",
    "tipo": "lequeInducaoAr",
    "angulo": 110,
    "tamanhoIso": "015",
    "corIsoHex": "#2E7D32",
    "qRef": 0.6,
    "PRef": 3.0,
    "Pmin": 3.0,
    "Pmax": 5.0,
    "inducaoAr": true,
    "tabelaPressao": [
      {
        "P": 3.0,
        "qLMin": 0.6,
        "classe": "VC"
      },
      {
        "P": 4.0,
        "qLMin": 0.69,
        "classe": "C"
      },
      {
        "P": 5.0,
        "qLMin": 0.77,
        "classe": "C"
      }
    ],
    "classes": [
      {
        "P": 3.0,
        "classe": "VC"
      },
      {
        "P": 4.0,
        "classe": "C"
      },
      {
        "P": 5.0,
        "classe": "C"
      }
    ],
    "observacoes": "Altura de barra 50/60 cm.",
    "fonteId": "F-ALBUZ-AVI",
    "fonteDetalhe": {
      "documento": "Albuz catalogue 2024 AVI 110",
      "url": "https://albuz-spray.com/en/product/agricultural-nozzles/low-crops/low-crops-iso-avi-110.html",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "id": "albuz-avi-110015"
  },
  {
    "fabricante": "Albuz",
    "modelo": "AVI 11002",
    "serie": "AVI",
    "tipo": "lequeInducaoAr",
    "angulo": 110,
    "tamanhoIso": "02",
    "corIsoHex": "#EAB308",
    "qRef": 0.8,
    "PRef": 3.0,
    "Pmin": 3.0,
    "Pmax": 5.0,
    "inducaoAr": true,
    "tabelaPressao": [
      {
        "P": 3.0,
        "qLMin": 0.8,
        "classe": "VC"
      },
      {
        "P": 4.0,
        "qLMin": 0.91,
        "classe": "C"
      },
      {
        "P": 5.0,
        "qLMin": 1.03,
        "classe": "C"
      }
    ],
    "classes": [
      {
        "P": 3.0,
        "classe": "VC"
      },
      {
        "P": 4.0,
        "classe": "C"
      },
      {
        "P": 5.0,
        "classe": "C"
      }
    ],
    "observacoes": "Altura de barra 50/60 cm.",
    "fonteId": "F-ALBUZ-AVI",
    "fonteDetalhe": {
      "documento": "Albuz catalogue 2024 AVI 110",
      "url": "https://albuz-spray.com/en/product/agricultural-nozzles/low-crops/low-crops-iso-avi-110.html",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "id": "albuz-avi-11002"
  },
  {
    "fabricante": "Albuz",
    "modelo": "AVI 110025",
    "serie": "AVI",
    "tipo": "lequeInducaoAr",
    "angulo": 110,
    "tamanhoIso": "025",
    "corIsoHex": "#7E22CE",
    "qRef": 1.0,
    "PRef": 3.0,
    "Pmin": 3.0,
    "Pmax": 5.0,
    "inducaoAr": true,
    "tabelaPressao": [
      {
        "P": 3.0,
        "qLMin": 1.0,
        "classe": "VC"
      },
      {
        "P": 4.0,
        "qLMin": 1.15,
        "classe": "C"
      },
      {
        "P": 5.0,
        "qLMin": 1.29,
        "classe": "C"
      }
    ],
    "classes": [
      {
        "P": 3.0,
        "classe": "VC"
      },
      {
        "P": 4.0,
        "classe": "C"
      },
      {
        "P": 5.0,
        "classe": "C"
      }
    ],
    "observacoes": "Altura de barra 50/60 cm.",
    "fonteId": "F-ALBUZ-AVI",
    "fonteDetalhe": {
      "documento": "Albuz catalogue 2024 AVI 110",
      "url": "https://albuz-spray.com/en/product/agricultural-nozzles/low-crops/low-crops-iso-avi-110.html",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "id": "albuz-avi-110025"
  },
  {
    "fabricante": "Albuz",
    "modelo": "AVI 11003",
    "serie": "AVI",
    "tipo": "lequeInducaoAr",
    "angulo": 110,
    "tamanhoIso": "03",
    "corIsoHex": "#2563EB",
    "qRef": 1.2,
    "PRef": 3.0,
    "Pmin": 3.0,
    "Pmax": 5.0,
    "inducaoAr": true,
    "tabelaPressao": [
      {
        "P": 3.0,
        "qLMin": 1.2,
        "classe": "XC"
      },
      {
        "P": 4.0,
        "qLMin": 1.39,
        "classe": "C"
      },
      {
        "P": 5.0,
        "qLMin": 1.55,
        "classe": "C"
      }
    ],
    "classes": [
      {
        "P": 3.0,
        "classe": "XC"
      },
      {
        "P": 4.0,
        "classe": "C"
      },
      {
        "P": 5.0,
        "classe": "C"
      }
    ],
    "observacoes": "Altura de barra 50/60 cm.",
    "fonteId": "F-ALBUZ-AVI",
    "fonteDetalhe": {
      "documento": "Albuz catalogue 2024 AVI 110",
      "url": "https://albuz-spray.com/en/product/agricultural-nozzles/low-crops/low-crops-iso-avi-110.html",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "id": "albuz-avi-11003"
  },
  {
    "fabricante": "Albuz",
    "modelo": "AVI 11004",
    "serie": "AVI",
    "tipo": "lequeInducaoAr",
    "angulo": 110,
    "tamanhoIso": "04",
    "corIsoHex": "#DC2626",
    "qRef": 1.6,
    "PRef": 3.0,
    "Pmin": 3.0,
    "Pmax": 5.0,
    "inducaoAr": true,
    "tabelaPressao": [
      {
        "P": 3.0,
        "qLMin": 1.6,
        "classe": "XC"
      },
      {
        "P": 4.0,
        "qLMin": 1.85,
        "classe": "VC"
      },
      {
        "P": 5.0,
        "qLMin": 2.07,
        "classe": "VC"
      }
    ],
    "classes": [
      {
        "P": 3.0,
        "classe": "XC"
      },
      {
        "P": 4.0,
        "classe": "VC"
      },
      {
        "P": 5.0,
        "classe": "VC"
      }
    ],
    "observacoes": "Altura de barra 50/60 cm.",
    "fonteId": "F-ALBUZ-AVI",
    "fonteDetalhe": {
      "documento": "Albuz catalogue 2024 AVI 110",
      "url": "https://albuz-spray.com/en/product/agricultural-nozzles/low-crops/low-crops-iso-avi-110.html",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "id": "albuz-avi-11004"
  },
  {
    "fabricante": "Albuz",
    "modelo": "AVI 11005",
    "serie": "AVI",
    "tipo": "lequeInducaoAr",
    "angulo": 110,
    "tamanhoIso": "05",
    "corIsoHex": "#78350F",
    "qRef": 2.0,
    "PRef": 3.0,
    "Pmin": 3.0,
    "Pmax": 5.0,
    "inducaoAr": true,
    "tabelaPressao": [
      {
        "P": 3.0,
        "qLMin": 2.0,
        "classe": "XC"
      },
      {
        "P": 4.0,
        "qLMin": 2.31,
        "classe": "XC"
      },
      {
        "P": 5.0,
        "qLMin": 2.58,
        "classe": "VC"
      }
    ],
    "classes": [
      {
        "P": 3.0,
        "classe": "XC"
      },
      {
        "P": 4.0,
        "classe": "XC"
      },
      {
        "P": 5.0,
        "classe": "VC"
      }
    ],
    "observacoes": "Altura de barra 50/60 cm.",
    "fonteId": "F-ALBUZ-AVI",
    "fonteDetalhe": {
      "documento": "Albuz catalogue 2024 AVI 110",
      "url": "https://albuz-spray.com/en/product/agricultural-nozzles/low-crops/low-crops-iso-avi-110.html",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "id": "albuz-avi-11005"
  },
  {
    "fabricante": "Albuz",
    "modelo": "AVI 11006",
    "serie": "AVI",
    "tipo": "lequeInducaoAr",
    "angulo": 110,
    "tamanhoIso": "06",
    "corIsoHex": "#6B7280",
    "qRef": 2.4,
    "PRef": 3.0,
    "Pmin": 3.0,
    "Pmax": 5.0,
    "inducaoAr": true,
    "tabelaPressao": [
      {
        "P": 3.0,
        "qLMin": 2.4,
        "classe": "XC"
      },
      {
        "P": 4.0,
        "qLMin": 2.77,
        "classe": "XC"
      },
      {
        "P": 5.0,
        "qLMin": 3.1,
        "classe": "VC"
      }
    ],
    "classes": [
      {
        "P": 3.0,
        "classe": "XC"
      },
      {
        "P": 4.0,
        "classe": "XC"
      },
      {
        "P": 5.0,
        "classe": "VC"
      }
    ],
    "observacoes": "Altura de barra 50/60 cm.",
    "fonteId": "F-ALBUZ-AVI",
    "fonteDetalhe": {
      "documento": "Albuz catalogue 2024 AVI 110",
      "url": "https://albuz-spray.com/en/product/agricultural-nozzles/low-crops/low-crops-iso-avi-110.html",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "id": "albuz-avi-11006"
  },
  {
    "fabricante": "Albuz",
    "modelo": "AVI 11008",
    "serie": "AVI",
    "tipo": "lequeInducaoAr",
    "angulo": 110,
    "tamanhoIso": "08",
    "corIsoHex": "#FFFFFF",
    "qRef": 3.2,
    "PRef": 3.0,
    "Pmin": 3.0,
    "Pmax": 5.0,
    "inducaoAr": true,
    "tabelaPressao": [
      {
        "P": 3.0,
        "qLMin": 3.2,
        "classe": "XC"
      },
      {
        "P": 4.0,
        "qLMin": 3.7,
        "classe": "XC"
      },
      {
        "P": 5.0,
        "qLMin": 4.13,
        "classe": "XC"
      }
    ],
    "classes": [
      {
        "P": 3.0,
        "classe": "XC"
      },
      {
        "P": 4.0,
        "classe": "XC"
      },
      {
        "P": 5.0,
        "classe": "XC"
      }
    ],
    "observacoes": "Altura de barra 50/60 cm.",
    "fonteId": "F-ALBUZ-AVI",
    "fonteDetalhe": {
      "documento": "Albuz catalogue 2024 AVI 110",
      "url": "https://albuz-spray.com/en/product/agricultural-nozzles/low-crops/low-crops-iso-avi-110.html",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "id": "albuz-avi-11008"
  },
  {
    "fabricante": "Albuz",
    "modelo": "AVI 11010",
    "serie": "AVI",
    "tipo": "lequeInducaoAr",
    "angulo": 110,
    "tamanhoIso": "10",
    "corIsoHex": "#38BDF8",
    "qRef": 4.0,
    "PRef": 3.0,
    "Pmin": 3.0,
    "Pmax": 5.0,
    "inducaoAr": true,
    "tabelaPressao": [
      {
        "P": 3.0,
        "qLMin": 4.0,
        "classe": "XC"
      },
      {
        "P": 4.0,
        "qLMin": 4.62,
        "classe": "XC"
      },
      {
        "P": 5.0,
        "qLMin": 5.16,
        "classe": "XC"
      }
    ],
    "classes": [
      {
        "P": 3.0,
        "classe": "XC"
      },
      {
        "P": 4.0,
        "classe": "XC"
      },
      {
        "P": 5.0,
        "classe": "XC"
      }
    ],
    "observacoes": "Altura de barra 50/60 cm.",
    "fonteId": "F-ALBUZ-AVI",
    "fonteDetalhe": {
      "documento": "Albuz catalogue 2024 AVI 110",
      "url": "https://albuz-spray.com/en/product/agricultural-nozzles/low-crops/low-crops-iso-avi-110.html",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "id": "albuz-avi-11010"
  },
  {
    "fabricante": "Albuz",
    "modelo": "CVI 110015",
    "serie": "CVI",
    "tipo": "lequeInducaoAr",
    "angulo": 110,
    "tamanhoIso": "015",
    "corIsoHex": "#2E7D32",
    "qRef": 0.6,
    "PRef": 3.0,
    "Pmin": 1.5,
    "Pmax": 5.0,
    "inducaoAr": true,
    "tabelaPressao": [
      {
        "P": 1.5,
        "qLMin": 0.42,
        "classe": "VC"
      },
      {
        "P": 2.0,
        "qLMin": 0.49,
        "classe": "VC"
      },
      {
        "P": 2.5,
        "qLMin": 0.54,
        "classe": "VC"
      },
      {
        "P": 3.0,
        "qLMin": 0.6,
        "classe": "VC"
      },
      {
        "P": 4.0,
        "qLMin": 0.69,
        "classe": "C"
      },
      {
        "P": 5.0,
        "qLMin": 0.77,
        "classe": "C"
      }
    ],
    "classes": [
      {
        "P": 1.5,
        "classe": "VC"
      },
      {
        "P": 2.0,
        "classe": "VC"
      },
      {
        "P": 2.5,
        "classe": "VC"
      },
      {
        "P": 3.0,
        "classe": "VC"
      },
      {
        "P": 4.0,
        "classe": "C"
      },
      {
        "P": 5.0,
        "classe": "C"
      }
    ],
    "observacoes": "Classes a 4-5 bar dos tamanhos 04/05 pendentes de conferência visual.",
    "fonteId": "F-ALBUZ-CVI",
    "fonteDetalhe": {
      "documento": "Albuz catalogue 2024 CVI 110",
      "url": "https://albuz-spray.com/en/pdf/grande-culture-buse-CVI-110.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "id": "albuz-cvi-110015"
  },
  {
    "fabricante": "Albuz",
    "modelo": "CVI 11002",
    "serie": "CVI",
    "tipo": "lequeInducaoAr",
    "angulo": 110,
    "tamanhoIso": "02",
    "corIsoHex": "#EAB308",
    "qRef": 0.8,
    "PRef": 3.0,
    "Pmin": 1.5,
    "Pmax": 5.0,
    "inducaoAr": true,
    "tabelaPressao": [
      {
        "P": 1.5,
        "qLMin": 0.57,
        "classe": "VC"
      },
      {
        "P": 2.0,
        "qLMin": 0.66,
        "classe": "VC"
      },
      {
        "P": 2.5,
        "qLMin": 0.73,
        "classe": "VC"
      },
      {
        "P": 3.0,
        "qLMin": 0.8,
        "classe": "C"
      },
      {
        "P": 4.0,
        "qLMin": 0.91,
        "classe": "C"
      },
      {
        "P": 5.0,
        "qLMin": 1.03,
        "classe": "C"
      }
    ],
    "classes": [
      {
        "P": 1.5,
        "classe": "VC"
      },
      {
        "P": 2.0,
        "classe": "VC"
      },
      {
        "P": 2.5,
        "classe": "VC"
      },
      {
        "P": 3.0,
        "classe": "C"
      },
      {
        "P": 4.0,
        "classe": "C"
      },
      {
        "P": 5.0,
        "classe": "C"
      }
    ],
    "observacoes": "Classes a 4-5 bar dos tamanhos 04/05 pendentes de conferência visual.",
    "fonteId": "F-ALBUZ-CVI",
    "fonteDetalhe": {
      "documento": "Albuz catalogue 2024 CVI 110",
      "url": "https://albuz-spray.com/en/pdf/grande-culture-buse-CVI-110.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "id": "albuz-cvi-11002"
  },
  {
    "fabricante": "Albuz",
    "modelo": "CVI 110025",
    "serie": "CVI",
    "tipo": "lequeInducaoAr",
    "angulo": 110,
    "tamanhoIso": "025",
    "corIsoHex": "#7E22CE",
    "qRef": 1.0,
    "PRef": 3.0,
    "Pmin": 1.5,
    "Pmax": 5.0,
    "inducaoAr": true,
    "tabelaPressao": [
      {
        "P": 1.5,
        "qLMin": 0.71,
        "classe": "VC"
      },
      {
        "P": 2.0,
        "qLMin": 0.82,
        "classe": "VC"
      },
      {
        "P": 2.5,
        "qLMin": 0.91,
        "classe": "C"
      },
      {
        "P": 3.0,
        "qLMin": 1.0,
        "classe": "C"
      },
      {
        "P": 4.0,
        "qLMin": 1.15,
        "classe": "C"
      },
      {
        "P": 5.0,
        "qLMin": 1.29,
        "classe": "C"
      }
    ],
    "classes": [
      {
        "P": 1.5,
        "classe": "VC"
      },
      {
        "P": 2.0,
        "classe": "VC"
      },
      {
        "P": 2.5,
        "classe": "C"
      },
      {
        "P": 3.0,
        "classe": "C"
      },
      {
        "P": 4.0,
        "classe": "C"
      },
      {
        "P": 5.0,
        "classe": "C"
      }
    ],
    "observacoes": "Classes a 4-5 bar dos tamanhos 04/05 pendentes de conferência visual.",
    "fonteId": "F-ALBUZ-CVI",
    "fonteDetalhe": {
      "documento": "Albuz catalogue 2024 CVI 110",
      "url": "https://albuz-spray.com/en/pdf/grande-culture-buse-CVI-110.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "id": "albuz-cvi-110025"
  },
  {
    "fabricante": "Albuz",
    "modelo": "CVI 11003",
    "serie": "CVI",
    "tipo": "lequeInducaoAr",
    "angulo": 110,
    "tamanhoIso": "03",
    "corIsoHex": "#2563EB",
    "qRef": 1.2,
    "PRef": 3.0,
    "Pmin": 1.5,
    "Pmax": 5.0,
    "inducaoAr": true,
    "tabelaPressao": [
      {
        "P": 1.5,
        "qLMin": 0.85,
        "classe": "VC"
      },
      {
        "P": 2.0,
        "qLMin": 0.98,
        "classe": "VC"
      },
      {
        "P": 2.5,
        "qLMin": 1.1,
        "classe": "C"
      },
      {
        "P": 3.0,
        "qLMin": 1.2,
        "classe": "C"
      },
      {
        "P": 4.0,
        "qLMin": 1.39,
        "classe": "C"
      },
      {
        "P": 5.0,
        "qLMin": 1.55,
        "classe": "C"
      }
    ],
    "classes": [
      {
        "P": 1.5,
        "classe": "VC"
      },
      {
        "P": 2.0,
        "classe": "VC"
      },
      {
        "P": 2.5,
        "classe": "C"
      },
      {
        "P": 3.0,
        "classe": "C"
      },
      {
        "P": 4.0,
        "classe": "C"
      },
      {
        "P": 5.0,
        "classe": "C"
      }
    ],
    "observacoes": "Classes a 4-5 bar dos tamanhos 04/05 pendentes de conferência visual.",
    "fonteId": "F-ALBUZ-CVI",
    "fonteDetalhe": {
      "documento": "Albuz catalogue 2024 CVI 110",
      "url": "https://albuz-spray.com/en/pdf/grande-culture-buse-CVI-110.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "id": "albuz-cvi-11003"
  },
  {
    "fabricante": "Albuz",
    "modelo": "CVI 11004",
    "serie": "CVI",
    "tipo": "lequeInducaoAr",
    "angulo": 110,
    "tamanhoIso": "04",
    "corIsoHex": "#DC2626",
    "qRef": 1.6,
    "PRef": 3.0,
    "Pmin": 1.5,
    "Pmax": 5.0,
    "inducaoAr": true,
    "tabelaPressao": [
      {
        "P": 1.5,
        "qLMin": 1.13,
        "classe": "VC"
      },
      {
        "P": 2.0,
        "qLMin": 1.31,
        "classe": "C"
      },
      {
        "P": 2.5,
        "qLMin": 1.46,
        "classe": "C"
      },
      {
        "P": 3.0,
        "qLMin": 1.6,
        "classe": "C"
      },
      {
        "P": 4.0,
        "qLMin": 1.85
      },
      {
        "P": 5.0,
        "qLMin": 2.07
      }
    ],
    "classes": [
      {
        "P": 1.5,
        "classe": "VC"
      },
      {
        "P": 2.0,
        "classe": "C"
      },
      {
        "P": 2.5,
        "classe": "C"
      },
      {
        "P": 3.0,
        "classe": "C"
      }
    ],
    "observacoes": "Classes a 4-5 bar dos tamanhos 04/05 pendentes de conferência visual.",
    "fonteId": "F-ALBUZ-CVI",
    "fonteDetalhe": {
      "documento": "Albuz catalogue 2024 CVI 110",
      "url": "https://albuz-spray.com/en/pdf/grande-culture-buse-CVI-110.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "id": "albuz-cvi-11004"
  },
  {
    "fabricante": "Albuz",
    "modelo": "CVI 11005",
    "serie": "CVI",
    "tipo": "lequeInducaoAr",
    "angulo": 110,
    "tamanhoIso": "05",
    "corIsoHex": "#78350F",
    "qRef": 2.0,
    "PRef": 3.0,
    "Pmin": 1.5,
    "Pmax": 5.0,
    "inducaoAr": true,
    "tabelaPressao": [
      {
        "P": 1.5,
        "qLMin": 1.41,
        "classe": "VC"
      },
      {
        "P": 2.0,
        "qLMin": 1.63,
        "classe": "C"
      },
      {
        "P": 2.5,
        "qLMin": 1.82,
        "classe": "C"
      },
      {
        "P": 3.0,
        "qLMin": 2.0,
        "classe": "C"
      },
      {
        "P": 4.0,
        "qLMin": 2.31
      },
      {
        "P": 5.0,
        "qLMin": 2.58
      }
    ],
    "classes": [
      {
        "P": 1.5,
        "classe": "VC"
      },
      {
        "P": 2.0,
        "classe": "C"
      },
      {
        "P": 2.5,
        "classe": "C"
      },
      {
        "P": 3.0,
        "classe": "C"
      }
    ],
    "observacoes": "Classes a 4-5 bar dos tamanhos 04/05 pendentes de conferência visual.",
    "fonteId": "F-ALBUZ-CVI",
    "fonteDetalhe": {
      "documento": "Albuz catalogue 2024 CVI 110",
      "url": "https://albuz-spray.com/en/pdf/grande-culture-buse-CVI-110.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "id": "albuz-cvi-11005"
  },
  {
    "fabricante": "Albuz",
    "modelo": "AVI-TWIN 11001",
    "serie": "AVI-TWIN",
    "tipo": "duploLeque",
    "angulo": 110,
    "tamanhoIso": "01",
    "corIsoHex": "#F97316",
    "qRef": 0.4,
    "PRef": 3.0,
    "Pmin": 3.0,
    "Pmax": 5.0,
    "inducaoAr": true,
    "tabelaPressao": [
      {
        "P": 3.0,
        "qLMin": 0.4,
        "classe": "XC"
      },
      {
        "P": 4.0,
        "qLMin": 0.46,
        "classe": "XC"
      },
      {
        "P": 5.0,
        "qLMin": 0.52,
        "classe": "C"
      }
    ],
    "classes": [
      {
        "P": 3.0,
        "classe": "XC"
      },
      {
        "P": 4.0,
        "classe": "XC"
      },
      {
        "P": 5.0,
        "classe": "C"
      }
    ],
    "observacoes": "Classes XG/TG/G da fonte mapeadas para XC/VC/C.",
    "fonteId": "F-ALBUZ-AVI-TWIN",
    "fonteDetalhe": {
      "documento": "Albuz catalogue 2024 AVI-TWIN 110",
      "url": "https://albuz-spray.com/en/pdf/grande-culture-buse-AVI-TWIN-110.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "id": "albuz-avi-twin-11001"
  },
  {
    "fabricante": "Albuz",
    "modelo": "AVI-TWIN 110015",
    "serie": "AVI-TWIN",
    "tipo": "duploLeque",
    "angulo": 110,
    "tamanhoIso": "015",
    "corIsoHex": "#2E7D32",
    "qRef": 0.6,
    "PRef": 3.0,
    "Pmin": 3.0,
    "Pmax": 5.0,
    "inducaoAr": true,
    "tabelaPressao": [
      {
        "P": 3.0,
        "qLMin": 0.6,
        "classe": "XC"
      },
      {
        "P": 4.0,
        "qLMin": 0.69,
        "classe": "XC"
      },
      {
        "P": 5.0,
        "qLMin": 0.77,
        "classe": "C"
      }
    ],
    "classes": [
      {
        "P": 3.0,
        "classe": "XC"
      },
      {
        "P": 4.0,
        "classe": "XC"
      },
      {
        "P": 5.0,
        "classe": "C"
      }
    ],
    "observacoes": "Classes XG/TG/G da fonte mapeadas para XC/VC/C.",
    "fonteId": "F-ALBUZ-AVI-TWIN",
    "fonteDetalhe": {
      "documento": "Albuz catalogue 2024 AVI-TWIN 110",
      "url": "https://albuz-spray.com/en/pdf/grande-culture-buse-AVI-TWIN-110.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "id": "albuz-avi-twin-110015"
  },
  {
    "fabricante": "Albuz",
    "modelo": "AVI-TWIN 11002",
    "serie": "AVI-TWIN",
    "tipo": "duploLeque",
    "angulo": 110,
    "tamanhoIso": "02",
    "corIsoHex": "#EAB308",
    "qRef": 0.8,
    "PRef": 3.0,
    "Pmin": 3.0,
    "Pmax": 5.0,
    "inducaoAr": true,
    "tabelaPressao": [
      {
        "P": 3.0,
        "qLMin": 0.8,
        "classe": "XC"
      },
      {
        "P": 4.0,
        "qLMin": 0.91,
        "classe": "XC"
      },
      {
        "P": 5.0,
        "qLMin": 1.03,
        "classe": "C"
      }
    ],
    "classes": [
      {
        "P": 3.0,
        "classe": "XC"
      },
      {
        "P": 4.0,
        "classe": "XC"
      },
      {
        "P": 5.0,
        "classe": "C"
      }
    ],
    "observacoes": "Classes XG/TG/G da fonte mapeadas para XC/VC/C.",
    "fonteId": "F-ALBUZ-AVI-TWIN",
    "fonteDetalhe": {
      "documento": "Albuz catalogue 2024 AVI-TWIN 110",
      "url": "https://albuz-spray.com/en/pdf/grande-culture-buse-AVI-TWIN-110.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "id": "albuz-avi-twin-11002"
  },
  {
    "fabricante": "Albuz",
    "modelo": "AVI-TWIN 110025",
    "serie": "AVI-TWIN",
    "tipo": "duploLeque",
    "angulo": 110,
    "tamanhoIso": "025",
    "corIsoHex": "#7E22CE",
    "qRef": 1.0,
    "PRef": 3.0,
    "Pmin": 3.0,
    "Pmax": 5.0,
    "inducaoAr": true,
    "tabelaPressao": [
      {
        "P": 3.0,
        "qLMin": 1.0,
        "classe": "XC"
      },
      {
        "P": 4.0,
        "qLMin": 1.15,
        "classe": "XC"
      },
      {
        "P": 5.0,
        "qLMin": 1.29,
        "classe": "VC"
      }
    ],
    "classes": [
      {
        "P": 3.0,
        "classe": "XC"
      },
      {
        "P": 4.0,
        "classe": "XC"
      },
      {
        "P": 5.0,
        "classe": "VC"
      }
    ],
    "observacoes": "Classes XG/TG/G da fonte mapeadas para XC/VC/C.",
    "fonteId": "F-ALBUZ-AVI-TWIN",
    "fonteDetalhe": {
      "documento": "Albuz catalogue 2024 AVI-TWIN 110",
      "url": "https://albuz-spray.com/en/pdf/grande-culture-buse-AVI-TWIN-110.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "id": "albuz-avi-twin-110025"
  },
  {
    "fabricante": "Albuz",
    "modelo": "AVI-TWIN 11003",
    "serie": "AVI-TWIN",
    "tipo": "duploLeque",
    "angulo": 110,
    "tamanhoIso": "03",
    "corIsoHex": "#2563EB",
    "qRef": 1.2,
    "PRef": 3.0,
    "Pmin": 3.0,
    "Pmax": 5.0,
    "inducaoAr": true,
    "tabelaPressao": [
      {
        "P": 3.0,
        "qLMin": 1.2,
        "classe": "XC"
      },
      {
        "P": 4.0,
        "qLMin": 1.39,
        "classe": "XC"
      },
      {
        "P": 5.0,
        "qLMin": 1.55,
        "classe": "VC"
      }
    ],
    "classes": [
      {
        "P": 3.0,
        "classe": "XC"
      },
      {
        "P": 4.0,
        "classe": "XC"
      },
      {
        "P": 5.0,
        "classe": "VC"
      }
    ],
    "observacoes": "Classes XG/TG/G da fonte mapeadas para XC/VC/C.",
    "fonteId": "F-ALBUZ-AVI-TWIN",
    "fonteDetalhe": {
      "documento": "Albuz catalogue 2024 AVI-TWIN 110",
      "url": "https://albuz-spray.com/en/pdf/grande-culture-buse-AVI-TWIN-110.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "id": "albuz-avi-twin-11003"
  },
  {
    "fabricante": "Albuz",
    "modelo": "AVI-TWIN 11004",
    "serie": "AVI-TWIN",
    "tipo": "duploLeque",
    "angulo": 110,
    "tamanhoIso": "04",
    "corIsoHex": "#DC2626",
    "qRef": 1.6,
    "PRef": 3.0,
    "Pmin": 3.0,
    "Pmax": 5.0,
    "inducaoAr": true,
    "tabelaPressao": [
      {
        "P": 3.0,
        "qLMin": 1.6,
        "classe": "XC"
      },
      {
        "P": 4.0,
        "qLMin": 1.85,
        "classe": "XC"
      },
      {
        "P": 5.0,
        "qLMin": 2.07,
        "classe": "VC"
      }
    ],
    "classes": [
      {
        "P": 3.0,
        "classe": "XC"
      },
      {
        "P": 4.0,
        "classe": "XC"
      },
      {
        "P": 5.0,
        "classe": "VC"
      }
    ],
    "observacoes": "Classes XG/TG/G da fonte mapeadas para XC/VC/C.",
    "fonteId": "F-ALBUZ-AVI-TWIN",
    "fonteDetalhe": {
      "documento": "Albuz catalogue 2024 AVI-TWIN 110",
      "url": "https://albuz-spray.com/en/pdf/grande-culture-buse-AVI-TWIN-110.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "id": "albuz-avi-twin-11004"
  },
  {
    "fabricante": "Albuz",
    "modelo": "AVI-TWIN 11005",
    "serie": "AVI-TWIN",
    "tipo": "duploLeque",
    "angulo": 110,
    "tamanhoIso": "05",
    "corIsoHex": "#78350F",
    "qRef": 2.0,
    "PRef": 3.0,
    "Pmin": 3.0,
    "Pmax": 5.0,
    "inducaoAr": true,
    "tabelaPressao": [
      {
        "P": 3.0,
        "qLMin": 2.0,
        "classe": "XC"
      },
      {
        "P": 4.0,
        "qLMin": 2.31,
        "classe": "XC"
      },
      {
        "P": 5.0,
        "qLMin": 2.58,
        "classe": "VC"
      }
    ],
    "classes": [
      {
        "P": 3.0,
        "classe": "XC"
      },
      {
        "P": 4.0,
        "classe": "XC"
      },
      {
        "P": 5.0,
        "classe": "VC"
      }
    ],
    "observacoes": "Classes XG/TG/G da fonte mapeadas para XC/VC/C.",
    "fonteId": "F-ALBUZ-AVI-TWIN",
    "fonteDetalhe": {
      "documento": "Albuz catalogue 2024 AVI-TWIN 110",
      "url": "https://albuz-spray.com/en/pdf/grande-culture-buse-AVI-TWIN-110.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "id": "albuz-avi-twin-11005"
  },
  {
    "fabricante": "Albuz",
    "modelo": "AVI-TWIN 11006",
    "serie": "AVI-TWIN",
    "tipo": "duploLeque",
    "angulo": 110,
    "tamanhoIso": "06",
    "corIsoHex": "#6B7280",
    "qRef": 2.4,
    "PRef": 3.0,
    "Pmin": 3.0,
    "Pmax": 5.0,
    "inducaoAr": true,
    "tabelaPressao": [
      {
        "P": 3.0,
        "qLMin": 2.4,
        "classe": "XC"
      },
      {
        "P": 4.0,
        "qLMin": 2.77,
        "classe": "XC"
      },
      {
        "P": 5.0,
        "qLMin": 3.1,
        "classe": "XC"
      }
    ],
    "classes": [
      {
        "P": 3.0,
        "classe": "XC"
      },
      {
        "P": 4.0,
        "classe": "XC"
      },
      {
        "P": 5.0,
        "classe": "XC"
      }
    ],
    "observacoes": "Classes XG/TG/G da fonte mapeadas para XC/VC/C.",
    "fonteId": "F-ALBUZ-AVI-TWIN",
    "fonteDetalhe": {
      "documento": "Albuz catalogue 2024 AVI-TWIN 110",
      "url": "https://albuz-spray.com/en/pdf/grande-culture-buse-AVI-TWIN-110.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "id": "albuz-avi-twin-11006"
  },
  {
    "fabricante": "Wilger",
    "modelo": "ER110-015",
    "serie": "ER",
    "tipo": "lequeAmpliada",
    "angulo": 110,
    "tamanhoIso": "015",
    "corIsoHex": "#2E7D32",
    "qRef": 0.419,
    "PRef": 1.5,
    "Pmin": 1.5,
    "Pmax": 6.0,
    "inducaoAr": false,
    "tabelaPressao": [
      {
        "P": 1.5,
        "qLMin": 0.419,
        "classe": "F",
        "dv05Um": 151,
        "pctMenor141Um": 42,
        "pctMenor600Um": 100
      },
      {
        "P": 2.0,
        "qLMin": 0.484,
        "classe": "F",
        "dv05Um": 145,
        "pctMenor141Um": 46,
        "pctMenor600Um": 100
      },
      {
        "P": 3.0,
        "qLMin": 0.592,
        "classe": "F",
        "dv05Um": 137,
        "pctMenor141Um": 53,
        "pctMenor600Um": 100
      },
      {
        "P": 4.0,
        "qLMin": 0.684,
        "classe": "F",
        "dv05Um": 132,
        "pctMenor141Um": 58,
        "pctMenor600Um": 100
      },
      {
        "P": 5.0,
        "qLMin": 0.765,
        "classe": "F",
        "dv05Um": 127,
        "pctMenor141Um": 61,
        "pctMenor600Um": 100
      },
      {
        "P": 6.0,
        "qLMin": 0.838,
        "classe": "F",
        "dv05Um": 124,
        "pctMenor141Um": 64,
        "pctMenor600Um": 100
      }
    ],
    "classes": [
      {
        "P": 1.5,
        "classe": "F"
      },
      {
        "P": 2.0,
        "classe": "F"
      },
      {
        "P": 3.0,
        "classe": "F"
      },
      {
        "P": 4.0,
        "classe": "F"
      },
      {
        "P": 5.0,
        "classe": "F"
      },
      {
        "P": 6.0,
        "classe": "F"
      }
    ],
    "observacoes": "Classe ASABE S572.1, VMD e finos da tabela oficial; selo PWM do fabricante.",
    "fonteId": "F-WILGER-ER",
    "fonteDetalhe": {
      "documento": "Wilger Combo-Jet Spray Tip Charts metric Mar 2022",
      "url": "https://www.wilger.net/wp-content/uploads/Brochures/CJTC%20Brochures/cjtc_brochure_lha.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "pwmCompativel": true,
    "id": "wilger-er110-015"
  },
  {
    "fabricante": "Wilger",
    "modelo": "SR110-015",
    "serie": "SR",
    "tipo": "lequePreOrificio",
    "angulo": 110,
    "tamanhoIso": "015",
    "corIsoHex": "#2E7D32",
    "qRef": 0.419,
    "PRef": 1.5,
    "Pmin": 1.5,
    "Pmax": 6.0,
    "inducaoAr": false,
    "tabelaPressao": [
      {
        "P": 1.5,
        "qLMin": 0.419,
        "classe": "F",
        "dv05Um": 233,
        "pctMenor141Um": 19,
        "pctMenor600Um": 98
      },
      {
        "P": 2.0,
        "qLMin": 0.484,
        "classe": "F",
        "dv05Um": 217,
        "pctMenor141Um": 23,
        "pctMenor600Um": 98
      },
      {
        "P": 3.0,
        "qLMin": 0.592,
        "classe": "F",
        "dv05Um": 195,
        "pctMenor141Um": 30,
        "pctMenor600Um": 98
      },
      {
        "P": 4.0,
        "qLMin": 0.684,
        "classe": "F",
        "dv05Um": 179,
        "pctMenor141Um": 34,
        "pctMenor600Um": 98
      },
      {
        "P": 5.0,
        "qLMin": 0.765,
        "classe": "F",
        "dv05Um": 167,
        "pctMenor141Um": 37,
        "pctMenor600Um": 98
      },
      {
        "P": 6.0,
        "qLMin": 0.838,
        "classe": "F",
        "dv05Um": 157,
        "pctMenor141Um": 40,
        "pctMenor600Um": 98
      }
    ],
    "classes": [
      {
        "P": 1.5,
        "classe": "F"
      },
      {
        "P": 2.0,
        "classe": "F"
      },
      {
        "P": 3.0,
        "classe": "F"
      },
      {
        "P": 4.0,
        "classe": "F"
      },
      {
        "P": 5.0,
        "classe": "F"
      },
      {
        "P": 6.0,
        "classe": "F"
      }
    ],
    "observacoes": "Classe ASABE S572.1, VMD e finos da tabela oficial; selo PWM do fabricante.",
    "fonteId": "F-WILGER-SR",
    "fonteDetalhe": {
      "documento": "Wilger Combo-Jet Spray Tip Charts metric Mar 2022",
      "url": "https://www.wilger.net/wp-content/uploads/Brochures/CJTC%20Brochures/cjtc_brochure_lha.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "pwmCompativel": true,
    "id": "wilger-sr110-015"
  },
  {
    "fabricante": "Wilger",
    "modelo": "MR110-015",
    "serie": "MR",
    "tipo": "lequePreOrificio",
    "angulo": 110,
    "tamanhoIso": "015",
    "corIsoHex": "#2E7D32",
    "qRef": 0.419,
    "PRef": 1.5,
    "Pmin": 1.5,
    "Pmax": 6.0,
    "inducaoAr": false,
    "tabelaPressao": [
      {
        "P": 1.5,
        "qLMin": 0.419,
        "classe": "C",
        "dv05Um": 379,
        "pctMenor141Um": 6,
        "pctMenor600Um": 87
      },
      {
        "P": 2.0,
        "qLMin": 0.484,
        "classe": "M",
        "dv05Um": 327,
        "pctMenor141Um": 11,
        "pctMenor600Um": 94
      },
      {
        "P": 3.0,
        "qLMin": 0.592,
        "classe": "M",
        "dv05Um": 266,
        "pctMenor141Um": 17,
        "pctMenor600Um": 98
      },
      {
        "P": 4.0,
        "qLMin": 0.684,
        "classe": "F",
        "dv05Um": 229,
        "pctMenor141Um": 22,
        "pctMenor600Um": 99
      },
      {
        "P": 5.0,
        "qLMin": 0.765,
        "classe": "F",
        "dv05Um": 204,
        "pctMenor141Um": 26,
        "pctMenor600Um": 99
      },
      {
        "P": 6.0,
        "qLMin": 0.838,
        "classe": "F",
        "dv05Um": 186,
        "pctMenor141Um": 29,
        "pctMenor600Um": 100
      }
    ],
    "classes": [
      {
        "P": 1.5,
        "classe": "C"
      },
      {
        "P": 2.0,
        "classe": "M"
      },
      {
        "P": 3.0,
        "classe": "M"
      },
      {
        "P": 4.0,
        "classe": "F"
      },
      {
        "P": 5.0,
        "classe": "F"
      },
      {
        "P": 6.0,
        "classe": "F"
      }
    ],
    "observacoes": "Classe ASABE S572.1, VMD e finos da tabela oficial; selo PWM do fabricante.",
    "fonteId": "F-WILGER-MR",
    "fonteDetalhe": {
      "documento": "Wilger Combo-Jet Spray Tip Charts metric Mar 2022",
      "url": "https://www.wilger.net/wp-content/uploads/Brochures/CJTC%20Brochures/cjtc_brochure_lha.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "pwmCompativel": true,
    "id": "wilger-mr110-015"
  },
  {
    "fabricante": "Wilger",
    "modelo": "DR110-015",
    "serie": "DR",
    "tipo": "lequePreOrificio",
    "angulo": 110,
    "tamanhoIso": "015",
    "corIsoHex": "#2E7D32",
    "qRef": 0.419,
    "PRef": 1.5,
    "Pmin": 1.5,
    "Pmax": 6.0,
    "inducaoAr": false,
    "tabelaPressao": [
      {
        "P": 1.5,
        "qLMin": 0.419,
        "classe": "VC",
        "dv05Um": 414,
        "pctMenor141Um": 4,
        "pctMenor600Um": 88
      },
      {
        "P": 2.0,
        "qLMin": 0.484,
        "classe": "C",
        "dv05Um": 371,
        "pctMenor141Um": 7,
        "pctMenor600Um": 91
      },
      {
        "P": 3.0,
        "qLMin": 0.592,
        "classe": "M",
        "dv05Um": 318,
        "pctMenor141Um": 11,
        "pctMenor600Um": 94
      },
      {
        "P": 4.0,
        "qLMin": 0.684,
        "classe": "M",
        "dv05Um": 284,
        "pctMenor141Um": 13,
        "pctMenor600Um": 96
      },
      {
        "P": 5.0,
        "qLMin": 0.765,
        "classe": "M",
        "dv05Um": 261,
        "pctMenor141Um": 16,
        "pctMenor600Um": 97
      },
      {
        "P": 6.0,
        "qLMin": 0.838,
        "classe": "M",
        "dv05Um": 243,
        "pctMenor141Um": 17,
        "pctMenor600Um": 97
      }
    ],
    "classes": [
      {
        "P": 1.5,
        "classe": "VC"
      },
      {
        "P": 2.0,
        "classe": "C"
      },
      {
        "P": 3.0,
        "classe": "M"
      },
      {
        "P": 4.0,
        "classe": "M"
      },
      {
        "P": 5.0,
        "classe": "M"
      },
      {
        "P": 6.0,
        "classe": "M"
      }
    ],
    "observacoes": "Classe ASABE S572.1, VMD e finos da tabela oficial; selo PWM do fabricante.",
    "fonteId": "F-WILGER-DR",
    "fonteDetalhe": {
      "documento": "Wilger Combo-Jet Spray Tip Charts metric Mar 2022",
      "url": "https://www.wilger.net/wp-content/uploads/Brochures/CJTC%20Brochures/cjtc_brochure_lha.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "pwmCompativel": true,
    "id": "wilger-dr110-015"
  },
  {
    "fabricante": "Wilger",
    "modelo": "ER110-02",
    "serie": "ER",
    "tipo": "lequeAmpliada",
    "angulo": 110,
    "tamanhoIso": "02",
    "corIsoHex": "#EAB308",
    "qRef": 0.558,
    "PRef": 1.5,
    "Pmin": 1.5,
    "Pmax": 6.0,
    "inducaoAr": false,
    "tabelaPressao": [
      {
        "P": 1.5,
        "qLMin": 0.558,
        "classe": "F",
        "dv05Um": 170,
        "pctMenor141Um": 33,
        "pctMenor600Um": 100
      },
      {
        "P": 2.0,
        "qLMin": 0.645,
        "classe": "F",
        "dv05Um": 161,
        "pctMenor141Um": 39,
        "pctMenor600Um": 100
      },
      {
        "P": 3.0,
        "qLMin": 0.79,
        "classe": "F",
        "dv05Um": 148,
        "pctMenor141Um": 46,
        "pctMenor600Um": 100
      },
      {
        "P": 4.0,
        "qLMin": 0.912,
        "classe": "F",
        "dv05Um": 139,
        "pctMenor141Um": 52,
        "pctMenor600Um": 100
      },
      {
        "P": 5.0,
        "qLMin": 1.019,
        "classe": "F",
        "dv05Um": 132,
        "pctMenor141Um": 56,
        "pctMenor600Um": 100
      },
      {
        "P": 6.0,
        "qLMin": 1.117,
        "classe": "F",
        "dv05Um": 126,
        "pctMenor141Um": 59,
        "pctMenor600Um": 100
      }
    ],
    "classes": [
      {
        "P": 1.5,
        "classe": "F"
      },
      {
        "P": 2.0,
        "classe": "F"
      },
      {
        "P": 3.0,
        "classe": "F"
      },
      {
        "P": 4.0,
        "classe": "F"
      },
      {
        "P": 5.0,
        "classe": "F"
      },
      {
        "P": 6.0,
        "classe": "F"
      }
    ],
    "observacoes": "Classe ASABE S572.1, VMD e finos da tabela oficial; selo PWM do fabricante.",
    "fonteId": "F-WILGER-ER",
    "fonteDetalhe": {
      "documento": "Wilger Combo-Jet Spray Tip Charts metric Mar 2022",
      "url": "https://www.wilger.net/wp-content/uploads/Brochures/CJTC%20Brochures/cjtc_brochure_lha.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "pwmCompativel": true,
    "id": "wilger-er110-02"
  },
  {
    "fabricante": "Wilger",
    "modelo": "SR110-02",
    "serie": "SR",
    "tipo": "lequePreOrificio",
    "angulo": 110,
    "tamanhoIso": "02",
    "corIsoHex": "#EAB308",
    "qRef": 0.558,
    "PRef": 1.5,
    "Pmin": 1.5,
    "Pmax": 6.0,
    "inducaoAr": false,
    "tabelaPressao": [
      {
        "P": 1.5,
        "qLMin": 0.558,
        "classe": "F",
        "dv05Um": 233,
        "pctMenor141Um": 19,
        "pctMenor600Um": 99
      },
      {
        "P": 2.0,
        "qLMin": 0.645,
        "classe": "F",
        "dv05Um": 220,
        "pctMenor141Um": 22,
        "pctMenor600Um": 99
      },
      {
        "P": 3.0,
        "qLMin": 0.79,
        "classe": "F",
        "dv05Um": 202,
        "pctMenor141Um": 27,
        "pctMenor600Um": 99
      },
      {
        "P": 4.0,
        "qLMin": 0.912,
        "classe": "F",
        "dv05Um": 189,
        "pctMenor141Um": 30,
        "pctMenor600Um": 99
      },
      {
        "P": 5.0,
        "qLMin": 1.019,
        "classe": "F",
        "dv05Um": 179,
        "pctMenor141Um": 33,
        "pctMenor600Um": 99
      },
      {
        "P": 6.0,
        "qLMin": 1.117,
        "classe": "F",
        "dv05Um": 171,
        "pctMenor141Um": 35,
        "pctMenor600Um": 99
      }
    ],
    "classes": [
      {
        "P": 1.5,
        "classe": "F"
      },
      {
        "P": 2.0,
        "classe": "F"
      },
      {
        "P": 3.0,
        "classe": "F"
      },
      {
        "P": 4.0,
        "classe": "F"
      },
      {
        "P": 5.0,
        "classe": "F"
      },
      {
        "P": 6.0,
        "classe": "F"
      }
    ],
    "observacoes": "Classe ASABE S572.1, VMD e finos da tabela oficial; selo PWM do fabricante.",
    "fonteId": "F-WILGER-SR",
    "fonteDetalhe": {
      "documento": "Wilger Combo-Jet Spray Tip Charts metric Mar 2022",
      "url": "https://www.wilger.net/wp-content/uploads/Brochures/CJTC%20Brochures/cjtc_brochure_lha.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "pwmCompativel": true,
    "id": "wilger-sr110-02"
  },
  {
    "fabricante": "Wilger",
    "modelo": "MR110-02",
    "serie": "MR",
    "tipo": "lequePreOrificio",
    "angulo": 110,
    "tamanhoIso": "02",
    "corIsoHex": "#EAB308",
    "qRef": 0.558,
    "PRef": 1.5,
    "Pmin": 1.5,
    "Pmax": 6.0,
    "inducaoAr": false,
    "tabelaPressao": [
      {
        "P": 1.5,
        "qLMin": 0.558,
        "classe": "C",
        "dv05Um": 361,
        "pctMenor141Um": 7,
        "pctMenor600Um": 93
      },
      {
        "P": 2.0,
        "qLMin": 0.645,
        "classe": "M",
        "dv05Um": 320,
        "pctMenor141Um": 11,
        "pctMenor600Um": 95
      },
      {
        "P": 3.0,
        "qLMin": 0.79,
        "classe": "M",
        "dv05Um": 269,
        "pctMenor141Um": 17,
        "pctMenor600Um": 97
      },
      {
        "P": 4.0,
        "qLMin": 0.912,
        "classe": "M",
        "dv05Um": 238,
        "pctMenor141Um": 21,
        "pctMenor600Um": 98
      },
      {
        "P": 5.0,
        "qLMin": 1.019,
        "classe": "F",
        "dv05Um": 217,
        "pctMenor141Um": 24,
        "pctMenor600Um": 98
      },
      {
        "P": 6.0,
        "qLMin": 1.117,
        "classe": "F",
        "dv05Um": 201,
        "pctMenor141Um": 26,
        "pctMenor600Um": 99
      }
    ],
    "classes": [
      {
        "P": 1.5,
        "classe": "C"
      },
      {
        "P": 2.0,
        "classe": "M"
      },
      {
        "P": 3.0,
        "classe": "M"
      },
      {
        "P": 4.0,
        "classe": "M"
      },
      {
        "P": 5.0,
        "classe": "F"
      },
      {
        "P": 6.0,
        "classe": "F"
      }
    ],
    "observacoes": "Classe ASABE S572.1, VMD e finos da tabela oficial; selo PWM do fabricante.",
    "fonteId": "F-WILGER-MR",
    "fonteDetalhe": {
      "documento": "Wilger Combo-Jet Spray Tip Charts metric Mar 2022",
      "url": "https://www.wilger.net/wp-content/uploads/Brochures/CJTC%20Brochures/cjtc_brochure_lha.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "pwmCompativel": true,
    "id": "wilger-mr110-02"
  },
  {
    "fabricante": "Wilger",
    "modelo": "DR110-02",
    "serie": "DR",
    "tipo": "lequePreOrificio",
    "angulo": 110,
    "tamanhoIso": "02",
    "corIsoHex": "#EAB308",
    "qRef": 0.558,
    "PRef": 1.5,
    "Pmin": 1.5,
    "Pmax": 6.0,
    "inducaoAr": false,
    "tabelaPressao": [
      {
        "P": 1.5,
        "qLMin": 0.558,
        "classe": "VC",
        "dv05Um": 475,
        "pctMenor141Um": 3,
        "pctMenor600Um": 75
      },
      {
        "P": 2.0,
        "qLMin": 0.645,
        "classe": "VC",
        "dv05Um": 436,
        "pctMenor141Um": 4,
        "pctMenor600Um": 82
      },
      {
        "P": 3.0,
        "qLMin": 0.79,
        "classe": "C",
        "dv05Um": 380,
        "pctMenor141Um": 7,
        "pctMenor600Um": 88
      },
      {
        "P": 4.0,
        "qLMin": 0.912,
        "classe": "C",
        "dv05Um": 341,
        "pctMenor141Um": 9,
        "pctMenor600Um": 91
      },
      {
        "P": 5.0,
        "qLMin": 1.019,
        "classe": "M",
        "dv05Um": 310,
        "pctMenor141Um": 10,
        "pctMenor600Um": 93
      },
      {
        "P": 6.0,
        "qLMin": 1.117,
        "classe": "M",
        "dv05Um": 286,
        "pctMenor141Um": 12,
        "pctMenor600Um": 94
      }
    ],
    "classes": [
      {
        "P": 1.5,
        "classe": "VC"
      },
      {
        "P": 2.0,
        "classe": "VC"
      },
      {
        "P": 3.0,
        "classe": "C"
      },
      {
        "P": 4.0,
        "classe": "C"
      },
      {
        "P": 5.0,
        "classe": "M"
      },
      {
        "P": 6.0,
        "classe": "M"
      }
    ],
    "observacoes": "Classe ASABE S572.1, VMD e finos da tabela oficial; selo PWM do fabricante.",
    "fonteId": "F-WILGER-DR",
    "fonteDetalhe": {
      "documento": "Wilger Combo-Jet Spray Tip Charts metric Mar 2022",
      "url": "https://www.wilger.net/wp-content/uploads/Brochures/CJTC%20Brochures/cjtc_brochure_lha.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "pwmCompativel": true,
    "id": "wilger-dr110-02"
  },
  {
    "fabricante": "Wilger",
    "modelo": "ER110-025",
    "serie": "ER",
    "tipo": "lequeAmpliada",
    "angulo": 110,
    "tamanhoIso": "025",
    "corIsoHex": "#7E22CE",
    "qRef": 0.806,
    "PRef": 2.0,
    "Pmin": 2.0,
    "Pmax": 6.0,
    "inducaoAr": false,
    "tabelaPressao": [
      {
        "P": 2.0,
        "qLMin": 0.806,
        "classe": "F",
        "dv05Um": 187,
        "pctMenor141Um": 29,
        "pctMenor600Um": 100
      },
      {
        "P": 3.0,
        "qLMin": 0.987,
        "classe": "F",
        "dv05Um": 179,
        "pctMenor141Um": 30,
        "pctMenor600Um": 100
      },
      {
        "P": 4.0,
        "qLMin": 1.14,
        "classe": "F",
        "dv05Um": 174,
        "pctMenor141Um": 31,
        "pctMenor600Um": 100
      },
      {
        "P": 5.0,
        "qLMin": 1.274,
        "classe": "F",
        "dv05Um": 169,
        "pctMenor141Um": 31,
        "pctMenor600Um": 100
      },
      {
        "P": 6.0,
        "qLMin": 1.396,
        "classe": "F",
        "dv05Um": 166,
        "pctMenor141Um": 31,
        "pctMenor600Um": 100
      }
    ],
    "classes": [
      {
        "P": 2.0,
        "classe": "F"
      },
      {
        "P": 3.0,
        "classe": "F"
      },
      {
        "P": 4.0,
        "classe": "F"
      },
      {
        "P": 5.0,
        "classe": "F"
      },
      {
        "P": 6.0,
        "classe": "F"
      }
    ],
    "observacoes": "Classe ASABE S572.1, VMD e finos da tabela oficial; selo PWM do fabricante.",
    "fonteId": "F-WILGER-ER",
    "fonteDetalhe": {
      "documento": "Wilger Combo-Jet Spray Tip Charts metric Mar 2022",
      "url": "https://www.wilger.net/wp-content/uploads/Brochures/CJTC%20Brochures/cjtc_brochure_lha.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "pwmCompativel": true,
    "id": "wilger-er110-025"
  },
  {
    "fabricante": "Wilger",
    "modelo": "SR110-025",
    "serie": "SR",
    "tipo": "lequePreOrificio",
    "angulo": 110,
    "tamanhoIso": "025",
    "corIsoHex": "#7E22CE",
    "qRef": 0.806,
    "PRef": 2.0,
    "Pmin": 2.0,
    "Pmax": 6.0,
    "inducaoAr": false,
    "tabelaPressao": [
      {
        "P": 2.0,
        "qLMin": 0.806,
        "classe": "M",
        "dv05Um": 237,
        "pctMenor141Um": 19,
        "pctMenor600Um": 98
      },
      {
        "P": 3.0,
        "qLMin": 0.987,
        "classe": "F",
        "dv05Um": 218,
        "pctMenor141Um": 24,
        "pctMenor600Um": 98
      },
      {
        "P": 4.0,
        "qLMin": 1.14,
        "classe": "F",
        "dv05Um": 204,
        "pctMenor141Um": 27,
        "pctMenor600Um": 98
      },
      {
        "P": 5.0,
        "qLMin": 1.274,
        "classe": "F",
        "dv05Um": 194,
        "pctMenor141Um": 29,
        "pctMenor600Um": 98
      },
      {
        "P": 6.0,
        "qLMin": 1.396,
        "classe": "F",
        "dv05Um": 185,
        "pctMenor141Um": 31,
        "pctMenor600Um": 98
      }
    ],
    "classes": [
      {
        "P": 2.0,
        "classe": "M"
      },
      {
        "P": 3.0,
        "classe": "F"
      },
      {
        "P": 4.0,
        "classe": "F"
      },
      {
        "P": 5.0,
        "classe": "F"
      },
      {
        "P": 6.0,
        "classe": "F"
      }
    ],
    "observacoes": "Classe ASABE S572.1, VMD e finos da tabela oficial; selo PWM do fabricante.",
    "fonteId": "F-WILGER-SR",
    "fonteDetalhe": {
      "documento": "Wilger Combo-Jet Spray Tip Charts metric Mar 2022",
      "url": "https://www.wilger.net/wp-content/uploads/Brochures/CJTC%20Brochures/cjtc_brochure_lha.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "pwmCompativel": true,
    "id": "wilger-sr110-025"
  },
  {
    "fabricante": "Wilger",
    "modelo": "MR110-025",
    "serie": "MR",
    "tipo": "lequePreOrificio",
    "angulo": 110,
    "tamanhoIso": "025",
    "corIsoHex": "#7E22CE",
    "qRef": 0.806,
    "PRef": 2.0,
    "Pmin": 2.0,
    "Pmax": 6.0,
    "inducaoAr": false,
    "tabelaPressao": [
      {
        "P": 2.0,
        "qLMin": 0.806,
        "classe": "C",
        "dv05Um": 354,
        "pctMenor141Um": 8,
        "pctMenor600Um": 90
      },
      {
        "P": 3.0,
        "qLMin": 0.987,
        "classe": "M",
        "dv05Um": 311,
        "pctMenor141Um": 12,
        "pctMenor600Um": 94
      },
      {
        "P": 4.0,
        "qLMin": 1.14,
        "classe": "M",
        "dv05Um": 281,
        "pctMenor141Um": 15,
        "pctMenor600Um": 96
      },
      {
        "P": 5.0,
        "qLMin": 1.274,
        "classe": "M",
        "dv05Um": 257,
        "pctMenor141Um": 17,
        "pctMenor600Um": 97
      },
      {
        "P": 6.0,
        "qLMin": 1.396,
        "classe": "M",
        "dv05Um": 238,
        "pctMenor141Um": 19,
        "pctMenor600Um": 97
      }
    ],
    "classes": [
      {
        "P": 2.0,
        "classe": "C"
      },
      {
        "P": 3.0,
        "classe": "M"
      },
      {
        "P": 4.0,
        "classe": "M"
      },
      {
        "P": 5.0,
        "classe": "M"
      },
      {
        "P": 6.0,
        "classe": "M"
      }
    ],
    "observacoes": "Classe ASABE S572.1, VMD e finos da tabela oficial; selo PWM do fabricante.",
    "fonteId": "F-WILGER-MR",
    "fonteDetalhe": {
      "documento": "Wilger Combo-Jet Spray Tip Charts metric Mar 2022",
      "url": "https://www.wilger.net/wp-content/uploads/Brochures/CJTC%20Brochures/cjtc_brochure_lha.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "pwmCompativel": true,
    "id": "wilger-mr110-025"
  },
  {
    "fabricante": "Wilger",
    "modelo": "DR110-025",
    "serie": "DR",
    "tipo": "lequePreOrificio",
    "angulo": 110,
    "tamanhoIso": "025",
    "corIsoHex": "#7E22CE",
    "qRef": 0.806,
    "PRef": 2.0,
    "Pmin": 2.0,
    "Pmax": 6.0,
    "inducaoAr": false,
    "tabelaPressao": [
      {
        "P": 2.0,
        "qLMin": 0.806,
        "classe": "VC",
        "dv05Um": 438,
        "pctMenor141Um": 5,
        "pctMenor600Um": 79
      },
      {
        "P": 3.0,
        "qLMin": 0.987,
        "classe": "C",
        "dv05Um": 387,
        "pctMenor141Um": 7,
        "pctMenor600Um": 87
      },
      {
        "P": 4.0,
        "qLMin": 1.14,
        "classe": "C",
        "dv05Um": 351,
        "pctMenor141Um": 9,
        "pctMenor600Um": 91
      },
      {
        "P": 5.0,
        "qLMin": 1.274,
        "classe": "M",
        "dv05Um": 323,
        "pctMenor141Um": 10,
        "pctMenor600Um": 93
      },
      {
        "P": 6.0,
        "qLMin": 1.396,
        "classe": "M",
        "dv05Um": 301,
        "pctMenor141Um": 11,
        "pctMenor600Um": 95
      }
    ],
    "classes": [
      {
        "P": 2.0,
        "classe": "VC"
      },
      {
        "P": 3.0,
        "classe": "C"
      },
      {
        "P": 4.0,
        "classe": "C"
      },
      {
        "P": 5.0,
        "classe": "M"
      },
      {
        "P": 6.0,
        "classe": "M"
      }
    ],
    "observacoes": "Classe ASABE S572.1, VMD e finos da tabela oficial; selo PWM do fabricante.",
    "fonteId": "F-WILGER-DR",
    "fonteDetalhe": {
      "documento": "Wilger Combo-Jet Spray Tip Charts metric Mar 2022",
      "url": "https://www.wilger.net/wp-content/uploads/Brochures/CJTC%20Brochures/cjtc_brochure_lha.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "pwmCompativel": true,
    "id": "wilger-dr110-025"
  },
  {
    "fabricante": "Wilger",
    "modelo": "UR110-025",
    "serie": "UR",
    "tipo": "lequePreOrificio",
    "angulo": 110,
    "tamanhoIso": "025",
    "corIsoHex": "#7E22CE",
    "qRef": 0.806,
    "PRef": 2.0,
    "Pmin": 2.0,
    "Pmax": 6.0,
    "inducaoAr": false,
    "tabelaPressao": [
      {
        "P": 2.0,
        "qLMin": 0.806,
        "classe": "UC",
        "dv05Um": 595
      },
      {
        "P": 3.0,
        "qLMin": 0.987,
        "classe": "UC",
        "dv05Um": 527
      },
      {
        "P": 4.0,
        "qLMin": 1.14,
        "classe": "UC",
        "dv05Um": 480
      },
      {
        "P": 5.0,
        "qLMin": 1.274,
        "classe": "XC",
        "dv05Um": 443
      },
      {
        "P": 6.0,
        "qLMin": 1.396,
        "classe": "VC",
        "dv05Um": 412
      }
    ],
    "classes": [
      {
        "P": 2.0,
        "classe": "UC"
      },
      {
        "P": 3.0,
        "classe": "UC"
      },
      {
        "P": 4.0,
        "classe": "UC"
      },
      {
        "P": 5.0,
        "classe": "XC"
      },
      {
        "P": 6.0,
        "classe": "VC"
      }
    ],
    "observacoes": "Classe ASABE S572.1, VMD e finos da tabela oficial; selo PWM do fabricante.",
    "fonteId": "F-WILGER-UR",
    "fonteDetalhe": {
      "documento": "Wilger Combo-Jet Spray Tip Charts metric Mar 2022",
      "url": "https://www.wilger.net/wp-content/uploads/Brochures/CJTC%20Brochures/cjtc_brochure_lha.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "pwmCompativel": true,
    "id": "wilger-ur110-025"
  },
  {
    "fabricante": "Wilger",
    "modelo": "ER110-03",
    "serie": "ER",
    "tipo": "lequeAmpliada",
    "angulo": 110,
    "tamanhoIso": "03",
    "corIsoHex": "#2563EB",
    "qRef": 0.838,
    "PRef": 1.5,
    "Pmin": 1.5,
    "Pmax": 6.0,
    "inducaoAr": false,
    "tabelaPressao": [
      {
        "P": 1.5,
        "qLMin": 0.838,
        "classe": "F",
        "dv05Um": 195,
        "pctMenor141Um": 28,
        "pctMenor600Um": 100
      },
      {
        "P": 2.0,
        "qLMin": 0.967,
        "classe": "F",
        "dv05Um": 185,
        "pctMenor141Um": 31,
        "pctMenor600Um": 100
      },
      {
        "P": 3.0,
        "qLMin": 1.184,
        "classe": "F",
        "dv05Um": 170,
        "pctMenor141Um": 36,
        "pctMenor600Um": 100
      },
      {
        "P": 4.0,
        "qLMin": 1.368,
        "classe": "F",
        "dv05Um": 160,
        "pctMenor141Um": 39,
        "pctMenor600Um": 100
      },
      {
        "P": 5.0,
        "qLMin": 1.529,
        "classe": "F",
        "dv05Um": 152,
        "pctMenor141Um": 42,
        "pctMenor600Um": 100
      },
      {
        "P": 6.0,
        "qLMin": 1.675,
        "classe": "F",
        "dv05Um": 146,
        "pctMenor141Um": 44,
        "pctMenor600Um": 100
      }
    ],
    "classes": [
      {
        "P": 1.5,
        "classe": "F"
      },
      {
        "P": 2.0,
        "classe": "F"
      },
      {
        "P": 3.0,
        "classe": "F"
      },
      {
        "P": 4.0,
        "classe": "F"
      },
      {
        "P": 5.0,
        "classe": "F"
      },
      {
        "P": 6.0,
        "classe": "F"
      }
    ],
    "observacoes": "Classe ASABE S572.1, VMD e finos da tabela oficial; selo PWM do fabricante.",
    "fonteId": "F-WILGER-ER",
    "fonteDetalhe": {
      "documento": "Wilger Combo-Jet Spray Tip Charts metric Mar 2022",
      "url": "https://www.wilger.net/wp-content/uploads/Brochures/CJTC%20Brochures/cjtc_brochure_lha.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "pwmCompativel": true,
    "id": "wilger-er110-03"
  },
  {
    "fabricante": "Wilger",
    "modelo": "SR110-03",
    "serie": "SR",
    "tipo": "lequePreOrificio",
    "angulo": 110,
    "tamanhoIso": "03",
    "corIsoHex": "#2563EB",
    "qRef": 0.838,
    "PRef": 1.5,
    "Pmin": 1.5,
    "Pmax": 6.0,
    "inducaoAr": false,
    "tabelaPressao": [
      {
        "P": 1.5,
        "qLMin": 0.838,
        "classe": "M",
        "dv05Um": 331,
        "pctMenor141Um": 8,
        "pctMenor600Um": 93
      },
      {
        "P": 2.0,
        "qLMin": 0.967,
        "classe": "M",
        "dv05Um": 306,
        "pctMenor141Um": 11,
        "pctMenor600Um": 95
      },
      {
        "P": 3.0,
        "qLMin": 1.184,
        "classe": "M",
        "dv05Um": 272,
        "pctMenor141Um": 16,
        "pctMenor600Um": 96
      },
      {
        "P": 4.0,
        "qLMin": 1.368,
        "classe": "M",
        "dv05Um": 247,
        "pctMenor141Um": 19,
        "pctMenor600Um": 97
      },
      {
        "P": 5.0,
        "qLMin": 1.529,
        "classe": "F",
        "dv05Um": 228,
        "pctMenor141Um": 21,
        "pctMenor600Um": 98
      },
      {
        "P": 6.0,
        "qLMin": 1.675,
        "classe": "F",
        "dv05Um": 212,
        "pctMenor141Um": 23,
        "pctMenor600Um": 98
      }
    ],
    "classes": [
      {
        "P": 1.5,
        "classe": "M"
      },
      {
        "P": 2.0,
        "classe": "M"
      },
      {
        "P": 3.0,
        "classe": "M"
      },
      {
        "P": 4.0,
        "classe": "M"
      },
      {
        "P": 5.0,
        "classe": "F"
      },
      {
        "P": 6.0,
        "classe": "F"
      }
    ],
    "observacoes": "Classe ASABE S572.1, VMD e finos da tabela oficial; selo PWM do fabricante.",
    "fonteId": "F-WILGER-SR",
    "fonteDetalhe": {
      "documento": "Wilger Combo-Jet Spray Tip Charts metric Mar 2022",
      "url": "https://www.wilger.net/wp-content/uploads/Brochures/CJTC%20Brochures/cjtc_brochure_lha.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "pwmCompativel": true,
    "id": "wilger-sr110-03"
  },
  {
    "fabricante": "Wilger",
    "modelo": "MR110-03",
    "serie": "MR",
    "tipo": "lequePreOrificio",
    "angulo": 110,
    "tamanhoIso": "03",
    "corIsoHex": "#2563EB",
    "qRef": 0.967,
    "PRef": 2.0,
    "Pmin": 2.0,
    "Pmax": 6.0,
    "inducaoAr": false,
    "tabelaPressao": [
      {
        "P": 2.0,
        "qLMin": 0.967,
        "classe": "C",
        "dv05Um": 399,
        "pctMenor141Um": 6,
        "pctMenor600Um": 86
      },
      {
        "P": 3.0,
        "qLMin": 1.184,
        "classe": "C",
        "dv05Um": 350,
        "pctMenor141Um": 9,
        "pctMenor600Um": 91
      },
      {
        "P": 4.0,
        "qLMin": 1.368,
        "classe": "M",
        "dv05Um": 315,
        "pctMenor141Um": 11,
        "pctMenor600Um": 94
      },
      {
        "P": 5.0,
        "qLMin": 1.529,
        "classe": "M",
        "dv05Um": 288,
        "pctMenor141Um": 13,
        "pctMenor600Um": 96
      },
      {
        "P": 6.0,
        "qLMin": 1.675,
        "classe": "M",
        "dv05Um": 266,
        "pctMenor141Um": 14,
        "pctMenor600Um": 96
      }
    ],
    "classes": [
      {
        "P": 2.0,
        "classe": "C"
      },
      {
        "P": 3.0,
        "classe": "C"
      },
      {
        "P": 4.0,
        "classe": "M"
      },
      {
        "P": 5.0,
        "classe": "M"
      },
      {
        "P": 6.0,
        "classe": "M"
      }
    ],
    "observacoes": "Classe ASABE S572.1, VMD e finos da tabela oficial; selo PWM do fabricante.",
    "fonteId": "F-WILGER-MR",
    "fonteDetalhe": {
      "documento": "Wilger Combo-Jet Spray Tip Charts metric Mar 2022",
      "url": "https://www.wilger.net/wp-content/uploads/Brochures/CJTC%20Brochures/cjtc_brochure_lha.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "pwmCompativel": true,
    "id": "wilger-mr110-03"
  },
  {
    "fabricante": "Wilger",
    "modelo": "DR110-03",
    "serie": "DR",
    "tipo": "lequePreOrificio",
    "angulo": 110,
    "tamanhoIso": "03",
    "corIsoHex": "#2563EB",
    "qRef": 0.967,
    "PRef": 2.0,
    "Pmin": 2.0,
    "Pmax": 6.0,
    "inducaoAr": false,
    "tabelaPressao": [
      {
        "P": 2.0,
        "qLMin": 0.967,
        "classe": "VC",
        "dv05Um": 484,
        "pctMenor141Um": 3,
        "pctMenor600Um": 73
      },
      {
        "P": 3.0,
        "qLMin": 1.184,
        "classe": "VC",
        "dv05Um": 432,
        "pctMenor141Um": 5,
        "pctMenor600Um": 82
      },
      {
        "P": 4.0,
        "qLMin": 1.368,
        "classe": "C",
        "dv05Um": 395,
        "pctMenor141Um": 6,
        "pctMenor600Um": 86
      },
      {
        "P": 5.0,
        "qLMin": 1.529,
        "classe": "C",
        "dv05Um": 367,
        "pctMenor141Um": 7,
        "pctMenor600Um": 89
      },
      {
        "P": 6.0,
        "qLMin": 1.675,
        "classe": "C",
        "dv05Um": 344,
        "pctMenor141Um": 8,
        "pctMenor600Um": 91
      }
    ],
    "classes": [
      {
        "P": 2.0,
        "classe": "VC"
      },
      {
        "P": 3.0,
        "classe": "VC"
      },
      {
        "P": 4.0,
        "classe": "C"
      },
      {
        "P": 5.0,
        "classe": "C"
      },
      {
        "P": 6.0,
        "classe": "C"
      }
    ],
    "observacoes": "Classe ASABE S572.1, VMD e finos da tabela oficial; selo PWM do fabricante.",
    "fonteId": "F-WILGER-DR",
    "fonteDetalhe": {
      "documento": "Wilger Combo-Jet Spray Tip Charts metric Mar 2022",
      "url": "https://www.wilger.net/wp-content/uploads/Brochures/CJTC%20Brochures/cjtc_brochure_lha.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "pwmCompativel": true,
    "id": "wilger-dr110-03"
  },
  {
    "fabricante": "Wilger",
    "modelo": "UR110-03",
    "serie": "UR",
    "tipo": "lequePreOrificio",
    "angulo": 110,
    "tamanhoIso": "03",
    "corIsoHex": "#2563EB",
    "qRef": 0.967,
    "PRef": 2.0,
    "Pmin": 2.0,
    "Pmax": 6.0,
    "inducaoAr": false,
    "tabelaPressao": [
      {
        "P": 2.0,
        "qLMin": 0.967,
        "classe": "UC",
        "dv05Um": 644
      },
      {
        "P": 3.0,
        "qLMin": 1.184,
        "classe": "UC",
        "dv05Um": 575
      },
      {
        "P": 4.0,
        "qLMin": 1.368,
        "classe": "UC",
        "dv05Um": 527
      },
      {
        "P": 5.0,
        "qLMin": 1.529,
        "classe": "UC",
        "dv05Um": 489
      },
      {
        "P": 6.0,
        "qLMin": 1.675,
        "classe": "XC",
        "dv05Um": 458
      }
    ],
    "classes": [
      {
        "P": 2.0,
        "classe": "UC"
      },
      {
        "P": 3.0,
        "classe": "UC"
      },
      {
        "P": 4.0,
        "classe": "UC"
      },
      {
        "P": 5.0,
        "classe": "UC"
      },
      {
        "P": 6.0,
        "classe": "XC"
      }
    ],
    "observacoes": "Classe ASABE S572.1, VMD e finos da tabela oficial; selo PWM do fabricante.",
    "fonteId": "F-WILGER-UR",
    "fonteDetalhe": {
      "documento": "Wilger Combo-Jet Spray Tip Charts metric Mar 2022",
      "url": "https://www.wilger.net/wp-content/uploads/Brochures/CJTC%20Brochures/cjtc_brochure_lha.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "pwmCompativel": true,
    "id": "wilger-ur110-03"
  },
  {
    "fabricante": "Wilger",
    "modelo": "ER110-04",
    "serie": "ER",
    "tipo": "lequeAmpliada",
    "angulo": 110,
    "tamanhoIso": "04",
    "corIsoHex": "#DC2626",
    "qRef": 1.289,
    "PRef": 2.0,
    "Pmin": 2.0,
    "Pmax": 6.0,
    "inducaoAr": false,
    "tabelaPressao": [
      {
        "P": 2.0,
        "qLMin": 1.289,
        "classe": "M",
        "dv05Um": 227,
        "pctMenor141Um": 22,
        "pctMenor600Um": 100
      },
      {
        "P": 3.0,
        "qLMin": 1.579,
        "classe": "F",
        "dv05Um": 211,
        "pctMenor141Um": 25,
        "pctMenor600Um": 100
      },
      {
        "P": 4.0,
        "qLMin": 1.824,
        "classe": "F",
        "dv05Um": 201,
        "pctMenor141Um": 28,
        "pctMenor600Um": 100
      },
      {
        "P": 5.0,
        "qLMin": 2.039,
        "classe": "F",
        "dv05Um": 192,
        "pctMenor141Um": 29,
        "pctMenor600Um": 100
      },
      {
        "P": 6.0,
        "qLMin": 2.233,
        "classe": "F",
        "dv05Um": 186,
        "pctMenor141Um": 31,
        "pctMenor600Um": 100
      }
    ],
    "classes": [
      {
        "P": 2.0,
        "classe": "M"
      },
      {
        "P": 3.0,
        "classe": "F"
      },
      {
        "P": 4.0,
        "classe": "F"
      },
      {
        "P": 5.0,
        "classe": "F"
      },
      {
        "P": 6.0,
        "classe": "F"
      }
    ],
    "observacoes": "Classe ASABE S572.1, VMD e finos da tabela oficial; selo PWM do fabricante.",
    "fonteId": "F-WILGER-ER",
    "fonteDetalhe": {
      "documento": "Wilger Combo-Jet Spray Tip Charts metric Mar 2022",
      "url": "https://www.wilger.net/wp-content/uploads/Brochures/CJTC%20Brochures/cjtc_brochure_lha.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "pwmCompativel": true,
    "id": "wilger-er110-04"
  },
  {
    "fabricante": "Wilger",
    "modelo": "SR110-04",
    "serie": "SR",
    "tipo": "lequePreOrificio",
    "angulo": 110,
    "tamanhoIso": "04",
    "corIsoHex": "#DC2626",
    "qRef": 1.289,
    "PRef": 2.0,
    "Pmin": 2.0,
    "Pmax": 6.0,
    "inducaoAr": false,
    "tabelaPressao": [
      {
        "P": 2.0,
        "qLMin": 1.289,
        "classe": "M",
        "dv05Um": 317,
        "pctMenor141Um": 11,
        "pctMenor600Um": 94
      },
      {
        "P": 3.0,
        "qLMin": 1.579,
        "classe": "M",
        "dv05Um": 281,
        "pctMenor141Um": 14,
        "pctMenor600Um": 95
      },
      {
        "P": 4.0,
        "qLMin": 1.824,
        "classe": "M",
        "dv05Um": 256,
        "pctMenor141Um": 17,
        "pctMenor600Um": 96
      },
      {
        "P": 5.0,
        "qLMin": 2.039,
        "classe": "M",
        "dv05Um": 236,
        "pctMenor141Um": 19,
        "pctMenor600Um": 97
      },
      {
        "P": 6.0,
        "qLMin": 2.233,
        "classe": "F",
        "dv05Um": 220,
        "pctMenor141Um": 21,
        "pctMenor600Um": 97
      }
    ],
    "classes": [
      {
        "P": 2.0,
        "classe": "M"
      },
      {
        "P": 3.0,
        "classe": "M"
      },
      {
        "P": 4.0,
        "classe": "M"
      },
      {
        "P": 5.0,
        "classe": "M"
      },
      {
        "P": 6.0,
        "classe": "F"
      }
    ],
    "observacoes": "Classe ASABE S572.1, VMD e finos da tabela oficial; selo PWM do fabricante.",
    "fonteId": "F-WILGER-SR",
    "fonteDetalhe": {
      "documento": "Wilger Combo-Jet Spray Tip Charts metric Mar 2022",
      "url": "https://www.wilger.net/wp-content/uploads/Brochures/CJTC%20Brochures/cjtc_brochure_lha.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "pwmCompativel": true,
    "id": "wilger-sr110-04"
  },
  {
    "fabricante": "Wilger",
    "modelo": "MR110-04",
    "serie": "MR",
    "tipo": "lequePreOrificio",
    "angulo": 110,
    "tamanhoIso": "04",
    "corIsoHex": "#DC2626",
    "qRef": 1.289,
    "PRef": 2.0,
    "Pmin": 2.0,
    "Pmax": 6.0,
    "inducaoAr": false,
    "tabelaPressao": [
      {
        "P": 2.0,
        "qLMin": 1.289,
        "classe": "VC",
        "dv05Um": 421,
        "pctMenor141Um": 5,
        "pctMenor600Um": 84
      },
      {
        "P": 3.0,
        "qLMin": 1.579,
        "classe": "C",
        "dv05Um": 365,
        "pctMenor141Um": 7,
        "pctMenor600Um": 90
      },
      {
        "P": 4.0,
        "qLMin": 1.824,
        "classe": "M",
        "dv05Um": 326,
        "pctMenor141Um": 9,
        "pctMenor600Um": 94
      },
      {
        "P": 5.0,
        "qLMin": 2.039,
        "classe": "M",
        "dv05Um": 296,
        "pctMenor141Um": 11,
        "pctMenor600Um": 95
      },
      {
        "P": 6.0,
        "qLMin": 2.233,
        "classe": "M",
        "dv05Um": 271,
        "pctMenor141Um": 12,
        "pctMenor600Um": 96
      }
    ],
    "classes": [
      {
        "P": 2.0,
        "classe": "VC"
      },
      {
        "P": 3.0,
        "classe": "C"
      },
      {
        "P": 4.0,
        "classe": "M"
      },
      {
        "P": 5.0,
        "classe": "M"
      },
      {
        "P": 6.0,
        "classe": "M"
      }
    ],
    "observacoes": "Classe ASABE S572.1, VMD e finos da tabela oficial; selo PWM do fabricante.",
    "fonteId": "F-WILGER-MR",
    "fonteDetalhe": {
      "documento": "Wilger Combo-Jet Spray Tip Charts metric Mar 2022",
      "url": "https://www.wilger.net/wp-content/uploads/Brochures/CJTC%20Brochures/cjtc_brochure_lha.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "pwmCompativel": true,
    "id": "wilger-mr110-04"
  },
  {
    "fabricante": "Wilger",
    "modelo": "DR110-04",
    "serie": "DR",
    "tipo": "lequePreOrificio",
    "angulo": 110,
    "tamanhoIso": "04",
    "corIsoHex": "#DC2626",
    "qRef": 1.289,
    "PRef": 2.0,
    "Pmin": 2.0,
    "Pmax": 6.0,
    "inducaoAr": false,
    "tabelaPressao": [
      {
        "P": 2.0,
        "qLMin": 1.289,
        "classe": "XC",
        "dv05Um": 514,
        "pctMenor141Um": 3,
        "pctMenor600Um": 68
      },
      {
        "P": 3.0,
        "qLMin": 1.579,
        "classe": "VC",
        "dv05Um": 458,
        "pctMenor141Um": 4,
        "pctMenor600Um": 77
      },
      {
        "P": 4.0,
        "qLMin": 1.824,
        "classe": "VC",
        "dv05Um": 417,
        "pctMenor141Um": 6,
        "pctMenor600Um": 82
      },
      {
        "P": 5.0,
        "qLMin": 2.039,
        "classe": "C",
        "dv05Um": 386,
        "pctMenor141Um": 6,
        "pctMenor600Um": 85
      },
      {
        "P": 6.0,
        "qLMin": 2.233,
        "classe": "C",
        "dv05Um": 360,
        "pctMenor141Um": 7,
        "pctMenor600Um": 87
      }
    ],
    "classes": [
      {
        "P": 2.0,
        "classe": "XC"
      },
      {
        "P": 3.0,
        "classe": "VC"
      },
      {
        "P": 4.0,
        "classe": "VC"
      },
      {
        "P": 5.0,
        "classe": "C"
      },
      {
        "P": 6.0,
        "classe": "C"
      }
    ],
    "observacoes": "Classe ASABE S572.1, VMD e finos da tabela oficial; selo PWM do fabricante.",
    "fonteId": "F-WILGER-DR",
    "fonteDetalhe": {
      "documento": "Wilger Combo-Jet Spray Tip Charts metric Mar 2022",
      "url": "https://www.wilger.net/wp-content/uploads/Brochures/CJTC%20Brochures/cjtc_brochure_lha.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "pwmCompativel": true,
    "id": "wilger-dr110-04"
  },
  {
    "fabricante": "Wilger",
    "modelo": "UR110-04",
    "serie": "UR",
    "tipo": "lequePreOrificio",
    "angulo": 110,
    "tamanhoIso": "04",
    "corIsoHex": "#DC2626",
    "qRef": 1.289,
    "PRef": 2.0,
    "Pmin": 2.0,
    "Pmax": 6.0,
    "inducaoAr": false,
    "tabelaPressao": [
      {
        "P": 2.0,
        "qLMin": 1.289,
        "classe": "UC",
        "dv05Um": 650
      },
      {
        "P": 3.0,
        "qLMin": 1.579,
        "classe": "UC",
        "dv05Um": 588
      },
      {
        "P": 4.0,
        "qLMin": 1.824,
        "classe": "UC",
        "dv05Um": 545
      },
      {
        "P": 5.0,
        "qLMin": 2.039,
        "classe": "UC",
        "dv05Um": 511
      },
      {
        "P": 6.0,
        "qLMin": 2.233,
        "classe": "UC",
        "dv05Um": 483
      }
    ],
    "classes": [
      {
        "P": 2.0,
        "classe": "UC"
      },
      {
        "P": 3.0,
        "classe": "UC"
      },
      {
        "P": 4.0,
        "classe": "UC"
      },
      {
        "P": 5.0,
        "classe": "UC"
      },
      {
        "P": 6.0,
        "classe": "UC"
      }
    ],
    "observacoes": "Classe ASABE S572.1, VMD e finos da tabela oficial; selo PWM do fabricante.",
    "fonteId": "F-WILGER-UR",
    "fonteDetalhe": {
      "documento": "Wilger Combo-Jet Spray Tip Charts metric Mar 2022",
      "url": "https://www.wilger.net/wp-content/uploads/Brochures/CJTC%20Brochures/cjtc_brochure_lha.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "pwmCompativel": true,
    "id": "wilger-ur110-04"
  },
  {
    "fabricante": "Wilger",
    "modelo": "ER110-05",
    "serie": "ER",
    "tipo": "lequeAmpliada",
    "angulo": 110,
    "tamanhoIso": "05",
    "corIsoHex": "#78350F",
    "qRef": 1.61,
    "PRef": 2.0,
    "Pmin": 2.0,
    "Pmax": 6.0,
    "inducaoAr": false,
    "tabelaPressao": [
      {
        "P": 2.0,
        "qLMin": 1.61,
        "classe": "M",
        "dv05Um": 230,
        "pctMenor141Um": 22,
        "pctMenor600Um": 95
      },
      {
        "P": 3.0,
        "qLMin": 1.97,
        "classe": "F",
        "dv05Um": 210,
        "pctMenor141Um": 27,
        "pctMenor600Um": 95
      },
      {
        "P": 4.0,
        "qLMin": 2.28,
        "classe": "F",
        "dv05Um": 196,
        "pctMenor141Um": 30,
        "pctMenor600Um": 95
      },
      {
        "P": 5.0,
        "qLMin": 2.55,
        "classe": "F",
        "dv05Um": 185,
        "pctMenor141Um": 32,
        "pctMenor600Um": 95
      },
      {
        "P": 6.0,
        "qLMin": 2.79,
        "classe": "F",
        "dv05Um": 176,
        "pctMenor141Um": 34,
        "pctMenor600Um": 95
      }
    ],
    "classes": [
      {
        "P": 2.0,
        "classe": "M"
      },
      {
        "P": 3.0,
        "classe": "F"
      },
      {
        "P": 4.0,
        "classe": "F"
      },
      {
        "P": 5.0,
        "classe": "F"
      },
      {
        "P": 6.0,
        "classe": "F"
      }
    ],
    "observacoes": "Classe ASABE S572.1, VMD e finos da tabela oficial; selo PWM do fabricante.",
    "fonteId": "F-WILGER-ER",
    "fonteDetalhe": {
      "documento": "Wilger Combo-Jet Spray Tip Charts metric Mar 2022",
      "url": "https://www.wilger.net/wp-content/uploads/Brochures/CJTC%20Brochures/cjtc_brochure_lha.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "pwmCompativel": true,
    "id": "wilger-er110-05"
  },
  {
    "fabricante": "Wilger",
    "modelo": "SR110-05",
    "serie": "SR",
    "tipo": "lequePreOrificio",
    "angulo": 110,
    "tamanhoIso": "05",
    "corIsoHex": "#78350F",
    "qRef": 1.61,
    "PRef": 2.0,
    "Pmin": 2.0,
    "Pmax": 6.0,
    "inducaoAr": false,
    "tabelaPressao": [
      {
        "P": 2.0,
        "qLMin": 1.61,
        "classe": "C",
        "dv05Um": 359,
        "pctMenor141Um": 8,
        "pctMenor600Um": 91
      },
      {
        "P": 3.0,
        "qLMin": 1.97,
        "classe": "M",
        "dv05Um": 312,
        "pctMenor141Um": 12,
        "pctMenor600Um": 94
      },
      {
        "P": 4.0,
        "qLMin": 2.28,
        "classe": "M",
        "dv05Um": 279,
        "pctMenor141Um": 14,
        "pctMenor600Um": 96
      },
      {
        "P": 5.0,
        "qLMin": 2.55,
        "classe": "M",
        "dv05Um": 253,
        "pctMenor141Um": 17,
        "pctMenor600Um": 97
      },
      {
        "P": 6.0,
        "qLMin": 2.79,
        "classe": "F",
        "dv05Um": 232,
        "pctMenor141Um": 18,
        "pctMenor600Um": 97
      }
    ],
    "classes": [
      {
        "P": 2.0,
        "classe": "C"
      },
      {
        "P": 3.0,
        "classe": "M"
      },
      {
        "P": 4.0,
        "classe": "M"
      },
      {
        "P": 5.0,
        "classe": "M"
      },
      {
        "P": 6.0,
        "classe": "F"
      }
    ],
    "observacoes": "Classe ASABE S572.1, VMD e finos da tabela oficial; selo PWM do fabricante.",
    "fonteId": "F-WILGER-SR",
    "fonteDetalhe": {
      "documento": "Wilger Combo-Jet Spray Tip Charts metric Mar 2022",
      "url": "https://www.wilger.net/wp-content/uploads/Brochures/CJTC%20Brochures/cjtc_brochure_lha.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "pwmCompativel": true,
    "id": "wilger-sr110-05"
  },
  {
    "fabricante": "Wilger",
    "modelo": "MR110-05",
    "serie": "MR",
    "tipo": "lequePreOrificio",
    "angulo": 110,
    "tamanhoIso": "05",
    "corIsoHex": "#78350F",
    "qRef": 1.61,
    "PRef": 2.0,
    "Pmin": 2.0,
    "Pmax": 6.0,
    "inducaoAr": false,
    "tabelaPressao": [
      {
        "P": 2.0,
        "qLMin": 1.61,
        "classe": "VC",
        "dv05Um": 491,
        "pctMenor141Um": 3,
        "pctMenor600Um": 71
      },
      {
        "P": 3.0,
        "qLMin": 1.97,
        "classe": "VC",
        "dv05Um": 432,
        "pctMenor141Um": 5,
        "pctMenor600Um": 80
      },
      {
        "P": 4.0,
        "qLMin": 2.28,
        "classe": "C",
        "dv05Um": 391,
        "pctMenor141Um": 6,
        "pctMenor600Um": 84
      },
      {
        "P": 5.0,
        "qLMin": 2.55,
        "classe": "C",
        "dv05Um": 359,
        "pctMenor141Um": 7,
        "pctMenor600Um": 87
      },
      {
        "P": 6.0,
        "qLMin": 2.79,
        "classe": "M",
        "dv05Um": 332,
        "pctMenor141Um": 8,
        "pctMenor600Um": 89
      }
    ],
    "classes": [
      {
        "P": 2.0,
        "classe": "VC"
      },
      {
        "P": 3.0,
        "classe": "VC"
      },
      {
        "P": 4.0,
        "classe": "C"
      },
      {
        "P": 5.0,
        "classe": "C"
      },
      {
        "P": 6.0,
        "classe": "M"
      }
    ],
    "observacoes": "Classe ASABE S572.1, VMD e finos da tabela oficial; selo PWM do fabricante.",
    "fonteId": "F-WILGER-MR",
    "fonteDetalhe": {
      "documento": "Wilger Combo-Jet Spray Tip Charts metric Mar 2022",
      "url": "https://www.wilger.net/wp-content/uploads/Brochures/CJTC%20Brochures/cjtc_brochure_lha.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "pwmCompativel": true,
    "id": "wilger-mr110-05"
  },
  {
    "fabricante": "Wilger",
    "modelo": "DR110-05",
    "serie": "DR",
    "tipo": "lequePreOrificio",
    "angulo": 110,
    "tamanhoIso": "05",
    "corIsoHex": "#78350F",
    "qRef": 1.61,
    "PRef": 2.0,
    "Pmin": 2.0,
    "Pmax": 6.0,
    "inducaoAr": false,
    "tabelaPressao": [
      {
        "P": 2.0,
        "qLMin": 1.61,
        "classe": "XC",
        "dv05Um": 533,
        "pctMenor141Um": 2,
        "pctMenor600Um": 62
      },
      {
        "P": 3.0,
        "qLMin": 1.97,
        "classe": "VC",
        "dv05Um": 495,
        "pctMenor141Um": 3,
        "pctMenor600Um": 69
      },
      {
        "P": 4.0,
        "qLMin": 2.28,
        "classe": "VC",
        "dv05Um": 469,
        "pctMenor141Um": 3,
        "pctMenor600Um": 74
      },
      {
        "P": 5.0,
        "qLMin": 2.55,
        "classe": "VC",
        "dv05Um": 448,
        "pctMenor141Um": 4,
        "pctMenor600Um": 77
      },
      {
        "P": 6.0,
        "qLMin": 2.79,
        "classe": "VC",
        "dv05Um": 431,
        "pctMenor141Um": 4,
        "pctMenor600Um": 79
      }
    ],
    "classes": [
      {
        "P": 2.0,
        "classe": "XC"
      },
      {
        "P": 3.0,
        "classe": "VC"
      },
      {
        "P": 4.0,
        "classe": "VC"
      },
      {
        "P": 5.0,
        "classe": "VC"
      },
      {
        "P": 6.0,
        "classe": "VC"
      }
    ],
    "observacoes": "Classe ASABE S572.1, VMD e finos da tabela oficial; selo PWM do fabricante.",
    "fonteId": "F-WILGER-DR",
    "fonteDetalhe": {
      "documento": "Wilger Combo-Jet Spray Tip Charts metric Mar 2022",
      "url": "https://www.wilger.net/wp-content/uploads/Brochures/CJTC%20Brochures/cjtc_brochure_lha.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "pwmCompativel": true,
    "id": "wilger-dr110-05"
  },
  {
    "fabricante": "Wilger",
    "modelo": "UR110-05",
    "serie": "UR",
    "tipo": "lequePreOrificio",
    "angulo": 110,
    "tamanhoIso": "05",
    "corIsoHex": "#78350F",
    "qRef": 1.61,
    "PRef": 2.0,
    "Pmin": 2.0,
    "Pmax": 6.0,
    "inducaoAr": false,
    "tabelaPressao": [
      {
        "P": 2.0,
        "qLMin": 1.61,
        "classe": "UC",
        "dv05Um": 664
      },
      {
        "P": 3.0,
        "qLMin": 1.97,
        "classe": "UC",
        "dv05Um": 610
      },
      {
        "P": 4.0,
        "qLMin": 2.28,
        "classe": "UC",
        "dv05Um": 574
      },
      {
        "P": 5.0,
        "qLMin": 2.55,
        "classe": "UC",
        "dv05Um": 547
      },
      {
        "P": 6.0,
        "qLMin": 2.79,
        "classe": "UC",
        "dv05Um": 527
      }
    ],
    "classes": [
      {
        "P": 2.0,
        "classe": "UC"
      },
      {
        "P": 3.0,
        "classe": "UC"
      },
      {
        "P": 4.0,
        "classe": "UC"
      },
      {
        "P": 5.0,
        "classe": "UC"
      },
      {
        "P": 6.0,
        "classe": "UC"
      }
    ],
    "observacoes": "Classe ASABE S572.1, VMD e finos da tabela oficial; selo PWM do fabricante.",
    "fonteId": "F-WILGER-UR",
    "fonteDetalhe": {
      "documento": "Wilger Combo-Jet Spray Tip Charts metric Mar 2022",
      "url": "https://www.wilger.net/wp-content/uploads/Brochures/CJTC%20Brochures/cjtc_brochure_lha.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "pwmCompativel": true,
    "id": "wilger-ur110-05"
  },
  {
    "fabricante": "Wilger",
    "modelo": "ER110-06",
    "serie": "ER",
    "tipo": "lequeAmpliada",
    "angulo": 110,
    "tamanhoIso": "06",
    "corIsoHex": "#6B7280",
    "qRef": 1.93,
    "PRef": 2.0,
    "Pmin": 2.0,
    "Pmax": 6.0,
    "inducaoAr": false,
    "tabelaPressao": [
      {
        "P": 2.0,
        "qLMin": 1.93,
        "classe": "M",
        "dv05Um": 263,
        "pctMenor141Um": 17,
        "pctMenor600Um": 94
      },
      {
        "P": 3.0,
        "qLMin": 2.37,
        "classe": "M",
        "dv05Um": 242,
        "pctMenor141Um": 21,
        "pctMenor600Um": 95
      },
      {
        "P": 4.0,
        "qLMin": 2.74,
        "classe": "M",
        "dv05Um": 227,
        "pctMenor141Um": 24,
        "pctMenor600Um": 95
      },
      {
        "P": 5.0,
        "qLMin": 3.06,
        "classe": "F",
        "dv05Um": 216,
        "pctMenor141Um": 26,
        "pctMenor600Um": 95
      },
      {
        "P": 6.0,
        "qLMin": 3.35,
        "classe": "F",
        "dv05Um": 206,
        "pctMenor141Um": 27,
        "pctMenor600Um": 95
      }
    ],
    "classes": [
      {
        "P": 2.0,
        "classe": "M"
      },
      {
        "P": 3.0,
        "classe": "M"
      },
      {
        "P": 4.0,
        "classe": "M"
      },
      {
        "P": 5.0,
        "classe": "F"
      },
      {
        "P": 6.0,
        "classe": "F"
      }
    ],
    "observacoes": "Classe ASABE S572.1, VMD e finos da tabela oficial; selo PWM do fabricante.",
    "fonteId": "F-WILGER-ER",
    "fonteDetalhe": {
      "documento": "Wilger Combo-Jet Spray Tip Charts metric Mar 2022",
      "url": "https://www.wilger.net/wp-content/uploads/Brochures/CJTC%20Brochures/cjtc_brochure_lha.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "pwmCompativel": true,
    "id": "wilger-er110-06"
  },
  {
    "fabricante": "Wilger",
    "modelo": "SR110-06",
    "serie": "SR",
    "tipo": "lequePreOrificio",
    "angulo": 110,
    "tamanhoIso": "06",
    "corIsoHex": "#6B7280",
    "qRef": 1.93,
    "PRef": 2.0,
    "Pmin": 2.0,
    "Pmax": 6.0,
    "inducaoAr": false,
    "tabelaPressao": [
      {
        "P": 2.0,
        "qLMin": 1.93,
        "classe": "VC",
        "dv05Um": 421,
        "pctMenor141Um": 6,
        "pctMenor600Um": 83
      },
      {
        "P": 3.0,
        "qLMin": 2.37,
        "classe": "C",
        "dv05Um": 358,
        "pctMenor141Um": 9,
        "pctMenor600Um": 90
      },
      {
        "P": 4.0,
        "qLMin": 2.74,
        "classe": "M",
        "dv05Um": 314,
        "pctMenor141Um": 12,
        "pctMenor600Um": 93
      },
      {
        "P": 5.0,
        "qLMin": 3.06,
        "classe": "M",
        "dv05Um": 279,
        "pctMenor141Um": 14,
        "pctMenor600Um": 95
      },
      {
        "P": 6.0,
        "qLMin": 3.35,
        "classe": "M",
        "dv05Um": 251,
        "pctMenor141Um": 15,
        "pctMenor600Um": 96
      }
    ],
    "classes": [
      {
        "P": 2.0,
        "classe": "VC"
      },
      {
        "P": 3.0,
        "classe": "C"
      },
      {
        "P": 4.0,
        "classe": "M"
      },
      {
        "P": 5.0,
        "classe": "M"
      },
      {
        "P": 6.0,
        "classe": "M"
      }
    ],
    "observacoes": "Classe ASABE S572.1, VMD e finos da tabela oficial; selo PWM do fabricante.",
    "fonteId": "F-WILGER-SR",
    "fonteDetalhe": {
      "documento": "Wilger Combo-Jet Spray Tip Charts metric Mar 2022",
      "url": "https://www.wilger.net/wp-content/uploads/Brochures/CJTC%20Brochures/cjtc_brochure_lha.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "pwmCompativel": true,
    "id": "wilger-sr110-06"
  },
  {
    "fabricante": "Wilger",
    "modelo": "MR110-06",
    "serie": "MR",
    "tipo": "lequePreOrificio",
    "angulo": 110,
    "tamanhoIso": "06",
    "corIsoHex": "#6B7280",
    "qRef": 1.93,
    "PRef": 2.0,
    "Pmin": 2.0,
    "Pmax": 6.0,
    "inducaoAr": false,
    "tabelaPressao": [
      {
        "P": 2.0,
        "qLMin": 1.93,
        "classe": "XC",
        "dv05Um": 511,
        "pctMenor141Um": 3,
        "pctMenor600Um": 67
      },
      {
        "P": 3.0,
        "qLMin": 2.37,
        "classe": "VC",
        "dv05Um": 464,
        "pctMenor141Um": 4,
        "pctMenor600Um": 76
      },
      {
        "P": 4.0,
        "qLMin": 2.74,
        "classe": "VC",
        "dv05Um": 431,
        "pctMenor141Um": 5,
        "pctMenor600Um": 80
      },
      {
        "P": 5.0,
        "qLMin": 3.06,
        "classe": "VC",
        "dv05Um": 405,
        "pctMenor141Um": 5,
        "pctMenor600Um": 84
      },
      {
        "P": 6.0,
        "qLMin": 3.35,
        "classe": "C",
        "dv05Um": 384,
        "pctMenor141Um": 6,
        "pctMenor600Um": 86
      }
    ],
    "classes": [
      {
        "P": 2.0,
        "classe": "XC"
      },
      {
        "P": 3.0,
        "classe": "VC"
      },
      {
        "P": 4.0,
        "classe": "VC"
      },
      {
        "P": 5.0,
        "classe": "VC"
      },
      {
        "P": 6.0,
        "classe": "C"
      }
    ],
    "observacoes": "Classe ASABE S572.1, VMD e finos da tabela oficial; selo PWM do fabricante.",
    "fonteId": "F-WILGER-MR",
    "fonteDetalhe": {
      "documento": "Wilger Combo-Jet Spray Tip Charts metric Mar 2022",
      "url": "https://www.wilger.net/wp-content/uploads/Brochures/CJTC%20Brochures/cjtc_brochure_lha.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "pwmCompativel": true,
    "id": "wilger-mr110-06"
  },
  {
    "fabricante": "Wilger",
    "modelo": "DR110-06",
    "serie": "DR",
    "tipo": "lequePreOrificio",
    "angulo": 110,
    "tamanhoIso": "06",
    "corIsoHex": "#6B7280",
    "qRef": 1.93,
    "PRef": 2.0,
    "Pmin": 2.0,
    "Pmax": 6.0,
    "inducaoAr": false,
    "tabelaPressao": [
      {
        "P": 2.0,
        "qLMin": 1.93,
        "classe": "XC",
        "dv05Um": 569,
        "pctMenor141Um": 2,
        "pctMenor600Um": 56
      },
      {
        "P": 3.0,
        "qLMin": 2.37,
        "classe": "XC",
        "dv05Um": 518,
        "pctMenor141Um": 3,
        "pctMenor600Um": 65
      },
      {
        "P": 4.0,
        "qLMin": 2.74,
        "classe": "XC",
        "dv05Um": 482,
        "pctMenor141Um": 3,
        "pctMenor600Um": 71
      },
      {
        "P": 5.0,
        "qLMin": 3.06,
        "classe": "VC",
        "dv05Um": 454,
        "pctMenor141Um": 4,
        "pctMenor600Um": 74
      },
      {
        "P": 6.0,
        "qLMin": 3.35,
        "classe": "VC",
        "dv05Um": 432,
        "pctMenor141Um": 4,
        "pctMenor600Um": 77
      }
    ],
    "classes": [
      {
        "P": 2.0,
        "classe": "XC"
      },
      {
        "P": 3.0,
        "classe": "XC"
      },
      {
        "P": 4.0,
        "classe": "XC"
      },
      {
        "P": 5.0,
        "classe": "VC"
      },
      {
        "P": 6.0,
        "classe": "VC"
      }
    ],
    "observacoes": "Classe ASABE S572.1, VMD e finos da tabela oficial; selo PWM do fabricante.",
    "fonteId": "F-WILGER-DR",
    "fonteDetalhe": {
      "documento": "Wilger Combo-Jet Spray Tip Charts metric Mar 2022",
      "url": "https://www.wilger.net/wp-content/uploads/Brochures/CJTC%20Brochures/cjtc_brochure_lha.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "pwmCompativel": true,
    "id": "wilger-dr110-06"
  },
  {
    "fabricante": "Wilger",
    "modelo": "UR110-06",
    "serie": "UR",
    "tipo": "lequePreOrificio",
    "angulo": 110,
    "tamanhoIso": "06",
    "corIsoHex": "#6B7280",
    "qRef": 1.93,
    "PRef": 2.0,
    "Pmin": 2.0,
    "Pmax": 6.0,
    "inducaoAr": false,
    "tabelaPressao": [
      {
        "P": 2.0,
        "qLMin": 1.93,
        "classe": "UC",
        "dv05Um": 679
      },
      {
        "P": 3.0,
        "qLMin": 2.37,
        "classe": "UC",
        "dv05Um": 622
      },
      {
        "P": 4.0,
        "qLMin": 2.74,
        "classe": "UC",
        "dv05Um": 584
      },
      {
        "P": 5.0,
        "qLMin": 3.06,
        "classe": "UC",
        "dv05Um": 556
      },
      {
        "P": 6.0,
        "qLMin": 3.35,
        "classe": "UC",
        "dv05Um": 534
      }
    ],
    "classes": [
      {
        "P": 2.0,
        "classe": "UC"
      },
      {
        "P": 3.0,
        "classe": "UC"
      },
      {
        "P": 4.0,
        "classe": "UC"
      },
      {
        "P": 5.0,
        "classe": "UC"
      },
      {
        "P": 6.0,
        "classe": "UC"
      }
    ],
    "observacoes": "Classe ASABE S572.1, VMD e finos da tabela oficial; selo PWM do fabricante.",
    "fonteId": "F-WILGER-UR",
    "fonteDetalhe": {
      "documento": "Wilger Combo-Jet Spray Tip Charts metric Mar 2022",
      "url": "https://www.wilger.net/wp-content/uploads/Brochures/CJTC%20Brochures/cjtc_brochure_lha.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "pwmCompativel": true,
    "id": "wilger-ur110-06"
  },
  {
    "fabricante": "Wilger",
    "modelo": "ER110-08",
    "serie": "ER",
    "tipo": "lequeAmpliada",
    "angulo": 110,
    "tamanhoIso": "08",
    "corIsoHex": "#FFFFFF",
    "qRef": 2.58,
    "PRef": 2.0,
    "Pmin": 2.0,
    "Pmax": 6.0,
    "inducaoAr": false,
    "tabelaPressao": [
      {
        "P": 2.0,
        "qLMin": 2.58,
        "classe": "C",
        "dv05Um": 293,
        "pctMenor141Um": 17,
        "pctMenor600Um": 93
      },
      {
        "P": 3.0,
        "qLMin": 3.16,
        "classe": "M",
        "dv05Um": 257,
        "pctMenor141Um": 21,
        "pctMenor600Um": 95
      },
      {
        "P": 4.0,
        "qLMin": 3.65,
        "classe": "M",
        "dv05Um": 231,
        "pctMenor141Um": 23,
        "pctMenor600Um": 96
      },
      {
        "P": 5.0,
        "qLMin": 4.08,
        "classe": "F",
        "dv05Um": 211,
        "pctMenor141Um": 25,
        "pctMenor600Um": 97
      },
      {
        "P": 6.0,
        "qLMin": 4.47,
        "classe": "F",
        "dv05Um": 194,
        "pctMenor141Um": 27,
        "pctMenor600Um": 97
      }
    ],
    "classes": [
      {
        "P": 2.0,
        "classe": "C"
      },
      {
        "P": 3.0,
        "classe": "M"
      },
      {
        "P": 4.0,
        "classe": "M"
      },
      {
        "P": 5.0,
        "classe": "F"
      },
      {
        "P": 6.0,
        "classe": "F"
      }
    ],
    "observacoes": "Classe ASABE S572.1, VMD e finos da tabela oficial; selo PWM do fabricante.",
    "fonteId": "F-WILGER-ER",
    "fonteDetalhe": {
      "documento": "Wilger Combo-Jet Spray Tip Charts metric Mar 2022",
      "url": "https://www.wilger.net/wp-content/uploads/Brochures/CJTC%20Brochures/cjtc_brochure_lha.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "pwmCompativel": true,
    "id": "wilger-er110-08"
  },
  {
    "fabricante": "Wilger",
    "modelo": "SR110-08",
    "serie": "SR",
    "tipo": "lequePreOrificio",
    "angulo": 110,
    "tamanhoIso": "08",
    "corIsoHex": "#FFFFFF",
    "qRef": 2.58,
    "PRef": 2.0,
    "Pmin": 2.0,
    "Pmax": 6.0,
    "inducaoAr": false,
    "tabelaPressao": [
      {
        "P": 2.0,
        "qLMin": 2.58,
        "classe": "VC",
        "dv05Um": 458,
        "pctMenor141Um": 6,
        "pctMenor600Um": 66
      },
      {
        "P": 3.0,
        "qLMin": 3.16,
        "classe": "C",
        "dv05Um": 396,
        "pctMenor141Um": 8,
        "pctMenor600Um": 76
      },
      {
        "P": 4.0,
        "qLMin": 3.65,
        "classe": "C",
        "dv05Um": 351,
        "pctMenor141Um": 10,
        "pctMenor600Um": 81
      },
      {
        "P": 5.0,
        "qLMin": 4.08,
        "classe": "M",
        "dv05Um": 317,
        "pctMenor141Um": 11,
        "pctMenor600Um": 85
      },
      {
        "P": 6.0,
        "qLMin": 4.47,
        "classe": "M",
        "dv05Um": 289,
        "pctMenor141Um": 12,
        "pctMenor600Um": 87
      }
    ],
    "classes": [
      {
        "P": 2.0,
        "classe": "VC"
      },
      {
        "P": 3.0,
        "classe": "C"
      },
      {
        "P": 4.0,
        "classe": "C"
      },
      {
        "P": 5.0,
        "classe": "M"
      },
      {
        "P": 6.0,
        "classe": "M"
      }
    ],
    "observacoes": "Classe ASABE S572.1, VMD e finos da tabela oficial; selo PWM do fabricante.",
    "fonteId": "F-WILGER-SR",
    "fonteDetalhe": {
      "documento": "Wilger Combo-Jet Spray Tip Charts metric Mar 2022",
      "url": "https://www.wilger.net/wp-content/uploads/Brochures/CJTC%20Brochures/cjtc_brochure_lha.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "pwmCompativel": true,
    "id": "wilger-sr110-08"
  },
  {
    "fabricante": "Wilger",
    "modelo": "MR110-08",
    "serie": "MR",
    "tipo": "lequePreOrificio",
    "angulo": 110,
    "tamanhoIso": "08",
    "corIsoHex": "#FFFFFF",
    "qRef": 2.58,
    "PRef": 2.0,
    "Pmin": 2.0,
    "Pmax": 6.0,
    "inducaoAr": false,
    "tabelaPressao": [
      {
        "P": 2.0,
        "qLMin": 2.58,
        "classe": "XC",
        "dv05Um": 537,
        "pctMenor141Um": 4,
        "pctMenor600Um": 52
      },
      {
        "P": 3.0,
        "qLMin": 3.16,
        "classe": "VC",
        "dv05Um": 470,
        "pctMenor141Um": 5,
        "pctMenor600Um": 63
      },
      {
        "P": 4.0,
        "qLMin": 3.65,
        "classe": "VC",
        "dv05Um": 422,
        "pctMenor141Um": 6,
        "pctMenor600Um": 70
      },
      {
        "P": 5.0,
        "qLMin": 4.08,
        "classe": "C",
        "dv05Um": 385,
        "pctMenor141Um": 7,
        "pctMenor600Um": 74
      },
      {
        "P": 6.0,
        "qLMin": 4.47,
        "classe": "C",
        "dv05Um": 355,
        "pctMenor141Um": 8,
        "pctMenor600Um": 77
      }
    ],
    "classes": [
      {
        "P": 2.0,
        "classe": "XC"
      },
      {
        "P": 3.0,
        "classe": "VC"
      },
      {
        "P": 4.0,
        "classe": "VC"
      },
      {
        "P": 5.0,
        "classe": "C"
      },
      {
        "P": 6.0,
        "classe": "C"
      }
    ],
    "observacoes": "Classe ASABE S572.1, VMD e finos da tabela oficial; selo PWM do fabricante.",
    "fonteId": "F-WILGER-MR",
    "fonteDetalhe": {
      "documento": "Wilger Combo-Jet Spray Tip Charts metric Mar 2022",
      "url": "https://www.wilger.net/wp-content/uploads/Brochures/CJTC%20Brochures/cjtc_brochure_lha.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "pwmCompativel": true,
    "id": "wilger-mr110-08"
  },
  {
    "fabricante": "Wilger",
    "modelo": "DR110-08",
    "serie": "DR",
    "tipo": "lequePreOrificio",
    "angulo": 110,
    "tamanhoIso": "08",
    "corIsoHex": "#FFFFFF",
    "qRef": 2.58,
    "PRef": 2.0,
    "Pmin": 2.0,
    "Pmax": 6.0,
    "inducaoAr": false,
    "tabelaPressao": [
      {
        "P": 2.0,
        "qLMin": 2.58,
        "classe": "XC",
        "dv05Um": 620,
        "pctMenor141Um": 3,
        "pctMenor600Um": 40
      },
      {
        "P": 3.0,
        "qLMin": 3.16,
        "classe": "XC",
        "dv05Um": 556,
        "pctMenor141Um": 4,
        "pctMenor600Um": 49
      },
      {
        "P": 4.0,
        "qLMin": 3.65,
        "classe": "XC",
        "dv05Um": 511,
        "pctMenor141Um": 4,
        "pctMenor600Um": 54
      },
      {
        "P": 5.0,
        "qLMin": 4.08,
        "classe": "VC",
        "dv05Um": 476,
        "pctMenor141Um": 5,
        "pctMenor600Um": 58
      },
      {
        "P": 6.0,
        "qLMin": 4.47,
        "classe": "VC",
        "dv05Um": 448,
        "pctMenor141Um": 5,
        "pctMenor600Um": 61
      }
    ],
    "classes": [
      {
        "P": 2.0,
        "classe": "XC"
      },
      {
        "P": 3.0,
        "classe": "XC"
      },
      {
        "P": 4.0,
        "classe": "XC"
      },
      {
        "P": 5.0,
        "classe": "VC"
      },
      {
        "P": 6.0,
        "classe": "VC"
      }
    ],
    "observacoes": "Classe ASABE S572.1, VMD e finos da tabela oficial; selo PWM do fabricante.",
    "fonteId": "F-WILGER-DR",
    "fonteDetalhe": {
      "documento": "Wilger Combo-Jet Spray Tip Charts metric Mar 2022",
      "url": "https://www.wilger.net/wp-content/uploads/Brochures/CJTC%20Brochures/cjtc_brochure_lha.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "pwmCompativel": true,
    "id": "wilger-dr110-08"
  },
  {
    "fabricante": "Wilger",
    "modelo": "UR110-08",
    "serie": "UR",
    "tipo": "lequePreOrificio",
    "angulo": 110,
    "tamanhoIso": "08",
    "corIsoHex": "#FFFFFF",
    "qRef": 2.58,
    "PRef": 2.0,
    "Pmin": 2.0,
    "Pmax": 6.0,
    "inducaoAr": false,
    "tabelaPressao": [
      {
        "P": 2.0,
        "qLMin": 2.58,
        "classe": "UC",
        "dv05Um": 709
      },
      {
        "P": 3.0,
        "qLMin": 3.16,
        "classe": "UC",
        "dv05Um": 637
      },
      {
        "P": 4.0,
        "qLMin": 3.65,
        "classe": "UC",
        "dv05Um": 591
      },
      {
        "P": 5.0,
        "qLMin": 4.08,
        "classe": "UC",
        "dv05Um": 557
      },
      {
        "P": 6.0,
        "qLMin": 4.47,
        "classe": "UC",
        "dv05Um": 531
      }
    ],
    "classes": [
      {
        "P": 2.0,
        "classe": "UC"
      },
      {
        "P": 3.0,
        "classe": "UC"
      },
      {
        "P": 4.0,
        "classe": "UC"
      },
      {
        "P": 5.0,
        "classe": "UC"
      },
      {
        "P": 6.0,
        "classe": "UC"
      }
    ],
    "observacoes": "Classe ASABE S572.1, VMD e finos da tabela oficial; selo PWM do fabricante.",
    "fonteId": "F-WILGER-UR",
    "fonteDetalhe": {
      "documento": "Wilger Combo-Jet Spray Tip Charts metric Mar 2022",
      "url": "https://www.wilger.net/wp-content/uploads/Brochures/CJTC%20Brochures/cjtc_brochure_lha.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "pwmCompativel": true,
    "id": "wilger-ur110-08"
  },
  {
    "fabricante": "Wilger",
    "modelo": "ER110-10",
    "serie": "ER",
    "tipo": "lequeAmpliada",
    "angulo": 110,
    "tamanhoIso": "10",
    "corIsoHex": "#38BDF8",
    "qRef": 3.22,
    "PRef": 2.0,
    "Pmin": 2.0,
    "Pmax": 6.0,
    "inducaoAr": false,
    "tabelaPressao": [
      {
        "P": 2.0,
        "qLMin": 3.22,
        "classe": "C",
        "dv05Um": 328,
        "pctMenor141Um": 14,
        "pctMenor600Um": 90
      },
      {
        "P": 3.0,
        "qLMin": 3.95,
        "classe": "C",
        "dv05Um": 290,
        "pctMenor141Um": 17,
        "pctMenor600Um": 92
      },
      {
        "P": 4.0,
        "qLMin": 4.56,
        "classe": "M",
        "dv05Um": 264,
        "pctMenor141Um": 20,
        "pctMenor600Um": 93
      },
      {
        "P": 5.0,
        "qLMin": 5.1,
        "classe": "M",
        "dv05Um": 243,
        "pctMenor141Um": 22,
        "pctMenor600Um": 94
      },
      {
        "P": 6.0,
        "qLMin": 5.58,
        "classe": "F",
        "dv05Um": 226,
        "pctMenor141Um": 24,
        "pctMenor600Um": 95
      }
    ],
    "classes": [
      {
        "P": 2.0,
        "classe": "C"
      },
      {
        "P": 3.0,
        "classe": "C"
      },
      {
        "P": 4.0,
        "classe": "M"
      },
      {
        "P": 5.0,
        "classe": "M"
      },
      {
        "P": 6.0,
        "classe": "F"
      }
    ],
    "observacoes": "Classe ASABE S572.1, VMD e finos da tabela oficial; selo PWM do fabricante.",
    "fonteId": "F-WILGER-ER",
    "fonteDetalhe": {
      "documento": "Wilger Combo-Jet Spray Tip Charts metric Mar 2022",
      "url": "https://www.wilger.net/wp-content/uploads/Brochures/CJTC%20Brochures/cjtc_brochure_lha.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "pwmCompativel": true,
    "id": "wilger-er110-10"
  },
  {
    "fabricante": "Wilger",
    "modelo": "SR110-10",
    "serie": "SR",
    "tipo": "lequePreOrificio",
    "angulo": 110,
    "tamanhoIso": "10",
    "corIsoHex": "#38BDF8",
    "qRef": 3.22,
    "PRef": 2.0,
    "Pmin": 2.0,
    "Pmax": 6.0,
    "inducaoAr": false,
    "tabelaPressao": [
      {
        "P": 2.0,
        "qLMin": 3.22,
        "classe": "VC",
        "dv05Um": 476,
        "pctMenor141Um": 6,
        "pctMenor600Um": 61
      },
      {
        "P": 3.0,
        "qLMin": 3.95,
        "classe": "VC",
        "dv05Um": 410,
        "pctMenor141Um": 8,
        "pctMenor600Um": 72
      },
      {
        "P": 4.0,
        "qLMin": 4.56,
        "classe": "C",
        "dv05Um": 363,
        "pctMenor141Um": 9,
        "pctMenor600Um": 78
      },
      {
        "P": 5.0,
        "qLMin": 5.1,
        "classe": "M",
        "dv05Um": 327,
        "pctMenor141Um": 10,
        "pctMenor600Um": 82
      },
      {
        "P": 6.0,
        "qLMin": 5.58,
        "classe": "M",
        "dv05Um": 298,
        "pctMenor141Um": 11,
        "pctMenor600Um": 84
      }
    ],
    "classes": [
      {
        "P": 2.0,
        "classe": "VC"
      },
      {
        "P": 3.0,
        "classe": "VC"
      },
      {
        "P": 4.0,
        "classe": "C"
      },
      {
        "P": 5.0,
        "classe": "M"
      },
      {
        "P": 6.0,
        "classe": "M"
      }
    ],
    "observacoes": "Classe ASABE S572.1, VMD e finos da tabela oficial; selo PWM do fabricante.",
    "fonteId": "F-WILGER-SR",
    "fonteDetalhe": {
      "documento": "Wilger Combo-Jet Spray Tip Charts metric Mar 2022",
      "url": "https://www.wilger.net/wp-content/uploads/Brochures/CJTC%20Brochures/cjtc_brochure_lha.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "pwmCompativel": true,
    "id": "wilger-sr110-10"
  },
  {
    "fabricante": "Wilger",
    "modelo": "MR110-10",
    "serie": "MR",
    "tipo": "lequePreOrificio",
    "angulo": 110,
    "tamanhoIso": "10",
    "corIsoHex": "#38BDF8",
    "qRef": 3.22,
    "PRef": 2.0,
    "Pmin": 2.0,
    "Pmax": 6.0,
    "inducaoAr": false,
    "tabelaPressao": [
      {
        "P": 2.0,
        "qLMin": 3.22,
        "classe": "XC",
        "dv05Um": 529,
        "pctMenor141Um": 4,
        "pctMenor600Um": 52
      },
      {
        "P": 3.0,
        "qLMin": 3.95,
        "classe": "VC",
        "dv05Um": 464,
        "pctMenor141Um": 5,
        "pctMenor600Um": 61
      },
      {
        "P": 4.0,
        "qLMin": 4.56,
        "classe": "VC",
        "dv05Um": 418,
        "pctMenor141Um": 6,
        "pctMenor600Um": 67
      },
      {
        "P": 5.0,
        "qLMin": 5.1,
        "classe": "C",
        "dv05Um": 383,
        "pctMenor141Um": 7,
        "pctMenor600Um": 71
      },
      {
        "P": 6.0,
        "qLMin": 5.58,
        "classe": "C",
        "dv05Um": 354,
        "pctMenor141Um": 7,
        "pctMenor600Um": 73
      }
    ],
    "classes": [
      {
        "P": 2.0,
        "classe": "XC"
      },
      {
        "P": 3.0,
        "classe": "VC"
      },
      {
        "P": 4.0,
        "classe": "VC"
      },
      {
        "P": 5.0,
        "classe": "C"
      },
      {
        "P": 6.0,
        "classe": "C"
      }
    ],
    "observacoes": "Classe ASABE S572.1, VMD e finos da tabela oficial; selo PWM do fabricante.",
    "fonteId": "F-WILGER-MR",
    "fonteDetalhe": {
      "documento": "Wilger Combo-Jet Spray Tip Charts metric Mar 2022",
      "url": "https://www.wilger.net/wp-content/uploads/Brochures/CJTC%20Brochures/cjtc_brochure_lha.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "pwmCompativel": true,
    "id": "wilger-mr110-10"
  },
  {
    "fabricante": "Wilger",
    "modelo": "DR110-10",
    "serie": "DR",
    "tipo": "lequePreOrificio",
    "angulo": 110,
    "tamanhoIso": "10",
    "corIsoHex": "#38BDF8",
    "qRef": 3.22,
    "PRef": 2.0,
    "Pmin": 2.0,
    "Pmax": 6.0,
    "inducaoAr": false,
    "tabelaPressao": [
      {
        "P": 2.0,
        "qLMin": 3.22,
        "classe": "XC",
        "dv05Um": 612,
        "pctMenor141Um": 5,
        "pctMenor600Um": 59
      },
      {
        "P": 3.0,
        "qLMin": 3.95,
        "classe": "XC",
        "dv05Um": 577,
        "pctMenor141Um": 5,
        "pctMenor600Um": 53
      },
      {
        "P": 4.0,
        "qLMin": 4.56,
        "classe": "XC",
        "dv05Um": 553,
        "pctMenor141Um": 6,
        "pctMenor600Um": 49
      },
      {
        "P": 5.0,
        "qLMin": 5.1,
        "classe": "XC",
        "dv05Um": 534,
        "pctMenor141Um": 6,
        "pctMenor600Um": 45
      },
      {
        "P": 6.0,
        "qLMin": 5.58,
        "classe": "XC",
        "dv05Um": 518,
        "pctMenor141Um": 6,
        "pctMenor600Um": 42
      }
    ],
    "classes": [
      {
        "P": 2.0,
        "classe": "XC"
      },
      {
        "P": 3.0,
        "classe": "XC"
      },
      {
        "P": 4.0,
        "classe": "XC"
      },
      {
        "P": 5.0,
        "classe": "XC"
      },
      {
        "P": 6.0,
        "classe": "XC"
      }
    ],
    "observacoes": "Classe ASABE S572.1, VMD e finos da tabela oficial; selo PWM do fabricante.",
    "fonteId": "F-WILGER-DR",
    "fonteDetalhe": {
      "documento": "Wilger Combo-Jet Spray Tip Charts metric Mar 2022",
      "url": "https://www.wilger.net/wp-content/uploads/Brochures/CJTC%20Brochures/cjtc_brochure_lha.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "pwmCompativel": true,
    "id": "wilger-dr110-10"
  },
  {
    "fabricante": "Wilger",
    "modelo": "UR110-10",
    "serie": "UR",
    "tipo": "lequePreOrificio",
    "angulo": 110,
    "tamanhoIso": "10",
    "corIsoHex": "#38BDF8",
    "qRef": 3.22,
    "PRef": 2.0,
    "Pmin": 2.0,
    "Pmax": 6.0,
    "inducaoAr": false,
    "tabelaPressao": [
      {
        "P": 2.0,
        "qLMin": 3.22,
        "classe": "UC",
        "dv05Um": 717
      },
      {
        "P": 3.0,
        "qLMin": 3.95,
        "classe": "UC",
        "dv05Um": 643
      },
      {
        "P": 4.0,
        "qLMin": 4.56,
        "classe": "UC",
        "dv05Um": 595
      },
      {
        "P": 5.0,
        "qLMin": 5.1,
        "classe": "UC",
        "dv05Um": 561
      },
      {
        "P": 6.0,
        "qLMin": 5.58,
        "classe": "UC",
        "dv05Um": 534
      }
    ],
    "classes": [
      {
        "P": 2.0,
        "classe": "UC"
      },
      {
        "P": 3.0,
        "classe": "UC"
      },
      {
        "P": 4.0,
        "classe": "UC"
      },
      {
        "P": 5.0,
        "classe": "UC"
      },
      {
        "P": 6.0,
        "classe": "UC"
      }
    ],
    "observacoes": "Classe ASABE S572.1, VMD e finos da tabela oficial; selo PWM do fabricante.",
    "fonteId": "F-WILGER-UR",
    "fonteDetalhe": {
      "documento": "Wilger Combo-Jet Spray Tip Charts metric Mar 2022",
      "url": "https://www.wilger.net/wp-content/uploads/Brochures/CJTC%20Brochures/cjtc_brochure_lha.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "pwmCompativel": true,
    "id": "wilger-ur110-10"
  },
  {
    "fabricante": "Arag/ASJ",
    "modelo": "CFA11001",
    "serie": "CFA",
    "tipo": "lequeInducaoAr",
    "angulo": 110,
    "tamanhoIso": "01",
    "corIsoHex": "#F97316",
    "qRef": 0.4,
    "PRef": 3,
    "Pmin": 2,
    "Pmax": 6,
    "inducaoAr": true,
    "tabelaPressao": [
      {
        "P": 2,
        "qLMin": 0.33,
        "classe": "C"
      },
      {
        "P": 3,
        "qLMin": 0.4,
        "classe": "M"
      },
      {
        "P": 4,
        "qLMin": 0.46,
        "classe": "M"
      },
      {
        "P": 5,
        "qLMin": 0.52,
        "classe": "M"
      },
      {
        "P": 6,
        "qLMin": 0.57,
        "classe": "M"
      }
    ],
    "classes": [
      {
        "P": 2,
        "classe": "C"
      },
      {
        "P": 3,
        "classe": "M"
      },
      {
        "P": 4,
        "classe": "M"
      },
      {
        "P": 5,
        "classe": "M"
      },
      {
        "P": 6,
        "classe": "M"
      }
    ],
    "observacoes": "Fonte secundária reproduzida; confirmar tabela oficial vigente e divergência CFA11003 JKI.",
    "fonteId": "F-ARAG-ASJ-CFA",
    "fonteDetalhe": {
      "documento": "ASJ CFA/SFA spec sheet reproduzida",
      "url": "https://www.spraytips.co.uk/_data/site/142/folder/201/spec_sheet.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "id": "arag-asj-cfa11001"
  },
  {
    "fabricante": "Arag/ASJ",
    "modelo": "CFA110015",
    "serie": "CFA",
    "tipo": "lequeInducaoAr",
    "angulo": 110,
    "tamanhoIso": "015",
    "corIsoHex": "#2E7D32",
    "qRef": 0.6,
    "PRef": 3,
    "Pmin": 2,
    "Pmax": 6,
    "inducaoAr": true,
    "tabelaPressao": [
      {
        "P": 2,
        "qLMin": 0.49,
        "classe": "C"
      },
      {
        "P": 3,
        "qLMin": 0.6,
        "classe": "M"
      },
      {
        "P": 4,
        "qLMin": 0.69,
        "classe": "M"
      },
      {
        "P": 5,
        "qLMin": 0.77,
        "classe": "M"
      },
      {
        "P": 6,
        "qLMin": 0.85,
        "classe": "M"
      }
    ],
    "classes": [
      {
        "P": 2,
        "classe": "C"
      },
      {
        "P": 3,
        "classe": "M"
      },
      {
        "P": 4,
        "classe": "M"
      },
      {
        "P": 5,
        "classe": "M"
      },
      {
        "P": 6,
        "classe": "M"
      }
    ],
    "observacoes": "Fonte secundária reproduzida; confirmar tabela oficial vigente e divergência CFA11003 JKI.",
    "fonteId": "F-ARAG-ASJ-CFA",
    "fonteDetalhe": {
      "documento": "ASJ CFA/SFA spec sheet reproduzida",
      "url": "https://www.spraytips.co.uk/_data/site/142/folder/201/spec_sheet.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "id": "arag-asj-cfa110015"
  },
  {
    "fabricante": "Arag/ASJ",
    "modelo": "CFA11002",
    "serie": "CFA",
    "tipo": "lequeInducaoAr",
    "angulo": 110,
    "tamanhoIso": "02",
    "corIsoHex": "#EAB308",
    "qRef": 0.8,
    "PRef": 3,
    "Pmin": 2,
    "Pmax": 6,
    "inducaoAr": true,
    "tabelaPressao": [
      {
        "P": 2,
        "qLMin": 0.65,
        "classe": "C"
      },
      {
        "P": 3,
        "qLMin": 0.8,
        "classe": "M"
      },
      {
        "P": 4,
        "qLMin": 0.92,
        "classe": "M"
      },
      {
        "P": 5,
        "qLMin": 1.03,
        "classe": "M"
      },
      {
        "P": 6,
        "qLMin": 1.13,
        "classe": "M"
      }
    ],
    "classes": [
      {
        "P": 2,
        "classe": "C"
      },
      {
        "P": 3,
        "classe": "M"
      },
      {
        "P": 4,
        "classe": "M"
      },
      {
        "P": 5,
        "classe": "M"
      },
      {
        "P": 6,
        "classe": "M"
      }
    ],
    "observacoes": "Fonte secundária reproduzida; confirmar tabela oficial vigente e divergência CFA11003 JKI.",
    "fonteId": "F-ARAG-ASJ-CFA",
    "fonteDetalhe": {
      "documento": "ASJ CFA/SFA spec sheet reproduzida",
      "url": "https://www.spraytips.co.uk/_data/site/142/folder/201/spec_sheet.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "id": "arag-asj-cfa11002"
  },
  {
    "fabricante": "Arag/ASJ",
    "modelo": "CFA110025",
    "serie": "CFA",
    "tipo": "lequeInducaoAr",
    "angulo": 110,
    "tamanhoIso": "025",
    "corIsoHex": "#7E22CE",
    "qRef": 1.0,
    "PRef": 3,
    "Pmin": 2,
    "Pmax": 6,
    "inducaoAr": true,
    "tabelaPressao": [
      {
        "P": 2,
        "qLMin": 0.82,
        "classe": "VC"
      },
      {
        "P": 3,
        "qLMin": 1.0,
        "classe": "C"
      },
      {
        "P": 4,
        "qLMin": 1.15,
        "classe": "C"
      },
      {
        "P": 5,
        "qLMin": 1.29,
        "classe": "M"
      },
      {
        "P": 6,
        "qLMin": 1.41,
        "classe": "M"
      }
    ],
    "classes": [
      {
        "P": 2,
        "classe": "VC"
      },
      {
        "P": 3,
        "classe": "C"
      },
      {
        "P": 4,
        "classe": "C"
      },
      {
        "P": 5,
        "classe": "M"
      },
      {
        "P": 6,
        "classe": "M"
      }
    ],
    "observacoes": "Fonte secundária reproduzida; confirmar tabela oficial vigente e divergência CFA11003 JKI.",
    "fonteId": "F-ARAG-ASJ-CFA",
    "fonteDetalhe": {
      "documento": "ASJ CFA/SFA spec sheet reproduzida",
      "url": "https://www.spraytips.co.uk/_data/site/142/folder/201/spec_sheet.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "id": "arag-asj-cfa110025"
  },
  {
    "fabricante": "Arag/ASJ",
    "modelo": "CFA11003",
    "serie": "CFA",
    "tipo": "lequeInducaoAr",
    "angulo": 110,
    "tamanhoIso": "03",
    "corIsoHex": "#2563EB",
    "qRef": 1.2,
    "PRef": 3,
    "Pmin": 2,
    "Pmax": 6,
    "inducaoAr": true,
    "tabelaPressao": [
      {
        "P": 2,
        "qLMin": 0.98,
        "classe": "VC"
      },
      {
        "P": 3,
        "qLMin": 1.2,
        "classe": "C"
      },
      {
        "P": 4,
        "qLMin": 1.39,
        "classe": "C"
      },
      {
        "P": 5,
        "qLMin": 1.55,
        "classe": "C"
      },
      {
        "P": 6,
        "qLMin": 1.7,
        "classe": "C"
      }
    ],
    "classes": [
      {
        "P": 2,
        "classe": "VC"
      },
      {
        "P": 3,
        "classe": "C"
      },
      {
        "P": 4,
        "classe": "C"
      },
      {
        "P": 5,
        "classe": "C"
      },
      {
        "P": 6,
        "classe": "C"
      }
    ],
    "observacoes": "Fonte secundária reproduzida; confirmar tabela oficial vigente e divergência CFA11003 JKI.",
    "fonteId": "F-ARAG-ASJ-CFA",
    "fonteDetalhe": {
      "documento": "ASJ CFA/SFA spec sheet reproduzida",
      "url": "https://www.spraytips.co.uk/_data/site/142/folder/201/spec_sheet.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "id": "arag-asj-cfa11003"
  },
  {
    "fabricante": "Arag/ASJ",
    "modelo": "CFA11004",
    "serie": "CFA",
    "tipo": "lequeInducaoAr",
    "angulo": 110,
    "tamanhoIso": "04",
    "corIsoHex": "#DC2626",
    "qRef": 1.6,
    "PRef": 3,
    "Pmin": 2,
    "Pmax": 6,
    "inducaoAr": true,
    "tabelaPressao": [
      {
        "P": 2,
        "qLMin": 1.31,
        "classe": "VC"
      },
      {
        "P": 3,
        "qLMin": 1.6,
        "classe": "C"
      },
      {
        "P": 4,
        "qLMin": 1.85,
        "classe": "C"
      },
      {
        "P": 5,
        "qLMin": 2.07,
        "classe": "C"
      },
      {
        "P": 6,
        "qLMin": 2.26,
        "classe": "C"
      }
    ],
    "classes": [
      {
        "P": 2,
        "classe": "VC"
      },
      {
        "P": 3,
        "classe": "C"
      },
      {
        "P": 4,
        "classe": "C"
      },
      {
        "P": 5,
        "classe": "C"
      },
      {
        "P": 6,
        "classe": "C"
      }
    ],
    "observacoes": "Fonte secundária reproduzida; confirmar tabela oficial vigente e divergência CFA11003 JKI.",
    "fonteId": "F-ARAG-ASJ-CFA",
    "fonteDetalhe": {
      "documento": "ASJ CFA/SFA spec sheet reproduzida",
      "url": "https://www.spraytips.co.uk/_data/site/142/folder/201/spec_sheet.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "id": "arag-asj-cfa11004"
  },
  {
    "fabricante": "Arag/ASJ",
    "modelo": "CFA11005",
    "serie": "CFA",
    "tipo": "lequeInducaoAr",
    "angulo": 110,
    "tamanhoIso": "05",
    "corIsoHex": "#78350F",
    "qRef": 2.0,
    "PRef": 3,
    "Pmin": 2,
    "Pmax": 6,
    "inducaoAr": true,
    "tabelaPressao": [
      {
        "P": 2,
        "qLMin": 1.63,
        "classe": "VC"
      },
      {
        "P": 3,
        "qLMin": 2.0,
        "classe": "C"
      },
      {
        "P": 4,
        "qLMin": 2.31,
        "classe": "C"
      },
      {
        "P": 5,
        "qLMin": 2.58,
        "classe": "C"
      },
      {
        "P": 6,
        "qLMin": 2.83,
        "classe": "C"
      }
    ],
    "classes": [
      {
        "P": 2,
        "classe": "VC"
      },
      {
        "P": 3,
        "classe": "C"
      },
      {
        "P": 4,
        "classe": "C"
      },
      {
        "P": 5,
        "classe": "C"
      },
      {
        "P": 6,
        "classe": "C"
      }
    ],
    "observacoes": "Fonte secundária reproduzida; confirmar tabela oficial vigente e divergência CFA11003 JKI.",
    "fonteId": "F-ARAG-ASJ-CFA",
    "fonteDetalhe": {
      "documento": "ASJ CFA/SFA spec sheet reproduzida",
      "url": "https://www.spraytips.co.uk/_data/site/142/folder/201/spec_sheet.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "id": "arag-asj-cfa11005"
  },
  {
    "fabricante": "Arag/ASJ",
    "modelo": "SFA11006",
    "serie": "SFA",
    "tipo": "lequeInducaoAr",
    "angulo": 100,
    "tamanhoIso": "06",
    "corIsoHex": "#6B7280",
    "qRef": 2.4,
    "PRef": 3,
    "Pmin": 2,
    "Pmax": 6,
    "inducaoAr": true,
    "tabelaPressao": [
      {
        "P": 2,
        "qLMin": 1.96,
        "classe": "VC"
      },
      {
        "P": 3,
        "qLMin": 2.4,
        "classe": "VC"
      },
      {
        "P": 4,
        "qLMin": 2.77,
        "classe": "VC"
      },
      {
        "P": 5,
        "qLMin": 3.1,
        "classe": "VC"
      },
      {
        "P": 6,
        "qLMin": 3.39,
        "classe": "VC"
      }
    ],
    "classes": [
      {
        "P": 2,
        "classe": "VC"
      },
      {
        "P": 3,
        "classe": "VC"
      },
      {
        "P": 4,
        "classe": "VC"
      },
      {
        "P": 5,
        "classe": "VC"
      },
      {
        "P": 6,
        "classe": "VC"
      }
    ],
    "observacoes": "Fonte secundária reproduzida; confirmar tabela oficial vigente e divergência CFA11003 JKI.",
    "fonteId": "F-ARAG-ASJ-SFA",
    "fonteDetalhe": {
      "documento": "ASJ CFA/SFA spec sheet reproduzida",
      "url": "https://www.spraytips.co.uk/_data/site/142/folder/201/spec_sheet.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "id": "arag-asj-sfa11006"
  },
  {
    "fabricante": "Arag/ASJ",
    "modelo": "SFA11008",
    "serie": "SFA",
    "tipo": "lequeInducaoAr",
    "angulo": 100,
    "tamanhoIso": "08",
    "corIsoHex": "#FFFFFF",
    "qRef": 3.2,
    "PRef": 3,
    "Pmin": 2,
    "Pmax": 6,
    "inducaoAr": true,
    "tabelaPressao": [
      {
        "P": 2,
        "qLMin": 2.61,
        "classe": "VC"
      },
      {
        "P": 3,
        "qLMin": 3.2,
        "classe": "VC"
      },
      {
        "P": 4,
        "qLMin": 3.7,
        "classe": "VC"
      },
      {
        "P": 5,
        "qLMin": 4.13,
        "classe": "VC"
      },
      {
        "P": 6,
        "qLMin": 4.53,
        "classe": "VC"
      }
    ],
    "classes": [
      {
        "P": 2,
        "classe": "VC"
      },
      {
        "P": 3,
        "classe": "VC"
      },
      {
        "P": 4,
        "classe": "VC"
      },
      {
        "P": 5,
        "classe": "VC"
      },
      {
        "P": 6,
        "classe": "VC"
      }
    ],
    "observacoes": "Fonte secundária reproduzida; confirmar tabela oficial vigente e divergência CFA11003 JKI.",
    "fonteId": "F-ARAG-ASJ-SFA",
    "fonteDetalhe": {
      "documento": "ASJ CFA/SFA spec sheet reproduzida",
      "url": "https://www.spraytips.co.uk/_data/site/142/folder/201/spec_sheet.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "id": "arag-asj-sfa11008"
  },
  {
    "fabricante": "Arag/ASJ",
    "modelo": "SFA11010",
    "serie": "SFA",
    "tipo": "lequeInducaoAr",
    "angulo": 100,
    "tamanhoIso": "10",
    "corIsoHex": "#38BDF8",
    "qRef": 4.0,
    "PRef": 3,
    "Pmin": 2,
    "Pmax": 6,
    "inducaoAr": true,
    "tabelaPressao": [
      {
        "P": 2,
        "qLMin": 3.27,
        "classe": "VC"
      },
      {
        "P": 3,
        "qLMin": 4.0,
        "classe": "VC"
      },
      {
        "P": 4,
        "qLMin": 4.62,
        "classe": "VC"
      },
      {
        "P": 5,
        "qLMin": 5.16,
        "classe": "VC"
      },
      {
        "P": 6,
        "qLMin": 5.66,
        "classe": "VC"
      }
    ],
    "classes": [
      {
        "P": 2,
        "classe": "VC"
      },
      {
        "P": 3,
        "classe": "VC"
      },
      {
        "P": 4,
        "classe": "VC"
      },
      {
        "P": 5,
        "classe": "VC"
      },
      {
        "P": 6,
        "classe": "VC"
      }
    ],
    "observacoes": "Fonte secundária reproduzida; confirmar tabela oficial vigente e divergência CFA11003 JKI.",
    "fonteId": "F-ARAG-ASJ-SFA",
    "fonteDetalhe": {
      "documento": "ASJ CFA/SFA spec sheet reproduzida",
      "url": "https://www.spraytips.co.uk/_data/site/142/folder/201/spec_sheet.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "id": "arag-asj-sfa11010"
  },
  {
    "fabricante": "Hypro",
    "modelo": "GA110015",
    "serie": "GA110",
    "tipo": "lequeInducaoAr",
    "angulo": 110,
    "tamanhoIso": "015",
    "corIsoHex": "#2E7D32",
    "qRef": 0.568,
    "PRef": 2.758,
    "Pmin": 1.379,
    "Pmax": 7.929,
    "inducaoAr": true,
    "tabelaPressao": [
      {
        "P": 1.379,
        "qLMin": 0.416,
        "classe": "UC"
      },
      {
        "P": 2.068,
        "qLMin": 0.492,
        "classe": "XC"
      },
      {
        "P": 2.758,
        "qLMin": 0.568,
        "classe": "C"
      },
      {
        "P": 3.447,
        "qLMin": 0.644,
        "classe": "C"
      },
      {
        "P": 4.137,
        "qLMin": 0.681,
        "classe": "M"
      },
      {
        "P": 4.826,
        "qLMin": 0.757,
        "classe": "M"
      },
      {
        "P": 5.516,
        "qLMin": 0.795,
        "classe": "M"
      },
      {
        "P": 6.205,
        "qLMin": 0.871,
        "classe": "M"
      },
      {
        "P": 6.895,
        "qLMin": 0.908,
        "classe": "M"
      },
      {
        "P": 7.929,
        "qLMin": 0.946,
        "classe": "M"
      }
    ],
    "classes": [
      {
        "P": 1.379,
        "classe": "UC"
      },
      {
        "P": 2.068,
        "classe": "XC"
      },
      {
        "P": 2.758,
        "classe": "C"
      },
      {
        "P": 3.447,
        "classe": "C"
      },
      {
        "P": 4.137,
        "classe": "M"
      },
      {
        "P": 4.826,
        "classe": "M"
      },
      {
        "P": 5.516,
        "classe": "M"
      },
      {
        "P": 6.205,
        "classe": "M"
      },
      {
        "P": 6.895,
        "classe": "M"
      },
      {
        "P": 7.929,
        "classe": "M"
      }
    ],
    "observacoes": "Convertido de psi/GPM; confirmar edição oficial vigente.",
    "fonteId": "F-HYPRO-GA110",
    "fonteDetalhe": {
      "documento": "Hypro capacity chart reproduzido por distribuidor",
      "url": "https://www.pentair.com/en-us/flow/hypro/hypro-products/hypro-spraying-products/hypro-spray-nozzles/hypro-ultra-lo-drift-ceramic-120-spray-nozzles.html",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "id": "hypro-ga110015"
  },
  {
    "fabricante": "Hypro",
    "modelo": "GA11002",
    "serie": "GA110",
    "tipo": "lequeInducaoAr",
    "angulo": 110,
    "tamanhoIso": "02",
    "corIsoHex": "#EAB308",
    "qRef": 0.757,
    "PRef": 2.758,
    "Pmin": 1.379,
    "Pmax": 7.929,
    "inducaoAr": true,
    "tabelaPressao": [
      {
        "P": 1.379,
        "qLMin": 0.53,
        "classe": "XC"
      },
      {
        "P": 2.068,
        "qLMin": 0.644,
        "classe": "VC"
      },
      {
        "P": 2.758,
        "qLMin": 0.757,
        "classe": "M"
      },
      {
        "P": 3.447,
        "qLMin": 0.833,
        "classe": "M"
      },
      {
        "P": 4.137,
        "qLMin": 0.908,
        "classe": "M"
      },
      {
        "P": 4.826,
        "qLMin": 0.984,
        "classe": "M"
      },
      {
        "P": 5.516,
        "qLMin": 1.06,
        "classe": "M"
      },
      {
        "P": 6.205,
        "qLMin": 1.136,
        "classe": "M"
      },
      {
        "P": 6.895,
        "qLMin": 1.211,
        "classe": "M"
      },
      {
        "P": 7.929,
        "qLMin": 1.287,
        "classe": "M"
      }
    ],
    "classes": [
      {
        "P": 1.379,
        "classe": "XC"
      },
      {
        "P": 2.068,
        "classe": "VC"
      },
      {
        "P": 2.758,
        "classe": "M"
      },
      {
        "P": 3.447,
        "classe": "M"
      },
      {
        "P": 4.137,
        "classe": "M"
      },
      {
        "P": 4.826,
        "classe": "M"
      },
      {
        "P": 5.516,
        "classe": "M"
      },
      {
        "P": 6.205,
        "classe": "M"
      },
      {
        "P": 6.895,
        "classe": "M"
      },
      {
        "P": 7.929,
        "classe": "M"
      }
    ],
    "observacoes": "Convertido de psi/GPM; confirmar edição oficial vigente.",
    "fonteId": "F-HYPRO-GA110",
    "fonteDetalhe": {
      "documento": "Hypro capacity chart reproduzido por distribuidor",
      "url": "https://www.pentair.com/en-us/flow/hypro/hypro-products/hypro-spraying-products/hypro-spray-nozzles/hypro-ultra-lo-drift-ceramic-120-spray-nozzles.html",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "id": "hypro-ga11002"
  },
  {
    "fabricante": "Hypro",
    "modelo": "GA110025",
    "serie": "GA110",
    "tipo": "lequeInducaoAr",
    "angulo": 110,
    "tamanhoIso": "025",
    "corIsoHex": "#7E22CE",
    "qRef": 0.946,
    "PRef": 2.758,
    "Pmin": 1.379,
    "Pmax": 6.895,
    "inducaoAr": true,
    "tabelaPressao": [
      {
        "P": 1.379,
        "qLMin": 0.681,
        "classe": "XC"
      },
      {
        "P": 2.068,
        "qLMin": 0.833,
        "classe": "VC"
      },
      {
        "P": 2.758,
        "qLMin": 0.946,
        "classe": "C"
      },
      {
        "P": 3.447,
        "qLMin": 1.06,
        "classe": "M"
      },
      {
        "P": 4.137,
        "qLMin": 1.173,
        "classe": "M"
      },
      {
        "P": 4.826,
        "qLMin": 1.249,
        "classe": "M"
      },
      {
        "P": 5.516,
        "qLMin": 1.325,
        "classe": "M"
      },
      {
        "P": 6.205,
        "qLMin": 1.438,
        "classe": "M"
      },
      {
        "P": 6.895,
        "qLMin": 1.514,
        "classe": "M"
      }
    ],
    "classes": [
      {
        "P": 1.379,
        "classe": "XC"
      },
      {
        "P": 2.068,
        "classe": "VC"
      },
      {
        "P": 2.758,
        "classe": "C"
      },
      {
        "P": 3.447,
        "classe": "M"
      },
      {
        "P": 4.137,
        "classe": "M"
      },
      {
        "P": 4.826,
        "classe": "M"
      },
      {
        "P": 5.516,
        "classe": "M"
      },
      {
        "P": 6.205,
        "classe": "M"
      },
      {
        "P": 6.895,
        "classe": "M"
      }
    ],
    "observacoes": "Convertido de psi/GPM; confirmar edição oficial vigente.",
    "fonteId": "F-HYPRO-GA110",
    "fonteDetalhe": {
      "documento": "Hypro capacity chart reproduzido por distribuidor",
      "url": "https://www.pentair.com/en-us/flow/hypro/hypro-products/hypro-spraying-products/hypro-spray-nozzles/hypro-ultra-lo-drift-ceramic-120-spray-nozzles.html",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "id": "hypro-ga110025"
  },
  {
    "fabricante": "Hypro",
    "modelo": "GAT11002",
    "serie": "GAT110",
    "tipo": "duploLeque",
    "angulo": 110,
    "tamanhoIso": "02",
    "corIsoHex": "#EAB308",
    "qRef": 0.757,
    "PRef": 2.758,
    "Pmin": 2.068,
    "Pmax": 7.929,
    "inducaoAr": true,
    "tabelaPressao": [
      {
        "P": 2.068,
        "qLMin": 0.644,
        "classe": "C"
      },
      {
        "P": 2.758,
        "qLMin": 0.757,
        "classe": "M"
      },
      {
        "P": 3.447,
        "qLMin": 0.833,
        "classe": "M"
      },
      {
        "P": 4.137,
        "qLMin": 0.908,
        "classe": "M"
      },
      {
        "P": 4.826,
        "qLMin": 0.984,
        "classe": "M"
      },
      {
        "P": 5.516,
        "qLMin": 1.06,
        "classe": "M"
      },
      {
        "P": 6.205,
        "qLMin": 1.136,
        "classe": "M"
      },
      {
        "P": 6.895,
        "qLMin": 1.211,
        "classe": "F"
      },
      {
        "P": 7.929,
        "qLMin": 1.287,
        "classe": "F"
      }
    ],
    "classes": [
      {
        "P": 2.068,
        "classe": "C"
      },
      {
        "P": 2.758,
        "classe": "M"
      },
      {
        "P": 3.447,
        "classe": "M"
      },
      {
        "P": 4.137,
        "classe": "M"
      },
      {
        "P": 4.826,
        "classe": "M"
      },
      {
        "P": 5.516,
        "classe": "M"
      },
      {
        "P": 6.205,
        "classe": "M"
      },
      {
        "P": 6.895,
        "classe": "F"
      },
      {
        "P": 7.929,
        "classe": "F"
      }
    ],
    "observacoes": "Convertido de psi/GPM; confirmar edição oficial vigente.",
    "fonteId": "F-HYPRO-GAT110",
    "fonteDetalhe": {
      "documento": "Hypro capacity chart reproduzido por distribuidor",
      "url": "https://www.pentair.com/en-us/flow/hypro/hypro-products/hypro-spraying-products/hypro-spray-nozzles/hypro-ultra-lo-drift-ceramic-120-spray-nozzles.html",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "id": "hypro-gat11002"
  },
  {
    "fabricante": "Hypro",
    "modelo": "GAT110025",
    "serie": "GAT110",
    "tipo": "duploLeque",
    "angulo": 110,
    "tamanhoIso": "025",
    "corIsoHex": "#7E22CE",
    "qRef": 0.946,
    "PRef": 2.758,
    "Pmin": 2.068,
    "Pmax": 7.929,
    "inducaoAr": true,
    "tabelaPressao": [
      {
        "P": 2.068,
        "qLMin": 0.833,
        "classe": "UC"
      },
      {
        "P": 2.758,
        "qLMin": 0.946,
        "classe": "VC"
      },
      {
        "P": 3.447,
        "qLMin": 1.06,
        "classe": "C"
      },
      {
        "P": 4.137,
        "qLMin": 1.173,
        "classe": "M"
      },
      {
        "P": 4.826,
        "qLMin": 1.249,
        "classe": "M"
      },
      {
        "P": 5.516,
        "qLMin": 1.325,
        "classe": "M"
      },
      {
        "P": 6.205,
        "qLMin": 1.438,
        "classe": "M"
      },
      {
        "P": 6.895,
        "qLMin": 1.514,
        "classe": "M"
      },
      {
        "P": 7.929,
        "qLMin": 1.59,
        "classe": "M"
      }
    ],
    "classes": [
      {
        "P": 2.068,
        "classe": "UC"
      },
      {
        "P": 2.758,
        "classe": "VC"
      },
      {
        "P": 3.447,
        "classe": "C"
      },
      {
        "P": 4.137,
        "classe": "M"
      },
      {
        "P": 4.826,
        "classe": "M"
      },
      {
        "P": 5.516,
        "classe": "M"
      },
      {
        "P": 6.205,
        "classe": "M"
      },
      {
        "P": 6.895,
        "classe": "M"
      },
      {
        "P": 7.929,
        "classe": "M"
      }
    ],
    "observacoes": "Convertido de psi/GPM; confirmar edição oficial vigente.",
    "fonteId": "F-HYPRO-GAT110",
    "fonteDetalhe": {
      "documento": "Hypro capacity chart reproduzido por distribuidor",
      "url": "https://www.pentair.com/en-us/flow/hypro/hypro-products/hypro-spraying-products/hypro-spray-nozzles/hypro-ultra-lo-drift-ceramic-120-spray-nozzles.html",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "id": "hypro-gat110025"
  },
  {
    "fabricante": "Hypro",
    "modelo": "GRD12001",
    "serie": "GRD120",
    "tipo": "lequeInducaoAr",
    "angulo": 120,
    "tamanhoIso": "01",
    "corIsoHex": "#F97316",
    "qRef": 0.379,
    "PRef": 2.758,
    "Pmin": 1.379,
    "Pmax": 7.929,
    "inducaoAr": false,
    "tabelaPressao": [
      {
        "P": 1.379,
        "qLMin": 0.265,
        "classe": "F"
      },
      {
        "P": 2.068,
        "qLMin": 0.341,
        "classe": "F"
      },
      {
        "P": 2.758,
        "qLMin": 0.379,
        "classe": "F"
      },
      {
        "P": 3.447,
        "qLMin": 0.416,
        "classe": "F"
      },
      {
        "P": 4.137,
        "qLMin": 0.454,
        "classe": "F"
      },
      {
        "P": 4.826,
        "qLMin": 0.492,
        "classe": "F"
      },
      {
        "P": 5.516,
        "qLMin": 0.53,
        "classe": "F"
      },
      {
        "P": 6.205,
        "qLMin": 0.568,
        "classe": "F"
      },
      {
        "P": 6.895,
        "qLMin": 0.606,
        "classe": "VF"
      },
      {
        "P": 7.929,
        "qLMin": 0.644,
        "classe": "VF"
      }
    ],
    "classes": [
      {
        "P": 1.379,
        "classe": "F"
      },
      {
        "P": 2.068,
        "classe": "F"
      },
      {
        "P": 2.758,
        "classe": "F"
      },
      {
        "P": 3.447,
        "classe": "F"
      },
      {
        "P": 4.137,
        "classe": "F"
      },
      {
        "P": 4.826,
        "classe": "F"
      },
      {
        "P": 5.516,
        "classe": "F"
      },
      {
        "P": 6.205,
        "classe": "F"
      },
      {
        "P": 6.895,
        "classe": "VF"
      },
      {
        "P": 7.929,
        "classe": "VF"
      }
    ],
    "observacoes": "Convertido de psi/GPM; confirmar edição oficial vigente.",
    "fonteId": "F-HYPRO-GRD120",
    "fonteDetalhe": {
      "documento": "Hypro capacity chart reproduzido por distribuidor",
      "url": "https://www.pentair.com/en-us/flow/hypro/hypro-products/hypro-spraying-products/hypro-spray-nozzles/hypro-ultra-lo-drift-ceramic-120-spray-nozzles.html",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "id": "hypro-grd12001"
  },
  {
    "fabricante": "Hypro",
    "modelo": "GRD120015",
    "serie": "GRD120",
    "tipo": "lequeInducaoAr",
    "angulo": 120,
    "tamanhoIso": "015",
    "corIsoHex": "#2E7D32",
    "qRef": 0.568,
    "PRef": 2.758,
    "Pmin": 1.379,
    "Pmax": 7.929,
    "inducaoAr": false,
    "tabelaPressao": [
      {
        "P": 1.379,
        "qLMin": 0.416,
        "classe": "M"
      },
      {
        "P": 2.068,
        "qLMin": 0.492,
        "classe": "F"
      },
      {
        "P": 2.758,
        "qLMin": 0.568,
        "classe": "F"
      },
      {
        "P": 3.447,
        "qLMin": 0.644,
        "classe": "F"
      },
      {
        "P": 4.137,
        "qLMin": 0.681,
        "classe": "F"
      },
      {
        "P": 4.826,
        "qLMin": 0.757,
        "classe": "F"
      },
      {
        "P": 5.516,
        "qLMin": 0.795,
        "classe": "F"
      },
      {
        "P": 6.205,
        "qLMin": 0.871,
        "classe": "F"
      },
      {
        "P": 6.895,
        "qLMin": 0.908,
        "classe": "F"
      },
      {
        "P": 7.929,
        "qLMin": 0.946,
        "classe": "F"
      }
    ],
    "classes": [
      {
        "P": 1.379,
        "classe": "M"
      },
      {
        "P": 2.068,
        "classe": "F"
      },
      {
        "P": 2.758,
        "classe": "F"
      },
      {
        "P": 3.447,
        "classe": "F"
      },
      {
        "P": 4.137,
        "classe": "F"
      },
      {
        "P": 4.826,
        "classe": "F"
      },
      {
        "P": 5.516,
        "classe": "F"
      },
      {
        "P": 6.205,
        "classe": "F"
      },
      {
        "P": 6.895,
        "classe": "F"
      },
      {
        "P": 7.929,
        "classe": "F"
      }
    ],
    "observacoes": "Convertido de psi/GPM; confirmar edição oficial vigente.",
    "fonteId": "F-HYPRO-GRD120",
    "fonteDetalhe": {
      "documento": "Hypro capacity chart reproduzido por distribuidor",
      "url": "https://www.pentair.com/en-us/flow/hypro/hypro-products/hypro-spraying-products/hypro-spray-nozzles/hypro-ultra-lo-drift-ceramic-120-spray-nozzles.html",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "id": "hypro-grd120015"
  },
  {
    "fabricante": "Hypro",
    "modelo": "ULD120015",
    "serie": "ULD120",
    "tipo": "lequeInducaoAr",
    "angulo": 120,
    "tamanhoIso": "015",
    "corIsoHex": "#2E7D32",
    "qRef": 0.568,
    "PRef": 2.758,
    "Pmin": 1.379,
    "Pmax": 7.929,
    "inducaoAr": true,
    "tabelaPressao": [
      {
        "P": 1.379,
        "qLMin": 0.416,
        "classe": "UC"
      },
      {
        "P": 2.068,
        "qLMin": 0.492,
        "classe": "XC"
      },
      {
        "P": 2.758,
        "qLMin": 0.568,
        "classe": "VC"
      },
      {
        "P": 3.447,
        "qLMin": 0.644,
        "classe": "VC"
      },
      {
        "P": 4.137,
        "qLMin": 0.681,
        "classe": "C"
      },
      {
        "P": 4.826,
        "qLMin": 0.757,
        "classe": "C"
      },
      {
        "P": 5.516,
        "qLMin": 0.795,
        "classe": "C"
      },
      {
        "P": 6.205,
        "qLMin": 0.871,
        "classe": "M"
      },
      {
        "P": 6.895,
        "qLMin": 0.908,
        "classe": "M"
      },
      {
        "P": 7.929,
        "qLMin": 0.946,
        "classe": "M"
      }
    ],
    "classes": [
      {
        "P": 1.379,
        "classe": "UC"
      },
      {
        "P": 2.068,
        "classe": "XC"
      },
      {
        "P": 2.758,
        "classe": "VC"
      },
      {
        "P": 3.447,
        "classe": "VC"
      },
      {
        "P": 4.137,
        "classe": "C"
      },
      {
        "P": 4.826,
        "classe": "C"
      },
      {
        "P": 5.516,
        "classe": "C"
      },
      {
        "P": 6.205,
        "classe": "M"
      },
      {
        "P": 6.895,
        "classe": "M"
      },
      {
        "P": 7.929,
        "classe": "M"
      }
    ],
    "observacoes": "Convertido de psi/GPM; confirmar edição oficial vigente.",
    "fonteId": "F-HYPRO-ULD120",
    "fonteDetalhe": {
      "documento": "Hypro capacity chart reproduzido por distribuidor",
      "url": "https://www.pentair.com/en-us/flow/hypro/hypro-products/hypro-spraying-products/hypro-spray-nozzles/hypro-ultra-lo-drift-ceramic-120-spray-nozzles.html",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "id": "hypro-uld120015"
  },
  {
    "fabricante": "Hypro",
    "modelo": "ULD12002",
    "serie": "ULD120",
    "tipo": "lequeInducaoAr",
    "angulo": 120,
    "tamanhoIso": "02",
    "corIsoHex": "#EAB308",
    "qRef": 0.833,
    "PRef": 3.447,
    "Pmin": 1.379,
    "Pmax": 7.929,
    "inducaoAr": true,
    "tabelaPressao": [
      {
        "P": 1.379,
        "qLMin": 0.53,
        "classe": "UC"
      },
      {
        "P": 2.068,
        "qLMin": 0.644,
        "classe": "XC"
      },
      {
        "P": 3.447,
        "qLMin": 0.833,
        "classe": "C"
      },
      {
        "P": 4.137,
        "qLMin": 0.908,
        "classe": "C"
      },
      {
        "P": 4.826,
        "qLMin": 0.984,
        "classe": "M"
      },
      {
        "P": 5.516,
        "qLMin": 1.06,
        "classe": "M"
      },
      {
        "P": 6.205,
        "qLMin": 1.136,
        "classe": "M"
      },
      {
        "P": 6.895,
        "qLMin": 1.211,
        "classe": "M"
      },
      {
        "P": 7.929,
        "qLMin": 1.287,
        "classe": "M"
      }
    ],
    "classes": [
      {
        "P": 1.379,
        "classe": "UC"
      },
      {
        "P": 2.068,
        "classe": "XC"
      },
      {
        "P": 3.447,
        "classe": "C"
      },
      {
        "P": 4.137,
        "classe": "C"
      },
      {
        "P": 4.826,
        "classe": "M"
      },
      {
        "P": 5.516,
        "classe": "M"
      },
      {
        "P": 6.205,
        "classe": "M"
      },
      {
        "P": 6.895,
        "classe": "M"
      },
      {
        "P": 7.929,
        "classe": "M"
      }
    ],
    "observacoes": "Convertido de psi/GPM; confirmar edição oficial vigente.",
    "fonteId": "F-HYPRO-ULD120",
    "fonteDetalhe": {
      "documento": "Hypro capacity chart reproduzido por distribuidor",
      "url": "https://www.pentair.com/en-us/flow/hypro/hypro-products/hypro-spraying-products/hypro-spray-nozzles/hypro-ultra-lo-drift-ceramic-120-spray-nozzles.html",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "id": "hypro-uld12002"
  },
  {
    "fabricante": "Magnojet",
    "modelo": "AD-IA11001",
    "serie": "AD-IA",
    "tipo": "lequeInducaoAr",
    "angulo": 110,
    "tamanhoIso": "01",
    "corIsoHex": "#F97316",
    "qRef": 0.38,
    "PRef": 2.76,
    "Pmin": 2.07,
    "Pmax": 7.58,
    "inducaoAr": true,
    "tabelaPressao": [
      {
        "P": 2.07,
        "qLMin": 0.33,
        "classe": "UC"
      },
      {
        "P": 2.76,
        "qLMin": 0.38,
        "classe": "UC"
      },
      {
        "P": 3.45,
        "qLMin": 0.43,
        "classe": "XC"
      },
      {
        "P": 4.14,
        "qLMin": 0.47,
        "classe": "XC"
      },
      {
        "P": 4.83,
        "qLMin": 0.51,
        "classe": "VC"
      },
      {
        "P": 5.52,
        "qLMin": 0.54,
        "classe": "VC"
      },
      {
        "P": 6.21,
        "qLMin": 0.58,
        "classe": "VC"
      },
      {
        "P": 6.89,
        "qLMin": 0.61,
        "classe": "VC"
      },
      {
        "P": 7.58,
        "qLMin": 0.64,
        "classe": "VC"
      }
    ],
    "classes": [
      {
        "P": 2.07,
        "classe": "UC"
      },
      {
        "P": 2.76,
        "classe": "UC"
      },
      {
        "P": 3.45,
        "classe": "XC"
      },
      {
        "P": 4.14,
        "classe": "XC"
      },
      {
        "P": 4.83,
        "classe": "VC"
      },
      {
        "P": 5.52,
        "classe": "VC"
      },
      {
        "P": 6.21,
        "classe": "VC"
      },
      {
        "P": 6.89,
        "classe": "VC"
      },
      {
        "P": 7.58,
        "classe": "VC"
      }
    ],
    "observacoes": "Classes UG/EG/MG/G mapeadas para UC/XC/VC/C; licença a confirmar.",
    "fonteId": "F-MAGNOJET-AD-IA",
    "fonteDetalhe": {
      "documento": "Catálogo Magnojet 2023 V16 p.18 via espelho Scribd",
      "url": "https://pt.scribd.com/document/661846721/CATALOGO-2023-V16",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "id": "magnojet-ad-ia11001"
  },
  {
    "fabricante": "Magnojet",
    "modelo": "AD-IA110015",
    "serie": "AD-IA",
    "tipo": "lequeInducaoAr",
    "angulo": 110,
    "tamanhoIso": "015",
    "corIsoHex": "#2E7D32",
    "qRef": 0.58,
    "PRef": 2.76,
    "Pmin": 2.07,
    "Pmax": 7.58,
    "inducaoAr": true,
    "tabelaPressao": [
      {
        "P": 2.07,
        "qLMin": 0.5,
        "classe": "UC"
      },
      {
        "P": 2.76,
        "qLMin": 0.58,
        "classe": "XC"
      },
      {
        "P": 3.45,
        "qLMin": 0.64,
        "classe": "XC"
      },
      {
        "P": 4.14,
        "qLMin": 0.7
      },
      {
        "P": 4.83,
        "qLMin": 0.76,
        "classe": "VC"
      },
      {
        "P": 5.52,
        "qLMin": 0.81,
        "classe": "VC"
      },
      {
        "P": 6.21,
        "qLMin": 0.86,
        "classe": "VC"
      },
      {
        "P": 6.89,
        "qLMin": 0.91,
        "classe": "C"
      },
      {
        "P": 7.58,
        "qLMin": 0.95,
        "classe": "C"
      }
    ],
    "classes": [
      {
        "P": 2.07,
        "classe": "UC"
      },
      {
        "P": 2.76,
        "classe": "XC"
      },
      {
        "P": 3.45,
        "classe": "XC"
      },
      {
        "P": 4.83,
        "classe": "VC"
      },
      {
        "P": 5.52,
        "classe": "VC"
      },
      {
        "P": 6.21,
        "classe": "VC"
      },
      {
        "P": 6.89,
        "classe": "C"
      },
      {
        "P": 7.58,
        "classe": "C"
      }
    ],
    "observacoes": "Classes UG/EG/MG/G mapeadas para UC/XC/VC/C; licença a confirmar.",
    "fonteId": "F-MAGNOJET-AD-IA",
    "fonteDetalhe": {
      "documento": "Catálogo Magnojet 2023 V16 p.18 via espelho Scribd",
      "url": "https://pt.scribd.com/document/661846721/CATALOGO-2023-V16",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "id": "magnojet-ad-ia110015"
  },
  {
    "fabricante": "Magnojet",
    "modelo": "AD-IA11002",
    "serie": "AD-IA",
    "tipo": "lequeInducaoAr",
    "angulo": 110,
    "tamanhoIso": "02",
    "corIsoHex": "#EAB308",
    "qRef": 0.77,
    "PRef": 2.76,
    "Pmin": 2.07,
    "Pmax": 7.58,
    "inducaoAr": true,
    "tabelaPressao": [
      {
        "P": 2.07,
        "qLMin": 0.66,
        "classe": "UC"
      },
      {
        "P": 2.76,
        "qLMin": 0.77,
        "classe": "XC"
      },
      {
        "P": 3.45,
        "qLMin": 0.86,
        "classe": "XC"
      },
      {
        "P": 4.14,
        "qLMin": 0.94,
        "classe": "XC"
      },
      {
        "P": 4.83,
        "qLMin": 1.01,
        "classe": "VC"
      },
      {
        "P": 5.52,
        "qLMin": 1.08,
        "classe": "VC"
      },
      {
        "P": 6.21,
        "qLMin": 1.15,
        "classe": "VC"
      },
      {
        "P": 6.89,
        "qLMin": 1.21,
        "classe": "VC"
      },
      {
        "P": 7.58,
        "qLMin": 1.27,
        "classe": "C"
      }
    ],
    "classes": [
      {
        "P": 2.07,
        "classe": "UC"
      },
      {
        "P": 2.76,
        "classe": "XC"
      },
      {
        "P": 3.45,
        "classe": "XC"
      },
      {
        "P": 4.14,
        "classe": "XC"
      },
      {
        "P": 4.83,
        "classe": "VC"
      },
      {
        "P": 5.52,
        "classe": "VC"
      },
      {
        "P": 6.21,
        "classe": "VC"
      },
      {
        "P": 6.89,
        "classe": "VC"
      },
      {
        "P": 7.58,
        "classe": "C"
      }
    ],
    "observacoes": "Classes UG/EG/MG/G mapeadas para UC/XC/VC/C; licença a confirmar.",
    "fonteId": "F-MAGNOJET-AD-IA",
    "fonteDetalhe": {
      "documento": "Catálogo Magnojet 2023 V16 p.18 via espelho Scribd",
      "url": "https://pt.scribd.com/document/661846721/CATALOGO-2023-V16",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "id": "magnojet-ad-ia11002"
  },
  {
    "fabricante": "Magnojet",
    "modelo": "AD-IA110025",
    "serie": "AD-IA",
    "tipo": "lequeInducaoAr",
    "angulo": 110,
    "tamanhoIso": "025",
    "corIsoHex": "#7E22CE",
    "qRef": 0.96,
    "PRef": 2.76,
    "Pmin": 2.07,
    "Pmax": 7.58,
    "inducaoAr": true,
    "tabelaPressao": [
      {
        "P": 2.07,
        "qLMin": 0.83,
        "classe": "UC"
      },
      {
        "P": 2.76,
        "qLMin": 0.96,
        "classe": "XC"
      },
      {
        "P": 3.45,
        "qLMin": 1.07,
        "classe": "XC"
      },
      {
        "P": 4.14,
        "qLMin": 1.17,
        "classe": "XC"
      },
      {
        "P": 4.83,
        "qLMin": 1.27,
        "classe": "VC"
      },
      {
        "P": 5.52,
        "qLMin": 1.36,
        "classe": "VC"
      },
      {
        "P": 6.21,
        "qLMin": 1.44,
        "classe": "VC"
      },
      {
        "P": 6.89,
        "qLMin": 1.52,
        "classe": "VC"
      },
      {
        "P": 7.58,
        "qLMin": 1.59,
        "classe": "C"
      }
    ],
    "classes": [
      {
        "P": 2.07,
        "classe": "UC"
      },
      {
        "P": 2.76,
        "classe": "XC"
      },
      {
        "P": 3.45,
        "classe": "XC"
      },
      {
        "P": 4.14,
        "classe": "XC"
      },
      {
        "P": 4.83,
        "classe": "VC"
      },
      {
        "P": 5.52,
        "classe": "VC"
      },
      {
        "P": 6.21,
        "classe": "VC"
      },
      {
        "P": 6.89,
        "classe": "VC"
      },
      {
        "P": 7.58,
        "classe": "C"
      }
    ],
    "observacoes": "Classes UG/EG/MG/G mapeadas para UC/XC/VC/C; licença a confirmar.",
    "fonteId": "F-MAGNOJET-AD-IA",
    "fonteDetalhe": {
      "documento": "Catálogo Magnojet 2023 V16 p.18 via espelho Scribd",
      "url": "https://pt.scribd.com/document/661846721/CATALOGO-2023-V16",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "id": "magnojet-ad-ia110025"
  },
  {
    "fabricante": "Magnojet",
    "modelo": "AD-IA11003",
    "serie": "AD-IA",
    "tipo": "lequeInducaoAr",
    "angulo": 110,
    "tamanhoIso": "03",
    "corIsoHex": "#2563EB",
    "qRef": 1.15,
    "PRef": 2.76,
    "Pmin": 2.07,
    "Pmax": 7.58,
    "inducaoAr": true,
    "tabelaPressao": [
      {
        "P": 2.07,
        "qLMin": 1.0,
        "classe": "UC"
      },
      {
        "P": 2.76,
        "qLMin": 1.15,
        "classe": "XC"
      },
      {
        "P": 3.45,
        "qLMin": 1.29,
        "classe": "XC"
      },
      {
        "P": 4.14,
        "qLMin": 1.41,
        "classe": "VC"
      },
      {
        "P": 4.83,
        "qLMin": 1.52,
        "classe": "VC"
      },
      {
        "P": 5.52,
        "qLMin": 1.63,
        "classe": "C"
      },
      {
        "P": 6.21,
        "qLMin": 1.73,
        "classe": "C"
      },
      {
        "P": 6.89,
        "qLMin": 1.82,
        "classe": "C"
      },
      {
        "P": 7.58,
        "qLMin": 1.91,
        "classe": "C"
      }
    ],
    "classes": [
      {
        "P": 2.07,
        "classe": "UC"
      },
      {
        "P": 2.76,
        "classe": "XC"
      },
      {
        "P": 3.45,
        "classe": "XC"
      },
      {
        "P": 4.14,
        "classe": "VC"
      },
      {
        "P": 4.83,
        "classe": "VC"
      },
      {
        "P": 5.52,
        "classe": "C"
      },
      {
        "P": 6.21,
        "classe": "C"
      },
      {
        "P": 6.89,
        "classe": "C"
      },
      {
        "P": 7.58,
        "classe": "C"
      }
    ],
    "observacoes": "Classes UG/EG/MG/G mapeadas para UC/XC/VC/C; licença a confirmar.",
    "fonteId": "F-MAGNOJET-AD-IA",
    "fonteDetalhe": {
      "documento": "Catálogo Magnojet 2023 V16 p.18 via espelho Scribd",
      "url": "https://pt.scribd.com/document/661846721/CATALOGO-2023-V16",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "id": "magnojet-ad-ia11003"
  },
  {
    "fabricante": "Magnojet",
    "modelo": "AD-IA11004",
    "serie": "AD-IA",
    "tipo": "lequeInducaoAr",
    "angulo": 110,
    "tamanhoIso": "04",
    "corIsoHex": "#DC2626",
    "qRef": 1.53,
    "PRef": 2.76,
    "Pmin": 2.07,
    "Pmax": 7.58,
    "inducaoAr": true,
    "tabelaPressao": [
      {
        "P": 2.07,
        "qLMin": 1.33,
        "classe": "XC"
      },
      {
        "P": 2.76,
        "qLMin": 1.53,
        "classe": "XC"
      },
      {
        "P": 3.45,
        "qLMin": 1.72,
        "classe": "XC"
      },
      {
        "P": 4.14,
        "qLMin": 1.88,
        "classe": "VC"
      },
      {
        "P": 4.83,
        "qLMin": 2.03,
        "classe": "VC"
      },
      {
        "P": 5.52,
        "qLMin": 2.17
      },
      {
        "P": 6.21,
        "qLMin": 2.3,
        "classe": "C"
      },
      {
        "P": 6.89,
        "qLMin": 2.43,
        "classe": "C"
      },
      {
        "P": 7.58,
        "qLMin": 2.54,
        "classe": "C"
      }
    ],
    "classes": [
      {
        "P": 2.07,
        "classe": "XC"
      },
      {
        "P": 2.76,
        "classe": "XC"
      },
      {
        "P": 3.45,
        "classe": "XC"
      },
      {
        "P": 4.14,
        "classe": "VC"
      },
      {
        "P": 4.83,
        "classe": "VC"
      },
      {
        "P": 6.21,
        "classe": "C"
      },
      {
        "P": 6.89,
        "classe": "C"
      },
      {
        "P": 7.58,
        "classe": "C"
      }
    ],
    "observacoes": "Classes UG/EG/MG/G mapeadas para UC/XC/VC/C; licença a confirmar.",
    "fonteId": "F-MAGNOJET-AD-IA",
    "fonteDetalhe": {
      "documento": "Catálogo Magnojet 2023 V16 p.18 via espelho Scribd",
      "url": "https://pt.scribd.com/document/661846721/CATALOGO-2023-V16",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "id": "magnojet-ad-ia11004"
  },
  {
    "fabricante": "Magnojet",
    "modelo": "AD-IA11005",
    "serie": "AD-IA",
    "tipo": "lequeInducaoAr",
    "angulo": 110,
    "tamanhoIso": "05",
    "corIsoHex": "#78350F",
    "qRef": 1.92,
    "PRef": 2.76,
    "Pmin": 2.07,
    "Pmax": 7.58,
    "inducaoAr": true,
    "tabelaPressao": [
      {
        "P": 2.07,
        "qLMin": 1.66,
        "classe": "XC"
      },
      {
        "P": 2.76,
        "qLMin": 1.92,
        "classe": "XC"
      },
      {
        "P": 3.45,
        "qLMin": 2.14,
        "classe": "VC"
      },
      {
        "P": 4.14,
        "qLMin": 2.35,
        "classe": "VC"
      },
      {
        "P": 4.83,
        "qLMin": 2.54,
        "classe": "VC"
      },
      {
        "P": 5.52,
        "qLMin": 2.71,
        "classe": "VC"
      },
      {
        "P": 6.21,
        "qLMin": 2.88,
        "classe": "C"
      },
      {
        "P": 6.89,
        "qLMin": 3.03,
        "classe": "C"
      },
      {
        "P": 7.58,
        "qLMin": 3.18,
        "classe": "C"
      }
    ],
    "classes": [
      {
        "P": 2.07,
        "classe": "XC"
      },
      {
        "P": 2.76,
        "classe": "XC"
      },
      {
        "P": 3.45,
        "classe": "VC"
      },
      {
        "P": 4.14,
        "classe": "VC"
      },
      {
        "P": 4.83,
        "classe": "VC"
      },
      {
        "P": 5.52,
        "classe": "VC"
      },
      {
        "P": 6.21,
        "classe": "C"
      },
      {
        "P": 6.89,
        "classe": "C"
      },
      {
        "P": 7.58,
        "classe": "C"
      }
    ],
    "observacoes": "Classes UG/EG/MG/G mapeadas para UC/XC/VC/C; licença a confirmar.",
    "fonteId": "F-MAGNOJET-AD-IA",
    "fonteDetalhe": {
      "documento": "Catálogo Magnojet 2023 V16 p.18 via espelho Scribd",
      "url": "https://pt.scribd.com/document/661846721/CATALOGO-2023-V16",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "id": "magnojet-ad-ia11005"
  },
  {
    "fabricante": "Magnojet",
    "modelo": "AD-IA11006",
    "serie": "AD-IA",
    "tipo": "lequeInducaoAr",
    "angulo": 110,
    "tamanhoIso": "06",
    "corIsoHex": "#6B7280",
    "qRef": 2.3,
    "PRef": 2.76,
    "Pmin": 2.07,
    "Pmax": 7.58,
    "inducaoAr": true,
    "tabelaPressao": [
      {
        "P": 2.07,
        "qLMin": 1.99,
        "classe": "XC"
      },
      {
        "P": 2.76,
        "qLMin": 2.3,
        "classe": "XC"
      },
      {
        "P": 3.45,
        "qLMin": 2.57,
        "classe": "XC"
      },
      {
        "P": 4.14,
        "qLMin": 2.82,
        "classe": "VC"
      },
      {
        "P": 4.83,
        "qLMin": 3.04,
        "classe": "VC"
      },
      {
        "P": 5.52,
        "qLMin": 3.25,
        "classe": "VC"
      },
      {
        "P": 6.21,
        "qLMin": 3.45,
        "classe": "VC"
      },
      {
        "P": 6.89,
        "qLMin": 3.64,
        "classe": "C"
      },
      {
        "P": 7.58,
        "qLMin": 3.82,
        "classe": "C"
      }
    ],
    "classes": [
      {
        "P": 2.07,
        "classe": "XC"
      },
      {
        "P": 2.76,
        "classe": "XC"
      },
      {
        "P": 3.45,
        "classe": "XC"
      },
      {
        "P": 4.14,
        "classe": "VC"
      },
      {
        "P": 4.83,
        "classe": "VC"
      },
      {
        "P": 5.52,
        "classe": "VC"
      },
      {
        "P": 6.21,
        "classe": "VC"
      },
      {
        "P": 6.89,
        "classe": "C"
      },
      {
        "P": 7.58,
        "classe": "C"
      }
    ],
    "observacoes": "Classes UG/EG/MG/G mapeadas para UC/XC/VC/C; licença a confirmar.",
    "fonteId": "F-MAGNOJET-AD-IA",
    "fonteDetalhe": {
      "documento": "Catálogo Magnojet 2023 V16 p.18 via espelho Scribd",
      "url": "https://pt.scribd.com/document/661846721/CATALOGO-2023-V16",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "id": "magnojet-ad-ia11006"
  },
  {
    "fabricante": "Magnojet",
    "modelo": "AD-IA1100067",
    "serie": "AD-IA",
    "tipo": "lequeInducaoAr",
    "angulo": 110,
    "tamanhoIso": "0067",
    "corIsoHex": "#E7E5E4",
    "qRef": 0.24,
    "PRef": 2.76,
    "Pmin": 2.07,
    "Pmax": 7.58,
    "inducaoAr": true,
    "tabelaPressao": [
      {
        "P": 2.07,
        "qLMin": 0.21
      },
      {
        "P": 2.76,
        "qLMin": 0.24
      },
      {
        "P": 3.45,
        "qLMin": 0.27
      },
      {
        "P": 4.14,
        "qLMin": 0.29
      },
      {
        "P": 4.83,
        "qLMin": 0.32
      },
      {
        "P": 5.52,
        "qLMin": 0.34
      },
      {
        "P": 6.21,
        "qLMin": 0.36
      },
      {
        "P": 6.89,
        "qLMin": 0.38
      },
      {
        "P": 7.58,
        "qLMin": 0.4
      }
    ],
    "classes": [],
    "observacoes": "Classes UG/EG/MG/G mapeadas para UC/XC/VC/C; licença a confirmar.",
    "fonteId": "F-MAGNOJET-AD-IA",
    "fonteDetalhe": {
      "documento": "Catálogo Magnojet 2023 V16 p.18 via espelho Scribd",
      "url": "https://pt.scribd.com/document/661846721/CATALOGO-2023-V16",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "id": "magnojet-ad-ia1100067"
  },
  {
    "fabricante": "Magnojet",
    "modelo": "AD-IA11008",
    "serie": "AD-IA",
    "tipo": "lequeInducaoAr",
    "angulo": 110,
    "tamanhoIso": "08",
    "corIsoHex": "#FFFFFF",
    "qRef": 3.07,
    "PRef": 2.76,
    "Pmin": 2.07,
    "Pmax": 7.58,
    "inducaoAr": true,
    "tabelaPressao": [
      {
        "P": 2.07,
        "qLMin": 2.66
      },
      {
        "P": 2.76,
        "qLMin": 3.07
      },
      {
        "P": 3.45,
        "qLMin": 3.43
      },
      {
        "P": 4.14,
        "qLMin": 3.76
      },
      {
        "P": 4.83,
        "qLMin": 4.06
      },
      {
        "P": 5.52,
        "qLMin": 4.34
      },
      {
        "P": 6.21,
        "qLMin": 4.6
      },
      {
        "P": 6.89,
        "qLMin": 4.85
      },
      {
        "P": 7.58,
        "qLMin": 5.09
      }
    ],
    "classes": [],
    "observacoes": "Classes UG/EG/MG/G mapeadas para UC/XC/VC/C; licença a confirmar.",
    "fonteId": "F-MAGNOJET-AD-IA",
    "fonteDetalhe": {
      "documento": "Catálogo Magnojet 2023 V16 p.18 via espelho Scribd",
      "url": "https://pt.scribd.com/document/661846721/CATALOGO-2023-V16",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "id": "magnojet-ad-ia11008"
  },
  {
    "fabricante": "Magnojet",
    "modelo": "MUG110015",
    "serie": "MUG",
    "tipo": "lequeInducaoAr",
    "angulo": 110,
    "tamanhoIso": "015",
    "corIsoHex": "#2E7D32",
    "qRef": 0.58,
    "PRef": 2.76,
    "Pmin": 2.07,
    "Pmax": 6.89,
    "inducaoAr": true,
    "tabelaPressao": [
      {
        "P": 2.07,
        "qLMin": 0.5,
        "classe": "UC"
      },
      {
        "P": 2.76,
        "qLMin": 0.58,
        "classe": "UC"
      },
      {
        "P": 3.45,
        "qLMin": 0.64,
        "classe": "UC"
      },
      {
        "P": 4.14,
        "qLMin": 0.7,
        "classe": "UC"
      },
      {
        "P": 4.83,
        "qLMin": 0.76,
        "classe": "UC"
      },
      {
        "P": 5.52,
        "qLMin": 0.81,
        "classe": "UC"
      },
      {
        "P": 6.21,
        "qLMin": 0.86,
        "classe": "UC"
      },
      {
        "P": 6.89,
        "qLMin": 0.91,
        "classe": "UC"
      }
    ],
    "classes": [
      {
        "P": 2.07,
        "classe": "UC"
      },
      {
        "P": 2.76,
        "classe": "UC"
      },
      {
        "P": 3.45,
        "classe": "UC"
      },
      {
        "P": 4.14,
        "classe": "UC"
      },
      {
        "P": 4.83,
        "classe": "UC"
      },
      {
        "P": 5.52,
        "classe": "UC"
      },
      {
        "P": 6.21,
        "classe": "UC"
      },
      {
        "P": 6.89,
        "classe": "UC"
      }
    ],
    "observacoes": "Classe UG da fonte mapeada para UC; licença a confirmar.",
    "fonteId": "F-MAGNOJET-MUG",
    "fonteDetalhe": {
      "documento": "Catálogo Magnojet 2023 V16 p.2 via espelho Scribd",
      "url": "https://pt.scribd.com/document/661846721/CATALOGO-2023-V16",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "id": "magnojet-mug110015"
  },
  {
    "fabricante": "Magnojet",
    "modelo": "MUG11002",
    "serie": "MUG",
    "tipo": "lequeInducaoAr",
    "angulo": 110,
    "tamanhoIso": "02",
    "corIsoHex": "#EAB308",
    "qRef": 0.77,
    "PRef": 2.76,
    "Pmin": 2.07,
    "Pmax": 6.89,
    "inducaoAr": true,
    "tabelaPressao": [
      {
        "P": 2.07,
        "qLMin": 0.66,
        "classe": "UC"
      },
      {
        "P": 2.76,
        "qLMin": 0.77,
        "classe": "UC"
      },
      {
        "P": 3.45,
        "qLMin": 0.86,
        "classe": "UC"
      },
      {
        "P": 4.14,
        "qLMin": 0.94,
        "classe": "UC"
      },
      {
        "P": 4.83,
        "qLMin": 1.01,
        "classe": "UC"
      },
      {
        "P": 5.52,
        "qLMin": 1.08,
        "classe": "UC"
      },
      {
        "P": 6.21,
        "qLMin": 1.15,
        "classe": "UC"
      },
      {
        "P": 6.89,
        "qLMin": 1.21,
        "classe": "UC"
      }
    ],
    "classes": [
      {
        "P": 2.07,
        "classe": "UC"
      },
      {
        "P": 2.76,
        "classe": "UC"
      },
      {
        "P": 3.45,
        "classe": "UC"
      },
      {
        "P": 4.14,
        "classe": "UC"
      },
      {
        "P": 4.83,
        "classe": "UC"
      },
      {
        "P": 5.52,
        "classe": "UC"
      },
      {
        "P": 6.21,
        "classe": "UC"
      },
      {
        "P": 6.89,
        "classe": "UC"
      }
    ],
    "observacoes": "Classe UG da fonte mapeada para UC; licença a confirmar.",
    "fonteId": "F-MAGNOJET-MUG",
    "fonteDetalhe": {
      "documento": "Catálogo Magnojet 2023 V16 p.2 via espelho Scribd",
      "url": "https://pt.scribd.com/document/661846721/CATALOGO-2023-V16",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "id": "magnojet-mug11002"
  },
  {
    "fabricante": "Magnojet",
    "modelo": "MUG110025",
    "serie": "MUG",
    "tipo": "lequeInducaoAr",
    "angulo": 110,
    "tamanhoIso": "025",
    "corIsoHex": "#7E22CE",
    "qRef": 0.96,
    "PRef": 2.76,
    "Pmin": 2.07,
    "Pmax": 6.89,
    "inducaoAr": true,
    "tabelaPressao": [
      {
        "P": 2.07,
        "qLMin": 0.83,
        "classe": "UC"
      },
      {
        "P": 2.76,
        "qLMin": 0.96,
        "classe": "UC"
      },
      {
        "P": 3.45,
        "qLMin": 1.07,
        "classe": "UC"
      },
      {
        "P": 4.14,
        "qLMin": 1.17,
        "classe": "UC"
      },
      {
        "P": 4.83,
        "qLMin": 1.27,
        "classe": "UC"
      },
      {
        "P": 5.52,
        "qLMin": 1.36,
        "classe": "UC"
      },
      {
        "P": 6.21,
        "qLMin": 1.44,
        "classe": "UC"
      },
      {
        "P": 6.89,
        "qLMin": 1.52,
        "classe": "UC"
      }
    ],
    "classes": [
      {
        "P": 2.07,
        "classe": "UC"
      },
      {
        "P": 2.76,
        "classe": "UC"
      },
      {
        "P": 3.45,
        "classe": "UC"
      },
      {
        "P": 4.14,
        "classe": "UC"
      },
      {
        "P": 4.83,
        "classe": "UC"
      },
      {
        "P": 5.52,
        "classe": "UC"
      },
      {
        "P": 6.21,
        "classe": "UC"
      },
      {
        "P": 6.89,
        "classe": "UC"
      }
    ],
    "observacoes": "Classe UG da fonte mapeada para UC; licença a confirmar.",
    "fonteId": "F-MAGNOJET-MUG",
    "fonteDetalhe": {
      "documento": "Catálogo Magnojet 2023 V16 p.2 via espelho Scribd",
      "url": "https://pt.scribd.com/document/661846721/CATALOGO-2023-V16",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "id": "magnojet-mug110025"
  },
  {
    "fabricante": "Magnojet",
    "modelo": "MUG11003",
    "serie": "MUG",
    "tipo": "lequeInducaoAr",
    "angulo": 110,
    "tamanhoIso": "03",
    "corIsoHex": "#2563EB",
    "qRef": 1.15,
    "PRef": 2.76,
    "Pmin": 2.07,
    "Pmax": 6.89,
    "inducaoAr": true,
    "tabelaPressao": [
      {
        "P": 2.07,
        "qLMin": 1.0,
        "classe": "UC"
      },
      {
        "P": 2.76,
        "qLMin": 1.15,
        "classe": "UC"
      },
      {
        "P": 3.45,
        "qLMin": 1.29,
        "classe": "UC"
      },
      {
        "P": 4.14,
        "qLMin": 1.41,
        "classe": "UC"
      },
      {
        "P": 4.83,
        "qLMin": 1.52,
        "classe": "UC"
      },
      {
        "P": 5.52,
        "qLMin": 1.63,
        "classe": "UC"
      },
      {
        "P": 6.21,
        "qLMin": 1.73,
        "classe": "UC"
      },
      {
        "P": 6.89,
        "qLMin": 1.82,
        "classe": "UC"
      }
    ],
    "classes": [
      {
        "P": 2.07,
        "classe": "UC"
      },
      {
        "P": 2.76,
        "classe": "UC"
      },
      {
        "P": 3.45,
        "classe": "UC"
      },
      {
        "P": 4.14,
        "classe": "UC"
      },
      {
        "P": 4.83,
        "classe": "UC"
      },
      {
        "P": 5.52,
        "classe": "UC"
      },
      {
        "P": 6.21,
        "classe": "UC"
      },
      {
        "P": 6.89,
        "classe": "UC"
      }
    ],
    "observacoes": "Classe UG da fonte mapeada para UC; licença a confirmar.",
    "fonteId": "F-MAGNOJET-MUG",
    "fonteDetalhe": {
      "documento": "Catálogo Magnojet 2023 V16 p.2 via espelho Scribd",
      "url": "https://pt.scribd.com/document/661846721/CATALOGO-2023-V16",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "id": "magnojet-mug11003"
  },
  {
    "fabricante": "Magnojet",
    "modelo": "MUG110035",
    "serie": "MUG",
    "tipo": "lequeInducaoAr",
    "angulo": 110,
    "tamanhoIso": "035",
    "corIsoHex": "#7C2D12",
    "qRef": 1.34,
    "PRef": 2.76,
    "Pmin": 2.07,
    "Pmax": 6.89,
    "inducaoAr": true,
    "tabelaPressao": [
      {
        "P": 2.07,
        "qLMin": 1.16,
        "classe": "UC"
      },
      {
        "P": 2.76,
        "qLMin": 1.34,
        "classe": "UC"
      },
      {
        "P": 3.45,
        "qLMin": 1.5,
        "classe": "UC"
      },
      {
        "P": 4.14,
        "qLMin": 1.64,
        "classe": "UC"
      },
      {
        "P": 4.83,
        "qLMin": 1.78,
        "classe": "UC"
      },
      {
        "P": 5.52,
        "qLMin": 1.9,
        "classe": "UC"
      },
      {
        "P": 6.21,
        "qLMin": 2.01,
        "classe": "UC"
      },
      {
        "P": 6.89,
        "qLMin": 2.12,
        "classe": "UC"
      }
    ],
    "classes": [
      {
        "P": 2.07,
        "classe": "UC"
      },
      {
        "P": 2.76,
        "classe": "UC"
      },
      {
        "P": 3.45,
        "classe": "UC"
      },
      {
        "P": 4.14,
        "classe": "UC"
      },
      {
        "P": 4.83,
        "classe": "UC"
      },
      {
        "P": 5.52,
        "classe": "UC"
      },
      {
        "P": 6.21,
        "classe": "UC"
      },
      {
        "P": 6.89,
        "classe": "UC"
      }
    ],
    "observacoes": "Classe UG da fonte mapeada para UC; licença a confirmar.",
    "fonteId": "F-MAGNOJET-MUG",
    "fonteDetalhe": {
      "documento": "Catálogo Magnojet 2023 V16 p.2 via espelho Scribd",
      "url": "https://pt.scribd.com/document/661846721/CATALOGO-2023-V16",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "id": "magnojet-mug110035"
  },
  {
    "fabricante": "Magnojet",
    "modelo": "MUG11004",
    "serie": "MUG",
    "tipo": "lequeInducaoAr",
    "angulo": 110,
    "tamanhoIso": "04",
    "corIsoHex": "#DC2626",
    "qRef": 1.53,
    "PRef": 2.76,
    "Pmin": 2.07,
    "Pmax": 6.89,
    "inducaoAr": true,
    "tabelaPressao": [
      {
        "P": 2.07,
        "qLMin": 1.33,
        "classe": "UC"
      },
      {
        "P": 2.76,
        "qLMin": 1.53,
        "classe": "UC"
      },
      {
        "P": 3.45,
        "qLMin": 1.72,
        "classe": "UC"
      },
      {
        "P": 4.14,
        "qLMin": 1.88,
        "classe": "UC"
      },
      {
        "P": 4.83,
        "qLMin": 2.03,
        "classe": "UC"
      },
      {
        "P": 5.52,
        "qLMin": 2.17,
        "classe": "UC"
      },
      {
        "P": 6.21,
        "qLMin": 2.3,
        "classe": "UC"
      },
      {
        "P": 6.89,
        "qLMin": 2.43,
        "classe": "UC"
      }
    ],
    "classes": [
      {
        "P": 2.07,
        "classe": "UC"
      },
      {
        "P": 2.76,
        "classe": "UC"
      },
      {
        "P": 3.45,
        "classe": "UC"
      },
      {
        "P": 4.14,
        "classe": "UC"
      },
      {
        "P": 4.83,
        "classe": "UC"
      },
      {
        "P": 5.52,
        "classe": "UC"
      },
      {
        "P": 6.21,
        "classe": "UC"
      },
      {
        "P": 6.89,
        "classe": "UC"
      }
    ],
    "observacoes": "Classe UG da fonte mapeada para UC; licença a confirmar.",
    "fonteId": "F-MAGNOJET-MUG",
    "fonteDetalhe": {
      "documento": "Catálogo Magnojet 2023 V16 p.2 via espelho Scribd",
      "url": "https://pt.scribd.com/document/661846721/CATALOGO-2023-V16",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "id": "magnojet-mug11004"
  },
  {
    "fabricante": "Magnojet",
    "modelo": "MUG11005",
    "serie": "MUG",
    "tipo": "lequeInducaoAr",
    "angulo": 110,
    "tamanhoIso": "05",
    "corIsoHex": "#78350F",
    "qRef": 1.92,
    "PRef": 2.76,
    "Pmin": 2.07,
    "Pmax": 6.89,
    "inducaoAr": true,
    "tabelaPressao": [
      {
        "P": 2.07,
        "qLMin": 1.66,
        "classe": "UC"
      },
      {
        "P": 2.76,
        "qLMin": 1.92,
        "classe": "UC"
      },
      {
        "P": 3.45,
        "qLMin": 2.14,
        "classe": "UC"
      },
      {
        "P": 4.14,
        "qLMin": 2.35,
        "classe": "UC"
      },
      {
        "P": 4.83,
        "qLMin": 2.54,
        "classe": "UC"
      },
      {
        "P": 5.52,
        "qLMin": 2.71,
        "classe": "UC"
      },
      {
        "P": 6.21,
        "qLMin": 2.88,
        "classe": "UC"
      },
      {
        "P": 6.89,
        "qLMin": 3.03,
        "classe": "UC"
      }
    ],
    "classes": [
      {
        "P": 2.07,
        "classe": "UC"
      },
      {
        "P": 2.76,
        "classe": "UC"
      },
      {
        "P": 3.45,
        "classe": "UC"
      },
      {
        "P": 4.14,
        "classe": "UC"
      },
      {
        "P": 4.83,
        "classe": "UC"
      },
      {
        "P": 5.52,
        "classe": "UC"
      },
      {
        "P": 6.21,
        "classe": "UC"
      },
      {
        "P": 6.89,
        "classe": "UC"
      }
    ],
    "observacoes": "Classe UG da fonte mapeada para UC; licença a confirmar.",
    "fonteId": "F-MAGNOJET-MUG",
    "fonteDetalhe": {
      "documento": "Catálogo Magnojet 2023 V16 p.2 via espelho Scribd",
      "url": "https://pt.scribd.com/document/661846721/CATALOGO-2023-V16",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "id": "magnojet-mug11005"
  },
  {
    "fabricante": "Magnojet",
    "modelo": "MUG-SI11002",
    "serie": "MUG-SI",
    "tipo": "lequePreOrificio",
    "angulo": 110,
    "tamanhoIso": "02",
    "corIsoHex": "#EAB308",
    "qRef": 0.77,
    "PRef": 2.76,
    "Pmin": 2.07,
    "Pmax": 4.14,
    "inducaoAr": false,
    "tabelaPressao": [
      {
        "P": 2.07,
        "qLMin": 0.66,
        "classe": "UC"
      },
      {
        "P": 2.76,
        "qLMin": 0.77,
        "classe": "UC"
      },
      {
        "P": 3.45,
        "qLMin": 0.86,
        "classe": "UC"
      },
      {
        "P": 4.14,
        "qLMin": 0.94,
        "classe": "UC"
      }
    ],
    "classes": [
      {
        "P": 2.07,
        "classe": "UC"
      },
      {
        "P": 2.76,
        "classe": "UC"
      },
      {
        "P": 3.45,
        "classe": "UC"
      },
      {
        "P": 4.14,
        "classe": "UC"
      }
    ],
    "observacoes": "Classe UG mapeada para UC; PWM declarado no site oficial; licença a confirmar.",
    "fonteId": "F-MAGNOJET-MUG-SI",
    "fonteDetalhe": {
      "documento": "Catálogo Magnojet 2023 V16 p.3 via espelho Scribd",
      "url": "https://pt.scribd.com/document/661846721/CATALOGO-2023-V16",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "pwmCompativel": true,
    "id": "magnojet-mug-si11002"
  },
  {
    "fabricante": "Magnojet",
    "modelo": "MUG-SI110025",
    "serie": "MUG-SI",
    "tipo": "lequePreOrificio",
    "angulo": 110,
    "tamanhoIso": "025",
    "corIsoHex": "#7E22CE",
    "qRef": 0.96,
    "PRef": 2.76,
    "Pmin": 2.07,
    "Pmax": 4.14,
    "inducaoAr": false,
    "tabelaPressao": [
      {
        "P": 2.07,
        "qLMin": 0.83,
        "classe": "UC"
      },
      {
        "P": 2.76,
        "qLMin": 0.96,
        "classe": "UC"
      },
      {
        "P": 3.45,
        "qLMin": 1.07,
        "classe": "UC"
      },
      {
        "P": 4.14,
        "qLMin": 1.17,
        "classe": "UC"
      }
    ],
    "classes": [
      {
        "P": 2.07,
        "classe": "UC"
      },
      {
        "P": 2.76,
        "classe": "UC"
      },
      {
        "P": 3.45,
        "classe": "UC"
      },
      {
        "P": 4.14,
        "classe": "UC"
      }
    ],
    "observacoes": "Classe UG mapeada para UC; PWM declarado no site oficial; licença a confirmar.",
    "fonteId": "F-MAGNOJET-MUG-SI",
    "fonteDetalhe": {
      "documento": "Catálogo Magnojet 2023 V16 p.3 via espelho Scribd",
      "url": "https://pt.scribd.com/document/661846721/CATALOGO-2023-V16",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "pwmCompativel": true,
    "id": "magnojet-mug-si110025"
  },
  {
    "fabricante": "Magnojet",
    "modelo": "MUG-SI11003",
    "serie": "MUG-SI",
    "tipo": "lequePreOrificio",
    "angulo": 110,
    "tamanhoIso": "03",
    "corIsoHex": "#2563EB",
    "qRef": 1.15,
    "PRef": 2.76,
    "Pmin": 2.07,
    "Pmax": 4.14,
    "inducaoAr": false,
    "tabelaPressao": [
      {
        "P": 2.07,
        "qLMin": 1.0,
        "classe": "UC"
      },
      {
        "P": 2.76,
        "qLMin": 1.15,
        "classe": "UC"
      },
      {
        "P": 3.45,
        "qLMin": 1.29,
        "classe": "UC"
      },
      {
        "P": 4.14,
        "qLMin": 1.41,
        "classe": "UC"
      }
    ],
    "classes": [
      {
        "P": 2.07,
        "classe": "UC"
      },
      {
        "P": 2.76,
        "classe": "UC"
      },
      {
        "P": 3.45,
        "classe": "UC"
      },
      {
        "P": 4.14,
        "classe": "UC"
      }
    ],
    "observacoes": "Classe UG mapeada para UC; PWM declarado no site oficial; licença a confirmar.",
    "fonteId": "F-MAGNOJET-MUG-SI",
    "fonteDetalhe": {
      "documento": "Catálogo Magnojet 2023 V16 p.3 via espelho Scribd",
      "url": "https://pt.scribd.com/document/661846721/CATALOGO-2023-V16",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "pwmCompativel": true,
    "id": "magnojet-mug-si11003"
  },
  {
    "fabricante": "Magnojet",
    "modelo": "MUG-SI110035",
    "serie": "MUG-SI",
    "tipo": "lequePreOrificio",
    "angulo": 110,
    "tamanhoIso": "035",
    "corIsoHex": "#7C2D12",
    "qRef": 1.34,
    "PRef": 2.76,
    "Pmin": 2.07,
    "Pmax": 4.14,
    "inducaoAr": false,
    "tabelaPressao": [
      {
        "P": 2.07,
        "qLMin": 1.16,
        "classe": "UC"
      },
      {
        "P": 2.76,
        "qLMin": 1.34,
        "classe": "UC"
      },
      {
        "P": 3.45,
        "qLMin": 1.5,
        "classe": "UC"
      },
      {
        "P": 4.14,
        "qLMin": 1.64,
        "classe": "UC"
      }
    ],
    "classes": [
      {
        "P": 2.07,
        "classe": "UC"
      },
      {
        "P": 2.76,
        "classe": "UC"
      },
      {
        "P": 3.45,
        "classe": "UC"
      },
      {
        "P": 4.14,
        "classe": "UC"
      }
    ],
    "observacoes": "Classe UG mapeada para UC; PWM declarado no site oficial; licença a confirmar.",
    "fonteId": "F-MAGNOJET-MUG-SI",
    "fonteDetalhe": {
      "documento": "Catálogo Magnojet 2023 V16 p.3 via espelho Scribd",
      "url": "https://pt.scribd.com/document/661846721/CATALOGO-2023-V16",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "pwmCompativel": true,
    "id": "magnojet-mug-si110035"
  },
  {
    "fabricante": "Magnojet",
    "modelo": "MUG-SI11004",
    "serie": "MUG-SI",
    "tipo": "lequePreOrificio",
    "angulo": 110,
    "tamanhoIso": "04",
    "corIsoHex": "#DC2626",
    "qRef": 1.53,
    "PRef": 2.76,
    "Pmin": 2.07,
    "Pmax": 4.14,
    "inducaoAr": false,
    "tabelaPressao": [
      {
        "P": 2.07,
        "qLMin": 1.33,
        "classe": "UC"
      },
      {
        "P": 2.76,
        "qLMin": 1.53,
        "classe": "UC"
      },
      {
        "P": 3.45,
        "qLMin": 1.72,
        "classe": "UC"
      },
      {
        "P": 4.14,
        "qLMin": 1.88,
        "classe": "UC"
      }
    ],
    "classes": [
      {
        "P": 2.07,
        "classe": "UC"
      },
      {
        "P": 2.76,
        "classe": "UC"
      },
      {
        "P": 3.45,
        "classe": "UC"
      },
      {
        "P": 4.14,
        "classe": "UC"
      }
    ],
    "observacoes": "Classe UG mapeada para UC; PWM declarado no site oficial; licença a confirmar.",
    "fonteId": "F-MAGNOJET-MUG-SI",
    "fonteDetalhe": {
      "documento": "Catálogo Magnojet 2023 V16 p.3 via espelho Scribd",
      "url": "https://pt.scribd.com/document/661846721/CATALOGO-2023-V16",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "pwmCompativel": true,
    "id": "magnojet-mug-si11004"
  },
  {
    "fabricante": "Magnojet",
    "modelo": "MUG-SI11005",
    "serie": "MUG-SI",
    "tipo": "lequePreOrificio",
    "angulo": 110,
    "tamanhoIso": "05",
    "corIsoHex": "#78350F",
    "qRef": 1.92,
    "PRef": 2.76,
    "Pmin": 2.07,
    "Pmax": 4.14,
    "inducaoAr": false,
    "tabelaPressao": [
      {
        "P": 2.07,
        "qLMin": 1.66,
        "classe": "UC"
      },
      {
        "P": 2.76,
        "qLMin": 1.92,
        "classe": "UC"
      },
      {
        "P": 3.45,
        "qLMin": 2.14,
        "classe": "UC"
      },
      {
        "P": 4.14,
        "qLMin": 2.35,
        "classe": "UC"
      }
    ],
    "classes": [
      {
        "P": 2.07,
        "classe": "UC"
      },
      {
        "P": 2.76,
        "classe": "UC"
      },
      {
        "P": 3.45,
        "classe": "UC"
      },
      {
        "P": 4.14,
        "classe": "UC"
      }
    ],
    "observacoes": "Classe UG mapeada para UC; PWM declarado no site oficial; licença a confirmar.",
    "fonteId": "F-MAGNOJET-MUG-SI",
    "fonteDetalhe": {
      "documento": "Catálogo Magnojet 2023 V16 p.3 via espelho Scribd",
      "url": "https://pt.scribd.com/document/661846721/CATALOGO-2023-V16",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "pwmCompativel": true,
    "id": "magnojet-mug-si11005"
  },
  {
    "fabricante": "Magnojet",
    "modelo": "MUG-SI11006",
    "serie": "MUG-SI",
    "tipo": "lequePreOrificio",
    "angulo": 110,
    "tamanhoIso": "06",
    "corIsoHex": "#6B7280",
    "qRef": 2.3,
    "PRef": 2.76,
    "Pmin": 2.07,
    "Pmax": 4.14,
    "inducaoAr": false,
    "tabelaPressao": [
      {
        "P": 2.07,
        "qLMin": 1.99,
        "classe": "UC"
      },
      {
        "P": 2.76,
        "qLMin": 2.3,
        "classe": "UC"
      },
      {
        "P": 3.45,
        "qLMin": 2.57,
        "classe": "UC"
      },
      {
        "P": 4.14,
        "qLMin": 2.82,
        "classe": "UC"
      }
    ],
    "classes": [
      {
        "P": 2.07,
        "classe": "UC"
      },
      {
        "P": 2.76,
        "classe": "UC"
      },
      {
        "P": 3.45,
        "classe": "UC"
      },
      {
        "P": 4.14,
        "classe": "UC"
      }
    ],
    "observacoes": "Classe UG mapeada para UC; PWM declarado no site oficial; licença a confirmar.",
    "fonteId": "F-MAGNOJET-MUG-SI",
    "fonteDetalhe": {
      "documento": "Catálogo Magnojet 2023 V16 p.3 via espelho Scribd",
      "url": "https://pt.scribd.com/document/661846721/CATALOGO-2023-V16",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "pwmCompativel": true,
    "id": "magnojet-mug-si11006"
  },
  {
    "id": "teejet-tt11001",
    "fabricante": "TeeJet",
    "modelo": "TT11001",
    "serie": "TT",
    "tipo": "lequePreOrificio",
    "angulo": 110,
    "tamanhoIso": "01",
    "corIsoHex": "#F97316",
    "qRef": 0.39,
    "PRef": 3,
    "Pmin": 1,
    "Pmax": 6,
    "inducaoAr": false,
    "alturaBarraMinM": 0.5,
    "alturaBarraMaxM": 0.5,
    "espacamentoRecomendadoM": 0.5,
    "tabelaPressao": [
      {
        "P": 1,
        "classe": "C",
        "qLMin": 0.23
      },
      {
        "P": 1.5,
        "classe": "C",
        "qLMin": 0.28
      },
      {
        "P": 2,
        "classe": "M",
        "qLMin": 0.32
      },
      {
        "P": 2.5,
        "classe": "M",
        "qLMin": 0.36
      },
      {
        "P": 3,
        "classe": "M",
        "qLMin": 0.39
      },
      {
        "P": 4,
        "classe": "F",
        "qLMin": 0.45
      },
      {
        "P": 5,
        "classe": "F",
        "qLMin": 0.5
      },
      {
        "P": 6,
        "classe": "F",
        "qLMin": 0.55
      }
    ],
    "classes": [
      {
        "P": 1,
        "classe": "C"
      },
      {
        "P": 1.5,
        "classe": "C"
      },
      {
        "P": 2,
        "classe": "M"
      },
      {
        "P": 2.5,
        "classe": "M"
      },
      {
        "P": 3,
        "classe": "M"
      },
      {
        "P": 4,
        "classe": "F"
      },
      {
        "P": 5,
        "classe": "F"
      },
      {
        "P": 6,
        "classe": "F"
      }
    ],
    "observacoes": "Tabela métrica oficial TeeJet, água a 21 °C; norma de classe conforme documento.",
    "fonteId": "F-TEEJET-TT",
    "fonteDetalhe": {
      "documento": "TeeJet TT datasheet métrico",
      "url": "https://spray.widen.net/content/yikaqzekg9/pdf/ds38588m_TJ.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "filtroMalha": "100 mesh"
  },
  {
    "id": "teejet-tt110015",
    "fabricante": "TeeJet",
    "modelo": "TT110015",
    "serie": "TT",
    "tipo": "lequePreOrificio",
    "angulo": 110,
    "tamanhoIso": "015",
    "corIsoHex": "#2E7D32",
    "qRef": 0.59,
    "PRef": 3,
    "Pmin": 1,
    "Pmax": 6,
    "inducaoAr": false,
    "alturaBarraMinM": 0.5,
    "alturaBarraMaxM": 0.5,
    "espacamentoRecomendadoM": 0.5,
    "tabelaPressao": [
      {
        "P": 1,
        "classe": "VC",
        "qLMin": 0.34
      },
      {
        "P": 1.5,
        "classe": "C",
        "qLMin": 0.42
      },
      {
        "P": 2,
        "classe": "M",
        "qLMin": 0.48
      },
      {
        "P": 2.5,
        "classe": "M",
        "qLMin": 0.54
      },
      {
        "P": 3,
        "classe": "M",
        "qLMin": 0.59
      },
      {
        "P": 4,
        "classe": "F",
        "qLMin": 0.68
      },
      {
        "P": 5,
        "classe": "F",
        "qLMin": 0.76
      },
      {
        "P": 6,
        "classe": "F",
        "qLMin": 0.83
      }
    ],
    "classes": [
      {
        "P": 1,
        "classe": "VC"
      },
      {
        "P": 1.5,
        "classe": "C"
      },
      {
        "P": 2,
        "classe": "M"
      },
      {
        "P": 2.5,
        "classe": "M"
      },
      {
        "P": 3,
        "classe": "M"
      },
      {
        "P": 4,
        "classe": "F"
      },
      {
        "P": 5,
        "classe": "F"
      },
      {
        "P": 6,
        "classe": "F"
      }
    ],
    "observacoes": "Tabela métrica oficial TeeJet, água a 21 °C; norma de classe conforme documento.",
    "fonteId": "F-TEEJET-TT",
    "fonteDetalhe": {
      "documento": "TeeJet TT datasheet métrico",
      "url": "https://spray.widen.net/content/yikaqzekg9/pdf/ds38588m_TJ.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "filtroMalha": "100 mesh"
  },
  {
    "id": "teejet-tt11002",
    "fabricante": "TeeJet",
    "modelo": "TT11002",
    "serie": "TT",
    "tipo": "lequePreOrificio",
    "angulo": 110,
    "tamanhoIso": "02",
    "corIsoHex": "#EAB308",
    "qRef": 0.79,
    "PRef": 3,
    "Pmin": 1,
    "Pmax": 6,
    "inducaoAr": false,
    "alturaBarraMinM": 0.5,
    "alturaBarraMaxM": 0.5,
    "espacamentoRecomendadoM": 0.5,
    "tabelaPressao": [
      {
        "P": 1,
        "classe": "VC",
        "qLMin": 0.46
      },
      {
        "P": 1.5,
        "classe": "C",
        "qLMin": 0.56
      },
      {
        "P": 2,
        "classe": "C",
        "qLMin": 0.65
      },
      {
        "P": 2.5,
        "classe": "M",
        "qLMin": 0.72
      },
      {
        "P": 3,
        "classe": "M",
        "qLMin": 0.79
      },
      {
        "P": 4,
        "classe": "M",
        "qLMin": 0.91
      },
      {
        "P": 5,
        "classe": "F",
        "qLMin": 1.02
      },
      {
        "P": 6,
        "classe": "F",
        "qLMin": 1.12
      }
    ],
    "classes": [
      {
        "P": 1,
        "classe": "VC"
      },
      {
        "P": 1.5,
        "classe": "C"
      },
      {
        "P": 2,
        "classe": "C"
      },
      {
        "P": 2.5,
        "classe": "M"
      },
      {
        "P": 3,
        "classe": "M"
      },
      {
        "P": 4,
        "classe": "M"
      },
      {
        "P": 5,
        "classe": "F"
      },
      {
        "P": 6,
        "classe": "F"
      }
    ],
    "observacoes": "Tabela métrica oficial TeeJet, água a 21 °C; norma de classe conforme documento.",
    "fonteId": "F-TEEJET-TT",
    "fonteDetalhe": {
      "documento": "TeeJet TT datasheet métrico",
      "url": "https://spray.widen.net/content/yikaqzekg9/pdf/ds38588m_TJ.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "filtroMalha": "50 mesh"
  },
  {
    "id": "teejet-tt110025",
    "fabricante": "TeeJet",
    "modelo": "TT110025",
    "serie": "TT",
    "tipo": "lequePreOrificio",
    "angulo": 110,
    "tamanhoIso": "025",
    "corIsoHex": "#7E22CE",
    "qRef": 0.99,
    "PRef": 3,
    "Pmin": 1,
    "Pmax": 6,
    "inducaoAr": false,
    "alturaBarraMinM": 0.5,
    "alturaBarraMaxM": 0.5,
    "espacamentoRecomendadoM": 0.5,
    "tabelaPressao": [
      {
        "P": 1,
        "classe": "VC",
        "qLMin": 0.57
      },
      {
        "P": 1.5,
        "classe": "C",
        "qLMin": 0.7
      },
      {
        "P": 2,
        "classe": "C",
        "qLMin": 0.81
      },
      {
        "P": 2.5,
        "classe": "M",
        "qLMin": 0.9
      },
      {
        "P": 3,
        "classe": "M",
        "qLMin": 0.99
      },
      {
        "P": 4,
        "classe": "M",
        "qLMin": 1.14
      },
      {
        "P": 5,
        "classe": "F",
        "qLMin": 1.28
      },
      {
        "P": 6,
        "classe": "F",
        "qLMin": 1.4
      }
    ],
    "classes": [
      {
        "P": 1,
        "classe": "VC"
      },
      {
        "P": 1.5,
        "classe": "C"
      },
      {
        "P": 2,
        "classe": "C"
      },
      {
        "P": 2.5,
        "classe": "M"
      },
      {
        "P": 3,
        "classe": "M"
      },
      {
        "P": 4,
        "classe": "M"
      },
      {
        "P": 5,
        "classe": "F"
      },
      {
        "P": 6,
        "classe": "F"
      }
    ],
    "observacoes": "Tabela métrica oficial TeeJet, água a 21 °C; norma de classe conforme documento.",
    "fonteId": "F-TEEJET-TT",
    "fonteDetalhe": {
      "documento": "TeeJet TT datasheet métrico",
      "url": "https://spray.widen.net/content/yikaqzekg9/pdf/ds38588m_TJ.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "filtroMalha": "50 mesh"
  },
  {
    "id": "teejet-tt11003",
    "fabricante": "TeeJet",
    "modelo": "TT11003",
    "serie": "TT",
    "tipo": "lequePreOrificio",
    "angulo": 110,
    "tamanhoIso": "03",
    "corIsoHex": "#2563EB",
    "qRef": 1.18,
    "PRef": 3,
    "Pmin": 1,
    "Pmax": 6,
    "inducaoAr": false,
    "alturaBarraMinM": 0.5,
    "alturaBarraMaxM": 0.5,
    "espacamentoRecomendadoM": 0.5,
    "tabelaPressao": [
      {
        "P": 1,
        "classe": "VC",
        "qLMin": 0.68
      },
      {
        "P": 1.5,
        "classe": "VC",
        "qLMin": 0.83
      },
      {
        "P": 2,
        "classe": "C",
        "qLMin": 0.96
      },
      {
        "P": 2.5,
        "classe": "C",
        "qLMin": 1.08
      },
      {
        "P": 3,
        "classe": "C",
        "qLMin": 1.18
      },
      {
        "P": 4,
        "classe": "M",
        "qLMin": 1.36
      },
      {
        "P": 5,
        "classe": "M",
        "qLMin": 1.52
      },
      {
        "P": 6,
        "classe": "M",
        "qLMin": 1.67
      }
    ],
    "classes": [
      {
        "P": 1,
        "classe": "VC"
      },
      {
        "P": 1.5,
        "classe": "VC"
      },
      {
        "P": 2,
        "classe": "C"
      },
      {
        "P": 2.5,
        "classe": "C"
      },
      {
        "P": 3,
        "classe": "C"
      },
      {
        "P": 4,
        "classe": "M"
      },
      {
        "P": 5,
        "classe": "M"
      },
      {
        "P": 6,
        "classe": "M"
      }
    ],
    "observacoes": "Tabela métrica oficial TeeJet, água a 21 °C; norma de classe conforme documento.",
    "fonteId": "F-TEEJET-TT",
    "fonteDetalhe": {
      "documento": "TeeJet TT datasheet métrico",
      "url": "https://spray.widen.net/content/yikaqzekg9/pdf/ds38588m_TJ.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "filtroMalha": "50 mesh"
  },
  {
    "id": "teejet-tt11004",
    "fabricante": "TeeJet",
    "modelo": "TT11004",
    "serie": "TT",
    "tipo": "lequePreOrificio",
    "angulo": 110,
    "tamanhoIso": "04",
    "corIsoHex": "#DC2626",
    "qRef": 1.58,
    "PRef": 3,
    "Pmin": 1,
    "Pmax": 6,
    "inducaoAr": false,
    "alturaBarraMinM": 0.5,
    "alturaBarraMaxM": 0.5,
    "espacamentoRecomendadoM": 0.5,
    "tabelaPressao": [
      {
        "P": 1,
        "classe": "XC",
        "qLMin": 0.91
      },
      {
        "P": 1.5,
        "classe": "VC",
        "qLMin": 1.12
      },
      {
        "P": 2,
        "classe": "C",
        "qLMin": 1.29
      },
      {
        "P": 2.5,
        "classe": "C",
        "qLMin": 1.44
      },
      {
        "P": 3,
        "classe": "C",
        "qLMin": 1.58
      },
      {
        "P": 4,
        "classe": "M",
        "qLMin": 1.82
      },
      {
        "P": 5,
        "classe": "M",
        "qLMin": 2.04
      },
      {
        "P": 6,
        "classe": "M",
        "qLMin": 2.23
      }
    ],
    "classes": [
      {
        "P": 1,
        "classe": "XC"
      },
      {
        "P": 1.5,
        "classe": "VC"
      },
      {
        "P": 2,
        "classe": "C"
      },
      {
        "P": 2.5,
        "classe": "C"
      },
      {
        "P": 3,
        "classe": "C"
      },
      {
        "P": 4,
        "classe": "M"
      },
      {
        "P": 5,
        "classe": "M"
      },
      {
        "P": 6,
        "classe": "M"
      }
    ],
    "observacoes": "Tabela métrica oficial TeeJet, água a 21 °C; norma de classe conforme documento.",
    "fonteId": "F-TEEJET-TT",
    "fonteDetalhe": {
      "documento": "TeeJet TT datasheet métrico",
      "url": "https://spray.widen.net/content/yikaqzekg9/pdf/ds38588m_TJ.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "filtroMalha": "50 mesh"
  },
  {
    "id": "teejet-tt11005",
    "fabricante": "TeeJet",
    "modelo": "TT11005",
    "serie": "TT",
    "tipo": "lequePreOrificio",
    "angulo": 110,
    "tamanhoIso": "05",
    "corIsoHex": "#78350F",
    "qRef": 1.97,
    "PRef": 3,
    "Pmin": 1,
    "Pmax": 6,
    "inducaoAr": false,
    "alturaBarraMinM": 0.5,
    "alturaBarraMaxM": 0.5,
    "espacamentoRecomendadoM": 0.5,
    "tabelaPressao": [
      {
        "P": 1,
        "classe": "XC",
        "qLMin": 1.14
      },
      {
        "P": 1.5,
        "classe": "VC",
        "qLMin": 1.39
      },
      {
        "P": 2,
        "classe": "VC",
        "qLMin": 1.61
      },
      {
        "P": 2.5,
        "classe": "C",
        "qLMin": 1.8
      },
      {
        "P": 3,
        "classe": "C",
        "qLMin": 1.97
      },
      {
        "P": 4,
        "classe": "C",
        "qLMin": 2.27
      },
      {
        "P": 5,
        "classe": "M",
        "qLMin": 2.54
      },
      {
        "P": 6,
        "classe": "M",
        "qLMin": 2.79
      }
    ],
    "classes": [
      {
        "P": 1,
        "classe": "XC"
      },
      {
        "P": 1.5,
        "classe": "VC"
      },
      {
        "P": 2,
        "classe": "VC"
      },
      {
        "P": 2.5,
        "classe": "C"
      },
      {
        "P": 3,
        "classe": "C"
      },
      {
        "P": 4,
        "classe": "C"
      },
      {
        "P": 5,
        "classe": "M"
      },
      {
        "P": 6,
        "classe": "M"
      }
    ],
    "observacoes": "Tabela métrica oficial TeeJet, água a 21 °C; norma de classe conforme documento.",
    "fonteId": "F-TEEJET-TT",
    "fonteDetalhe": {
      "documento": "TeeJet TT datasheet métrico",
      "url": "https://spray.widen.net/content/yikaqzekg9/pdf/ds38588m_TJ.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "filtroMalha": "50 mesh"
  },
  {
    "id": "teejet-tt11006",
    "fabricante": "TeeJet",
    "modelo": "TT11006",
    "serie": "TT",
    "tipo": "lequePreOrificio",
    "angulo": 110,
    "tamanhoIso": "06",
    "corIsoHex": "#6B7280",
    "qRef": 2.37,
    "PRef": 3,
    "Pmin": 1,
    "Pmax": 6,
    "inducaoAr": false,
    "alturaBarraMinM": 0.5,
    "alturaBarraMaxM": 0.5,
    "espacamentoRecomendadoM": 0.5,
    "tabelaPressao": [
      {
        "P": 1,
        "classe": "XC",
        "qLMin": 1.37
      },
      {
        "P": 1.5,
        "classe": "VC",
        "qLMin": 1.68
      },
      {
        "P": 2,
        "classe": "VC",
        "qLMin": 1.94
      },
      {
        "P": 2.5,
        "classe": "VC",
        "qLMin": 2.16
      },
      {
        "P": 3,
        "classe": "C",
        "qLMin": 2.37
      },
      {
        "P": 4,
        "classe": "C",
        "qLMin": 2.74
      },
      {
        "P": 5,
        "classe": "M",
        "qLMin": 3.06
      },
      {
        "P": 6,
        "classe": "M",
        "qLMin": 3.35
      }
    ],
    "classes": [
      {
        "P": 1,
        "classe": "XC"
      },
      {
        "P": 1.5,
        "classe": "VC"
      },
      {
        "P": 2,
        "classe": "VC"
      },
      {
        "P": 2.5,
        "classe": "VC"
      },
      {
        "P": 3,
        "classe": "C"
      },
      {
        "P": 4,
        "classe": "C"
      },
      {
        "P": 5,
        "classe": "M"
      },
      {
        "P": 6,
        "classe": "M"
      }
    ],
    "observacoes": "Tabela métrica oficial TeeJet, água a 21 °C; norma de classe conforme documento.",
    "fonteId": "F-TEEJET-TT",
    "fonteDetalhe": {
      "documento": "TeeJet TT datasheet métrico",
      "url": "https://spray.widen.net/content/yikaqzekg9/pdf/ds38588m_TJ.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "filtroMalha": "50 mesh"
  },
  {
    "id": "teejet-tt11008",
    "fabricante": "TeeJet",
    "modelo": "TT11008",
    "serie": "TT",
    "tipo": "lequePreOrificio",
    "angulo": 110,
    "tamanhoIso": "08",
    "corIsoHex": "#FFFFFF",
    "qRef": 3.16,
    "PRef": 3,
    "Pmin": 1,
    "Pmax": 6,
    "inducaoAr": false,
    "alturaBarraMinM": 0.5,
    "alturaBarraMaxM": 0.5,
    "espacamentoRecomendadoM": 0.5,
    "tabelaPressao": [
      {
        "P": 1,
        "classe": "XC",
        "qLMin": 1.82
      },
      {
        "P": 1.5,
        "classe": "VC",
        "qLMin": 2.23
      },
      {
        "P": 2,
        "classe": "VC",
        "qLMin": 2.58
      },
      {
        "P": 2.5,
        "classe": "VC",
        "qLMin": 2.88
      },
      {
        "P": 3,
        "classe": "C",
        "qLMin": 3.16
      },
      {
        "P": 4,
        "classe": "C",
        "qLMin": 3.65
      },
      {
        "P": 5,
        "classe": "M",
        "qLMin": 4.08
      },
      {
        "P": 6,
        "classe": "M",
        "qLMin": 4.47
      }
    ],
    "classes": [
      {
        "P": 1,
        "classe": "XC"
      },
      {
        "P": 1.5,
        "classe": "VC"
      },
      {
        "P": 2,
        "classe": "VC"
      },
      {
        "P": 2.5,
        "classe": "VC"
      },
      {
        "P": 3,
        "classe": "C"
      },
      {
        "P": 4,
        "classe": "C"
      },
      {
        "P": 5,
        "classe": "M"
      },
      {
        "P": 6,
        "classe": "M"
      }
    ],
    "observacoes": "Tabela métrica oficial TeeJet, água a 21 °C; norma de classe conforme documento.",
    "fonteId": "F-TEEJET-TT",
    "fonteDetalhe": {
      "documento": "TeeJet TT datasheet métrico",
      "url": "https://spray.widen.net/content/yikaqzekg9/pdf/ds38588m_TJ.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "filtroMalha": "50 mesh"
  },
  {
    "id": "teejet-tt11010",
    "fabricante": "TeeJet",
    "modelo": "TT11010",
    "serie": "TT",
    "tipo": "lequePreOrificio",
    "angulo": 110,
    "tamanhoIso": "10",
    "corIsoHex": "#38BDF8",
    "qRef": 3.95,
    "PRef": 3,
    "Pmin": 1,
    "Pmax": 6,
    "inducaoAr": false,
    "alturaBarraMinM": 0.5,
    "alturaBarraMaxM": 0.5,
    "espacamentoRecomendadoM": 0.5,
    "tabelaPressao": [
      {
        "P": 1,
        "classe": "UC",
        "qLMin": 2.28
      },
      {
        "P": 1.5,
        "classe": "XC",
        "qLMin": 2.79
      },
      {
        "P": 2,
        "classe": "VC",
        "qLMin": 3.23
      },
      {
        "P": 2.5,
        "classe": "VC",
        "qLMin": 3.61
      },
      {
        "P": 3,
        "classe": "VC",
        "qLMin": 3.95
      },
      {
        "P": 4,
        "classe": "C",
        "qLMin": 4.56
      },
      {
        "P": 5,
        "classe": "C",
        "qLMin": 5.1
      },
      {
        "P": 6,
        "classe": "M",
        "qLMin": 5.59
      }
    ],
    "classes": [
      {
        "P": 1,
        "classe": "UC"
      },
      {
        "P": 1.5,
        "classe": "XC"
      },
      {
        "P": 2,
        "classe": "VC"
      },
      {
        "P": 2.5,
        "classe": "VC"
      },
      {
        "P": 3,
        "classe": "VC"
      },
      {
        "P": 4,
        "classe": "C"
      },
      {
        "P": 5,
        "classe": "C"
      },
      {
        "P": 6,
        "classe": "M"
      }
    ],
    "observacoes": "Tabela métrica oficial TeeJet, água a 21 °C; norma de classe conforme documento.",
    "fonteId": "F-TEEJET-TT",
    "fonteDetalhe": {
      "documento": "TeeJet TT datasheet métrico",
      "url": "https://spray.widen.net/content/yikaqzekg9/pdf/ds38588m_TJ.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante"
  },
  {
    "id": "teejet-tt11012",
    "fabricante": "TeeJet",
    "modelo": "TT11012",
    "serie": "TT",
    "tipo": "lequePreOrificio",
    "angulo": 110,
    "tamanhoIso": "12",
    "corIsoHex": "#D946EF",
    "qRef": 4.73,
    "PRef": 3,
    "Pmin": 1,
    "Pmax": 6,
    "inducaoAr": false,
    "alturaBarraMinM": 0.5,
    "alturaBarraMaxM": 0.5,
    "espacamentoRecomendadoM": 0.5,
    "tabelaPressao": [
      {
        "P": 1,
        "classe": "UC",
        "qLMin": 2.73
      },
      {
        "P": 1.5,
        "classe": "UC",
        "qLMin": 3.34
      },
      {
        "P": 2,
        "classe": "XC",
        "qLMin": 3.86
      },
      {
        "P": 2.5,
        "classe": "VC",
        "qLMin": 4.32
      },
      {
        "P": 3,
        "classe": "VC",
        "qLMin": 4.73
      },
      {
        "P": 4,
        "classe": "VC",
        "qLMin": 5.46
      },
      {
        "P": 5,
        "classe": "C",
        "qLMin": 6.11
      },
      {
        "P": 6,
        "classe": "C",
        "qLMin": 6.69
      }
    ],
    "classes": [
      {
        "P": 1,
        "classe": "UC"
      },
      {
        "P": 1.5,
        "classe": "UC"
      },
      {
        "P": 2,
        "classe": "XC"
      },
      {
        "P": 2.5,
        "classe": "VC"
      },
      {
        "P": 3,
        "classe": "VC"
      },
      {
        "P": 4,
        "classe": "VC"
      },
      {
        "P": 5,
        "classe": "C"
      },
      {
        "P": 6,
        "classe": "C"
      }
    ],
    "observacoes": "Tabela métrica oficial TeeJet, água a 21 °C; norma de classe conforme documento.",
    "fonteId": "F-TEEJET-TT",
    "fonteDetalhe": {
      "documento": "TeeJet TT datasheet métrico",
      "url": "https://spray.widen.net/content/yikaqzekg9/pdf/ds38588m_TJ.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante"
  },
  {
    "id": "teejet-tti110015",
    "fabricante": "TeeJet",
    "modelo": "TTI110015",
    "serie": "TTI",
    "tipo": "lequeInducaoAr",
    "angulo": 110,
    "tamanhoIso": "015",
    "corIsoHex": "#2E7D32",
    "qRef": 0.59,
    "PRef": 3,
    "Pmin": 1,
    "Pmax": 7,
    "inducaoAr": true,
    "alturaBarraMinM": 0.5,
    "alturaBarraMaxM": 0.5,
    "espacamentoRecomendadoM": 0.5,
    "tabelaPressao": [
      {
        "P": 1,
        "classe": "UC",
        "qLMin": 0.34
      },
      {
        "P": 2,
        "classe": "UC",
        "qLMin": 0.48
      },
      {
        "P": 3,
        "classe": "UC",
        "qLMin": 0.59
      },
      {
        "P": 4,
        "classe": "XC",
        "qLMin": 0.68
      },
      {
        "P": 5,
        "classe": "XC",
        "qLMin": 0.76
      },
      {
        "P": 6,
        "classe": "VC",
        "qLMin": 0.83
      },
      {
        "P": 7,
        "classe": "VC",
        "qLMin": 0.9
      }
    ],
    "classes": [
      {
        "P": 1,
        "classe": "UC"
      },
      {
        "P": 2,
        "classe": "UC"
      },
      {
        "P": 3,
        "classe": "UC"
      },
      {
        "P": 4,
        "classe": "XC"
      },
      {
        "P": 5,
        "classe": "XC"
      },
      {
        "P": 6,
        "classe": "VC"
      },
      {
        "P": 7,
        "classe": "VC"
      }
    ],
    "observacoes": "Tabela métrica oficial TeeJet, água a 21 °C; norma de classe conforme documento.",
    "fonteId": "F-TEEJET-TTI",
    "fonteDetalhe": {
      "documento": "TeeJet TTI datasheet métrico",
      "url": "https://spray.widen.net/content/sfihcp1pxw/pdf/LI-TJ114M--R3-TTI-A4-hi-res.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "filtroMalha": "100 mesh"
  },
  {
    "id": "teejet-tti11002",
    "fabricante": "TeeJet",
    "modelo": "TTI11002",
    "serie": "TTI",
    "tipo": "lequeInducaoAr",
    "angulo": 110,
    "tamanhoIso": "02",
    "corIsoHex": "#EAB308",
    "qRef": 0.79,
    "PRef": 3,
    "Pmin": 1,
    "Pmax": 7,
    "inducaoAr": true,
    "alturaBarraMinM": 0.5,
    "alturaBarraMaxM": 0.5,
    "espacamentoRecomendadoM": 0.5,
    "tabelaPressao": [
      {
        "P": 1,
        "classe": "UC",
        "qLMin": 0.46
      },
      {
        "P": 2,
        "classe": "UC",
        "qLMin": 0.65
      },
      {
        "P": 3,
        "classe": "UC",
        "qLMin": 0.79
      },
      {
        "P": 4,
        "classe": "XC",
        "qLMin": 0.91
      },
      {
        "P": 5,
        "classe": "XC",
        "qLMin": 1.02
      },
      {
        "P": 6,
        "classe": "VC",
        "qLMin": 1.12
      },
      {
        "P": 7,
        "classe": "VC",
        "qLMin": 1.21
      }
    ],
    "classes": [
      {
        "P": 1,
        "classe": "UC"
      },
      {
        "P": 2,
        "classe": "UC"
      },
      {
        "P": 3,
        "classe": "UC"
      },
      {
        "P": 4,
        "classe": "XC"
      },
      {
        "P": 5,
        "classe": "XC"
      },
      {
        "P": 6,
        "classe": "VC"
      },
      {
        "P": 7,
        "classe": "VC"
      }
    ],
    "observacoes": "Tabela métrica oficial TeeJet, água a 21 °C; norma de classe conforme documento.",
    "fonteId": "F-TEEJET-TTI",
    "fonteDetalhe": {
      "documento": "TeeJet TTI datasheet métrico",
      "url": "https://spray.widen.net/content/sfihcp1pxw/pdf/LI-TJ114M--R3-TTI-A4-hi-res.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "filtroMalha": "50 mesh"
  },
  {
    "id": "teejet-tti110025",
    "fabricante": "TeeJet",
    "modelo": "TTI110025",
    "serie": "TTI",
    "tipo": "lequeInducaoAr",
    "angulo": 110,
    "tamanhoIso": "025",
    "corIsoHex": "#7E22CE",
    "qRef": 0.99,
    "PRef": 3,
    "Pmin": 1,
    "Pmax": 7,
    "inducaoAr": true,
    "alturaBarraMinM": 0.5,
    "alturaBarraMaxM": 0.5,
    "espacamentoRecomendadoM": 0.5,
    "tabelaPressao": [
      {
        "P": 1,
        "classe": "UC",
        "qLMin": 0.57
      },
      {
        "P": 2,
        "classe": "UC",
        "qLMin": 0.81
      },
      {
        "P": 3,
        "classe": "UC",
        "qLMin": 0.99
      },
      {
        "P": 4,
        "classe": "UC",
        "qLMin": 1.14
      },
      {
        "P": 5,
        "classe": "XC",
        "qLMin": 1.28
      },
      {
        "P": 6,
        "classe": "VC",
        "qLMin": 1.4
      },
      {
        "P": 7,
        "classe": "VC",
        "qLMin": 1.51
      }
    ],
    "classes": [
      {
        "P": 1,
        "classe": "UC"
      },
      {
        "P": 2,
        "classe": "UC"
      },
      {
        "P": 3,
        "classe": "UC"
      },
      {
        "P": 4,
        "classe": "UC"
      },
      {
        "P": 5,
        "classe": "XC"
      },
      {
        "P": 6,
        "classe": "VC"
      },
      {
        "P": 7,
        "classe": "VC"
      }
    ],
    "observacoes": "Tabela métrica oficial TeeJet, água a 21 °C; norma de classe conforme documento.",
    "fonteId": "F-TEEJET-TTI",
    "fonteDetalhe": {
      "documento": "TeeJet TTI datasheet métrico",
      "url": "https://spray.widen.net/content/sfihcp1pxw/pdf/LI-TJ114M--R3-TTI-A4-hi-res.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "filtroMalha": "50 mesh"
  },
  {
    "id": "teejet-tti11003",
    "fabricante": "TeeJet",
    "modelo": "TTI11003",
    "serie": "TTI",
    "tipo": "lequeInducaoAr",
    "angulo": 110,
    "tamanhoIso": "03",
    "corIsoHex": "#2563EB",
    "qRef": 1.18,
    "PRef": 3,
    "Pmin": 1,
    "Pmax": 7,
    "inducaoAr": true,
    "alturaBarraMinM": 0.5,
    "alturaBarraMaxM": 0.5,
    "espacamentoRecomendadoM": 0.5,
    "tabelaPressao": [
      {
        "P": 1,
        "classe": "UC",
        "qLMin": 0.68
      },
      {
        "P": 2,
        "classe": "UC",
        "qLMin": 0.96
      },
      {
        "P": 3,
        "classe": "UC",
        "qLMin": 1.18
      },
      {
        "P": 4,
        "classe": "UC",
        "qLMin": 1.36
      },
      {
        "P": 5,
        "classe": "XC",
        "qLMin": 1.52
      },
      {
        "P": 6,
        "classe": "XC",
        "qLMin": 1.67
      },
      {
        "P": 7,
        "classe": "VC",
        "qLMin": 1.8
      }
    ],
    "classes": [
      {
        "P": 1,
        "classe": "UC"
      },
      {
        "P": 2,
        "classe": "UC"
      },
      {
        "P": 3,
        "classe": "UC"
      },
      {
        "P": 4,
        "classe": "UC"
      },
      {
        "P": 5,
        "classe": "XC"
      },
      {
        "P": 6,
        "classe": "XC"
      },
      {
        "P": 7,
        "classe": "VC"
      }
    ],
    "observacoes": "Tabela métrica oficial TeeJet, água a 21 °C; norma de classe conforme documento.",
    "fonteId": "F-TEEJET-TTI",
    "fonteDetalhe": {
      "documento": "TeeJet TTI datasheet métrico",
      "url": "https://spray.widen.net/content/sfihcp1pxw/pdf/LI-TJ114M--R3-TTI-A4-hi-res.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "filtroMalha": "50 mesh"
  },
  {
    "id": "teejet-tti11004",
    "fabricante": "TeeJet",
    "modelo": "TTI11004",
    "serie": "TTI",
    "tipo": "lequeInducaoAr",
    "angulo": 110,
    "tamanhoIso": "04",
    "corIsoHex": "#DC2626",
    "qRef": 1.58,
    "PRef": 3,
    "Pmin": 1,
    "Pmax": 7,
    "inducaoAr": true,
    "alturaBarraMinM": 0.5,
    "alturaBarraMaxM": 0.5,
    "espacamentoRecomendadoM": 0.5,
    "tabelaPressao": [
      {
        "P": 1,
        "classe": "UC",
        "qLMin": 0.91
      },
      {
        "P": 2,
        "classe": "UC",
        "qLMin": 1.29
      },
      {
        "P": 3,
        "classe": "UC",
        "qLMin": 1.58
      },
      {
        "P": 4,
        "classe": "UC",
        "qLMin": 1.82
      },
      {
        "P": 5,
        "classe": "XC",
        "qLMin": 2.04
      },
      {
        "P": 6,
        "classe": "VC",
        "qLMin": 2.23
      },
      {
        "P": 7,
        "classe": "VC",
        "qLMin": 2.41
      }
    ],
    "classes": [
      {
        "P": 1,
        "classe": "UC"
      },
      {
        "P": 2,
        "classe": "UC"
      },
      {
        "P": 3,
        "classe": "UC"
      },
      {
        "P": 4,
        "classe": "UC"
      },
      {
        "P": 5,
        "classe": "XC"
      },
      {
        "P": 6,
        "classe": "VC"
      },
      {
        "P": 7,
        "classe": "VC"
      }
    ],
    "observacoes": "Tabela métrica oficial TeeJet, água a 21 °C; norma de classe conforme documento.",
    "fonteId": "F-TEEJET-TTI",
    "fonteDetalhe": {
      "documento": "TeeJet TTI datasheet métrico",
      "url": "https://spray.widen.net/content/sfihcp1pxw/pdf/LI-TJ114M--R3-TTI-A4-hi-res.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "filtroMalha": "50 mesh"
  },
  {
    "id": "teejet-tti11005",
    "fabricante": "TeeJet",
    "modelo": "TTI11005",
    "serie": "TTI",
    "tipo": "lequeInducaoAr",
    "angulo": 110,
    "tamanhoIso": "05",
    "corIsoHex": "#78350F",
    "qRef": 1.97,
    "PRef": 3,
    "Pmin": 1,
    "Pmax": 7,
    "inducaoAr": true,
    "alturaBarraMinM": 0.5,
    "alturaBarraMaxM": 0.5,
    "espacamentoRecomendadoM": 0.5,
    "tabelaPressao": [
      {
        "P": 1,
        "classe": "UC",
        "qLMin": 1.14
      },
      {
        "P": 2,
        "classe": "UC",
        "qLMin": 1.61
      },
      {
        "P": 3,
        "classe": "UC",
        "qLMin": 1.97
      },
      {
        "P": 4,
        "classe": "XC",
        "qLMin": 2.27
      },
      {
        "P": 5,
        "classe": "XC",
        "qLMin": 2.54
      },
      {
        "P": 6,
        "classe": "VC",
        "qLMin": 2.79
      },
      {
        "P": 7,
        "classe": "C",
        "qLMin": 3.01
      }
    ],
    "classes": [
      {
        "P": 1,
        "classe": "UC"
      },
      {
        "P": 2,
        "classe": "UC"
      },
      {
        "P": 3,
        "classe": "UC"
      },
      {
        "P": 4,
        "classe": "XC"
      },
      {
        "P": 5,
        "classe": "XC"
      },
      {
        "P": 6,
        "classe": "VC"
      },
      {
        "P": 7,
        "classe": "C"
      }
    ],
    "observacoes": "Tabela métrica oficial TeeJet, água a 21 °C; norma de classe conforme documento.",
    "fonteId": "F-TEEJET-TTI",
    "fonteDetalhe": {
      "documento": "TeeJet TTI datasheet métrico",
      "url": "https://spray.widen.net/content/sfihcp1pxw/pdf/LI-TJ114M--R3-TTI-A4-hi-res.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "filtroMalha": "50 mesh"
  },
  {
    "id": "teejet-tti11006",
    "fabricante": "TeeJet",
    "modelo": "TTI11006",
    "serie": "TTI",
    "tipo": "lequeInducaoAr",
    "angulo": 110,
    "tamanhoIso": "06",
    "corIsoHex": "#6B7280",
    "qRef": 2.37,
    "PRef": 3,
    "Pmin": 1,
    "Pmax": 7,
    "inducaoAr": true,
    "alturaBarraMinM": 0.5,
    "alturaBarraMaxM": 0.5,
    "espacamentoRecomendadoM": 0.5,
    "tabelaPressao": [
      {
        "P": 1,
        "classe": "UC",
        "qLMin": 1.37
      },
      {
        "P": 2,
        "classe": "UC",
        "qLMin": 1.94
      },
      {
        "P": 3,
        "classe": "UC",
        "qLMin": 2.37
      },
      {
        "P": 4,
        "classe": "XC",
        "qLMin": 2.74
      },
      {
        "P": 5,
        "classe": "VC",
        "qLMin": 3.06
      },
      {
        "P": 6,
        "classe": "C",
        "qLMin": 3.35
      },
      {
        "P": 7,
        "classe": "C",
        "qLMin": 3.62
      }
    ],
    "classes": [
      {
        "P": 1,
        "classe": "UC"
      },
      {
        "P": 2,
        "classe": "UC"
      },
      {
        "P": 3,
        "classe": "UC"
      },
      {
        "P": 4,
        "classe": "XC"
      },
      {
        "P": 5,
        "classe": "VC"
      },
      {
        "P": 6,
        "classe": "C"
      },
      {
        "P": 7,
        "classe": "C"
      }
    ],
    "observacoes": "Tabela métrica oficial TeeJet, água a 21 °C; norma de classe conforme documento.",
    "fonteId": "F-TEEJET-TTI",
    "fonteDetalhe": {
      "documento": "TeeJet TTI datasheet métrico",
      "url": "https://spray.widen.net/content/sfihcp1pxw/pdf/LI-TJ114M--R3-TTI-A4-hi-res.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "filtroMalha": "50 mesh"
  },
  {
    "id": "teejet-tti11008",
    "fabricante": "TeeJet",
    "modelo": "TTI11008",
    "serie": "TTI",
    "tipo": "lequeInducaoAr",
    "angulo": 110,
    "tamanhoIso": "08",
    "corIsoHex": "#FFFFFF",
    "qRef": 3.16,
    "PRef": 3,
    "Pmin": 1,
    "Pmax": 7,
    "inducaoAr": true,
    "alturaBarraMinM": 0.5,
    "alturaBarraMaxM": 0.5,
    "espacamentoRecomendadoM": 0.5,
    "tabelaPressao": [
      {
        "P": 1,
        "classe": "UC",
        "qLMin": 1.82
      },
      {
        "P": 2,
        "classe": "UC",
        "qLMin": 2.58
      },
      {
        "P": 3,
        "classe": "UC",
        "qLMin": 3.16
      },
      {
        "P": 4,
        "classe": "UC",
        "qLMin": 3.65
      },
      {
        "P": 5,
        "classe": "UC",
        "qLMin": 4.08
      },
      {
        "P": 6,
        "classe": "XC",
        "qLMin": 4.47
      },
      {
        "P": 7,
        "classe": "XC",
        "qLMin": 4.83
      }
    ],
    "classes": [
      {
        "P": 1,
        "classe": "UC"
      },
      {
        "P": 2,
        "classe": "UC"
      },
      {
        "P": 3,
        "classe": "UC"
      },
      {
        "P": 4,
        "classe": "UC"
      },
      {
        "P": 5,
        "classe": "UC"
      },
      {
        "P": 6,
        "classe": "XC"
      },
      {
        "P": 7,
        "classe": "XC"
      }
    ],
    "observacoes": "Tabela métrica oficial TeeJet, água a 21 °C; norma de classe conforme documento.",
    "fonteId": "F-TEEJET-TTI",
    "fonteDetalhe": {
      "documento": "TeeJet TTI datasheet métrico",
      "url": "https://spray.widen.net/content/sfihcp1pxw/pdf/LI-TJ114M--R3-TTI-A4-hi-res.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "filtroMalha": "50 mesh"
  },
  {
    "id": "teejet-tti11010",
    "fabricante": "TeeJet",
    "modelo": "TTI11010",
    "serie": "TTI",
    "tipo": "lequeInducaoAr",
    "angulo": 110,
    "tamanhoIso": "10",
    "corIsoHex": "#38BDF8",
    "qRef": 3.95,
    "PRef": 3,
    "Pmin": 1,
    "Pmax": 7,
    "inducaoAr": true,
    "alturaBarraMinM": 0.5,
    "alturaBarraMaxM": 0.5,
    "espacamentoRecomendadoM": 0.5,
    "tabelaPressao": [
      {
        "P": 1,
        "classe": "UC",
        "qLMin": 2.28
      },
      {
        "P": 2,
        "classe": "UC",
        "qLMin": 3.23
      },
      {
        "P": 3,
        "classe": "UC",
        "qLMin": 3.95
      },
      {
        "P": 4,
        "classe": "UC",
        "qLMin": 4.56
      },
      {
        "P": 5,
        "classe": "UC",
        "qLMin": 5.1
      },
      {
        "P": 6,
        "classe": "XC",
        "qLMin": 5.59
      },
      {
        "P": 7,
        "classe": "XC",
        "qLMin": 6.03
      }
    ],
    "classes": [
      {
        "P": 1,
        "classe": "UC"
      },
      {
        "P": 2,
        "classe": "UC"
      },
      {
        "P": 3,
        "classe": "UC"
      },
      {
        "P": 4,
        "classe": "UC"
      },
      {
        "P": 5,
        "classe": "UC"
      },
      {
        "P": 6,
        "classe": "XC"
      },
      {
        "P": 7,
        "classe": "XC"
      }
    ],
    "observacoes": "Tabela métrica oficial TeeJet, água a 21 °C; norma de classe conforme documento.",
    "fonteId": "F-TEEJET-TTI",
    "fonteDetalhe": {
      "documento": "TeeJet TTI datasheet métrico",
      "url": "https://spray.widen.net/content/sfihcp1pxw/pdf/LI-TJ114M--R3-TTI-A4-hi-res.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante"
  },
  {
    "id": "teejet-ttj60-11002",
    "fabricante": "TeeJet",
    "modelo": "TTJ60-11002",
    "serie": "TTJ60",
    "tipo": "duploLeque",
    "angulo": 110,
    "tamanhoIso": "02",
    "corIsoHex": "#EAB308",
    "qRef": 0.79,
    "PRef": 3,
    "Pmin": 1.5,
    "Pmax": 6,
    "inducaoAr": false,
    "alturaBarraMinM": 0.5,
    "alturaBarraMaxM": 0.5,
    "espacamentoRecomendadoM": 0.5,
    "tabelaPressao": [
      {
        "P": 1.5,
        "classe": "C",
        "qLMin": 0.56
      },
      {
        "P": 2,
        "classe": "C",
        "qLMin": 0.65
      },
      {
        "P": 3,
        "classe": "M",
        "qLMin": 0.79
      },
      {
        "P": 4,
        "classe": "M",
        "qLMin": 0.91
      },
      {
        "P": 5,
        "classe": "M",
        "qLMin": 1.02
      },
      {
        "P": 6,
        "classe": "M",
        "qLMin": 1.12
      }
    ],
    "classes": [
      {
        "P": 1.5,
        "classe": "C"
      },
      {
        "P": 2,
        "classe": "C"
      },
      {
        "P": 3,
        "classe": "M"
      },
      {
        "P": 4,
        "classe": "M"
      },
      {
        "P": 5,
        "classe": "M"
      },
      {
        "P": 6,
        "classe": "M"
      }
    ],
    "observacoes": "Tabela métrica oficial TeeJet, água a 21 °C; norma de classe conforme documento.",
    "fonteId": "F-TEEJET-TTJ60",
    "fonteDetalhe": {
      "documento": "TeeJet TTJ60 datasheet métrico",
      "url": "https://www.teejet.com/en-ac/-/media/dam/agricultural/usa/technical-documentation/product-data-sheet/ds55220m-(ttj60)_tj.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "filtroMalha": "100 mesh"
  },
  {
    "id": "teejet-ttj60-110025",
    "fabricante": "TeeJet",
    "modelo": "TTJ60-110025",
    "serie": "TTJ60",
    "tipo": "duploLeque",
    "angulo": 110,
    "tamanhoIso": "025",
    "corIsoHex": "#7E22CE",
    "qRef": 0.99,
    "PRef": 3,
    "Pmin": 1.5,
    "Pmax": 6,
    "inducaoAr": false,
    "alturaBarraMinM": 0.5,
    "alturaBarraMaxM": 0.5,
    "espacamentoRecomendadoM": 0.5,
    "tabelaPressao": [
      {
        "P": 1.5,
        "classe": "VC",
        "qLMin": 0.7
      },
      {
        "P": 2,
        "classe": "C",
        "qLMin": 0.81
      },
      {
        "P": 3,
        "classe": "C",
        "qLMin": 0.99
      },
      {
        "P": 4,
        "classe": "M",
        "qLMin": 1.14
      },
      {
        "P": 5,
        "classe": "M",
        "qLMin": 1.28
      },
      {
        "P": 6,
        "classe": "M",
        "qLMin": 1.4
      }
    ],
    "classes": [
      {
        "P": 1.5,
        "classe": "VC"
      },
      {
        "P": 2,
        "classe": "C"
      },
      {
        "P": 3,
        "classe": "C"
      },
      {
        "P": 4,
        "classe": "M"
      },
      {
        "P": 5,
        "classe": "M"
      },
      {
        "P": 6,
        "classe": "M"
      }
    ],
    "observacoes": "Tabela métrica oficial TeeJet, água a 21 °C; norma de classe conforme documento.",
    "fonteId": "F-TEEJET-TTJ60",
    "fonteDetalhe": {
      "documento": "TeeJet TTJ60 datasheet métrico",
      "url": "https://www.teejet.com/en-ac/-/media/dam/agricultural/usa/technical-documentation/product-data-sheet/ds55220m-(ttj60)_tj.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "filtroMalha": "100 mesh"
  },
  {
    "id": "teejet-ttj60-11003",
    "fabricante": "TeeJet",
    "modelo": "TTJ60-11003",
    "serie": "TTJ60",
    "tipo": "duploLeque",
    "angulo": 110,
    "tamanhoIso": "03",
    "corIsoHex": "#2563EB",
    "qRef": 1.18,
    "PRef": 3,
    "Pmin": 1.5,
    "Pmax": 6,
    "inducaoAr": false,
    "alturaBarraMinM": 0.5,
    "alturaBarraMaxM": 0.5,
    "espacamentoRecomendadoM": 0.5,
    "tabelaPressao": [
      {
        "P": 1.5,
        "classe": "VC",
        "qLMin": 0.83
      },
      {
        "P": 2,
        "classe": "C",
        "qLMin": 0.96
      },
      {
        "P": 3,
        "classe": "C",
        "qLMin": 1.18
      },
      {
        "P": 4,
        "classe": "M",
        "qLMin": 1.36
      },
      {
        "P": 5,
        "classe": "M",
        "qLMin": 1.52
      },
      {
        "P": 6,
        "classe": "M",
        "qLMin": 1.67
      }
    ],
    "classes": [
      {
        "P": 1.5,
        "classe": "VC"
      },
      {
        "P": 2,
        "classe": "C"
      },
      {
        "P": 3,
        "classe": "C"
      },
      {
        "P": 4,
        "classe": "M"
      },
      {
        "P": 5,
        "classe": "M"
      },
      {
        "P": 6,
        "classe": "M"
      }
    ],
    "observacoes": "Tabela métrica oficial TeeJet, água a 21 °C; norma de classe conforme documento.",
    "fonteId": "F-TEEJET-TTJ60",
    "fonteDetalhe": {
      "documento": "TeeJet TTJ60 datasheet métrico",
      "url": "https://www.teejet.com/en-ac/-/media/dam/agricultural/usa/technical-documentation/product-data-sheet/ds55220m-(ttj60)_tj.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "filtroMalha": "100 mesh"
  },
  {
    "id": "teejet-ttj60-11004",
    "fabricante": "TeeJet",
    "modelo": "TTJ60-11004",
    "serie": "TTJ60",
    "tipo": "duploLeque",
    "angulo": 110,
    "tamanhoIso": "04",
    "corIsoHex": "#DC2626",
    "qRef": 1.58,
    "PRef": 3,
    "Pmin": 1.5,
    "Pmax": 6,
    "inducaoAr": false,
    "alturaBarraMinM": 0.5,
    "alturaBarraMaxM": 0.5,
    "espacamentoRecomendadoM": 0.5,
    "tabelaPressao": [
      {
        "P": 1.5,
        "classe": "VC",
        "qLMin": 1.12
      },
      {
        "P": 2,
        "classe": "C",
        "qLMin": 1.29
      },
      {
        "P": 3,
        "classe": "C",
        "qLMin": 1.58
      },
      {
        "P": 4,
        "classe": "M",
        "qLMin": 1.82
      },
      {
        "P": 5,
        "classe": "M",
        "qLMin": 2.04
      },
      {
        "P": 6,
        "classe": "M",
        "qLMin": 2.23
      }
    ],
    "classes": [
      {
        "P": 1.5,
        "classe": "VC"
      },
      {
        "P": 2,
        "classe": "C"
      },
      {
        "P": 3,
        "classe": "C"
      },
      {
        "P": 4,
        "classe": "M"
      },
      {
        "P": 5,
        "classe": "M"
      },
      {
        "P": 6,
        "classe": "M"
      }
    ],
    "observacoes": "Tabela métrica oficial TeeJet, água a 21 °C; norma de classe conforme documento.",
    "fonteId": "F-TEEJET-TTJ60",
    "fonteDetalhe": {
      "documento": "TeeJet TTJ60 datasheet métrico",
      "url": "https://www.teejet.com/en-ac/-/media/dam/agricultural/usa/technical-documentation/product-data-sheet/ds55220m-(ttj60)_tj.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "filtroMalha": "50 mesh"
  },
  {
    "id": "teejet-ttj60-11005",
    "fabricante": "TeeJet",
    "modelo": "TTJ60-11005",
    "serie": "TTJ60",
    "tipo": "duploLeque",
    "angulo": 110,
    "tamanhoIso": "05",
    "corIsoHex": "#78350F",
    "qRef": 1.97,
    "PRef": 3,
    "Pmin": 1.5,
    "Pmax": 6,
    "inducaoAr": false,
    "alturaBarraMinM": 0.5,
    "alturaBarraMaxM": 0.5,
    "espacamentoRecomendadoM": 0.5,
    "tabelaPressao": [
      {
        "P": 1.5,
        "classe": "VC",
        "qLMin": 1.39
      },
      {
        "P": 2,
        "classe": "C",
        "qLMin": 1.61
      },
      {
        "P": 3,
        "classe": "C",
        "qLMin": 1.97
      },
      {
        "P": 4,
        "classe": "M",
        "qLMin": 2.27
      },
      {
        "P": 5,
        "classe": "M",
        "qLMin": 2.54
      },
      {
        "P": 6,
        "classe": "M",
        "qLMin": 2.79
      }
    ],
    "classes": [
      {
        "P": 1.5,
        "classe": "VC"
      },
      {
        "P": 2,
        "classe": "C"
      },
      {
        "P": 3,
        "classe": "C"
      },
      {
        "P": 4,
        "classe": "M"
      },
      {
        "P": 5,
        "classe": "M"
      },
      {
        "P": 6,
        "classe": "M"
      }
    ],
    "observacoes": "Tabela métrica oficial TeeJet, água a 21 °C; norma de classe conforme documento.",
    "fonteId": "F-TEEJET-TTJ60",
    "fonteDetalhe": {
      "documento": "TeeJet TTJ60 datasheet métrico",
      "url": "https://www.teejet.com/en-ac/-/media/dam/agricultural/usa/technical-documentation/product-data-sheet/ds55220m-(ttj60)_tj.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "filtroMalha": "50 mesh"
  },
  {
    "id": "teejet-ttj60-11006",
    "fabricante": "TeeJet",
    "modelo": "TTJ60-11006",
    "serie": "TTJ60",
    "tipo": "duploLeque",
    "angulo": 110,
    "tamanhoIso": "06",
    "corIsoHex": "#6B7280",
    "qRef": 2.37,
    "PRef": 3,
    "Pmin": 1.5,
    "Pmax": 6,
    "inducaoAr": false,
    "alturaBarraMinM": 0.5,
    "alturaBarraMaxM": 0.5,
    "espacamentoRecomendadoM": 0.5,
    "tabelaPressao": [
      {
        "P": 1.5,
        "classe": "VC",
        "qLMin": 1.68
      },
      {
        "P": 2,
        "classe": "VC",
        "qLMin": 1.94
      },
      {
        "P": 3,
        "classe": "C",
        "qLMin": 2.37
      },
      {
        "P": 4,
        "classe": "C",
        "qLMin": 2.74
      },
      {
        "P": 5,
        "classe": "M",
        "qLMin": 3.06
      },
      {
        "P": 6,
        "classe": "M",
        "qLMin": 3.35
      }
    ],
    "classes": [
      {
        "P": 1.5,
        "classe": "VC"
      },
      {
        "P": 2,
        "classe": "VC"
      },
      {
        "P": 3,
        "classe": "C"
      },
      {
        "P": 4,
        "classe": "C"
      },
      {
        "P": 5,
        "classe": "M"
      },
      {
        "P": 6,
        "classe": "M"
      }
    ],
    "observacoes": "Tabela métrica oficial TeeJet, água a 21 °C; norma de classe conforme documento.",
    "fonteId": "F-TEEJET-TTJ60",
    "fonteDetalhe": {
      "documento": "TeeJet TTJ60 datasheet métrico",
      "url": "https://www.teejet.com/en-ac/-/media/dam/agricultural/usa/technical-documentation/product-data-sheet/ds55220m-(ttj60)_tj.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "filtroMalha": "50 mesh"
  },
  {
    "id": "teejet-ttj60-11008",
    "fabricante": "TeeJet",
    "modelo": "TTJ60-11008",
    "serie": "TTJ60",
    "tipo": "duploLeque",
    "angulo": 110,
    "tamanhoIso": "08",
    "corIsoHex": "#FFFFFF",
    "qRef": 3.16,
    "PRef": 3,
    "Pmin": 1.5,
    "Pmax": 6,
    "inducaoAr": false,
    "alturaBarraMinM": 0.5,
    "alturaBarraMaxM": 0.5,
    "espacamentoRecomendadoM": 0.5,
    "tabelaPressao": [
      {
        "P": 1.5,
        "classe": "VC",
        "qLMin": 2.23
      },
      {
        "P": 2,
        "classe": "VC",
        "qLMin": 2.58
      },
      {
        "P": 3,
        "classe": "C",
        "qLMin": 3.16
      },
      {
        "P": 4,
        "classe": "C",
        "qLMin": 3.65
      },
      {
        "P": 5,
        "classe": "M",
        "qLMin": 4.08
      },
      {
        "P": 6,
        "classe": "M",
        "qLMin": 4.47
      }
    ],
    "classes": [
      {
        "P": 1.5,
        "classe": "VC"
      },
      {
        "P": 2,
        "classe": "VC"
      },
      {
        "P": 3,
        "classe": "C"
      },
      {
        "P": 4,
        "classe": "C"
      },
      {
        "P": 5,
        "classe": "M"
      },
      {
        "P": 6,
        "classe": "M"
      }
    ],
    "observacoes": "Tabela métrica oficial TeeJet, água a 21 °C; norma de classe conforme documento.",
    "fonteId": "F-TEEJET-TTJ60",
    "fonteDetalhe": {
      "documento": "TeeJet TTJ60 datasheet métrico",
      "url": "https://www.teejet.com/en-ac/-/media/dam/agricultural/usa/technical-documentation/product-data-sheet/ds55220m-(ttj60)_tj.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "filtroMalha": "50 mesh"
  },
  {
    "id": "teejet-ttj60-11010",
    "fabricante": "TeeJet",
    "modelo": "TTJ60-11010",
    "serie": "TTJ60",
    "tipo": "duploLeque",
    "angulo": 110,
    "tamanhoIso": "10",
    "corIsoHex": "#38BDF8",
    "qRef": 3.95,
    "PRef": 3,
    "Pmin": 1.5,
    "Pmax": 6,
    "inducaoAr": false,
    "alturaBarraMinM": 0.5,
    "alturaBarraMaxM": 0.5,
    "espacamentoRecomendadoM": 0.5,
    "tabelaPressao": [
      {
        "P": 1.5,
        "classe": "XC",
        "qLMin": 2.79
      },
      {
        "P": 2,
        "classe": "VC",
        "qLMin": 3.23
      },
      {
        "P": 3,
        "classe": "VC",
        "qLMin": 3.95
      },
      {
        "P": 4,
        "classe": "C",
        "qLMin": 4.56
      },
      {
        "P": 5,
        "classe": "C",
        "qLMin": 5.1
      },
      {
        "P": 6,
        "classe": "C",
        "qLMin": 5.59
      }
    ],
    "classes": [
      {
        "P": 1.5,
        "classe": "XC"
      },
      {
        "P": 2,
        "classe": "VC"
      },
      {
        "P": 3,
        "classe": "VC"
      },
      {
        "P": 4,
        "classe": "C"
      },
      {
        "P": 5,
        "classe": "C"
      },
      {
        "P": 6,
        "classe": "C"
      }
    ],
    "observacoes": "Tabela métrica oficial TeeJet, água a 21 °C; norma de classe conforme documento.",
    "fonteId": "F-TEEJET-TTJ60",
    "fonteDetalhe": {
      "documento": "TeeJet TTJ60 datasheet métrico",
      "url": "https://www.teejet.com/en-ac/-/media/dam/agricultural/usa/technical-documentation/product-data-sheet/ds55220m-(ttj60)_tj.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "filtroMalha": "50 mesh"
  },
  {
    "id": "teejet-tti60-11002",
    "fabricante": "TeeJet",
    "modelo": "TTI60-11002",
    "serie": "TTI60",
    "tipo": "duploLeque",
    "angulo": 110,
    "tamanhoIso": "02",
    "corIsoHex": "#EAB308",
    "qRef": 0.79,
    "PRef": 3,
    "Pmin": 1.5,
    "Pmax": 7,
    "inducaoAr": true,
    "alturaBarraMinM": 0.5,
    "alturaBarraMaxM": 0.5,
    "espacamentoRecomendadoM": 0.5,
    "tabelaPressao": [
      {
        "P": 1.5,
        "classe": "UC",
        "qLMin": 0.56
      },
      {
        "P": 2,
        "classe": "UC",
        "qLMin": 0.65
      },
      {
        "P": 2.5,
        "classe": "XC",
        "qLMin": 0.72
      },
      {
        "P": 3,
        "classe": "XC",
        "qLMin": 0.79
      },
      {
        "P": 4,
        "classe": "VC",
        "qLMin": 0.91
      },
      {
        "P": 5,
        "classe": "VC",
        "qLMin": 1.02
      },
      {
        "P": 6,
        "classe": "VC",
        "qLMin": 1.12
      },
      {
        "P": 7,
        "classe": "C",
        "qLMin": 1.21
      }
    ],
    "classes": [
      {
        "P": 1.5,
        "classe": "UC"
      },
      {
        "P": 2,
        "classe": "UC"
      },
      {
        "P": 2.5,
        "classe": "XC"
      },
      {
        "P": 3,
        "classe": "XC"
      },
      {
        "P": 4,
        "classe": "VC"
      },
      {
        "P": 5,
        "classe": "VC"
      },
      {
        "P": 6,
        "classe": "VC"
      },
      {
        "P": 7,
        "classe": "C"
      }
    ],
    "observacoes": "Tabela métrica oficial TeeJet, água a 21 °C; norma de classe conforme documento.",
    "fonteId": "F-TEEJET-TTI60",
    "fonteDetalhe": {
      "documento": "TeeJet TTI60 datasheet métrico",
      "url": "https://spray.widen.net/content/z6vatimgjr/pdf/ds114460m_TJ.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "filtroMalha": "50 mesh"
  },
  {
    "id": "teejet-tti60-110025",
    "fabricante": "TeeJet",
    "modelo": "TTI60-110025",
    "serie": "TTI60",
    "tipo": "duploLeque",
    "angulo": 110,
    "tamanhoIso": "025",
    "corIsoHex": "#7E22CE",
    "qRef": 0.99,
    "PRef": 3,
    "Pmin": 1.5,
    "Pmax": 7,
    "inducaoAr": true,
    "alturaBarraMinM": 0.5,
    "alturaBarraMaxM": 0.5,
    "espacamentoRecomendadoM": 0.5,
    "tabelaPressao": [
      {
        "P": 1.5,
        "classe": "UC",
        "qLMin": 0.7
      },
      {
        "P": 2,
        "classe": "UC",
        "qLMin": 0.81
      },
      {
        "P": 2.5,
        "classe": "XC",
        "qLMin": 0.9
      },
      {
        "P": 3,
        "classe": "XC",
        "qLMin": 0.99
      },
      {
        "P": 4,
        "classe": "VC",
        "qLMin": 1.14
      },
      {
        "P": 5,
        "classe": "VC",
        "qLMin": 1.28
      },
      {
        "P": 6,
        "classe": "VC",
        "qLMin": 1.4
      },
      {
        "P": 7,
        "classe": "C",
        "qLMin": 1.51
      }
    ],
    "classes": [
      {
        "P": 1.5,
        "classe": "UC"
      },
      {
        "P": 2,
        "classe": "UC"
      },
      {
        "P": 2.5,
        "classe": "XC"
      },
      {
        "P": 3,
        "classe": "XC"
      },
      {
        "P": 4,
        "classe": "VC"
      },
      {
        "P": 5,
        "classe": "VC"
      },
      {
        "P": 6,
        "classe": "VC"
      },
      {
        "P": 7,
        "classe": "C"
      }
    ],
    "observacoes": "Tabela métrica oficial TeeJet, água a 21 °C; norma de classe conforme documento.",
    "fonteId": "F-TEEJET-TTI60",
    "fonteDetalhe": {
      "documento": "TeeJet TTI60 datasheet métrico",
      "url": "https://spray.widen.net/content/z6vatimgjr/pdf/ds114460m_TJ.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "filtroMalha": "50 mesh"
  },
  {
    "id": "teejet-tti60-11003",
    "fabricante": "TeeJet",
    "modelo": "TTI60-11003",
    "serie": "TTI60",
    "tipo": "duploLeque",
    "angulo": 110,
    "tamanhoIso": "03",
    "corIsoHex": "#2563EB",
    "qRef": 1.18,
    "PRef": 3,
    "Pmin": 1.5,
    "Pmax": 7,
    "inducaoAr": true,
    "alturaBarraMinM": 0.5,
    "alturaBarraMaxM": 0.5,
    "espacamentoRecomendadoM": 0.5,
    "tabelaPressao": [
      {
        "P": 1.5,
        "classe": "UC",
        "qLMin": 0.83
      },
      {
        "P": 2,
        "classe": "UC",
        "qLMin": 0.96
      },
      {
        "P": 2.5,
        "classe": "UC",
        "qLMin": 1.08
      },
      {
        "P": 3,
        "classe": "UC",
        "qLMin": 1.18
      },
      {
        "P": 4,
        "classe": "XC",
        "qLMin": 1.36
      },
      {
        "P": 5,
        "classe": "XC",
        "qLMin": 1.52
      },
      {
        "P": 6,
        "classe": "VC",
        "qLMin": 1.67
      },
      {
        "P": 7,
        "classe": "VC",
        "qLMin": 1.8
      }
    ],
    "classes": [
      {
        "P": 1.5,
        "classe": "UC"
      },
      {
        "P": 2,
        "classe": "UC"
      },
      {
        "P": 2.5,
        "classe": "UC"
      },
      {
        "P": 3,
        "classe": "UC"
      },
      {
        "P": 4,
        "classe": "XC"
      },
      {
        "P": 5,
        "classe": "XC"
      },
      {
        "P": 6,
        "classe": "VC"
      },
      {
        "P": 7,
        "classe": "VC"
      }
    ],
    "observacoes": "Tabela métrica oficial TeeJet, água a 21 °C; norma de classe conforme documento.",
    "fonteId": "F-TEEJET-TTI60",
    "fonteDetalhe": {
      "documento": "TeeJet TTI60 datasheet métrico",
      "url": "https://spray.widen.net/content/z6vatimgjr/pdf/ds114460m_TJ.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "filtroMalha": "50 mesh"
  },
  {
    "id": "teejet-tti60-11004",
    "fabricante": "TeeJet",
    "modelo": "TTI60-11004",
    "serie": "TTI60",
    "tipo": "duploLeque",
    "angulo": 110,
    "tamanhoIso": "04",
    "corIsoHex": "#DC2626",
    "qRef": 1.58,
    "PRef": 3,
    "Pmin": 1.5,
    "Pmax": 7,
    "inducaoAr": true,
    "alturaBarraMinM": 0.5,
    "alturaBarraMaxM": 0.5,
    "espacamentoRecomendadoM": 0.5,
    "tabelaPressao": [
      {
        "P": 1.5,
        "classe": "UC",
        "qLMin": 1.12
      },
      {
        "P": 2,
        "classe": "UC",
        "qLMin": 1.29
      },
      {
        "P": 2.5,
        "classe": "UC",
        "qLMin": 1.44
      },
      {
        "P": 3,
        "classe": "UC",
        "qLMin": 1.58
      },
      {
        "P": 4,
        "classe": "XC",
        "qLMin": 1.82
      },
      {
        "P": 5,
        "classe": "XC",
        "qLMin": 2.04
      },
      {
        "P": 6,
        "classe": "VC",
        "qLMin": 2.23
      },
      {
        "P": 7,
        "classe": "VC",
        "qLMin": 2.41
      }
    ],
    "classes": [
      {
        "P": 1.5,
        "classe": "UC"
      },
      {
        "P": 2,
        "classe": "UC"
      },
      {
        "P": 2.5,
        "classe": "UC"
      },
      {
        "P": 3,
        "classe": "UC"
      },
      {
        "P": 4,
        "classe": "XC"
      },
      {
        "P": 5,
        "classe": "XC"
      },
      {
        "P": 6,
        "classe": "VC"
      },
      {
        "P": 7,
        "classe": "VC"
      }
    ],
    "observacoes": "Tabela métrica oficial TeeJet, água a 21 °C; norma de classe conforme documento.",
    "fonteId": "F-TEEJET-TTI60",
    "fonteDetalhe": {
      "documento": "TeeJet TTI60 datasheet métrico",
      "url": "https://spray.widen.net/content/z6vatimgjr/pdf/ds114460m_TJ.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "filtroMalha": "50 mesh"
  },
  {
    "id": "teejet-tti60-11005",
    "fabricante": "TeeJet",
    "modelo": "TTI60-11005",
    "serie": "TTI60",
    "tipo": "duploLeque",
    "angulo": 110,
    "tamanhoIso": "05",
    "corIsoHex": "#78350F",
    "qRef": 1.97,
    "PRef": 3,
    "Pmin": 1.5,
    "Pmax": 7,
    "inducaoAr": true,
    "alturaBarraMinM": 0.5,
    "alturaBarraMaxM": 0.5,
    "espacamentoRecomendadoM": 0.5,
    "tabelaPressao": [
      {
        "P": 1.5,
        "classe": "UC",
        "qLMin": 1.39
      },
      {
        "P": 2,
        "classe": "UC",
        "qLMin": 1.61
      },
      {
        "P": 2.5,
        "classe": "UC",
        "qLMin": 1.8
      },
      {
        "P": 3,
        "classe": "UC",
        "qLMin": 1.97
      },
      {
        "P": 4,
        "classe": "XC",
        "qLMin": 2.27
      },
      {
        "P": 5,
        "classe": "XC",
        "qLMin": 2.54
      },
      {
        "P": 6,
        "classe": "VC",
        "qLMin": 2.79
      },
      {
        "P": 7,
        "classe": "VC",
        "qLMin": 3.01
      }
    ],
    "classes": [
      {
        "P": 1.5,
        "classe": "UC"
      },
      {
        "P": 2,
        "classe": "UC"
      },
      {
        "P": 2.5,
        "classe": "UC"
      },
      {
        "P": 3,
        "classe": "UC"
      },
      {
        "P": 4,
        "classe": "XC"
      },
      {
        "P": 5,
        "classe": "XC"
      },
      {
        "P": 6,
        "classe": "VC"
      },
      {
        "P": 7,
        "classe": "VC"
      }
    ],
    "observacoes": "Tabela métrica oficial TeeJet, água a 21 °C; norma de classe conforme documento.",
    "fonteId": "F-TEEJET-TTI60",
    "fonteDetalhe": {
      "documento": "TeeJet TTI60 datasheet métrico",
      "url": "https://spray.widen.net/content/z6vatimgjr/pdf/ds114460m_TJ.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "filtroMalha": "50 mesh"
  },
  {
    "id": "teejet-tti60-11006",
    "fabricante": "TeeJet",
    "modelo": "TTI60-11006",
    "serie": "TTI60",
    "tipo": "duploLeque",
    "angulo": 110,
    "tamanhoIso": "06",
    "corIsoHex": "#6B7280",
    "qRef": 2.37,
    "PRef": 3,
    "Pmin": 1.5,
    "Pmax": 7,
    "inducaoAr": true,
    "alturaBarraMinM": 0.5,
    "alturaBarraMaxM": 0.5,
    "espacamentoRecomendadoM": 0.5,
    "tabelaPressao": [
      {
        "P": 1.5,
        "classe": "UC",
        "qLMin": 1.68
      },
      {
        "P": 2,
        "classe": "UC",
        "qLMin": 1.94
      },
      {
        "P": 2.5,
        "classe": "UC",
        "qLMin": 2.16
      },
      {
        "P": 3,
        "classe": "UC",
        "qLMin": 2.37
      },
      {
        "P": 4,
        "classe": "XC",
        "qLMin": 2.74
      },
      {
        "P": 5,
        "classe": "XC",
        "qLMin": 3.06
      },
      {
        "P": 6,
        "classe": "XC",
        "qLMin": 3.35
      },
      {
        "P": 7,
        "classe": "VC",
        "qLMin": 3.62
      }
    ],
    "classes": [
      {
        "P": 1.5,
        "classe": "UC"
      },
      {
        "P": 2,
        "classe": "UC"
      },
      {
        "P": 2.5,
        "classe": "UC"
      },
      {
        "P": 3,
        "classe": "UC"
      },
      {
        "P": 4,
        "classe": "XC"
      },
      {
        "P": 5,
        "classe": "XC"
      },
      {
        "P": 6,
        "classe": "XC"
      },
      {
        "P": 7,
        "classe": "VC"
      }
    ],
    "observacoes": "Tabela métrica oficial TeeJet, água a 21 °C; norma de classe conforme documento.",
    "fonteId": "F-TEEJET-TTI60",
    "fonteDetalhe": {
      "documento": "TeeJet TTI60 datasheet métrico",
      "url": "https://spray.widen.net/content/z6vatimgjr/pdf/ds114460m_TJ.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "filtroMalha": "50 mesh"
  },
  {
    "id": "teejet-tti60-11008",
    "fabricante": "TeeJet",
    "modelo": "TTI60-11008",
    "serie": "TTI60",
    "tipo": "duploLeque",
    "angulo": 110,
    "tamanhoIso": "08",
    "corIsoHex": "#FFFFFF",
    "qRef": 3.16,
    "PRef": 3,
    "Pmin": 1.5,
    "Pmax": 7,
    "inducaoAr": true,
    "alturaBarraMinM": 0.5,
    "alturaBarraMaxM": 0.5,
    "espacamentoRecomendadoM": 0.5,
    "tabelaPressao": [
      {
        "P": 1.5,
        "classe": "UC",
        "qLMin": 2.23
      },
      {
        "P": 2,
        "classe": "UC",
        "qLMin": 2.58
      },
      {
        "P": 2.5,
        "classe": "UC",
        "qLMin": 2.88
      },
      {
        "P": 3,
        "classe": "UC",
        "qLMin": 3.16
      },
      {
        "P": 4,
        "classe": "UC",
        "qLMin": 3.65
      },
      {
        "P": 5,
        "classe": "UC",
        "qLMin": 4.08
      },
      {
        "P": 6,
        "classe": "XC",
        "qLMin": 4.47
      },
      {
        "P": 7,
        "classe": "XC",
        "qLMin": 4.83
      }
    ],
    "classes": [
      {
        "P": 1.5,
        "classe": "UC"
      },
      {
        "P": 2,
        "classe": "UC"
      },
      {
        "P": 2.5,
        "classe": "UC"
      },
      {
        "P": 3,
        "classe": "UC"
      },
      {
        "P": 4,
        "classe": "UC"
      },
      {
        "P": 5,
        "classe": "UC"
      },
      {
        "P": 6,
        "classe": "XC"
      },
      {
        "P": 7,
        "classe": "XC"
      }
    ],
    "observacoes": "Tabela métrica oficial TeeJet, água a 21 °C; norma de classe conforme documento.",
    "fonteId": "F-TEEJET-TTI60",
    "fonteDetalhe": {
      "documento": "TeeJet TTI60 datasheet métrico",
      "url": "https://spray.widen.net/content/z6vatimgjr/pdf/ds114460m_TJ.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "filtroMalha": "50 mesh"
  },
  {
    "id": "teejet-aittj60-11002",
    "fabricante": "TeeJet",
    "modelo": "AITTJ60-11002",
    "serie": "AITTJ60",
    "tipo": "duploLeque",
    "angulo": 110,
    "tamanhoIso": "02",
    "corIsoHex": "#EAB308",
    "qRef": 0.79,
    "PRef": 3,
    "Pmin": 1.5,
    "Pmax": 6,
    "inducaoAr": true,
    "alturaBarraMinM": 0.5,
    "alturaBarraMaxM": 0.5,
    "espacamentoRecomendadoM": 0.5,
    "tabelaPressao": [
      {
        "P": 1.5,
        "classe": "XC",
        "qLMin": 0.56
      },
      {
        "P": 2,
        "classe": "VC",
        "qLMin": 0.65
      },
      {
        "P": 3,
        "classe": "C",
        "qLMin": 0.79
      },
      {
        "P": 4,
        "classe": "C",
        "qLMin": 0.91
      },
      {
        "P": 5,
        "classe": "M",
        "qLMin": 1.02
      },
      {
        "P": 6,
        "classe": "M",
        "qLMin": 1.12
      }
    ],
    "classes": [
      {
        "P": 1.5,
        "classe": "XC"
      },
      {
        "P": 2,
        "classe": "VC"
      },
      {
        "P": 3,
        "classe": "C"
      },
      {
        "P": 4,
        "classe": "C"
      },
      {
        "P": 5,
        "classe": "M"
      },
      {
        "P": 6,
        "classe": "M"
      }
    ],
    "observacoes": "Tabela métrica oficial TeeJet, água a 21 °C; norma de classe conforme documento.",
    "fonteId": "F-TEEJET-AITTJ60",
    "fonteDetalhe": {
      "documento": "TeeJet AITTJ60 datasheet métrico",
      "url": "https://www.teejet.com/en-ac/-/media/dam/agricultural/sales-material/li-tj123-et-r4_twins_hi-res.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "filtroMalha": "100 mesh"
  },
  {
    "id": "teejet-aittj60-110025",
    "fabricante": "TeeJet",
    "modelo": "AITTJ60-110025",
    "serie": "AITTJ60",
    "tipo": "duploLeque",
    "angulo": 110,
    "tamanhoIso": "025",
    "corIsoHex": "#7E22CE",
    "qRef": 0.99,
    "PRef": 3,
    "Pmin": 1.5,
    "Pmax": 6,
    "inducaoAr": true,
    "alturaBarraMinM": 0.5,
    "alturaBarraMaxM": 0.5,
    "espacamentoRecomendadoM": 0.5,
    "tabelaPressao": [
      {
        "P": 1.5,
        "classe": "XC",
        "qLMin": 0.7
      },
      {
        "P": 2,
        "classe": "VC",
        "qLMin": 0.81
      },
      {
        "P": 3,
        "classe": "C",
        "qLMin": 0.99
      },
      {
        "P": 4,
        "classe": "C",
        "qLMin": 1.14
      },
      {
        "P": 5,
        "classe": "M",
        "qLMin": 1.28
      },
      {
        "P": 6,
        "classe": "M",
        "qLMin": 1.4
      }
    ],
    "classes": [
      {
        "P": 1.5,
        "classe": "XC"
      },
      {
        "P": 2,
        "classe": "VC"
      },
      {
        "P": 3,
        "classe": "C"
      },
      {
        "P": 4,
        "classe": "C"
      },
      {
        "P": 5,
        "classe": "M"
      },
      {
        "P": 6,
        "classe": "M"
      }
    ],
    "observacoes": "Tabela métrica oficial TeeJet, água a 21 °C; norma de classe conforme documento.",
    "fonteId": "F-TEEJET-AITTJ60",
    "fonteDetalhe": {
      "documento": "TeeJet AITTJ60 datasheet métrico",
      "url": "https://www.teejet.com/en-ac/-/media/dam/agricultural/sales-material/li-tj123-et-r4_twins_hi-res.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "filtroMalha": "100 mesh"
  },
  {
    "id": "teejet-aittj60-11003",
    "fabricante": "TeeJet",
    "modelo": "AITTJ60-11003",
    "serie": "AITTJ60",
    "tipo": "duploLeque",
    "angulo": 110,
    "tamanhoIso": "03",
    "corIsoHex": "#2563EB",
    "qRef": 1.18,
    "PRef": 3,
    "Pmin": 1.5,
    "Pmax": 6,
    "inducaoAr": true,
    "alturaBarraMinM": 0.5,
    "alturaBarraMaxM": 0.5,
    "espacamentoRecomendadoM": 0.5,
    "tabelaPressao": [
      {
        "P": 1.5,
        "classe": "UC",
        "qLMin": 0.83
      },
      {
        "P": 2,
        "classe": "XC",
        "qLMin": 0.96
      },
      {
        "P": 3,
        "classe": "VC",
        "qLMin": 1.18
      },
      {
        "P": 4,
        "classe": "C",
        "qLMin": 1.36
      },
      {
        "P": 5,
        "classe": "C",
        "qLMin": 1.52
      },
      {
        "P": 6,
        "classe": "M",
        "qLMin": 1.67
      }
    ],
    "classes": [
      {
        "P": 1.5,
        "classe": "UC"
      },
      {
        "P": 2,
        "classe": "XC"
      },
      {
        "P": 3,
        "classe": "VC"
      },
      {
        "P": 4,
        "classe": "C"
      },
      {
        "P": 5,
        "classe": "C"
      },
      {
        "P": 6,
        "classe": "M"
      }
    ],
    "observacoes": "Tabela métrica oficial TeeJet, água a 21 °C; norma de classe conforme documento.",
    "fonteId": "F-TEEJET-AITTJ60",
    "fonteDetalhe": {
      "documento": "TeeJet AITTJ60 datasheet métrico",
      "url": "https://www.teejet.com/en-ac/-/media/dam/agricultural/sales-material/li-tj123-et-r4_twins_hi-res.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "filtroMalha": "100 mesh"
  },
  {
    "id": "teejet-aittj60-11004",
    "fabricante": "TeeJet",
    "modelo": "AITTJ60-11004",
    "serie": "AITTJ60",
    "tipo": "duploLeque",
    "angulo": 110,
    "tamanhoIso": "04",
    "corIsoHex": "#DC2626",
    "qRef": 1.58,
    "PRef": 3,
    "Pmin": 1.5,
    "Pmax": 6,
    "inducaoAr": true,
    "alturaBarraMinM": 0.5,
    "alturaBarraMaxM": 0.5,
    "espacamentoRecomendadoM": 0.5,
    "tabelaPressao": [
      {
        "P": 1.5,
        "classe": "UC",
        "qLMin": 1.12
      },
      {
        "P": 2,
        "classe": "XC",
        "qLMin": 1.29
      },
      {
        "P": 3,
        "classe": "VC",
        "qLMin": 1.58
      },
      {
        "P": 4,
        "classe": "C",
        "qLMin": 1.82
      },
      {
        "P": 5,
        "classe": "C",
        "qLMin": 2.04
      },
      {
        "P": 6,
        "classe": "M",
        "qLMin": 2.23
      }
    ],
    "classes": [
      {
        "P": 1.5,
        "classe": "UC"
      },
      {
        "P": 2,
        "classe": "XC"
      },
      {
        "P": 3,
        "classe": "VC"
      },
      {
        "P": 4,
        "classe": "C"
      },
      {
        "P": 5,
        "classe": "C"
      },
      {
        "P": 6,
        "classe": "M"
      }
    ],
    "observacoes": "Tabela métrica oficial TeeJet, água a 21 °C; norma de classe conforme documento.",
    "fonteId": "F-TEEJET-AITTJ60",
    "fonteDetalhe": {
      "documento": "TeeJet AITTJ60 datasheet métrico",
      "url": "https://www.teejet.com/en-ac/-/media/dam/agricultural/sales-material/li-tj123-et-r4_twins_hi-res.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "filtroMalha": "50 mesh"
  },
  {
    "id": "teejet-aittj60-11005",
    "fabricante": "TeeJet",
    "modelo": "AITTJ60-11005",
    "serie": "AITTJ60",
    "tipo": "duploLeque",
    "angulo": 110,
    "tamanhoIso": "05",
    "corIsoHex": "#78350F",
    "qRef": 1.97,
    "PRef": 3,
    "Pmin": 1.5,
    "Pmax": 6,
    "inducaoAr": true,
    "alturaBarraMinM": 0.5,
    "alturaBarraMaxM": 0.5,
    "espacamentoRecomendadoM": 0.5,
    "tabelaPressao": [
      {
        "P": 1.5,
        "classe": "UC",
        "qLMin": 1.39
      },
      {
        "P": 2,
        "classe": "XC",
        "qLMin": 1.61
      },
      {
        "P": 3,
        "classe": "VC",
        "qLMin": 1.97
      },
      {
        "P": 4,
        "classe": "VC",
        "qLMin": 2.27
      },
      {
        "P": 5,
        "classe": "C",
        "qLMin": 2.54
      },
      {
        "P": 6,
        "classe": "M",
        "qLMin": 2.79
      }
    ],
    "classes": [
      {
        "P": 1.5,
        "classe": "UC"
      },
      {
        "P": 2,
        "classe": "XC"
      },
      {
        "P": 3,
        "classe": "VC"
      },
      {
        "P": 4,
        "classe": "VC"
      },
      {
        "P": 5,
        "classe": "C"
      },
      {
        "P": 6,
        "classe": "M"
      }
    ],
    "observacoes": "Tabela métrica oficial TeeJet, água a 21 °C; norma de classe conforme documento.",
    "fonteId": "F-TEEJET-AITTJ60",
    "fonteDetalhe": {
      "documento": "TeeJet AITTJ60 datasheet métrico",
      "url": "https://www.teejet.com/en-ac/-/media/dam/agricultural/sales-material/li-tj123-et-r4_twins_hi-res.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "filtroMalha": "50 mesh"
  },
  {
    "id": "teejet-aittj60-11006",
    "fabricante": "TeeJet",
    "modelo": "AITTJ60-11006",
    "serie": "AITTJ60",
    "tipo": "duploLeque",
    "angulo": 110,
    "tamanhoIso": "06",
    "corIsoHex": "#6B7280",
    "qRef": 2.37,
    "PRef": 3,
    "Pmin": 1.5,
    "Pmax": 6,
    "inducaoAr": true,
    "alturaBarraMinM": 0.5,
    "alturaBarraMaxM": 0.5,
    "espacamentoRecomendadoM": 0.5,
    "tabelaPressao": [
      {
        "P": 1.5,
        "classe": "UC",
        "qLMin": 1.68
      },
      {
        "P": 2,
        "classe": "XC",
        "qLMin": 1.94
      },
      {
        "P": 3,
        "classe": "VC",
        "qLMin": 2.37
      },
      {
        "P": 4,
        "classe": "C",
        "qLMin": 2.74
      },
      {
        "P": 5,
        "classe": "C",
        "qLMin": 3.06
      },
      {
        "P": 6,
        "classe": "M",
        "qLMin": 3.35
      }
    ],
    "classes": [
      {
        "P": 1.5,
        "classe": "UC"
      },
      {
        "P": 2,
        "classe": "XC"
      },
      {
        "P": 3,
        "classe": "VC"
      },
      {
        "P": 4,
        "classe": "C"
      },
      {
        "P": 5,
        "classe": "C"
      },
      {
        "P": 6,
        "classe": "M"
      }
    ],
    "observacoes": "Tabela métrica oficial TeeJet, água a 21 °C; norma de classe conforme documento.",
    "fonteId": "F-TEEJET-AITTJ60",
    "fonteDetalhe": {
      "documento": "TeeJet AITTJ60 datasheet métrico",
      "url": "https://www.teejet.com/en-ac/-/media/dam/agricultural/sales-material/li-tj123-et-r4_twins_hi-res.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "filtroMalha": "50 mesh"
  },
  {
    "id": "teejet-aittj60-11008",
    "fabricante": "TeeJet",
    "modelo": "AITTJ60-11008",
    "serie": "AITTJ60",
    "tipo": "duploLeque",
    "angulo": 110,
    "tamanhoIso": "08",
    "corIsoHex": "#FFFFFF",
    "qRef": 3.16,
    "PRef": 3,
    "Pmin": 1.5,
    "Pmax": 6,
    "inducaoAr": true,
    "alturaBarraMinM": 0.5,
    "alturaBarraMaxM": 0.5,
    "espacamentoRecomendadoM": 0.5,
    "tabelaPressao": [
      {
        "P": 1.5,
        "classe": "UC",
        "qLMin": 2.23
      },
      {
        "P": 2,
        "classe": "UC",
        "qLMin": 2.58
      },
      {
        "P": 3,
        "classe": "XC",
        "qLMin": 3.16
      },
      {
        "P": 4,
        "classe": "XC",
        "qLMin": 3.65
      },
      {
        "P": 5,
        "classe": "VC",
        "qLMin": 4.08
      },
      {
        "P": 6,
        "classe": "VC",
        "qLMin": 4.47
      }
    ],
    "classes": [
      {
        "P": 1.5,
        "classe": "UC"
      },
      {
        "P": 2,
        "classe": "UC"
      },
      {
        "P": 3,
        "classe": "XC"
      },
      {
        "P": 4,
        "classe": "XC"
      },
      {
        "P": 5,
        "classe": "VC"
      },
      {
        "P": 6,
        "classe": "VC"
      }
    ],
    "observacoes": "Tabela métrica oficial TeeJet, água a 21 °C; norma de classe conforme documento.",
    "fonteId": "F-TEEJET-AITTJ60",
    "fonteDetalhe": {
      "documento": "TeeJet AITTJ60 datasheet métrico",
      "url": "https://www.teejet.com/en-ac/-/media/dam/agricultural/sales-material/li-tj123-et-r4_twins_hi-res.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "filtroMalha": "50 mesh"
  },
  {
    "id": "teejet-aittj60-11010",
    "fabricante": "TeeJet",
    "modelo": "AITTJ60-11010",
    "serie": "AITTJ60",
    "tipo": "duploLeque",
    "angulo": 110,
    "tamanhoIso": "10",
    "corIsoHex": "#38BDF8",
    "qRef": 3.95,
    "PRef": 3,
    "Pmin": 1.5,
    "Pmax": 6,
    "inducaoAr": true,
    "alturaBarraMinM": 0.5,
    "alturaBarraMaxM": 0.5,
    "espacamentoRecomendadoM": 0.5,
    "tabelaPressao": [
      {
        "P": 1.5,
        "classe": "UC",
        "qLMin": 2.79
      },
      {
        "P": 2,
        "classe": "UC",
        "qLMin": 3.23
      },
      {
        "P": 3,
        "classe": "UC",
        "qLMin": 3.95
      },
      {
        "P": 4,
        "classe": "XC",
        "qLMin": 4.56
      },
      {
        "P": 5,
        "classe": "XC",
        "qLMin": 5.1
      },
      {
        "P": 6,
        "classe": "VC",
        "qLMin": 5.59
      }
    ],
    "classes": [
      {
        "P": 1.5,
        "classe": "UC"
      },
      {
        "P": 2,
        "classe": "UC"
      },
      {
        "P": 3,
        "classe": "UC"
      },
      {
        "P": 4,
        "classe": "XC"
      },
      {
        "P": 5,
        "classe": "XC"
      },
      {
        "P": 6,
        "classe": "VC"
      }
    ],
    "observacoes": "Tabela métrica oficial TeeJet, água a 21 °C; norma de classe conforme documento.",
    "fonteId": "F-TEEJET-AITTJ60",
    "fonteDetalhe": {
      "documento": "TeeJet AITTJ60 datasheet métrico",
      "url": "https://www.teejet.com/en-ac/-/media/dam/agricultural/sales-material/li-tj123-et-r4_twins_hi-res.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "filtroMalha": "50 mesh"
  },
  {
    "id": "teejet-aittj60-11015",
    "fabricante": "TeeJet",
    "modelo": "AITTJ60-11015",
    "serie": "AITTJ60",
    "tipo": "duploLeque",
    "angulo": 110,
    "tamanhoIso": "15",
    "corIsoHex": "#65A30D",
    "qRef": 5.92,
    "PRef": 3,
    "Pmin": 1.5,
    "Pmax": 6,
    "inducaoAr": true,
    "alturaBarraMinM": 0.5,
    "alturaBarraMaxM": 0.5,
    "espacamentoRecomendadoM": 0.5,
    "tabelaPressao": [
      {
        "P": 1.5,
        "classe": "UC",
        "qLMin": 4.19
      },
      {
        "P": 2,
        "classe": "UC",
        "qLMin": 4.83
      },
      {
        "P": 3,
        "classe": "UC",
        "qLMin": 5.92
      },
      {
        "P": 4,
        "classe": "XC",
        "qLMin": 6.84
      },
      {
        "P": 5,
        "classe": "XC",
        "qLMin": 7.64
      },
      {
        "P": 6,
        "classe": "VC",
        "qLMin": 8.37
      }
    ],
    "classes": [
      {
        "P": 1.5,
        "classe": "UC"
      },
      {
        "P": 2,
        "classe": "UC"
      },
      {
        "P": 3,
        "classe": "UC"
      },
      {
        "P": 4,
        "classe": "XC"
      },
      {
        "P": 5,
        "classe": "XC"
      },
      {
        "P": 6,
        "classe": "VC"
      }
    ],
    "observacoes": "Tabela métrica oficial TeeJet, água a 21 °C; norma de classe conforme documento.",
    "fonteId": "F-TEEJET-AITTJ60",
    "fonteDetalhe": {
      "documento": "TeeJet AITTJ60 datasheet métrico",
      "url": "https://www.teejet.com/en-ac/-/media/dam/agricultural/sales-material/li-tj123-et-r4_twins_hi-res.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante",
    "filtroMalha": "50 mesh"
  },
  {
    "id": "teejet-xr11001",
    "fabricante": "TeeJet",
    "modelo": "XR11001",
    "serie": "XR",
    "tipo": "lequeAmpliada",
    "angulo": 110,
    "tamanhoIso": "01",
    "corIsoHex": "#F97316",
    "qRef": 0.39,
    "PRef": 3,
    "Pmin": 1,
    "Pmax": 4,
    "inducaoAr": false,
    "alturaBarraMinM": 0.5,
    "alturaBarraMaxM": 0.5,
    "espacamentoRecomendadoM": 0.5,
    "filtroMalha": "100 mesh",
    "tabelaPressao": [
      {
        "P": 1,
        "qLMin": 0.23,
        "dv01Um": 112,
        "dv05Um": 238,
        "dv09Um": 398
      },
      {
        "P": 1.5,
        "qLMin": 0.28,
        "dv01Um": 101,
        "dv05Um": 208,
        "dv09Um": 356
      },
      {
        "P": 2,
        "qLMin": 0.32,
        "dv01Um": 93,
        "dv05Um": 190,
        "dv09Um": 331
      },
      {
        "P": 2.5,
        "qLMin": 0.36,
        "dv01Um": 88,
        "dv05Um": 179,
        "dv09Um": 315
      },
      {
        "P": 3,
        "qLMin": 0.39,
        "dv01Um": 83,
        "dv05Um": 170,
        "dv09Um": 303
      },
      {
        "P": 4,
        "qLMin": 0.45,
        "dv01Um": 79,
        "dv05Um": 164,
        "dv09Um": 295
      }
    ],
    "observacoes": "Vazão e Dv oficiais; classe métrica completa não localizada, não inventada.",
    "fonteId": "F-TEEJET-XR",
    "fonteDetalhe": {
      "documento": "TeeJet 36744M + 37043-1M",
      "url": "https://www.teejet.com/en-in/-/media/dam/agricultural/usa/technical-documentation/product-data-sheet/37043-1m_tj.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante"
  },
  {
    "id": "teejet-xr110015",
    "fabricante": "TeeJet",
    "modelo": "XR110015",
    "serie": "XR",
    "tipo": "lequeAmpliada",
    "angulo": 110,
    "tamanhoIso": "015",
    "corIsoHex": "#2E7D32",
    "qRef": 0.59,
    "PRef": 3,
    "Pmin": 1,
    "Pmax": 4,
    "inducaoAr": false,
    "alturaBarraMinM": 0.5,
    "alturaBarraMaxM": 0.5,
    "espacamentoRecomendadoM": 0.5,
    "filtroMalha": "100 mesh",
    "tabelaPressao": [
      {
        "P": 1,
        "qLMin": 0.34,
        "dv01Um": 126,
        "dv05Um": 265,
        "dv09Um": 427
      },
      {
        "P": 1.5,
        "qLMin": 0.42,
        "dv01Um": 116,
        "dv05Um": 236,
        "dv09Um": 390
      },
      {
        "P": 2,
        "qLMin": 0.48,
        "dv01Um": 107,
        "dv05Um": 219,
        "dv09Um": 365
      },
      {
        "P": 2.5,
        "qLMin": 0.54,
        "dv01Um": 99,
        "dv05Um": 207,
        "dv09Um": 348
      },
      {
        "P": 3,
        "qLMin": 0.59,
        "dv01Um": 94,
        "dv05Um": 198,
        "dv09Um": 334
      },
      {
        "P": 4,
        "qLMin": 0.68,
        "dv01Um": 89,
        "dv05Um": 191,
        "dv09Um": 322
      }
    ],
    "observacoes": "Vazão e Dv oficiais; classe métrica completa não localizada, não inventada.",
    "fonteId": "F-TEEJET-XR",
    "fonteDetalhe": {
      "documento": "TeeJet 36744M + 37043-1M",
      "url": "https://www.teejet.com/en-in/-/media/dam/agricultural/usa/technical-documentation/product-data-sheet/37043-1m_tj.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante"
  },
  {
    "id": "teejet-xr11002",
    "fabricante": "TeeJet",
    "modelo": "XR11002",
    "serie": "XR",
    "tipo": "lequeAmpliada",
    "angulo": 110,
    "tamanhoIso": "02",
    "corIsoHex": "#EAB308",
    "qRef": 0.79,
    "PRef": 3,
    "Pmin": 1,
    "Pmax": 4,
    "inducaoAr": false,
    "alturaBarraMinM": 0.5,
    "alturaBarraMaxM": 0.5,
    "espacamentoRecomendadoM": 0.5,
    "filtroMalha": "50 mesh",
    "tabelaPressao": [
      {
        "P": 1,
        "qLMin": 0.46,
        "dv01Um": 137,
        "dv05Um": 297,
        "dv09Um": 460
      },
      {
        "P": 1.5,
        "qLMin": 0.56,
        "dv01Um": 128,
        "dv05Um": 263,
        "dv09Um": 419
      },
      {
        "P": 2,
        "qLMin": 0.65,
        "dv01Um": 121,
        "dv05Um": 243,
        "dv09Um": 393
      },
      {
        "P": 2.5,
        "qLMin": 0.72,
        "dv01Um": 114,
        "dv05Um": 229,
        "dv09Um": 374
      },
      {
        "P": 3,
        "qLMin": 0.79,
        "dv01Um": 108,
        "dv05Um": 219,
        "dv09Um": 359
      },
      {
        "P": 4,
        "qLMin": 0.91,
        "dv01Um": 102,
        "dv05Um": 212,
        "dv09Um": 347
      }
    ],
    "observacoes": "Vazão e Dv oficiais; classe métrica completa não localizada, não inventada.",
    "fonteId": "F-TEEJET-XR",
    "fonteDetalhe": {
      "documento": "TeeJet 36744M + 37043-1M",
      "url": "https://www.teejet.com/en-in/-/media/dam/agricultural/usa/technical-documentation/product-data-sheet/37043-1m_tj.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante"
  },
  {
    "id": "teejet-xr110025",
    "fabricante": "TeeJet",
    "modelo": "XR110025",
    "serie": "XR",
    "tipo": "lequeAmpliada",
    "angulo": 110,
    "tamanhoIso": "025",
    "corIsoHex": "#7E22CE",
    "qRef": 0.99,
    "PRef": 3,
    "Pmin": 1,
    "Pmax": 4,
    "inducaoAr": false,
    "alturaBarraMinM": 0.5,
    "alturaBarraMaxM": 0.5,
    "espacamentoRecomendadoM": 0.5,
    "filtroMalha": "50 mesh",
    "tabelaPressao": [
      {
        "P": 1,
        "qLMin": 0.57
      },
      {
        "P": 1.5,
        "qLMin": 0.7
      },
      {
        "P": 2,
        "qLMin": 0.81
      },
      {
        "P": 2.5,
        "qLMin": 0.9
      },
      {
        "P": 3,
        "qLMin": 0.99
      },
      {
        "P": 4,
        "qLMin": 1.14
      }
    ],
    "observacoes": "Vazão e Dv oficiais; classe métrica completa não localizada, não inventada.",
    "fonteId": "F-TEEJET-XR",
    "fonteDetalhe": {
      "documento": "TeeJet 36744M + 37043-1M",
      "url": "https://www.teejet.com/en-in/-/media/dam/agricultural/usa/technical-documentation/product-data-sheet/37043-1m_tj.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante"
  },
  {
    "id": "teejet-xr11003",
    "fabricante": "TeeJet",
    "modelo": "XR11003",
    "serie": "XR",
    "tipo": "lequeAmpliada",
    "angulo": 110,
    "tamanhoIso": "03",
    "corIsoHex": "#2563EB",
    "qRef": 1.18,
    "PRef": 3,
    "Pmin": 1,
    "Pmax": 4,
    "inducaoAr": false,
    "alturaBarraMinM": 0.5,
    "alturaBarraMaxM": 0.5,
    "espacamentoRecomendadoM": 0.5,
    "filtroMalha": "50 mesh",
    "tabelaPressao": [
      {
        "P": 1,
        "qLMin": 0.68,
        "dv01Um": 154,
        "dv05Um": 329,
        "dv09Um": 485
      },
      {
        "P": 1.5,
        "qLMin": 0.83,
        "dv01Um": 143,
        "dv05Um": 290,
        "dv09Um": 448
      },
      {
        "P": 2,
        "qLMin": 0.96,
        "dv01Um": 135,
        "dv05Um": 267,
        "dv09Um": 424
      },
      {
        "P": 2.5,
        "qLMin": 1.08,
        "dv01Um": 128,
        "dv05Um": 252,
        "dv09Um": 406
      },
      {
        "P": 3,
        "qLMin": 1.18,
        "dv01Um": 122,
        "dv05Um": 241,
        "dv09Um": 391
      },
      {
        "P": 4,
        "qLMin": 1.36,
        "dv01Um": 116,
        "dv05Um": 232,
        "dv09Um": 380
      }
    ],
    "observacoes": "Vazão e Dv oficiais; classe métrica completa não localizada, não inventada.",
    "fonteId": "F-TEEJET-XR",
    "fonteDetalhe": {
      "documento": "TeeJet 36744M + 37043-1M",
      "url": "https://www.teejet.com/en-in/-/media/dam/agricultural/usa/technical-documentation/product-data-sheet/37043-1m_tj.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante"
  },
  {
    "id": "teejet-xr11004",
    "fabricante": "TeeJet",
    "modelo": "XR11004",
    "serie": "XR",
    "tipo": "lequeAmpliada",
    "angulo": 110,
    "tamanhoIso": "04",
    "corIsoHex": "#DC2626",
    "qRef": 1.58,
    "PRef": 3,
    "Pmin": 1,
    "Pmax": 4,
    "inducaoAr": false,
    "alturaBarraMinM": 0.5,
    "alturaBarraMaxM": 0.5,
    "espacamentoRecomendadoM": 0.5,
    "filtroMalha": "50 mesh",
    "tabelaPressao": [
      {
        "P": 1,
        "qLMin": 0.91,
        "dv01Um": 165,
        "dv05Um": 358,
        "dv09Um": 543
      },
      {
        "P": 1.5,
        "qLMin": 1.12,
        "dv01Um": 156,
        "dv05Um": 318,
        "dv09Um": 502
      },
      {
        "P": 2,
        "qLMin": 1.29,
        "dv01Um": 148,
        "dv05Um": 295,
        "dv09Um": 473
      },
      {
        "P": 2.5,
        "qLMin": 1.44,
        "dv01Um": 140,
        "dv05Um": 280,
        "dv09Um": 451
      },
      {
        "P": 3,
        "qLMin": 1.58,
        "dv01Um": 134,
        "dv05Um": 268,
        "dv09Um": 432
      },
      {
        "P": 4,
        "qLMin": 1.82,
        "dv01Um": 128,
        "dv05Um": 259,
        "dv09Um": 417
      }
    ],
    "observacoes": "Vazão e Dv oficiais; classe métrica completa não localizada, não inventada.",
    "fonteId": "F-TEEJET-XR",
    "fonteDetalhe": {
      "documento": "TeeJet 36744M + 37043-1M",
      "url": "https://www.teejet.com/en-in/-/media/dam/agricultural/usa/technical-documentation/product-data-sheet/37043-1m_tj.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante"
  },
  {
    "id": "teejet-xr11005",
    "fabricante": "TeeJet",
    "modelo": "XR11005",
    "serie": "XR",
    "tipo": "lequeAmpliada",
    "angulo": 110,
    "tamanhoIso": "05",
    "corIsoHex": "#78350F",
    "qRef": 1.97,
    "PRef": 3,
    "Pmin": 1,
    "Pmax": 4,
    "inducaoAr": false,
    "alturaBarraMinM": 0.5,
    "alturaBarraMaxM": 0.5,
    "espacamentoRecomendadoM": 0.5,
    "filtroMalha": "50 mesh",
    "tabelaPressao": [
      {
        "P": 1,
        "qLMin": 1.14,
        "dv01Um": 175,
        "dv05Um": 381,
        "dv09Um": 597
      },
      {
        "P": 1.5,
        "qLMin": 1.39,
        "dv01Um": 166,
        "dv05Um": 348,
        "dv09Um": 556
      },
      {
        "P": 2,
        "qLMin": 1.61,
        "dv01Um": 157,
        "dv05Um": 328,
        "dv09Um": 526
      },
      {
        "P": 2.5,
        "qLMin": 1.8,
        "dv01Um": 150,
        "dv05Um": 314,
        "dv09Um": 501
      },
      {
        "P": 3,
        "qLMin": 1.97,
        "dv01Um": 144,
        "dv05Um": 303,
        "dv09Um": 480
      },
      {
        "P": 4,
        "qLMin": 2.27,
        "dv01Um": 138,
        "dv05Um": 295,
        "dv09Um": 462
      }
    ],
    "observacoes": "Vazão e Dv oficiais; classe métrica completa não localizada, não inventada.",
    "fonteId": "F-TEEJET-XR",
    "fonteDetalhe": {
      "documento": "TeeJet 36744M + 37043-1M",
      "url": "https://www.teejet.com/en-in/-/media/dam/agricultural/usa/technical-documentation/product-data-sheet/37043-1m_tj.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante"
  },
  {
    "id": "teejet-xr11006",
    "fabricante": "TeeJet",
    "modelo": "XR11006",
    "serie": "XR",
    "tipo": "lequeAmpliada",
    "angulo": 110,
    "tamanhoIso": "06",
    "corIsoHex": "#6B7280",
    "qRef": 2.37,
    "PRef": 3,
    "Pmin": 1,
    "Pmax": 4,
    "inducaoAr": false,
    "alturaBarraMinM": 0.5,
    "alturaBarraMaxM": 0.5,
    "espacamentoRecomendadoM": 0.5,
    "filtroMalha": "50 mesh",
    "tabelaPressao": [
      {
        "P": 1,
        "qLMin": 1.37,
        "dv01Um": 187,
        "dv05Um": 396,
        "dv09Um": 652
      },
      {
        "P": 1.5,
        "qLMin": 1.68,
        "dv01Um": 180,
        "dv05Um": 373,
        "dv09Um": 620
      },
      {
        "P": 2,
        "qLMin": 1.94,
        "dv01Um": 172,
        "dv05Um": 358,
        "dv09Um": 593
      },
      {
        "P": 2.5,
        "qLMin": 2.16,
        "dv01Um": 165,
        "dv05Um": 347,
        "dv09Um": 569
      },
      {
        "P": 3,
        "qLMin": 2.37,
        "dv01Um": 158,
        "dv05Um": 339,
        "dv09Um": 547
      },
      {
        "P": 4,
        "qLMin": 2.74,
        "dv01Um": 152,
        "dv05Um": 332,
        "dv09Um": 527
      }
    ],
    "observacoes": "Vazão e Dv oficiais; classe métrica completa não localizada, não inventada.",
    "fonteId": "F-TEEJET-XR",
    "fonteDetalhe": {
      "documento": "TeeJet 36744M + 37043-1M",
      "url": "https://www.teejet.com/en-in/-/media/dam/agricultural/usa/technical-documentation/product-data-sheet/37043-1m_tj.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante"
  },
  {
    "id": "teejet-xr11008",
    "fabricante": "TeeJet",
    "modelo": "XR11008",
    "serie": "XR",
    "tipo": "lequeAmpliada",
    "angulo": 110,
    "tamanhoIso": "08",
    "corIsoHex": "#FFFFFF",
    "qRef": 3.16,
    "PRef": 3,
    "Pmin": 1,
    "Pmax": 4,
    "inducaoAr": false,
    "alturaBarraMinM": 0.5,
    "alturaBarraMaxM": 0.5,
    "espacamentoRecomendadoM": 0.5,
    "filtroMalha": "50 mesh",
    "tabelaPressao": [
      {
        "P": 1,
        "qLMin": 1.82,
        "dv01Um": 201,
        "dv05Um": 443,
        "dv09Um": 710
      },
      {
        "P": 1.5,
        "qLMin": 2.23,
        "dv01Um": 191,
        "dv05Um": 412,
        "dv09Um": 678
      },
      {
        "P": 2,
        "qLMin": 2.58,
        "dv01Um": 182,
        "dv05Um": 393,
        "dv09Um": 650
      },
      {
        "P": 2.5,
        "qLMin": 2.88,
        "dv01Um": 174,
        "dv05Um": 379,
        "dv09Um": 625
      },
      {
        "P": 3,
        "qLMin": 3.16,
        "dv01Um": 166,
        "dv05Um": 368,
        "dv09Um": 601
      },
      {
        "P": 4,
        "qLMin": 3.65,
        "dv01Um": 159,
        "dv05Um": 360,
        "dv09Um": 579
      }
    ],
    "observacoes": "Vazão e Dv oficiais; classe métrica completa não localizada, não inventada.",
    "fonteId": "F-TEEJET-XR",
    "fonteDetalhe": {
      "documento": "TeeJet 36744M + 37043-1M",
      "url": "https://www.teejet.com/en-in/-/media/dam/agricultural/usa/technical-documentation/product-data-sheet/37043-1m_tj.pdf",
      "dataColeta": "2026-12-20",
      "licenca": "confirmar autorização antes de distribuição pública ampla",
      "conferidoPor": "Margarete",
      "confianca": "alta"
    },
    "catalogoVersao": "2026-12-20",
    "origem": "fabricante"
  }
];
