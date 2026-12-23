// Contenido de partida de Normativa (v1.9). Se muestra aunque Supabase no esté disponible.
// Solo contiene referencias, enlaces oficiales y explicaciones originales: nunca texto protegido de NFPA, IEC o IEEE.
import type { StandardsData } from '../types/standards';

export const STANDARDS_SEED: StandardsData = {
  "organizations": [
    {
      "id": "e8eb2f75-756d-51f7-855f-bb6883d1e483",
      "name": "National Fire Protection Association",
      "acronym": "NFPA",
      "description": "Organización estadounidense que publica códigos y normas de seguridad contra incendios y eléctrica, entre ellos el NFPA 70 (NEC).",
      "official_url": "https://www.nfpa.org"
    },
    {
      "id": "5bd2be10-7958-53be-b1fc-41095aaa1c4e",
      "name": "International Electrotechnical Commission",
      "acronym": "IEC",
      "description": "Organización internacional que publica normas de electrotecnia y electrónica.",
      "official_url": "https://www.iec.ch"
    },
    {
      "id": "7c22223b-e546-5e2b-8940-34a68a70496d",
      "name": "Institute of Electrical and Electronics Engineers",
      "acronym": "IEEE",
      "description": "Asociación profesional que publica normas y guías de ingeniería eléctrica y electrónica.",
      "official_url": "https://www.ieee.org"
    },
    {
      "id": "464e4e1b-71a7-5bed-a433-a3d3cd9dd00b",
      "name": "Documentos oficiales de Honduras",
      "acronym": "HN",
      "description": "Leyes, reglamentos y normas técnicas del sector eléctrico de Honduras (por ejemplo, de la CREE y la ENEE).",
      "official_url": null
    }
  ],
  "standards": [
    {
      "id": "b7a1e734-a9d6-5596-96f3-386de94086bc",
      "organization_id": "e8eb2f75-756d-51f7-855f-bb6883d1e483",
      "standard_code": "NFPA 70",
      "name": "NEC — Código Eléctrico Nacional (National Electrical Code)",
      "description": "Código modelo de instalaciones eléctricas de Estados Unidos, muy usado como referencia en América Latina. Su aplicación legal depende de cada jurisdicción.",
      "jurisdiction": "Estados Unidos (referencia internacional)",
      "official_url": "https://www.nfpa.org/70"
    },
    {
      "id": "bd3152d3-28cb-5797-8dfc-5daaa1046f88",
      "organization_id": "5bd2be10-7958-53be-b1fc-41095aaa1c4e",
      "standard_code": "IEC 60364",
      "name": "Instalaciones eléctricas de baja tensión (serie)",
      "description": "Serie de normas internacionales sobre diseño, verificación y protección de instalaciones eléctricas de baja tensión.",
      "jurisdiction": "Internacional",
      "official_url": "https://www.iec.ch"
    },
    {
      "id": "d2b7cefa-03d6-5f77-9898-6fb27c7924bc",
      "organization_id": "5bd2be10-7958-53be-b1fc-41095aaa1c4e",
      "standard_code": "IEC 60947",
      "name": "Aparamenta de baja tensión (serie)",
      "description": "Serie de normas sobre interruptores, contactores, arrancadores y otros equipos de maniobra y protección de baja tensión.",
      "jurisdiction": "Internacional",
      "official_url": "https://www.iec.ch"
    },
    {
      "id": "abc0d899-ac25-50bc-ad5e-acd1d7a4ff2c",
      "organization_id": "5bd2be10-7958-53be-b1fc-41095aaa1c4e",
      "standard_code": "IEC 60034",
      "name": "Máquinas eléctricas rotativas (serie)",
      "description": "Serie de normas sobre motores y generadores: características, rendimiento, ensayos y clasificación.",
      "jurisdiction": "Internacional",
      "official_url": "https://www.iec.ch"
    },
    {
      "id": "663908e5-ffc9-5234-8b9f-9abbf68b36ed",
      "organization_id": "7c22223b-e546-5e2b-8940-34a68a70496d",
      "standard_code": "IEEE 80",
      "name": "Guía para la seguridad en la puesta a tierra de subestaciones de CA",
      "description": "Guía sobre el diseño de sistemas de puesta a tierra de subestaciones y la seguridad frente a tensiones de paso y de contacto.",
      "jurisdiction": "Internacional",
      "official_url": "https://www.ieee.org"
    },
    {
      "id": "4d9aae77-9c69-5366-b0b1-3e62fcf20997",
      "organization_id": "7c22223b-e546-5e2b-8940-34a68a70496d",
      "standard_code": "IEEE 519",
      "name": "Control de armónicos en sistemas eléctricos de potencia",
      "description": "Práctica recomendada con límites y criterios para controlar la distorsión armónica en la red.",
      "jurisdiction": "Internacional",
      "official_url": "https://www.ieee.org"
    },
    {
      "id": "fac35fbc-9a65-5c7a-893b-c6474bc6c713",
      "organization_id": "7c22223b-e546-5e2b-8940-34a68a70496d",
      "standard_code": "IEEE 1584",
      "name": "Guía para el cálculo de riesgos de arco eléctrico",
      "description": "Guía para calcular la energía incidente y las distancias de seguridad por arco eléctrico.",
      "jurisdiction": "Internacional",
      "official_url": "https://www.ieee.org"
    },
    {
      "id": "b026b645-0616-50d4-ab26-796ad80a2297",
      "organization_id": "464e4e1b-71a7-5bed-a433-a3d3cd9dd00b",
      "standard_code": "LGIE",
      "name": "Ley General de la Industria Eléctrica",
      "description": "Regula la generación, transmisión, distribución y comercialización de electricidad en Honduras y crea la CREE como ente regulador.",
      "jurisdiction": "Honduras",
      "official_url": "https://rise.esmap.org/data/files/library/honduras/Energy%20Efficiency/HONDURAS_%20Decree%20404-2013%20General%20Law%20of%20the%20Electric%20Industry..pdf"
    },
    {
      "id": "e2b24969-a092-5d06-80db-878e2ff64f4d",
      "organization_id": "464e4e1b-71a7-5bed-a433-a3d3cd9dd00b",
      "standard_code": "Decreto 48-1957",
      "name": "Ley Constitutiva de la Empresa Nacional de Energía Eléctrica",
      "description": "Crea la ENEE como organismo autónomo de servicio público y regula su objeto, atribuciones y patrimonio.",
      "jurisdiction": "Honduras",
      "official_url": "https://www.tsc.gob.hn/web/leyes/LEY_CONSTITUTIVA_ENEE.PDF"
    },
    {
      "id": "7e2f4404-5d82-5e67-9089-a30ac667c961",
      "organization_id": "464e4e1b-71a7-5bed-a433-a3d3cd9dd00b",
      "standard_code": "CREE-25-2022",
      "name": "Norma Técnica de Usuarios Autoproductores Residenciales y Comerciales",
      "description": "Procedimientos y requisitos para conectar y operar generación renovable dentro de instalaciones de usuarios, con inyección de excedentes a la red de distribución.",
      "jurisdiction": "Honduras",
      "official_url": "https://www.tsc.gob.hn/web/leyes/Acuerdo-CREE-25-2022.pdf"
    },
    {
      "id": "d2b92f9e-b808-5fac-9441-7f06a0e1191c",
      "organization_id": "464e4e1b-71a7-5bed-a433-a3d3cd9dd00b",
      "standard_code": "CREE-64-2023",
      "name": "Modificaciones al Reglamento de la LGIE y Norma Técnica de Acceso, Conexión y Uso de la Red de Transmisión",
      "description": "Modifica los artículos 29 y 51 del Reglamento de la LGIE y aprueba la norma técnica de acceso, conexión y uso de la red de transmisión.",
      "jurisdiction": "Honduras",
      "official_url": "https://www.tsc.gob.hn/web/leyes/Acuerdo-CREE-64-2023.pdf"
    }
  ],
  "editions": [
    {
      "id": "fcd57e8c-5303-51f4-87a1-24cccbd0494b",
      "standard_id": "b7a1e734-a9d6-5596-96f3-386de94086bc",
      "edition_year": 2026,
      "publication_date": null,
      "effective_date": null,
      "status": "published",
      "source_url": "https://www.nfpa.org/70"
    },
    {
      "id": "c336174e-ef7a-5c96-832b-4cd6b6e33c83",
      "standard_id": "b026b645-0616-50d4-ab26-796ad80a2297",
      "edition_year": 2014,
      "publication_date": "2014-05-20",
      "effective_date": null,
      "status": "published",
      "source_url": "https://rise.esmap.org/data/files/library/honduras/Energy%20Efficiency/HONDURAS_%20Decree%20404-2013%20General%20Law%20of%20the%20Electric%20Industry..pdf"
    },
    {
      "id": "7e238467-ba95-57ff-ba92-6fbd1c47e0e3",
      "standard_id": "e2b24969-a092-5d06-80db-878e2ff64f4d",
      "edition_year": 1957,
      "publication_date": "1957-02-27",
      "effective_date": null,
      "status": "published",
      "source_url": "https://www.tsc.gob.hn/web/leyes/LEY_CONSTITUTIVA_ENEE.PDF"
    },
    {
      "id": "3d812faf-9183-502e-a44f-35ae0d0a0afb",
      "standard_id": "7e2f4404-5d82-5e67-9089-a30ac667c961",
      "edition_year": 2022,
      "publication_date": "2022-08-31",
      "effective_date": null,
      "status": "published",
      "source_url": "https://www.tsc.gob.hn/web/leyes/Acuerdo-CREE-25-2022.pdf"
    },
    {
      "id": "4353a6f3-3976-5403-9127-6fe35fc4c9d4",
      "standard_id": "d2b92f9e-b808-5fac-9441-7f06a0e1191c",
      "edition_year": 2023,
      "publication_date": "2023-08-25",
      "effective_date": null,
      "status": "published",
      "source_url": "https://www.tsc.gob.hn/web/leyes/Acuerdo-CREE-64-2023.pdf"
    }
  ],
  "categories": [
    {
      "id": "424b63dc-4c58-5271-af4c-cc5835566ca0",
      "edition_id": "fcd57e8c-5303-51f4-87a1-24cccbd0494b",
      "name": "Capítulo 1 — General",
      "description": "Artículos 90 a 110: alcance, definiciones y requisitos generales.",
      "sort_order": 1
    },
    {
      "id": "0c37b628-5609-50c5-ae51-e4c9dbae2a9a",
      "edition_id": "fcd57e8c-5303-51f4-87a1-24cccbd0494b",
      "name": "Capítulo 2 — Alambrado y protección",
      "description": "Circuitos, alimentadores, acometidas, sobrecorriente y puesta a tierra.",
      "sort_order": 2
    },
    {
      "id": "e72b56dc-d987-5092-aaca-a3b0aa8e49e7",
      "edition_id": "fcd57e8c-5303-51f4-87a1-24cccbd0494b",
      "name": "Capítulo 3 — Métodos de alambrado y materiales",
      "description": "Métodos de alambrado, conductores y cajas.",
      "sort_order": 3
    },
    {
      "id": "ae37bd2d-5ff6-5831-9c9d-0ed2abc9db6b",
      "edition_id": "fcd57e8c-5303-51f4-87a1-24cccbd0494b",
      "name": "Capítulo 4 — Equipos de uso general",
      "description": "Interruptores, tomacorrientes, tableros, motores y transformadores.",
      "sort_order": 4
    },
    {
      "id": "c2bd2fb8-69ae-5647-b7ea-78ee71f97424",
      "edition_id": "fcd57e8c-5303-51f4-87a1-24cccbd0494b",
      "name": "Capítulo 6 — Equipos especiales",
      "description": "Vehículos eléctricos y sistemas solares fotovoltaicos.",
      "sort_order": 6
    },
    {
      "id": "0280aea5-363b-58cc-aded-97a57cbbc230",
      "edition_id": "fcd57e8c-5303-51f4-87a1-24cccbd0494b",
      "name": "Capítulo 7 — Condiciones especiales",
      "description": "Fuentes de energía interconectadas.",
      "sort_order": 7
    },
    {
      "id": "5eb18488-e1ec-5d82-97d8-399df1063dad",
      "edition_id": "c336174e-ef7a-5c96-832b-4cd6b6e33c83",
      "name": "Ley",
      "description": "Ley del sector eléctrico.",
      "sort_order": 1
    },
    {
      "id": "6ec1fe16-8093-561c-a720-80c9897b06fb",
      "edition_id": "7e238467-ba95-57ff-ba92-6fbd1c47e0e3",
      "name": "Ley",
      "description": "Ley constitutiva de la ENEE.",
      "sort_order": 1
    },
    {
      "id": "c17902d0-183f-5adf-ba87-9fcbc39d66b6",
      "edition_id": "3d812faf-9183-502e-a44f-35ae0d0a0afb",
      "name": "Norma técnica",
      "description": "Norma técnica de la CREE.",
      "sort_order": 1
    },
    {
      "id": "77144edb-dc1b-5057-adf6-dd68a5aac9f3",
      "edition_id": "4353a6f3-3976-5403-9127-6fe35fc4c9d4",
      "name": "Acuerdo",
      "description": "Acuerdo de la CREE.",
      "sort_order": 1
    }
  ],
  "articles": [
    {
      "id": "cd933008-465e-5ccb-aaab-a791e1094209",
      "edition_id": "fcd57e8c-5303-51f4-87a1-24cccbd0494b",
      "category_id": "424b63dc-4c58-5271-af4c-cc5835566ca0",
      "article_number": "90",
      "title": "Introducción",
      "summary": "Propósito, alcance y organización del código. (Título traducido libremente; no es texto oficial.)",
      "content_type": "reference",
      "rights_status": "reference_only",
      "official_source_url": "https://www.nfpa.org/70"
    },
    {
      "id": "7f548f5f-24c4-5160-83be-2501f4ee0e9b",
      "edition_id": "fcd57e8c-5303-51f4-87a1-24cccbd0494b",
      "category_id": "424b63dc-4c58-5271-af4c-cc5835566ca0",
      "article_number": "100",
      "title": "Definiciones",
      "summary": "Definiciones de términos usados en el código, como carga continua, puesta a tierra o equipo aprobado. (Título traducido libremente; no es texto oficial.)",
      "content_type": "reference",
      "rights_status": "reference_only",
      "official_source_url": "https://www.nfpa.org/70"
    },
    {
      "id": "78d01f97-7462-5291-938a-3b5a96d5df21",
      "edition_id": "fcd57e8c-5303-51f4-87a1-24cccbd0494b",
      "category_id": "424b63dc-4c58-5271-af4c-cc5835566ca0",
      "article_number": "110",
      "title": "Requisitos para instalaciones eléctricas",
      "summary": "Requisitos generales de instalación: aprobación de equipos, espacios de trabajo, capacidad frente a cortocircuito. (Título traducido libremente; no es texto oficial.)",
      "content_type": "reference",
      "rights_status": "reference_only",
      "official_source_url": "https://www.nfpa.org/70"
    },
    {
      "id": "d445cbed-5ab6-5234-a6de-367dd5cd8e0e",
      "edition_id": "fcd57e8c-5303-51f4-87a1-24cccbd0494b",
      "category_id": "0c37b628-5609-50c5-ae51-e4c9dbae2a9a",
      "article_number": "210",
      "title": "Circuitos ramales",
      "summary": "Requisitos de los circuitos ramales: protección, tomacorrientes, cargas y conductores. (Título traducido libremente; no es texto oficial.)",
      "content_type": "reference",
      "rights_status": "reference_only",
      "official_source_url": "https://www.nfpa.org/70"
    },
    {
      "id": "ad7955b8-5d59-5667-a1fc-49306f8b5d9f",
      "edition_id": "fcd57e8c-5303-51f4-87a1-24cccbd0494b",
      "category_id": "0c37b628-5609-50c5-ae51-e4c9dbae2a9a",
      "article_number": "215",
      "title": "Alimentadores",
      "summary": "Requisitos para alimentadores entre el equipo de servicio y los circuitos ramales. (Título traducido libremente; no es texto oficial.)",
      "content_type": "reference",
      "rights_status": "reference_only",
      "official_source_url": "https://www.nfpa.org/70"
    },
    {
      "id": "a6a16b2e-937f-51ef-be96-da01ff8d8506",
      "edition_id": "fcd57e8c-5303-51f4-87a1-24cccbd0494b",
      "category_id": "0c37b628-5609-50c5-ae51-e4c9dbae2a9a",
      "article_number": "220",
      "title": "Cálculo de circuitos ramales, alimentadores y acometidas",
      "summary": "Métodos de cálculo de cargas para dimensionar conductores y protecciones. (Título traducido libremente; no es texto oficial.)",
      "content_type": "reference",
      "rights_status": "reference_only",
      "official_source_url": "https://www.nfpa.org/70"
    },
    {
      "id": "f1de6eca-b4c6-5b57-bc85-d73a29697550",
      "edition_id": "fcd57e8c-5303-51f4-87a1-24cccbd0494b",
      "category_id": "0c37b628-5609-50c5-ae51-e4c9dbae2a9a",
      "article_number": "230",
      "title": "Acometidas",
      "summary": "Requisitos de las acometidas: conductores y equipo que conectan la red de la empresa distribuidora con la instalación. (Título traducido libremente; no es texto oficial.)",
      "content_type": "reference",
      "rights_status": "reference_only",
      "official_source_url": "https://www.nfpa.org/70"
    },
    {
      "id": "2cc33870-8b00-565d-860c-36e34d489e34",
      "edition_id": "fcd57e8c-5303-51f4-87a1-24cccbd0494b",
      "category_id": "0c37b628-5609-50c5-ae51-e4c9dbae2a9a",
      "article_number": "240",
      "title": "Protección contra sobrecorriente",
      "summary": "Selección y uso de dispositivos de protección contra sobrecarga, cortocircuito y falla a tierra. (Título traducido libremente; no es texto oficial.)",
      "content_type": "reference",
      "rights_status": "reference_only",
      "official_source_url": "https://www.nfpa.org/70"
    },
    {
      "id": "05c08ae2-7349-5c0d-b479-dc446d7e4f56",
      "edition_id": "fcd57e8c-5303-51f4-87a1-24cccbd0494b",
      "category_id": "0c37b628-5609-50c5-ae51-e4c9dbae2a9a",
      "article_number": "250",
      "title": "Puesta a tierra y conexión equipotencial",
      "summary": "Puesta a tierra del sistema y de los equipos, y conexión equipotencial. (Título traducido libremente; no es texto oficial.)",
      "content_type": "reference",
      "rights_status": "reference_only",
      "official_source_url": "https://www.nfpa.org/70"
    },
    {
      "id": "879c383b-bbbc-50d1-ba98-f91266442066",
      "edition_id": "fcd57e8c-5303-51f4-87a1-24cccbd0494b",
      "category_id": "e72b56dc-d987-5092-aaca-a3b0aa8e49e7",
      "article_number": "300",
      "title": "Requisitos generales para métodos de alambrado y materiales",
      "summary": "Requisitos comunes a los métodos de alambrado: protección de conductores, canalizaciones, empalmes. (Título traducido libremente; no es texto oficial.)",
      "content_type": "reference",
      "rights_status": "reference_only",
      "official_source_url": "https://www.nfpa.org/70"
    },
    {
      "id": "679b1889-1028-57c1-b023-39e3cdbe0e10",
      "edition_id": "fcd57e8c-5303-51f4-87a1-24cccbd0494b",
      "category_id": "e72b56dc-d987-5092-aaca-a3b0aa8e49e7",
      "article_number": "310",
      "title": "Conductores para alambrado general",
      "summary": "Tipos de conductores, aislamientos y capacidad de conducción de corriente (ampacidad). (Título traducido libremente; no es texto oficial.)",
      "content_type": "reference",
      "rights_status": "reference_only",
      "official_source_url": "https://www.nfpa.org/70"
    },
    {
      "id": "b562fa02-2f83-541a-8155-44a60fb98008",
      "edition_id": "fcd57e8c-5303-51f4-87a1-24cccbd0494b",
      "category_id": "e72b56dc-d987-5092-aaca-a3b0aa8e49e7",
      "article_number": "314",
      "title": "Cajas de salida, de dispositivos, de paso y de empalme; cajas de conexión y accesorios",
      "summary": "Requisitos para cajas y accesorios donde se hacen conexiones. (Título traducido libremente; no es texto oficial.)",
      "content_type": "reference",
      "rights_status": "reference_only",
      "official_source_url": "https://www.nfpa.org/70"
    },
    {
      "id": "495a0593-86ea-55ac-9481-d7db2abfeb85",
      "edition_id": "fcd57e8c-5303-51f4-87a1-24cccbd0494b",
      "category_id": "ae37bd2d-5ff6-5831-9c9d-0ed2abc9db6b",
      "article_number": "404",
      "title": "Interruptores",
      "summary": "Requisitos para la instalación y las características de interruptores. (Título traducido libremente; no es texto oficial.)",
      "content_type": "reference",
      "rights_status": "reference_only",
      "official_source_url": "https://www.nfpa.org/70"
    },
    {
      "id": "c4e168b2-4ad7-5453-9ecd-7e2fb9a67ed9",
      "edition_id": "fcd57e8c-5303-51f4-87a1-24cccbd0494b",
      "category_id": "ae37bd2d-5ff6-5831-9c9d-0ed2abc9db6b",
      "article_number": "406",
      "title": "Tomacorrientes, conectores de cordón y clavijas",
      "summary": "Requisitos para tomacorrientes y clavijas. (Título traducido libremente; no es texto oficial.)",
      "content_type": "reference",
      "rights_status": "reference_only",
      "official_source_url": "https://www.nfpa.org/70"
    },
    {
      "id": "dc6e0aec-15e1-5e90-9b98-b8f567f40762",
      "edition_id": "fcd57e8c-5303-51f4-87a1-24cccbd0494b",
      "category_id": "ae37bd2d-5ff6-5831-9c9d-0ed2abc9db6b",
      "article_number": "408",
      "title": "Tableros de distribución, cuadros de maniobra y tableros de circuitos",
      "summary": "Requisitos de construcción e instalación de tableros eléctricos. (Título traducido libremente; no es texto oficial.)",
      "content_type": "reference",
      "rights_status": "reference_only",
      "official_source_url": "https://www.nfpa.org/70"
    },
    {
      "id": "8394bfbd-e5a3-5c2b-87ee-2f443acb7e5a",
      "edition_id": "fcd57e8c-5303-51f4-87a1-24cccbd0494b",
      "category_id": "ae37bd2d-5ff6-5831-9c9d-0ed2abc9db6b",
      "article_number": "430",
      "title": "Motores, circuitos de motores y controladores",
      "summary": "Requisitos para circuitos de motores: conductores, protección, desconexión y control. (Título traducido libremente; no es texto oficial.)",
      "content_type": "reference",
      "rights_status": "reference_only",
      "official_source_url": "https://www.nfpa.org/70"
    },
    {
      "id": "3946d09e-f746-55a0-ab3d-8f170962cf26",
      "edition_id": "fcd57e8c-5303-51f4-87a1-24cccbd0494b",
      "category_id": "ae37bd2d-5ff6-5831-9c9d-0ed2abc9db6b",
      "article_number": "450",
      "title": "Transformadores y bóvedas de transformadores",
      "summary": "Requisitos de instalación y protección de transformadores. (Título traducido libremente; no es texto oficial.)",
      "content_type": "reference",
      "rights_status": "reference_only",
      "official_source_url": "https://www.nfpa.org/70"
    },
    {
      "id": "ea2fe307-4320-513d-871c-4d9feef3c20d",
      "edition_id": "fcd57e8c-5303-51f4-87a1-24cccbd0494b",
      "category_id": "c2bd2fb8-69ae-5647-b7ea-78ee71f97424",
      "article_number": "625",
      "title": "Sistemas de transferencia de energía para vehículos eléctricos",
      "summary": "Requisitos para equipos de carga de vehículos eléctricos. (Título traducido libremente; no es texto oficial.)",
      "content_type": "reference",
      "rights_status": "reference_only",
      "official_source_url": "https://www.nfpa.org/70"
    },
    {
      "id": "d9388800-793e-5aab-9e2b-c15ae45c71de",
      "edition_id": "fcd57e8c-5303-51f4-87a1-24cccbd0494b",
      "category_id": "c2bd2fb8-69ae-5647-b7ea-78ee71f97424",
      "article_number": "690",
      "title": "Sistemas solares fotovoltaicos",
      "summary": "Requisitos para sistemas fotovoltaicos: circuitos, desconexión, protección y apagado rápido. (Título traducido libremente; no es texto oficial.)",
      "content_type": "reference",
      "rights_status": "reference_only",
      "official_source_url": "https://www.nfpa.org/70"
    },
    {
      "id": "6519e329-eb41-5197-b284-2c89a702419c",
      "edition_id": "fcd57e8c-5303-51f4-87a1-24cccbd0494b",
      "category_id": "0280aea5-363b-58cc-aded-97a57cbbc230",
      "article_number": "705",
      "title": "Fuentes de producción de energía interconectadas",
      "summary": "Requisitos cuando una fuente de energía, como una planta solar, opera en paralelo con la red. (Título traducido libremente; no es texto oficial.)",
      "content_type": "reference",
      "rights_status": "reference_only",
      "official_source_url": "https://www.nfpa.org/70"
    },
    {
      "id": "48fa5286-12a2-52b4-8a26-fee99339d376",
      "edition_id": "c336174e-ef7a-5c96-832b-4cd6b6e33c83",
      "category_id": "5eb18488-e1ec-5d82-97d8-399df1063dad",
      "article_number": "Ley",
      "title": "Ley General de la Industria Eléctrica",
      "summary": "Regula la generación, transmisión, distribución y comercialización de electricidad, la importación y exportación de energía y la operación del sistema eléctrico nacional. Crea la CREE. Publicada en La Gaceta No. 33,431 (20 de mayo de 2014). Confirmar vigencia y reformas.",
      "content_type": "official_document",
      "rights_status": "public_document",
      "official_source_url": "https://rise.esmap.org/data/files/library/honduras/Energy%20Efficiency/HONDURAS_%20Decree%20404-2013%20General%20Law%20of%20the%20Electric%20Industry..pdf"
    },
    {
      "id": "f9f49d4b-edb9-5871-8e6e-560dd16d2b03",
      "edition_id": "7e238467-ba95-57ff-ba92-6fbd1c47e0e3",
      "category_id": "6ec1fe16-8093-561c-a720-80c9897b06fb",
      "article_number": "Decreto 48",
      "title": "Ley Constitutiva de la Empresa Nacional de Energía Eléctrica",
      "summary": "Crea la ENEE como organismo autónomo de servicio público y regula su objeto, atribuciones, patrimonio, junta directiva, gerencia y servidumbres. Decreto 48 de 1957, La Gaceta No. 16,125. Confirmar vigencia y reformas.",
      "content_type": "official_document",
      "rights_status": "public_document",
      "official_source_url": "https://www.tsc.gob.hn/web/leyes/LEY_CONSTITUTIVA_ENEE.PDF"
    },
    {
      "id": "39be6109-71fb-51b2-bc3c-41e6050e5f17",
      "edition_id": "3d812faf-9183-502e-a44f-35ae0d0a0afb",
      "category_id": "c17902d0-183f-5adf-ba87-9fcbc39d66b6",
      "article_number": "CREE 25-2022",
      "title": "Norma Técnica de Usuarios Autoproductores Residenciales y Comerciales",
      "summary": "Procedimientos, requisitos y responsabilidades para conectar y operar generación con recursos renovables dentro de las instalaciones de usuarios residenciales o comerciales, y para inyectar excedentes a la red de distribución con crédito en la factura. Emitida el 6 de mayo de 2022; La Gaceta No. 36,016 (31 de agosto de 2022). Confirmar vigencia y reformas.",
      "content_type": "official_document",
      "rights_status": "public_document",
      "official_source_url": "https://www.tsc.gob.hn/web/leyes/Acuerdo-CREE-25-2022.pdf"
    },
    {
      "id": "a57e855c-a3da-5a3b-8c55-d99b1abc0164",
      "edition_id": "4353a6f3-3976-5403-9127-6fe35fc4c9d4",
      "category_id": "77144edb-dc1b-5057-adf6-dd68a5aac9f3",
      "article_number": "CREE 64-2023",
      "title": "Modificaciones al Reglamento de la LGIE y Norma Técnica de Acceso, Conexión y Uso de la Red de Transmisión",
      "summary": "Modifica los artículos 29 y 51 del Reglamento de la Ley General de la Industria Eléctrica y aprueba la norma técnica que define cómo solicitar acceso, obtener propuestas de conexión y uso, y completar las pruebas de entrada en operación en la red de transmisión. Resolución del 13 de julio de 2023; La Gaceta No. 36,317 (25 de agosto de 2023). Confirmar vigencia y reformas.",
      "content_type": "official_document",
      "rights_status": "public_document",
      "official_source_url": "https://www.tsc.gob.hn/web/leyes/Acuerdo-CREE-64-2023.pdf"
    }
  ],
  "explanations": [
    {
      "id": "19a13959-6211-5f5d-89d7-44bf90af2291",
      "article_id": "78d01f97-7462-5291-938a-3b5a96d5df21",
      "language": "es",
      "explanation": "El Artículo 110 reúne requisitos generales que se aplican a casi cualquier instalación: que el equipo sea adecuado para su uso y se instale según sus instrucciones, que haya espacio de trabajo suficiente frente a equipos que se operan o revisan, y que el equipo soporte la corriente de cortocircuito disponible en su punto de instalación.",
      "practical_example": "Antes de instalar un tablero nuevo en un taller, comprueba que el área frente a él quede libre para trabajar y que su capacidad de interrupción sea adecuada para el cortocircuito disponible en ese punto. Ese dato lo suele dar la empresa distribuidora o un estudio de cortocircuito.",
      "technical_notes": "Las dimensiones del espacio de trabajo y otros valores dependen de la tensión y de las condiciones del equipo; consúltalos en el artículo de la edición adoptada en tu jurisdicción.",
      "reviewed": true,
      "published": true
    },
    {
      "id": "93052445-ce26-597e-aecb-e4966b8be92b",
      "article_id": "a6a16b2e-937f-51ef-be96-da01ff8d8506",
      "language": "es",
      "explanation": "El Artículo 220 explica cómo calcular las cargas de circuitos ramales, alimentadores y acometidas. Parte de la potencia de cada carga, aplica factores de demanda cuando la norma lo permite y trata de forma especial las cargas continuas y los motores. El resultado se usa para dimensionar conductores y protecciones.",
      "practical_example": "En un taller con tres motores, iluminación y tomacorrientes: primero se listan las cargas con su potencia y tensión; luego se aplican las reglas del artículo (cargas continuas, motores, factores de demanda) para obtener la corriente de diseño del alimentador.",
      "technical_notes": "Una carga continua es aquella cuya corriente máxima se espera por tres horas o más (definición del Artículo 100). Los factores de demanda y porcentajes cambian según el tipo de carga y la edición; no los uses de memoria.",
      "reviewed": true,
      "published": true
    },
    {
      "id": "535a2df3-b3c0-58e2-9948-a6055a6dce31",
      "article_id": "2cc33870-8b00-565d-860c-36e34d489e34",
      "language": "es",
      "explanation": "El Artículo 240 trata los dispositivos de protección contra sobrecorriente. Estos protegen conductores y equipos contra sobrecarga, cortocircuito y fallas a tierra. En general la protección se selecciona en función de la capacidad de conducción (ampacidad) del conductor, con reglas particulares para casos como los motores (Artículo 430). Además, el dispositivo debe poder interrumpir la corriente de falla disponible.",
      "practical_example": "Un conductor con cierta ampacidad no debe protegerse con un interruptor que deje pasar corrientes mayores que las que el conductor soporta, salvo en los casos que la norma permite de forma expresa.",
      "technical_notes": "Los valores normalizados de protecciones y las excepciones están en el artículo; confírmalos en la edición aplicable. Esta es una explicación general y no reemplaza al texto oficial.",
      "reviewed": true,
      "published": true
    },
    {
      "id": "b78c4cc6-0d31-5a74-bbed-71fbf3bf815d",
      "article_id": "05c08ae2-7349-5c0d-b479-dc446d7e4f56",
      "language": "es",
      "explanation": "El Artículo 250 trata la puesta a tierra y la conexión equipotencial. Sus objetivos son limitar sobretensiones, estabilizar la tensión respecto a tierra y, sobre todo, crear un camino de baja impedancia para que las corrientes de falla hagan actuar la protección. Distingue entre puesta a tierra del sistema, puesta a tierra de equipos y conexión equipotencial.",
      "practical_example": "Si una fase toca la carcasa metálica de un motor, el conductor de puesta a tierra del equipo debe llevar esa corriente de falla de regreso a la fuente con baja impedancia, para que el interruptor dispare en vez de dejar la carcasa energizada.",
      "technical_notes": "Tierra y neutro cumplen funciones distintas y solo se unen en los puntos que define el artículo. El calibre de los conductores de puesta a tierra se obtiene de las tablas del artículo; no se resume aquí.",
      "reviewed": true,
      "published": true
    },
    {
      "id": "db830ac9-04d0-5310-bacf-5b8aee8694ea",
      "article_id": "679b1889-1028-57c1-b023-39e3cdbe0e10",
      "language": "es",
      "explanation": "El Artículo 310 trata los conductores para alambrado general: material, aislamiento, designación de tipos y ampacidad, es decir, la corriente que un conductor puede llevar sin superar su temperatura nominal. La ampacidad depende de la temperatura ambiente, de cuántos conductores portadores de corriente van juntos y de la temperatura nominal de las terminales.",
      "practical_example": "Dos circuitos con el mismo calibre: el que va agrupado con muchos conductores en un mismo tubo y en un ambiente caliente necesita ajustes y por eso soporta menos corriente que el mismo calibre al aire libre.",
      "technical_notes": "Las tablas de ampacidad y los factores de corrección están en el artículo; no se reproducen aquí por derechos de autor y porque un valor equivocado es peligroso.",
      "reviewed": true,
      "published": true
    },
    {
      "id": "43c39c7d-563c-50eb-b8e1-b62d796ecf9d",
      "article_id": "dc6e0aec-15e1-5e90-9b98-b8f567f40762",
      "language": "es",
      "explanation": "El Artículo 408 cubre tableros de distribución, cuadros de maniobra y tableros de circuitos: cómo se construyen, cómo se instalan y cómo se protegen. Incluye reglas sobre la identificación de los circuitos y sobre la protección del propio tablero.",
      "practical_example": "Al revisar un tablero de mantenimiento, comprueba que cada circuito esté identificado de forma legible, que las conexiones tengan el apriete indicado por el fabricante y que el tablero sea adecuado para la corriente de falla disponible.",
      "technical_notes": "Los requisitos concretos varían según el tipo de tablero y la edición. Consulta el artículo y la hoja de datos del fabricante.",
      "reviewed": true,
      "published": true
    },
    {
      "id": "3e297ffc-1939-5426-8046-05c0eef2e340",
      "article_id": "8394bfbd-e5a3-5c2b-87ee-2f443acb7e5a",
      "language": "es",
      "explanation": "El Artículo 430 tiene reglas propias para motores porque el arranque demanda varias veces la corriente nominal. Separa la protección contra sobrecarga del motor, la protección del circuito ramal contra cortocircuito y falla a tierra, el medio de desconexión y el controlador. Los conductores del circuito se dimensionan con la corriente de plena carga de las tablas del artículo, mientras que la protección de sobrecarga se ajusta con la corriente de placa del motor.",
      "practical_example": "En un motor trifásico: la corriente de placa sirve para ajustar la protección de sobrecarga; la corriente de las tablas del artículo sirve para escoger el calibre del conductor; y el dispositivo contra cortocircuito se selecciona con las reglas de la parte correspondiente del artículo.",
      "technical_notes": "Los valores de las tablas y los porcentajes de selección no se reproducen aquí. Confírmalos en la edición aplicable y en la documentación del fabricante.",
      "reviewed": true,
      "published": true
    },
    {
      "id": "134a1d58-3279-58ba-931a-bb8ea561bcc0",
      "article_id": "3946d09e-f746-55a0-ab3d-8f170962cf26",
      "language": "es",
      "explanation": "El Artículo 450 trata la instalación de transformadores: protección contra sobrecorriente del primario y del secundario, ubicación, ventilación y accesibilidad. También incluye reglas para bóvedas de transformadores en los casos en que se requieren.",
      "practical_example": "En un transformador seco instalado en interior: se deja espacio para ventilación y acceso para mantenimiento, y se verifica que haya protección en el primario y en el secundario según lo que indique el artículo para sus tensiones y tipo.",
      "technical_notes": "Los límites de protección dependen de las tensiones y del tipo de transformador; consúltalos en el artículo y la edición aplicable.",
      "reviewed": true,
      "published": true
    },
    {
      "id": "f5bb38df-89af-5784-8cb1-7dec35ed0a8b",
      "article_id": "d9388800-793e-5aab-9e2b-c15ae45c71de",
      "language": "es",
      "explanation": "El Artículo 690 cubre los sistemas solares fotovoltaicos: circuitos de los paneles, inversores y equipo asociado. Entre otros temas, la tensión máxima del sistema se calcula considerando las temperaturas más bajas esperadas, los circuitos requieren medios de desconexión y protección contra sobrecorriente, y existen reglas de apagado rápido en edificios.",
      "practical_example": "Para una cadena de paneles en serie, la tensión de circuito abierto en el día más frío, y no la tensión nominal, define si el inversor y los conductores soportan el sistema.",
      "technical_notes": "Para conectarse a la red también aplica el Artículo 705 y la regulación local. En Honduras, revisa la Norma Técnica de Usuarios Autoproductores (CREE-25-2022) en este catálogo.",
      "reviewed": true,
      "published": true
    },
    {
      "id": "2de347c3-becd-5a40-87b0-453b40206548",
      "article_id": "6519e329-eb41-5197-b284-2c89a702419c",
      "language": "es",
      "explanation": "El Artículo 705 aplica cuando una fuente de energía, por ejemplo una planta solar, opera en paralelo con la red. Se ocupa de los puntos de conexión, los medios de desconexión, la protección contra sobrecorriente de la fuente y del equipo, y de evitar que el sistema energice la red cuando esta está desconectada.",
      "practical_example": "Un sistema solar con inversor conectado a la red debe dejar de inyectar energía cuando la red se pierde, para no poner en riesgo a quienes trabajan en ella.",
      "technical_notes": "La conexión legal a la red depende de la empresa distribuidora y de la regulación local. Revisa CREE-25-2022 en Honduras.",
      "reviewed": true,
      "published": true
    }
  ],
  "sources": [
    {
      "id": "8325c783-9dd4-5822-af5c-f103dee9fd6f",
      "article_id": "cd933008-465e-5ccb-aaab-a791e1094209",
      "source_name": "NFPA — página oficial del NFPA 70",
      "source_url": "https://www.nfpa.org/70",
      "source_type": "official_reference",
      "accessed_at": null,
      "verification_status": "pending_verification"
    },
    {
      "id": "dabfa9c8-684d-53fa-bf82-b1b71f6f5e4a",
      "article_id": "7f548f5f-24c4-5160-83be-2501f4ee0e9b",
      "source_name": "NFPA — página oficial del NFPA 70",
      "source_url": "https://www.nfpa.org/70",
      "source_type": "official_reference",
      "accessed_at": null,
      "verification_status": "pending_verification"
    },
    {
      "id": "8d823db6-5a2b-595e-95c7-93789e52867c",
      "article_id": "78d01f97-7462-5291-938a-3b5a96d5df21",
      "source_name": "NFPA — página oficial del NFPA 70",
      "source_url": "https://www.nfpa.org/70",
      "source_type": "official_reference",
      "accessed_at": null,
      "verification_status": "pending_verification"
    },
    {
      "id": "b97eda54-a67b-5029-9975-0c1dfaec6754",
      "article_id": "d445cbed-5ab6-5234-a6de-367dd5cd8e0e",
      "source_name": "NFPA — página oficial del NFPA 70",
      "source_url": "https://www.nfpa.org/70",
      "source_type": "official_reference",
      "accessed_at": null,
      "verification_status": "pending_verification"
    },
    {
      "id": "0164f72b-b570-50a7-a410-64306f86d056",
      "article_id": "ad7955b8-5d59-5667-a1fc-49306f8b5d9f",
      "source_name": "NFPA — página oficial del NFPA 70",
      "source_url": "https://www.nfpa.org/70",
      "source_type": "official_reference",
      "accessed_at": null,
      "verification_status": "pending_verification"
    },
    {
      "id": "6831c6b1-b778-5363-abd1-31f8d61bbc95",
      "article_id": "a6a16b2e-937f-51ef-be96-da01ff8d8506",
      "source_name": "NFPA — página oficial del NFPA 70",
      "source_url": "https://www.nfpa.org/70",
      "source_type": "official_reference",
      "accessed_at": null,
      "verification_status": "pending_verification"
    },
    {
      "id": "2120d7e2-7748-5bf5-8840-67ba221bd5f4",
      "article_id": "f1de6eca-b4c6-5b57-bc85-d73a29697550",
      "source_name": "NFPA — página oficial del NFPA 70",
      "source_url": "https://www.nfpa.org/70",
      "source_type": "official_reference",
      "accessed_at": null,
      "verification_status": "pending_verification"
    },
    {
      "id": "2f161066-de0c-5a46-b763-6be09334aac4",
      "article_id": "2cc33870-8b00-565d-860c-36e34d489e34",
      "source_name": "NFPA — página oficial del NFPA 70",
      "source_url": "https://www.nfpa.org/70",
      "source_type": "official_reference",
      "accessed_at": null,
      "verification_status": "pending_verification"
    },
    {
      "id": "90ca69f2-d228-5bc5-bd9b-21eb3a9b4184",
      "article_id": "05c08ae2-7349-5c0d-b479-dc446d7e4f56",
      "source_name": "NFPA — página oficial del NFPA 70",
      "source_url": "https://www.nfpa.org/70",
      "source_type": "official_reference",
      "accessed_at": null,
      "verification_status": "pending_verification"
    },
    {
      "id": "c18ff9bd-cad1-551d-85df-81786fa69c59",
      "article_id": "879c383b-bbbc-50d1-ba98-f91266442066",
      "source_name": "NFPA — página oficial del NFPA 70",
      "source_url": "https://www.nfpa.org/70",
      "source_type": "official_reference",
      "accessed_at": null,
      "verification_status": "pending_verification"
    },
    {
      "id": "67d5ad5d-64e9-5f3d-bd95-0b01338ac26f",
      "article_id": "679b1889-1028-57c1-b023-39e3cdbe0e10",
      "source_name": "NFPA — página oficial del NFPA 70",
      "source_url": "https://www.nfpa.org/70",
      "source_type": "official_reference",
      "accessed_at": null,
      "verification_status": "pending_verification"
    },
    {
      "id": "43b887ae-a099-5b3e-a31c-fd52840ae383",
      "article_id": "b562fa02-2f83-541a-8155-44a60fb98008",
      "source_name": "NFPA — página oficial del NFPA 70",
      "source_url": "https://www.nfpa.org/70",
      "source_type": "official_reference",
      "accessed_at": null,
      "verification_status": "pending_verification"
    },
    {
      "id": "74be0689-aa67-5652-9949-f8e8300024ad",
      "article_id": "495a0593-86ea-55ac-9481-d7db2abfeb85",
      "source_name": "NFPA — página oficial del NFPA 70",
      "source_url": "https://www.nfpa.org/70",
      "source_type": "official_reference",
      "accessed_at": null,
      "verification_status": "pending_verification"
    },
    {
      "id": "6011845e-ba67-5393-934f-9365b8951202",
      "article_id": "c4e168b2-4ad7-5453-9ecd-7e2fb9a67ed9",
      "source_name": "NFPA — página oficial del NFPA 70",
      "source_url": "https://www.nfpa.org/70",
      "source_type": "official_reference",
      "accessed_at": null,
      "verification_status": "pending_verification"
    },
    {
      "id": "d98f546b-d3ca-5e8e-870f-eda148d5aa61",
      "article_id": "dc6e0aec-15e1-5e90-9b98-b8f567f40762",
      "source_name": "NFPA — página oficial del NFPA 70",
      "source_url": "https://www.nfpa.org/70",
      "source_type": "official_reference",
      "accessed_at": null,
      "verification_status": "pending_verification"
    },
    {
      "id": "f05377ca-ff3f-55c7-a387-78c116f43f82",
      "article_id": "8394bfbd-e5a3-5c2b-87ee-2f443acb7e5a",
      "source_name": "NFPA — página oficial del NFPA 70",
      "source_url": "https://www.nfpa.org/70",
      "source_type": "official_reference",
      "accessed_at": null,
      "verification_status": "pending_verification"
    },
    {
      "id": "5966a45a-1405-59ee-a20d-75b20770b5a2",
      "article_id": "3946d09e-f746-55a0-ab3d-8f170962cf26",
      "source_name": "NFPA — página oficial del NFPA 70",
      "source_url": "https://www.nfpa.org/70",
      "source_type": "official_reference",
      "accessed_at": null,
      "verification_status": "pending_verification"
    },
    {
      "id": "92a024a8-7382-518a-b146-6e0491ed5be7",
      "article_id": "ea2fe307-4320-513d-871c-4d9feef3c20d",
      "source_name": "NFPA — página oficial del NFPA 70",
      "source_url": "https://www.nfpa.org/70",
      "source_type": "official_reference",
      "accessed_at": null,
      "verification_status": "pending_verification"
    },
    {
      "id": "d0a2dccb-65db-5cec-a6e9-58fba173882b",
      "article_id": "d9388800-793e-5aab-9e2b-c15ae45c71de",
      "source_name": "NFPA — página oficial del NFPA 70",
      "source_url": "https://www.nfpa.org/70",
      "source_type": "official_reference",
      "accessed_at": null,
      "verification_status": "pending_verification"
    },
    {
      "id": "b81e71fa-493e-5cdb-8de2-dfcc3dbd0b19",
      "article_id": "6519e329-eb41-5197-b284-2c89a702419c",
      "source_name": "NFPA — página oficial del NFPA 70",
      "source_url": "https://www.nfpa.org/70",
      "source_type": "official_reference",
      "accessed_at": null,
      "verification_status": "pending_verification"
    },
    {
      "id": "382cd597-f53e-52d9-b291-ccf445ae57fe",
      "article_id": "48fa5286-12a2-52b4-8a26-fee99339d376",
      "source_name": "Copia en el repositorio ESMAP (Banco Mundial)",
      "source_url": "https://rise.esmap.org/data/files/library/honduras/Energy%20Efficiency/HONDURAS_%20Decree%20404-2013%20General%20Law%20of%20the%20Electric%20Industry..pdf",
      "source_type": "official_document",
      "accessed_at": "2026-12-22",
      "verification_status": "verified"
    },
    {
      "id": "6b8210ca-cedb-50bf-95b6-f942966b1fc9",
      "article_id": "f9f49d4b-edb9-5871-8e6e-560dd16d2b03",
      "source_name": "Tribunal Superior de Cuentas (leyes)",
      "source_url": "https://www.tsc.gob.hn/web/leyes/LEY_CONSTITUTIVA_ENEE.PDF",
      "source_type": "official_document",
      "accessed_at": "2026-12-22",
      "verification_status": "verified"
    },
    {
      "id": "66d8944a-0855-586e-8199-80630a6625d8",
      "article_id": "39be6109-71fb-51b2-bc3c-41e6050e5f17",
      "source_name": "Tribunal Superior de Cuentas (leyes)",
      "source_url": "https://www.tsc.gob.hn/web/leyes/Acuerdo-CREE-25-2022.pdf",
      "source_type": "official_document",
      "accessed_at": "2026-12-22",
      "verification_status": "verified"
    },
    {
      "id": "5b5c616b-ad91-5852-9863-d9a64dbe765e",
      "article_id": "a57e855c-a3da-5a3b-8c55-d99b1abc0164",
      "source_name": "Tribunal Superior de Cuentas (leyes)",
      "source_url": "https://www.tsc.gob.hn/web/leyes/Acuerdo-CREE-64-2023.pdf",
      "source_type": "official_document",
      "accessed_at": "2026-12-22",
      "verification_status": "verified"
    }
  ],
  "tags": [
    {
      "article_id": "cd933008-465e-5ccb-aaab-a791e1094209",
      "tag": "alcance",
      "tag_type": "keyword"
    },
    {
      "article_id": "cd933008-465e-5ccb-aaab-a791e1094209",
      "tag": "general",
      "tag_type": "specialty"
    },
    {
      "article_id": "7f548f5f-24c4-5160-83be-2501f4ee0e9b",
      "tag": "definiciones",
      "tag_type": "keyword"
    },
    {
      "article_id": "7f548f5f-24c4-5160-83be-2501f4ee0e9b",
      "tag": "general",
      "tag_type": "specialty"
    },
    {
      "article_id": "78d01f97-7462-5291-938a-3b5a96d5df21",
      "tag": "espacio de trabajo",
      "tag_type": "keyword"
    },
    {
      "article_id": "78d01f97-7462-5291-938a-3b5a96d5df21",
      "tag": "cortocircuito",
      "tag_type": "keyword"
    },
    {
      "article_id": "78d01f97-7462-5291-938a-3b5a96d5df21",
      "tag": "instalaciones",
      "tag_type": "specialty"
    },
    {
      "article_id": "78d01f97-7462-5291-938a-3b5a96d5df21",
      "tag": "seguridad",
      "tag_type": "specialty"
    },
    {
      "article_id": "d445cbed-5ab6-5234-a6de-367dd5cd8e0e",
      "tag": "circuitos ramales",
      "tag_type": "keyword"
    },
    {
      "article_id": "d445cbed-5ab6-5234-a6de-367dd5cd8e0e",
      "tag": "instalaciones",
      "tag_type": "specialty"
    },
    {
      "article_id": "ad7955b8-5d59-5667-a1fc-49306f8b5d9f",
      "tag": "alimentadores",
      "tag_type": "keyword"
    },
    {
      "article_id": "ad7955b8-5d59-5667-a1fc-49306f8b5d9f",
      "tag": "instalaciones",
      "tag_type": "specialty"
    },
    {
      "article_id": "a6a16b2e-937f-51ef-be96-da01ff8d8506",
      "tag": "cálculo de cargas",
      "tag_type": "keyword"
    },
    {
      "article_id": "a6a16b2e-937f-51ef-be96-da01ff8d8506",
      "tag": "factor de demanda",
      "tag_type": "keyword"
    },
    {
      "article_id": "a6a16b2e-937f-51ef-be96-da01ff8d8506",
      "tag": "carga continua",
      "tag_type": "keyword"
    },
    {
      "article_id": "a6a16b2e-937f-51ef-be96-da01ff8d8506",
      "tag": "cálculo",
      "tag_type": "specialty"
    },
    {
      "article_id": "a6a16b2e-937f-51ef-be96-da01ff8d8506",
      "tag": "instalaciones",
      "tag_type": "specialty"
    },
    {
      "article_id": "f1de6eca-b4c6-5b57-bc85-d73a29697550",
      "tag": "acometida",
      "tag_type": "keyword"
    },
    {
      "article_id": "f1de6eca-b4c6-5b57-bc85-d73a29697550",
      "tag": "instalaciones",
      "tag_type": "specialty"
    },
    {
      "article_id": "2cc33870-8b00-565d-860c-36e34d489e34",
      "tag": "interruptor",
      "tag_type": "keyword"
    },
    {
      "article_id": "2cc33870-8b00-565d-860c-36e34d489e34",
      "tag": "fusible",
      "tag_type": "keyword"
    },
    {
      "article_id": "2cc33870-8b00-565d-860c-36e34d489e34",
      "tag": "sobrecorriente",
      "tag_type": "keyword"
    },
    {
      "article_id": "2cc33870-8b00-565d-860c-36e34d489e34",
      "tag": "protecciones",
      "tag_type": "specialty"
    },
    {
      "article_id": "05c08ae2-7349-5c0d-b479-dc446d7e4f56",
      "tag": "puesta a tierra",
      "tag_type": "keyword"
    },
    {
      "article_id": "05c08ae2-7349-5c0d-b479-dc446d7e4f56",
      "tag": "tierra",
      "tag_type": "keyword"
    },
    {
      "article_id": "05c08ae2-7349-5c0d-b479-dc446d7e4f56",
      "tag": "falla a tierra",
      "tag_type": "keyword"
    },
    {
      "article_id": "05c08ae2-7349-5c0d-b479-dc446d7e4f56",
      "tag": "protecciones",
      "tag_type": "specialty"
    },
    {
      "article_id": "05c08ae2-7349-5c0d-b479-dc446d7e4f56",
      "tag": "seguridad",
      "tag_type": "specialty"
    },
    {
      "article_id": "879c383b-bbbc-50d1-ba98-f91266442066",
      "tag": "canalizaciones",
      "tag_type": "keyword"
    },
    {
      "article_id": "879c383b-bbbc-50d1-ba98-f91266442066",
      "tag": "instalaciones",
      "tag_type": "specialty"
    },
    {
      "article_id": "679b1889-1028-57c1-b023-39e3cdbe0e10",
      "tag": "ampacidad",
      "tag_type": "keyword"
    },
    {
      "article_id": "679b1889-1028-57c1-b023-39e3cdbe0e10",
      "tag": "calibre",
      "tag_type": "keyword"
    },
    {
      "article_id": "679b1889-1028-57c1-b023-39e3cdbe0e10",
      "tag": "conductores",
      "tag_type": "keyword"
    },
    {
      "article_id": "679b1889-1028-57c1-b023-39e3cdbe0e10",
      "tag": "instalaciones",
      "tag_type": "specialty"
    },
    {
      "article_id": "679b1889-1028-57c1-b023-39e3cdbe0e10",
      "tag": "cálculo",
      "tag_type": "specialty"
    },
    {
      "article_id": "b562fa02-2f83-541a-8155-44a60fb98008",
      "tag": "cajas",
      "tag_type": "keyword"
    },
    {
      "article_id": "b562fa02-2f83-541a-8155-44a60fb98008",
      "tag": "instalaciones",
      "tag_type": "specialty"
    },
    {
      "article_id": "495a0593-86ea-55ac-9481-d7db2abfeb85",
      "tag": "interruptores",
      "tag_type": "keyword"
    },
    {
      "article_id": "495a0593-86ea-55ac-9481-d7db2abfeb85",
      "tag": "instalaciones",
      "tag_type": "specialty"
    },
    {
      "article_id": "c4e168b2-4ad7-5453-9ecd-7e2fb9a67ed9",
      "tag": "tomacorrientes",
      "tag_type": "keyword"
    },
    {
      "article_id": "c4e168b2-4ad7-5453-9ecd-7e2fb9a67ed9",
      "tag": "instalaciones",
      "tag_type": "specialty"
    },
    {
      "article_id": "dc6e0aec-15e1-5e90-9b98-b8f567f40762",
      "tag": "tableros",
      "tag_type": "keyword"
    },
    {
      "article_id": "dc6e0aec-15e1-5e90-9b98-b8f567f40762",
      "tag": "panel",
      "tag_type": "keyword"
    },
    {
      "article_id": "dc6e0aec-15e1-5e90-9b98-b8f567f40762",
      "tag": "instalaciones",
      "tag_type": "specialty"
    },
    {
      "article_id": "dc6e0aec-15e1-5e90-9b98-b8f567f40762",
      "tag": "protecciones",
      "tag_type": "specialty"
    },
    {
      "article_id": "8394bfbd-e5a3-5c2b-87ee-2f443acb7e5a",
      "tag": "motores",
      "tag_type": "keyword"
    },
    {
      "article_id": "8394bfbd-e5a3-5c2b-87ee-2f443acb7e5a",
      "tag": "sobrecarga",
      "tag_type": "keyword"
    },
    {
      "article_id": "8394bfbd-e5a3-5c2b-87ee-2f443acb7e5a",
      "tag": "arranque",
      "tag_type": "keyword"
    },
    {
      "article_id": "8394bfbd-e5a3-5c2b-87ee-2f443acb7e5a",
      "tag": "motores",
      "tag_type": "specialty"
    },
    {
      "article_id": "8394bfbd-e5a3-5c2b-87ee-2f443acb7e5a",
      "tag": "protecciones",
      "tag_type": "specialty"
    },
    {
      "article_id": "3946d09e-f746-55a0-ab3d-8f170962cf26",
      "tag": "transformadores",
      "tag_type": "keyword"
    },
    {
      "article_id": "3946d09e-f746-55a0-ab3d-8f170962cf26",
      "tag": "transformadores",
      "tag_type": "specialty"
    },
    {
      "article_id": "3946d09e-f746-55a0-ab3d-8f170962cf26",
      "tag": "protecciones",
      "tag_type": "specialty"
    },
    {
      "article_id": "ea2fe307-4320-513d-871c-4d9feef3c20d",
      "tag": "vehículos eléctricos",
      "tag_type": "keyword"
    },
    {
      "article_id": "ea2fe307-4320-513d-871c-4d9feef3c20d",
      "tag": "carga",
      "tag_type": "keyword"
    },
    {
      "article_id": "ea2fe307-4320-513d-871c-4d9feef3c20d",
      "tag": "energías renovables",
      "tag_type": "specialty"
    },
    {
      "article_id": "d9388800-793e-5aab-9e2b-c15ae45c71de",
      "tag": "solar",
      "tag_type": "keyword"
    },
    {
      "article_id": "d9388800-793e-5aab-9e2b-c15ae45c71de",
      "tag": "fotovoltaico",
      "tag_type": "keyword"
    },
    {
      "article_id": "d9388800-793e-5aab-9e2b-c15ae45c71de",
      "tag": "inversor",
      "tag_type": "keyword"
    },
    {
      "article_id": "d9388800-793e-5aab-9e2b-c15ae45c71de",
      "tag": "energías renovables",
      "tag_type": "specialty"
    },
    {
      "article_id": "6519e329-eb41-5197-b284-2c89a702419c",
      "tag": "interconexión",
      "tag_type": "keyword"
    },
    {
      "article_id": "6519e329-eb41-5197-b284-2c89a702419c",
      "tag": "autoproductor",
      "tag_type": "keyword"
    },
    {
      "article_id": "6519e329-eb41-5197-b284-2c89a702419c",
      "tag": "generación distribuida",
      "tag_type": "keyword"
    },
    {
      "article_id": "6519e329-eb41-5197-b284-2c89a702419c",
      "tag": "energías renovables",
      "tag_type": "specialty"
    },
    {
      "article_id": "48fa5286-12a2-52b4-8a26-fee99339d376",
      "tag": "ley",
      "tag_type": "keyword"
    },
    {
      "article_id": "48fa5286-12a2-52b4-8a26-fee99339d376",
      "tag": "CREE",
      "tag_type": "keyword"
    },
    {
      "article_id": "48fa5286-12a2-52b4-8a26-fee99339d376",
      "tag": "regulación",
      "tag_type": "specialty"
    },
    {
      "article_id": "f9f49d4b-edb9-5871-8e6e-560dd16d2b03",
      "tag": "ENEE",
      "tag_type": "keyword"
    },
    {
      "article_id": "f9f49d4b-edb9-5871-8e6e-560dd16d2b03",
      "tag": "ley",
      "tag_type": "keyword"
    },
    {
      "article_id": "f9f49d4b-edb9-5871-8e6e-560dd16d2b03",
      "tag": "regulación",
      "tag_type": "specialty"
    },
    {
      "article_id": "39be6109-71fb-51b2-bc3c-41e6050e5f17",
      "tag": "autoproductor",
      "tag_type": "keyword"
    },
    {
      "article_id": "39be6109-71fb-51b2-bc3c-41e6050e5f17",
      "tag": "solar",
      "tag_type": "keyword"
    },
    {
      "article_id": "39be6109-71fb-51b2-bc3c-41e6050e5f17",
      "tag": "inyección a la red",
      "tag_type": "keyword"
    },
    {
      "article_id": "39be6109-71fb-51b2-bc3c-41e6050e5f17",
      "tag": "energías renovables",
      "tag_type": "specialty"
    },
    {
      "article_id": "39be6109-71fb-51b2-bc3c-41e6050e5f17",
      "tag": "regulación",
      "tag_type": "specialty"
    },
    {
      "article_id": "a57e855c-a3da-5a3b-8c55-d99b1abc0164",
      "tag": "transmisión",
      "tag_type": "keyword"
    },
    {
      "article_id": "a57e855c-a3da-5a3b-8c55-d99b1abc0164",
      "tag": "conexión a la red",
      "tag_type": "keyword"
    },
    {
      "article_id": "a57e855c-a3da-5a3b-8c55-d99b1abc0164",
      "tag": "regulación",
      "tag_type": "specialty"
    }
  ]
};
