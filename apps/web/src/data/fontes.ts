export interface FonteTecnica {
  id: string;
  titulo: string;
  instituicao: string;
  ano: string;
  url: string;
  sustenta: string;
}

export interface BibliografiaItem {
  num: number;
  titulo: string;
  url: string;
}

/**
 * Seção 13 da especificação: 26 fontes primárias rastreadas por ID.
 * Nenhuma URL ou título foi alterado ou inventado.
 */
export const FONTES: FonteTecnica[] = [
  {
    id: 'F-ISO10625',
    titulo:
      'ISO 10625:2018 Equipment for crop protection, Sprayer nozzles, Colour coding for identification (3ª ed., amostra oficial)',
    instituicao: 'ISO',
    ano: '2018',
    url: 'https://cdn.standards.iteh.ai/samples/70624/b487a5c250ed47d58af5d6e4daf78a62/ISO-10625-2018.pdf',
    sustenta: 'Seção 4.1 (cores, vazões a 300 kPa, ±5%; referência a ISO 5682-1).',
  },
  {
    id: 'F-S5723',
    titulo: 'ANSI/ASABE S572.3 Spray Nozzle Classification by Droplet Spectra',
    instituicao: 'ASABE',
    ano: 'fev/2020 (R2025)',
    url: 'https://webstore.ansi.org/preview-pages/ASABE/preview_ANSI+ASABE+S572.3+FEB2020.pdf',
    sustenta: 'Seção 4.3 (finalidade e escopo das classes).',
  },
  {
    id: 'F-NDSU',
    titulo:
      'AE1246 Spray Application Technology: Selecting Spray Nozzles with Drift-Reducing Technology',
    instituicao: 'NDSU Extension',
    ano: 'out/2024',
    url: 'https://www.ndsu.edu/agriculture/extension/publications/spray-application-technology-selecting-spray-nozzles-drift-reducing',
    sustenta:
      'Seções 4.2-4.3 (DV aproximados, troca de cores C/VC, pressão mínima de indução de ar).',
  },
  {
    id: 'F-TJ51A',
    titulo: 'Catálogo 51A-PT',
    instituicao: 'TeeJet Technologies',
    ano: '-',
    url: 'https://www.teejet.com/pt-br/-/media/dam/agricultural/brazil/sales-material/catalog/cat51a-pt.pdf',
    sustenta: 'F1-F4.',
  },
  {
    id: 'F-TJINFO',
    titulo: 'Informações Técnicas (tabelas universais; altura de pulverização)',
    instituicao: 'TeeJet',
    ano: '-',
    url: 'https://www.teejet.com/pt-br/-/media/dam/agricultural/brazil/sales-material/catalog/technical_information-pt.pdf',
    sustenta: 'F8, F11, T3.',
  },
  {
    id: 'F-TJ245',
    titulo: 'Spray Tips Pocket Guide',
    instituicao: 'TeeJet',
    ano: '-',
    url: 'https://www.teejet.com/-/media/dam/agricultural/sales-material/li-tj245-en_spray-tips-book-neutral_a5-lo-res.pdf',
    sustenta: 'Seção 4.2 (faixas de pressão).',
  },
  {
    id: 'F-MAGNO',
    titulo: 'Páginas de produto MUG, ST-IA, AD-IA/T',
    instituicao: 'Magnojet',
    ano: '-',
    url: 'https://www.magnojet.com.br/product-page/st-ia',
    sustenta: 'Seção 4.2.',
  },
  {
    id: 'F-DJI',
    titulo: 'Especificações DJI Agras T50 (ficha técnica)',
    instituicao: 'DJI (via ficha de revenda)',
    ano: '-',
    url: 'https://dronespec.dronedesk.io/dji-agras-t50',
    sustenta: 'Seções 4.2 e 7.',
  },
  {
    id: 'F-EMB477',
    titulo: 'Tecnologia de aplicação de pesticidas (Documentos 477)',
    instituicao: 'Embrapa Soja/Unicentro',
    ano: 'out/2025',
    url: 'https://www.infoteca.cnptia.embrapa.br/infoteca/bitstream/doc/1179274/1/DOC-477.pdf',
    sustenta: 'Seção 8 (vento, UR, T), 6.3 (pré 20-30; pós 30-40), volumes típicos.',
  },
  {
    id: 'F-EMB38',
    titulo: 'Comunicado Técnico 38 (densidade de gotas por tipo de pulverização)',
    instituicao: 'Embrapa Meio Ambiente',
    ano: '-',
    url: 'https://www.infoteca.cnptia.embrapa.br/infoteca/bitstream/doc/14239/1/comunicado38.pdf',
    sustenta: 'Seção 6.3.',
  },
  {
    id: 'F-EMB78',
    titulo: 'Tecnologia de Aplicação de Herbicidas (Documentos 78)',
    instituicao: 'Embrapa Cerrados',
    ano: '2002',
    url: 'https://www.infoteca.cnptia.embrapa.br/infoteca/bitstream/doc/568534/1/doc78.pdf',
    sustenta: 'Seção 8 (UR < 50%, vento > 10 km/h).',
  },
  {
    id: 'F-EMBAMEIXA',
    titulo: 'Tecnologia de aplicação de defensivos (Sistema de Produção Ameixa)',
    instituicao: 'Embrapa',
    ano: '-',
    url: 'https://sistemasdeproducao.cnptia.embrapa.br/FontesHTML/Ameixa/AmeixaEuropeia/tecnologia.htm',
    sustenta: 'F6, R5, temperatura mínima.',
  },
  {
    id: 'F-EMB474',
    titulo: 'Uso de drones agrícolas no Brasil: da pesquisa à prática (Documentos 474)',
    instituicao: 'Embrapa Soja',
    ano: '2025',
    url: 'https://www.infoteca.cnptia.embrapa.br/infoteca/bitstream/doc/1175882/1/Doc-474.pdf',
    sustenta: 'Seção 7 (faixa, altura, CV).',
  },
  {
    id: 'F-IDR',
    titulo: 'Inspeção e adequação de pulverizadores de barra no Paraná',
    instituicao: 'IDR-Paraná',
    ano: '2021',
    url: 'https://www.idrparana.pr.gov.br/system/files/publico/pesquisa/publicacoes/it/003/IT03%20-Inspecao-de-Pulverizadores-Livro.pdf',
    sustenta: 'R5 (8 pontas; ±10%).',
  },
  {
    id: 'F-ESALQ',
    titulo: 'Manual de Tecnologia de Aplicação de Produtos Fitossanitários',
    instituicao: 'ESALQ/USP (LPV)',
    ano: '-',
    url: 'http://www.lpv.esalq.usp.br/sites/default/files/Leitura%20-%20Manual%20Tecnologia%20de%20Aplicacao.pdf',
    sustenta: 'R4, R5.',
  },
  {
    id: 'F-SYNG',
    titulo: 'Water-sensitive paper (densidades por classe; limites)',
    instituicao: 'Syngenta (citado em USDA-ARS Zhu et al. 2011)',
    ano: '2011',
    url: 'https://www.ars.usda.gov/ARSUserFiles/50820500/Publications/Zhu_2010_DepositScan.pdf',
    sustenta: 'Seção 6.3.',
  },
  {
    id: 'F-SYNGCA',
    titulo: 'Comparing three brands of water sensitive paper',
    instituicao: 'Syngenta Canadá',
    ano: '-',
    url: 'https://www.syngenta.ca/agronomy/water-sensitive-paper',
    sustenta: 'Seção 6.2 (20% sobreposição; 50% saturação; ~30 µm).',
  },
  {
    id: 'F-ISO16122',
    titulo: 'ISO 16122-2 (inspeção de pulverizadores de barra; CV ≤ 10%), via Applied Sciences 12(2):889',
    instituicao: 'MDPI',
    ano: '2022',
    url: 'https://www.mdpi.com/2076-3417/12/2/889',
    sustenta: 'Seção 6.4.',
  },
  {
    id: 'F-AGROSCOPE',
    titulo: 'Plant protection treatments in Switzerland using UAVs',
    instituicao: 'Pest Management Science (Anken et al.)',
    ano: '2025',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12159360/',
    sustenta: 'Seções 6.4 e 7.',
  },
  {
    id: 'F-GRDC',
    titulo: 'Weather essentials for pesticide application',
    instituicao: 'GRDC',
    ano: 'set/2022',
    url: 'https://grdc.com.au/__data/assets/pdf_file/0033/579525/GRDC_WeatherEssen2205_Grower_Final.pdf',
    sustenta: 'Seção 8 (Delta T, inversão, vento).',
  },
  {
    id: 'F-FAO56',
    titulo: 'Crop evapotranspiration: guidelines for computing crop water requirements (FAO Irrigation and Drainage Paper 56)',
    instituicao: 'FAO',
    ano: '1998',
    url: 'https://www.fao.org/4/x0490e/x0490e00.htm',
    sustenta: 'Psicrometria do Delta T: pressão atmosférica por altitude, pressão de vapor de saturação e constante psicrométrica.',
  },
  {
    id: 'F-MAPA298',
    titulo: 'Portaria MAPA nº 298, de 22/09/2021',
    instituicao: 'MAPA',
    ano: '2021',
    url: 'https://www.gov.br/agricultura/pt-br/assuntos/insumos-agropecuarios/aviacao-agricola/legislacao/portaria-mapa-298-de-22-09-2021.pdf',
    sustenta: 'Seção 7 (arts. 9º, 10, 11, 19).',
  },
  {
    id: 'F-MAPA2025',
    titulo: 'Mercado de drones agrícolas dispara após regulamentação do Mapa',
    instituicao: 'MAPA',
    ano: '2025',
    url: 'https://www.gov.br/agricultura/pt-br/assuntos/noticias/2025/mercado-de-drones-agricolas-dispara-apos-regulamentacao-do-mapa',
    sustenta: 'Aviso de revisão normativa.',
  },
  {
    id: 'F-SDA1187',
    titulo: 'Consulta pública Portaria SDA nº 1.187 (nova portaria aeroagrícola)',
    instituicao: 'Sindag/Aeroin',
    ano: '2024',
    url: 'https://aeroin.net/sindag-avalia-propostas-para-novas-regulamentacoes-da-anac-e-mapa-no-setor-de-aviacao-agricola/',
    sustenta: 'Aviso de revisão.',
  },
  {
    id: 'F-RBACE94',
    titulo: 'RBAC-E nº 94',
    instituicao: 'ANAC',
    ano: '2017 (emendas)',
    url: 'https://www.gov.br/defesa/pt-br/arquivos/ajuste-01/cartografia/divcar/2020/05-rbac-e-94_anac_rpa-vant_02_05_2017.pdf',
    sustenta: 'Seção 7 (400 pés AGL; DECEA).',
  },
  {
    id: 'F-SINDAG',
    titulo: 'Aeroagrícola remotamente pilotada (RBAC-E 94, Portaria 298, ICA 100-40)',
    instituicao: 'Sindag',
    ano: '-',
    url: 'https://sindag.org.br/aeroagricola-remotamente-pilotada-drones/',
    sustenta: 'Seção 7 (Classe 3 aeroagrícola).',
  },
];

