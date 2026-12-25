/* Photographies placées en transparence sous un aplat bleu : blocs de scénarios de l'accueil (assets/img/scenarios), intercalaires du rapport (assets/img/rapport).
   Originaux d'au moins 7 680 px de large, sur Wikimedia Commons. */
const C = "https://commons.wikimedia.org/wiki/File:";
const photo = (sujet, fichier, auteur, licence, licenceUrl) => ({ sujet, page: C + fichier, auteur, licence, licenceUrl });
export const PHOTOS = {
  gibraltar: photo("Détroit de Gibraltar, vu de l’espace", "The_Strait_of_Gibraltar_(iss071e414110).jpg", "NASA, Johnson Space Center", "domaine public", "https://www.nasa.gov/nasa-brand-center/images-and-media/"),
  camion: photo("Camion minier à Chuquicamata, au Chili", "Mina_de_Chuquicamata,_Calama,_Chile,_2016-02-01,_DD_123.JPG", "Diego Delso", "CC BY-SA 4.0", "https://creativecommons.org/licenses/by-sa/4.0"),
  petrolier: photo("Pétrolier à Port Arthur, au Texas", "Crude_Oil_Tanker_in_Port_Arthur,_Texas.jpg", "Quintin Soloviev", "CC0", "https://creativecommons.org/publicdomain/zero/1.0/"),
  eoliennes: photo("Éoliennes et ligne électrique, dans l’East Sussex", "Wind_Turbines_and_Power_Lines,_East_Sussex,_England_-_April_2009.jpg", "Diliff", "CC BY-SA 3.0", "https://creativecommons.org/licenses/by-sa/3.0/"),
  montreal: photo("Conteneurs au port de Montréal", "Containers_at_the_Port_of_Montreal.jpg", "Quintin Soloviev", "CC BY 4.0", "https://creativecommons.org/licenses/by/4.0"),
  achats: photo("Port d’Halifax, au Canada", "Port_of_Halifax_PSA_Atlantic_Hub.jpg", "Quintin Soloviev", "CC BY 4.0", "https://creativecommons.org/licenses/by/4.0"),
  exposition: photo("Mine de cuivre de Chuquicamata, au Chili", "Mina_de_Chuquicamata,_Calama,_Chile,_2016-02-01,_DD_110-112_PAN.JPG", "Diego Delso", "CC BY-SA 4.0", "https://creativecommons.org/licenses/by-sa/4.0"),
  amont: photo("Mine de cuivre et de zinc Kidd, au Canada", "Kidd_Mine_(Glencore_-_Timmins,_Ontario).jpg", "Quintin Soloviev", "CC BY 4.0", "https://creativecommons.org/licenses/by/4.0"),
  crises: photo("Canal de Suez, vu par satellite", "Suez_Canal_ESA385941.jpg", "ESA, contient des données Copernicus Sentinel modifiées (2017)", "CC BY-SA 3.0 IGO", "https://creativecommons.org/licenses/by-sa/3.0/igo/"),
  ruptures: photo("Île de Qeshm, dans le détroit d’Ormuz", "Qeshm_Island,_Iran_ESA23301816.jpeg", "ESA", "Attribution", "https://commons.wikimedia.org/wiki/File:Qeshm_Island,_Iran_ESA23301816.jpeg"),
  impact: photo("Aciérie de Pueblo, aux États-Unis", "EVRAZ_Rocky_Mountain_Steel_Mill.jpg", "Quintin Soloviev", "CC BY 4.0", "https://creativecommons.org/licenses/by/4.0"),
  options: photo("Méthanier à Tenerife, en Espagne", "Buque_gasero_%22LNG_AKWA_IBOM%22._Compañía_NLNG._Tenerife,_España._Spain.jpg", "Carlos Teixidor Cadenas", "CC BY 4.0", "https://creativecommons.org/licenses/by/4.0"),
  fiches: photo("Chargement d’un vraquier, en Californie", "Port_of_West_Sacramento,_loading_a_bulk_carrier.jpg", "Quintin Soloviev", "CC BY 4.0", "https://creativecommons.org/licenses/by/4.0"),
  mois: photo("Raffinerie au bord du Saint-Laurent, à Québec", "Refinery_plume_across_the_ice_covered_St._Lawrence,_Quebec_City.jpg", "Wilfredo Rodríguez (Wilfredor)", "CC0", "https://creativecommons.org/publicdomain/zero/1.0/"),
  plan: photo("Barrage de Pardee, en Californie", "Pardee_Dam_aerial_view.jpg", "Quintin Soloviev", "CC BY 4.0", "https://creativecommons.org/licenses/by/4.0"),
  conclusion: photo("Ligne à haute tension à Ferch, en Allemagne", "Overhead_power_line_in_Ferch_2022-06-19_01.jpg", "Leonhard Lenz", "CC0", "https://creativecommons.org/publicdomain/zero/1.0/"),
  limites: photo("Salar d’Uyuni, en Bolivie", "Salar_de_Uyuni,_Bolivia,_2016-02-04,_DD_10-12_HDR.JPG", "Diego Delso", "CC BY-SA 4.0", "https://creativecommons.org/licenses/by-sa/4.0")
};
