/* Photographies de l'accueil (Wikimedia Commons). h : hauteur de la version de 7 680 px ; fond : couleur moyenne, affichée pendant le chargement ; pos : cadrage. */
const C = "https://commons.wikimedia.org/wiki/File:", BYSA4 = ["CC BY-SA 4.0", "https://creativecommons.org/licenses/by-sa/4.0"], CC0 = ["CC0", "https://creativecommons.org/publicdomain/zero/1.0/"];
const photo = (fichier, auteur, [licence, licenceUrl], h, fond, recadree, pos = "50% 50%") => ({ page: C + fichier, auteur, licence, licenceUrl, h, fond, recadree, pos });
export const PHOTOS = {
  raffinerie: photo("Refinery_plume_across_the_ice_covered_St._Lawrence,_Quebec_City.jpg", "Wilfredo Rodríguez (Wilfredor)", CC0, 4800, "#73757f", true, "50% 20%"),
  suez: photo("Suez_Canal_ESA385941.jpg", "ESA, contient des données Copernicus Sentinel modifiées (2017)", ["CC BY-SA 3.0 IGO", "https://creativecommons.org/licenses/by-sa/3.0/igo/"], 4800, "#835842", true, "52% 40%"),
  gibraltar: photo("The_Strait_of_Gibraltar_(iss071e414110).jpg", "NASA, Johnson Space Center", ["domaine public", "https://www.nasa.gov/nasa-brand-center/images-and-media/"], 5120, "#5d6e79", false),
  camion: photo("Mina_de_Chuquicamata,_Calama,_Chile,_2016-02-01,_DD_123.JPG", "Diego Delso", BYSA4, 5120, "#837f7a", false, "40% 60%"),
  gnl: photo("Buque_gasero_%22LNG_AKWA_IBOM%22._Compañía_NLNG._Tenerife,_España._Spain.jpg", "Carlos Teixidor Cadenas", ["CC BY 4.0", "https://creativecommons.org/licenses/by/4.0"], 4800, "#718993", true, "42% 40%"),
  pylone: photo("Overhead_power_line_in_Ferch_2022-06-19_01.jpg", "Leonhard Lenz", CC0, 5125, "#7b7c73", false, "50% 60%"),
  conteneurs: photo("Port_of_Halifax_PSA_Atlantic_Hub.jpg", "Quintin Soloviev", ["CC BY 4.0", "https://creativecommons.org/licenses/by/4.0"], 5120, "#988d8b", true, "60% 60%"),
  chuquicamata: photo("Mina_de_Chuquicamata,_Calama,_Chile,_2016-02-01,_DD_110-112_PAN.JPG", "Diego Delso", BYSA4, 3840, "#86939e", true),
  uyuni: photo("Salar_de_Uyuni,_Bolivia,_2016-02-04,_DD_10-12_HDR.JPG", "Diego Delso", BYSA4, 4320, "#a3a3a7", false, "50% 50%")
};
/* photographies du rapport seulement */
export const PHOTOS_RAPPORT = {
  penang: photo("Port_of_Penang,_Seberang_Perai_2024.jpg", "HundenvonPenang", BYSA4, 5760, "#5f7f88", false),
  bountiful: photo("Refinery_West_Bountiful_United_States_Patrick_Hendry-532214.jpg", "Patrick Hendry", BYSA4, 4508, "#77736f", false),
  kidd: photo("Kidd_Mine_(Glencore_-_Timmins,_Ontario).jpg", "Quintin Soloviev", ["CC BY 4.0", "https://creativecommons.org/licenses/by/4.0"], 5120, "#6b7160", false),
  acierie: photo("EVRAZ_Rocky_Mountain_Steel_Mill.jpg", "Quintin Soloviev", ["CC BY 4.0", "https://creativecommons.org/licenses/by/4.0"], 5486, "#6f6a68", false)
};