export const FONTES_MAP: Record<string, FonteTecnica> = Object.fromEntries(
  FONTES.map((f) => [f.id, f])
);

export function getFonteById(id: string): FonteTecnica | undefined {
  return FONTES_MAP[id];
}

/**
 * Referências numeradas (1 a 58) da seção ## Sources da especificação.
 */
export const BIBLIOGRAFIA_COMPLETA: BibliografiaItem[] = [
  { num: 1, titulo: 'TEEJET® TECHNOLOGIES TEEJET.COM 179 TECHNICAL INFORMATION', url: 'https://www.teejet.com/en/-/media/dam/agricultural/usa/sales-material/catalog/cat52-m_14-technical_information.pdf' },
  { num: 2, titulo: 'TeeJet Informações Técnicas (PT-BR)', url: 'https://www.teejet.com/pt-br/-/media/dam/agricultural/brazil/sales-material/catalog/technical_information-pt.pdf' },
  { num: 3, titulo: 'ISO 10625:2018 - Sprayer Nozzles Colour Coding for Crop Protection', url: 'https://standards.iteh.ai/catalog/standards/iso/3763f276-db31-456c-894d-13bf10c9b9c0/iso-10625-2018' },
  { num: 4, titulo: '© ISO 2018 Equipment for crop protection, Sprayer nozzles, Colour coding for identification', url: 'https://cdn.standards.iteh.ai/samples/70624/b487a5c250ed47d58af5d6e4daf78a62/ISO-10625-2018.pdf' },
  { num: 5, titulo: 'Spray Application Technology: Selecting Spray Nozzles with Drift-Reducing Technology (NDSU AE1246)', url: 'https://www.ndsu.edu/agriculture/extension/publications/spray-application-technology-selecting-spray-nozzles-drift-reducing' },
  { num: 6, titulo: 'Sprayers101 Featured Article', url: 'https://sprayers101.com/articles/featured-article/' },
  { num: 7, titulo: 'REVISED SEPT 2022 WEATHER ESSENTIALS FOR PESTICIDE APPLICATION GROWER EDITION (GRDC)', url: 'https://grdc.com.au/__data/assets/pdf_file/0033/579525/GRDC_WeatherEssen2205_Grower_Final.pdf' },
  { num: 8, titulo: 'Tecnologia de aplicação de pesticidas, Documentos ISSN 2176-2937 477 (Embrapa)', url: 'https://www.infoteca.cnptia.embrapa.br/infoteca/bitstream/doc/1179274/1/DOC-477.pdf' },
  { num: 9, titulo: 'Evaluation of Different Internal Designs of Hydraulic Nozzles under an Accelerated Wear Test (MDPI)', url: 'https://www.mdpi.com/2076-3417/12/2/889' },
  { num: 10, titulo: 'Testing the uniformity of spray distribution under different application parameters', url: 'https://www.researchgate.net/profile/Alaa-Subr/publication/324043900_TESTING_THE_UNIFORMITY_OF_SPRAY_DISTRIBUTION_UNDER_DIFFERENT_APPLICATION_PARAMETERS/links/5e56ad5a4585152ce8f263a9/TESTING-THE-UNIFORMITY-OF-SPRAY-DISTRIBUTION-UNDER-DIFFERENT-APPLICATION-PARAMETERS.pdf' },
  { num: 11, titulo: 'Field Eval of sUAS crop spray systems (2017 ASABE Annual Meeting)', url: 'https://www1.maine.gov/dacf//php/pesticides/documents2/bd_mtgs/nov18/10c-article%20Field%20Eval%20of%20sUAS%20crop%20spray%20systems.pdf' },
  { num: 12, titulo: 'Plant protection treatments in Switzerland using unmanned aerial vehicles: regulatory framework and lessons learned (Anken, 2025, Pest Management Science)', url: 'https://scijournals.onlinelibrary.wiley.com/doi/full/10.1002/ps.8721' },
  { num: 13, titulo: 'INSPEÇÃO E ADEQUAÇÃO DE PULVERIZADORES DE BARRA NO PARANÁ SAFRA 2020/2021 (IDR-Paraná)', url: 'https://www.idrparana.pr.gov.br/system/files/publico/pesquisa/publicacoes/it/003/IT03%20-Inspecao-de-Pulverizadores-Livro.pdf' },
  { num: 14, titulo: 'Módulo 1 - Aula 2: Escolha e importância dos bicos na sua pulverização (Aegro)', url: 'https://aegro.com.br/cursos/curso-defensivos-agricolas/modulo-1-aula-2-bicos-pulverizacao/' },
  { num: 15, titulo: 'XR TeeJet®', url: 'https://www.teejet.com/de-de/spritztechnik/spray-application-products-overview/dusen/xr' },
  { num: 16, titulo: 'AD - 01, 015, 02, 025, 03, 04 e 05 - Ponta de Jato plano - Magnojet', url: 'https://www.agrotip.com.br/pontas-de-pulverizacao/ad-01-015-02-025-03-04-e-05-ponta-de-jato-plano-magnojet' },
  { num: 17, titulo: 'Turbo TeeJet®', url: 'https://www.teejet.com/spray-application-products/spray-tips/tt' },
  { num: 18, titulo: 'AIXR TeeJet®', url: 'https://www.teejet.com/en-gb/spray-application-products/spray-product-type/spray-tips/aixr' },
  { num: 19, titulo: 'TURBO TEEJET® INDUCTION FLAT SPRAY TIPS Features and Benefits', url: 'https://www.teejet.com/-/media/dam/agricultural/usa/sales-material/product-market-bulletin/li-tj114m--r3-tti-a4-hi-res.pdf' },
  { num: 20, titulo: 'AD-IA 110 Ponta de jato plano com indução de ar - Antideriva - Magnojet', url: 'https://www.agrotip.com.br/pontasdepulverizacao/ad-ia-ponta-de-jato-plano-com-inducao-de-ar-antideriva-magnojet' },
  { num: 21, titulo: 'Bico de Pulverização Magnojet Super Turbo com Indução de Ar ST-IA', url: 'https://www.drspulverizadores.com.br/bico-pulverizacao-magnojet-stia' },
  { num: 22, titulo: 'MUG - Ponta jato plano com indução de ar - Magnojet', url: 'https://www.agrotip.com.br/pontas-de-pulverizacao/mug-015-02-025-03-035-04-05-ponta-jato-plano-com-inducao-de-ar-magnojet' },
  { num: 23, titulo: 'TTI60 TURBO TEEJET® INDUCTION Bulletin', url: 'https://www.teejet.com/en-gb/-/media/dam/agricultural/europe/sales-material/product-market-bulletin/li-tj439-en-tti60-bulletin-hi-res.pdf' },
  { num: 24, titulo: 'AD-IA/D - Ponta jato plano duplo com indução de ar - Magnojet', url: 'https://www.agrotip.com.br/pontas-de-pulverizacao/ad-iad-01-015-02-025-03-04-05-06-ponta-jato-plano-duplo-com-inducao-de-ar-magnojet' },
  { num: 25, titulo: 'TXA ConeJet (TeeJet)', url: 'https://www.teejet.com/spray-application-products/spray-product-type/spray-tips/txa-conejet' },
  { num: 26, titulo: 'TeeJet Hollow cone-type nozzles (TXA ceramic)', url: 'https://www.spritzenteile.de/Nozzles/Agricultural-Nozzles/Hollow-cone-type-nooles/teejet-hollow-cone-nozzle/TeeJet-ConeJet-TXA-ceramic.html?language=en' },
  { num: 27, titulo: 'DJI Agras T50 drone technical specification datasheet', url: 'https://dronespec.dronedesk.io/dji-agras-t50' },
  { num: 28, titulo: 'ISO 25358:2018', url: 'https://www.scribd.com/document/792199693/ISO-25358-2018' },
  { num: 29, titulo: 'Nozzles & Droplets (Sprayers101)', url: 'https://sprayers101.com/articles/specialty-sprayers/nozzles-droplets/' },
  { num: 30, titulo: 'Calibração do pulverizador de barras: passo a passo para acertar a vazão (Maqsan Agro)', url: 'https://maqsanagro.com.br/manejo/calibracao-do-pulverizador-de-barras-passo-a-passo-para-acertar-a-vazao/' },
  { num: 31, titulo: 'Informações Técnicas - TeeJet (Yumpu)', url: 'https://www.yumpu.com/pt/document/view/35303047/informaaaues-taccnicas-teejet' },
  { num: 32, titulo: 'Tecnologia de aplicação de defensivos (Embrapa Ameixa)', url: 'https://sistemasdeproducao.cnptia.embrapa.br/FontesHTML/Ameixa/AmeixaEuropeia/tecnologia.htm' },
  { num: 33, titulo: 'Calibração Pulverizador de Barras (ARBCAS)', url: 'https://pagina.arbcas.pt/images/Fitofarmaceuticos/calibracao_pulverizador_barras.pdf' },
  { num: 34, titulo: 'Crop evapotranspiration: guidelines for computing crop water requirements (FAO Irrigation and Drainage Paper 56)', url: 'https://www.fao.org/4/x0490e/x0490e00.htm' },
  { num: 35, titulo: 'Wet Bulb Temperature Calculator (Calcmate)', url: 'https://calcmate.org/physics/wet-bulb' },
  { num: 36, titulo: 'Wet Bulb Temperature Calculator: Stull Approximation (CalculatorHub)', url: 'https://calculatorhub.com/tools/wet-bulb-temperature-calculator/' },
  { num: 37, titulo: 'Wet-Bulb Temperature Calculator (Stull empirical formula)', url: 'https://globalcalcs.com/en/science/wet-bulb-temperature/' },
  { num: 38, titulo: 'Tarjeta hidrosensible - Delente', url: 'https://laboratoriosdelente.com.ar/wp2/tarjeta-hidrosensible/' },
  { num: 39, titulo: 'Tecnologia de aplicação - Guy Carvalho', url: 'https://guycarvalho.com.br/noticia/cafe/tecnologia-de-aplicacao' },
  { num: 40, titulo: 'Comunicado Técnico 38 (Embrapa Meio Ambiente)', url: 'https://www.infoteca.cnptia.embrapa.br/infoteca/bitstream/doc/14239/1/comunicado38.pdf' },
  { num: 41, titulo: 'A portable scanning system for evaluation of spray deposit distribution (USDA-ARS Zhu et al.)', url: 'https://www.ars.usda.gov/ARSUserFiles/50820500/Publications/Zhu_2010_DepositScan.pdf' },
  { num: 42, titulo: 'Comparing three brands of water sensitive paper (Syngenta Canadá)', url: 'https://www.syngenta.ca/agronomy/water-sensitive-paper' },
  { num: 43, titulo: 'DropLeaf: a precision farming smartphone application for measuring pesticide spraying methods', url: 'https://arxiv.org/pdf/2009.00453' },
  { num: 44, titulo: 'Plant protection treatments in Switzerland using UAVs (PMC12159360)', url: 'https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12159360/' },
  { num: 45, titulo: 'Portaria MAPA nº 298, de 22/09/2021', url: 'https://www.gov.br/agricultura/pt-br/assuntos/insumos-agropecuarios/aviacao-agricola/legislacao/portaria-mapa-298-de-22-09-2021.pdf' },
  { num: 46, titulo: 'AEROAGRÍCOLA REMOTAMENTE PILOTADA (DRONES) - Sindag', url: 'https://sindag.org.br/aeroagricola-remotamente-pilotada-drones/' },
  { num: 47, titulo: 'Aeroagrícola Remotamente Pilotada - SINDAG', url: 'https://sindag.org.br/aeroagricola-reomotamente-pilotada/' },
  { num: 48, titulo: 'Direito Aeronáutico por Roberta Andreoli', url: 'https://www.radireitoaeronautico.com.br/' },
  { num: 49, titulo: 'Legislação, Pilotagem e Aerolevantamento (MGI)', url: 'https://www.gov.br/gestao/pt-br/assuntos/patrimonio-da-uniao/fiscalizacao/operacao-com-drones-na-gestao-do-patrimonio-da-uniao.pdf' },
  { num: 50, titulo: 'INTEGRATED WEED MANAGEMENT (GRDC)', url: 'https://grdc.com.au/__data/assets/pdf_file/0036/369477/GrowNote-Durum-South-6-Weed-control.pdf' },
  { num: 51, titulo: 'Bula Cetrix - Tecnomyl', url: 'https://www.agrolink.com.br/agrolinkfito/produto/cetrix_14241.html' },
  { num: 52, titulo: 'Documentos 78: Tecnologia de Aplicação de Herbicidas (Embrapa Cerrados)', url: 'https://www.infoteca.cnptia.embrapa.br/infoteca/bitstream/doc/568534/1/doc78.pdf' },
  { num: 53, titulo: 'STABILITY: When to Spray Pesticide (Lantek)', url: 'http://www.lanteksa.co.za/downloads/When%20to%20Spray%20Pesticide.pdf' },
  { num: 54, titulo: 'Manual de Tecnologia de Aplicação de Produtos Fitossanitários (ESALQ/USP)', url: 'http://www.lpv.esalq.usp.br/sites/default/files/Leitura%20-%20Manual%20Tecnologia%20de%20Aplicacao.pdf' },
  { num: 55, titulo: 'AMINOPYRALID + 2,4-D 360 SL YONON (ADAPAR)', url: 'https://www.adapar.pr.gov.br/sites/adapar/arquivos_restritos/files/documento/2025-05/aminopyralid_24d_360_sl_.pdf' },
  { num: 56, titulo: '2,4-D Spray Tips (TeeJet)', url: 'https://www.teejet.com/spray-application-products/spray-product-type/spray-tips/24d' },
  { num: 57, titulo: 'TTI TURBO TEEJET INDUCTION FLAT SPRAY TIP #05-BROWN', url: 'https://www.agspray.com/spray-tips-nozzles-boom-components/nozzles-tips/ai-air-inducted-nozzles/pid9770/tti-turbo-teejet-induction-flat-spray-tip-05-brown/' },
  { num: 58, titulo: 'Drones agrícolas no Brasil expõem novo gargalo no agro (Economic News Brasil)', url: 'https://economicnewsbrasil.com.br/2026/10/02/drones-agricolas-no-brasil/' },
  { num: 59, titulo: 'Manual Técnico Pneus Agrícolas (Prometeon, marca Pirelli)', url: 'https://prometeon-website-assets.s3-eu-west-1.amazonaws.com/uploads/2662c7ec-dd0f-446f-a912-48c5dc34ae85.pdf' },
  { num: 60, titulo: 'Agriculture and Compact Equipment Tires, Technical Data Book 2023 (Michelin)', url: 'https://dxm.contentcenter.michelin.com/api/wedia/dam/variation/micasset/659669/original' },
];
