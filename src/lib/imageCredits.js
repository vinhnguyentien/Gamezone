// Ảnh sản phẩm lấy từ Wikimedia Commons (giấy phép tự do: Public domain, CC0, CC BY, CC BY-SA).
// Mỗi ảnh ghi rõ tác giả, giấy phép và trang gốc để ghi nguồn đúng yêu cầu giấy phép.
// Sản phẩm không có trong danh sách này dùng ảnh minh họa tự vẽ (public/products/<id>.svg).
// similar: true = không tìm được ảnh tự do đúng mẫu, dùng ảnh sản phẩm cùng loại/cùng dòng và ghi rõ trên trang.

const thumb = (path) => `https://upload.wikimedia.org/wikipedia/commons/thumb/${path}`;
const file = (name) => `https://commons.wikimedia.org/wiki/File:${name}`;

const CC_BY_SA_4 = { license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/" };
const CC_BY_SA_2 = { license: "CC BY-SA 2.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/2.0/" };
const CC_BY_4 = { license: "CC BY 4.0", licenseUrl: "https://creativecommons.org/licenses/by/4.0/" };
const CC_BY_3 = { license: "CC BY 3.0", licenseUrl: "https://creativecommons.org/licenses/by/3.0/" };
const CC_BY_2 = { license: "CC BY 2.0", licenseUrl: "https://creativecommons.org/licenses/by/2.0/" };
const CC0 = { license: "CC0", licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/" };
const PD = { license: "Public domain", licenseUrl: "" };
const CC_BY_SA_3_AT = { license: "CC BY-SA 3.0 AT", licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/at/" };
// Bìa game: ảnh có bản quyền của nhà phát hành, dùng bản độ phân giải thấp theo nguyên tắc sử dụng hợp lý
// (như cách Wikipedia sử dụng) để minh họa sản phẩm trong đồ án học tập.
const FAIR_USE = { license: "Bìa game – sử dụng hợp lý", licenseUrl: "", source: "Wikipedia" };
const enFile = (name) => `https://en.wikipedia.org/wiki/File:${name}`;

export const imageCredits = {
  "pc-gz-starter": {
    url: thumb("d/de/Ricer_gaming_PC_with_CPU_watercooler.jpg/960px-Ricer_gaming_PC_with_CPU_watercooler.jpg"),
    page: file("Ricer_gaming_PC_with_CPU_watercooler.jpg"),
    author: "Benlisquare",
    ...CC_BY_SA_4,
  },
  "pc-gz-pro": {
    url: thumb("b/bd/2025_Wn%C4%99trze_komputera_PC.jpg/960px-2025_Wn%C4%99trze_komputera_PC.jpg"),
    page: file("2025_Wn%C4%99trze_komputera_PC.jpg"),
    author: "Jacek Halicki",
    ...CC_BY_SA_4,
  },
  "pc-gz-ultra": {
    url: thumb("7/78/Gaming_computers_%281%29.jpg/960px-Gaming_computers_%281%29.jpg"),
    page: file("Gaming_computers_(1).jpg"),
    author: "Notdjey",
    ...CC_BY_2,
  },
  "pc-gz-creator": {
    url: thumb("8/86/Water_Cooled_PC.jpg/960px-Water_Cooled_PC.jpg"),
    page: file("Water_Cooled_PC.jpg"),
    author: "Dave Monk",
    ...CC_BY_SA_2,
  },
  "laptop-rog-strix-g16": {
    url: thumb("3/39/ASUS_GL553VD_Light-on_keyboard.jpg/960px-ASUS_GL553VD_Light-on_keyboard.jpg"),
    page: file("ASUS_GL553VD_Light-on_keyboard.jpg"),
    author: "Kent Madsen (Designermadsen)",
    ...CC_BY_SA_2,
  },
  "laptop-legion-5": {
    url: thumb("5/54/Lenovo_legion_%28laptop%29_%26_Lenovo_400_Wireless_%28Mouse%29_IMG_6309ab.jpg/960px-Lenovo_legion_%28laptop%29_%26_Lenovo_400_Wireless_%28Mouse%29_IMG_6309ab.jpg"),
    page: file("Lenovo_legion_(laptop)_%26_Lenovo_400_Wireless_(Mouse)_IMG_6309ab.jpg"),
    author: "Atudu",
    ...CC_BY_SA_4,
  },
  "laptop-nitro-v15": {
    url: thumb("e/e9/Acer_Nitro_V_15_2026-08-15_gaming_laptop_02.jpg/960px-Acer_Nitro_V_15_2026-08-15_gaming_laptop_02.jpg"),
    page: file("Acer_Nitro_V_15_2026-08-15_gaming_laptop_02.jpg"),
    author: "P1898",
    ...CC_BY_4,
  },
  "laptop-msi-katana-15": {
    url: thumb("c/c9/MSI_Gaming_Laptop_on_wood_floor.jpg/960px-MSI_Gaming_Laptop_on_wood_floor.jpg"),
    page: file("MSI_Gaming_Laptop_on_wood_floor.jpg"),
    author: "Kurt Kaiser",
    ...CC0,
  },
  "laptop-hp-victus-16": {
    url: thumb("b/b2/HP_Victus_laptop.jpg/960px-HP_Victus_laptop.jpg"),
    page: file("HP_Victus_laptop.jpg"),
    author: "OhanaUnited",
    ...CC_BY_SA_4,
  },
  "ps5-slim": {
    url: "https://upload.wikimedia.org/wikipedia/commons/4/4b/Playstation_5_mod%C3%A8le_slim_%28%C3%A9dition_standard_avec_lecteur_de_disque_amovible.png",
    page: file("Playstation_5_mod%C3%A8le_slim_(%C3%A9dition_standard_avec_lecteur_de_disque_amovible.png"),
    author: "Back to our history",
    ...CC0,
  },
  "ps5-pro": {
    url: thumb("8/82/PlayStation_5_Pro_no_disc_drive.jpg/960px-PlayStation_5_Pro_no_disc_drive.jpg"),
    page: file("PlayStation_5_Pro_no_disc_drive.jpg"),
    author: "BeatEmUps",
    ...CC_BY_3,
  },
  "ps5-slim-digital": {
    url: thumb("0/03/PS5DigitalEdition.png/960px-PS5DigitalEdition.png"),
    page: file("PS5DigitalEdition.png"),
    author: "Wfrmsf",
    ...CC_BY_SA_4,
  },
  "ps-portal": {
    url: thumb("4/45/PlayStation_Portal.jpg/960px-PlayStation_Portal.jpg"),
    page: file("PlayStation_Portal.jpg"),
    author: "ArlindoPereira",
    ...CC_BY_4,
  },
  "ps-vr2": {
    url: thumb("1/16/PlayStation_VR2.jpg/960px-PlayStation_VR2.jpg"),
    page: file("PlayStation_VR2.jpg"),
    author: "ArlindoPereira",
    ...CC_BY_4,
  },
  "xbox-series-x": {
    url: thumb("1/12/Xbox_Series_X_2.jpg/960px-Xbox_Series_X_2.jpg"),
    page: file("Xbox_Series_X_2.jpg"),
    author: "Der. Bellemer",
    ...CC_BY_SA_4,
  },
  "xbox-series-s": {
    url: thumb("5/54/Xbox_Series_S_with_controller.jpg/960px-Xbox_Series_S_with_controller.jpg"),
    page: file("Xbox_Series_S_with_controller.jpg"),
    author: "AsmodeanUnderscore",
    ...CC_BY_SA_4,
  },
  "xbox-360-slim": {
    url: thumb("7/76/Xbox-360S-Console-Set.jpg/960px-Xbox-360S-Console-Set.jpg"),
    page: file("Xbox-360S-Console-Set.jpg"),
    author: "Evan-Amos",
    ...PD,
  },
  "xbox-one-s-used": {
    url: thumb("6/63/Microsoft-Xbox-One-S-Console-FL.jpg/960px-Microsoft-Xbox-One-S-Console-FL.jpg"),
    page: file("Microsoft-Xbox-One-S-Console-FL.jpg"),
    author: "Evan-Amos",
    ...PD,
  },
  "switch-2": {
    url: thumb("4/4e/Nintendo_Switch_2_in_Docking_Console.jpg/960px-Nintendo_Switch_2_in_Docking_Console.jpg"),
    page: file("Nintendo_Switch_2_in_Docking_Console.jpg"),
    author: "Crisco 1492",
    ...CC_BY_SA_4,
  },
  "switch-2-bundle": {
    url: thumb("5/50/Nintendo_Switch_2_in_Handheld_Mode.jpg/960px-Nintendo_Switch_2_in_Handheld_Mode.jpg"),
    page: file("Nintendo_Switch_2_in_Handheld_Mode.jpg"),
    author: "Crisco 1492",
    ...CC_BY_SA_4,
  },
  "switch-oled": {
    url: thumb("8/80/Nintendo_Switch_%E2%80%93_OLED-Modell%2C_Konsole_und_Dock_20230506.png/960px-Nintendo_Switch_%E2%80%93_OLED-Modell%2C_Konsole_und_Dock_20230506.png"),
    page: file("Nintendo_Switch_%E2%80%93_OLED-Modell,_Konsole_und_Dock_20230506.png"),
    author: "PantheraLeo1359531",
    ...CC_BY_4,
  },
  "switch-lite": {
    url: thumb("e/e4/Nintendo_Switch_Lite_Grey_-_01.jpg/960px-Nintendo_Switch_Lite_Grey_-_01.jpg"),
    page: file("Nintendo_Switch_Lite_Grey_-_01.jpg"),
    author: "DYVER",
    ...CC_BY_SA_4,
  },
  "switch-v2": {
    url: thumb("7/76/Nintendo-Switch-Console-Docked-wJoyConRB.jpg/960px-Nintendo-Switch-Console-Docked-wJoyConRB.jpg"),
    page: file("Nintendo-Switch-Console-Docked-wJoyConRB.jpg"),
    author: "Evan-Amos",
    ...PD,
  },
  "switch-pro-controller": {
    url: thumb("d/d5/Nintendo-Switch-Pro-Controller-FL.jpg/960px-Nintendo-Switch-Pro-Controller-FL.jpg"),
    page: file("Nintendo-Switch-Pro-Controller-FL.jpg"),
    author: "Evan-Amos",
    ...PD,
  },
  dualsense: {
    url: thumb("3/3c/Playstation_DualSense_Controller.png/960px-Playstation_DualSense_Controller.png"),
    page: file("Playstation_DualSense_Controller.png"),
    author: "Alex Cochrane",
    ...CC_BY_SA_4,
  },
  "xbox-controller": {
    url: thumb("c/cb/Xbox_Series_Controller_Carbon_Black.jpg/960px-Xbox_Series_Controller_Carbon_Black.jpg"),
    page: file("Xbox_Series_Controller_Carbon_Black.jpg"),
    author: "uKER",
    ...CC_BY_SA_4,
  },
  "keyboard-gpro-tkl": {
    url: thumb("5/50/Logitech_G_PRO_TKL_gaming_keyboard_-_English_%28United_States%29_layout.jpg/960px-Logitech_G_PRO_TKL_gaming_keyboard_-_English_%28United_States%29_layout.jpg"),
    page: file("Logitech_G_PRO_TKL_gaming_keyboard_-_English_(United_States)_layout.jpg"),
    author: "AzureSaturn",
    ...CC0,
  },
  "monitor-tuf-27": {
    url: thumb("0/0b/ASUS_ROG_Strix_XG32VQR_monitor.jpg/960px-ASUS_ROG_Strix_XG32VQR_monitor.jpg"),
    page: file("ASUS_ROG_Strix_XG32VQR_monitor.jpg"),
    author: "Evan0512",
    ...CC_BY_SA_4,
  },
  // ---- Ảnh thật thay cho 8 ảnh minh họa tự vẽ trước đây ----
  "pc-gz-mini": {
    url: thumb("9/9c/Gaming-PC_20240426_HOF2505-HDR_RAW-Export.png/960px-Gaming-PC_20240426_HOF2505-HDR_RAW-Export.png"),
    page: file("Gaming-PC_20240426_HOF2505-HDR_RAW-Export.png"),
    author: "PantheraLeo1359531",
    ...CC_BY_4,
  },
  "pc-gz-snow": {
    url: thumb("5/54/Gaming-PC_20240426_HOF2511-HDR_RAW-Export.png/960px-Gaming-PC_20240426_HOF2511-HDR_RAW-Export.png"),
    page: file("Gaming-PC_20240426_HOF2511-HDR_RAW-Export.png"),
    author: "PantheraLeo1359531",
    ...CC_BY_4,
  },
  "laptop-dell-g15": {
    url: thumb("5/57/ASUS_TUF_Gaming_5_Pro_Laptop.jpg/960px-ASUS_TUF_Gaming_5_Pro_Laptop.jpg"),
    page: file("ASUS_TUF_Gaming_5_Pro_Laptop.jpg"),
    author: "HuangWending18072009",
    ...CC0,
  },
  "ps5-disc-drive": {
    url: "https://upload.wikimedia.org/wikipedia/commons/4/4b/Playstation_5_mod%C3%A8le_slim_%28%C3%A9dition_standard_avec_lecteur_de_disque_amovible.png",
    page: file("Playstation_5_mod%C3%A8le_slim_(%C3%A9dition_standard_avec_lecteur_de_disque_amovible.png"),
    author: "Back to our history",
    ...CC0,
  },
  "xbox-series-x-digital": {
    url: thumb("3/3f/Xbox_Series_X%E3%81%A8Series_S.jpg/960px-Xbox_Series_X%E3%81%A8Series_S.jpg"),
    page: file("Xbox_Series_X%E3%81%A8Series_S.jpg"),
    author: "Kyu3a",
    ...CC_BY_SA_4,
  },
  "xbox-series-s-1tb": {
    url: thumb("6/6b/Xbox_Series_S_with_controller_and_box.jpg/960px-Xbox_Series_S_with_controller_and_box.jpg"),
    page: file("Xbox_Series_S_with_controller_and_box.jpg"),
    author: "AsmodeanUnderscore",
    ...CC_BY_SA_4,
  },
  "hyperx-cloud-3": {
    url: thumb("0/03/Headset_computer.webp/960px-Headset_computer.webp"),
    page: file("Headset_computer.webp"),
    author: "Wikideas1",
    ...CC0,
  },
  "mouse-deathadder-v3": {
    url: thumb("0/01/Razer_DeathAdder_Elite-front_oblique-ar_16to10-fs_PNr%C2%B00465.jpg/960px-Razer_DeathAdder_Elite-front_oblique-ar_16to10-fs_PNr%C2%B00465.jpg"),
    page: file("Razer_DeathAdder_Elite-front_oblique-ar_16to10-fs_PNr%C2%B00465.jpg"),
    author: "D-Kuru",
    ...CC_BY_SA_3_AT,
  },
  // ---- Đĩa game: bìa game từ Wikipedia ----
  "game-dbz-kakarot": {
    url: "https://upload.wikimedia.org/wikipedia/en/e/e4/Dragon_Ball_Z_Kakarot_logo.png",
    page: enFile("Dragon_Ball_Z_Kakarot_logo.png"),
    author: "© Bandai Namco Entertainment",
    ...FAIR_USE,
  },
  "game-elden-ring": {
    url: "https://upload.wikimedia.org/wikipedia/en/b/b9/Elden_Ring_Box_art.jpg",
    page: enFile("Elden_Ring_Box_art.jpg"),
    author: "© FromSoftware / Bandai Namco",
    ...FAIR_USE,
  },
  "game-gow-ragnarok": {
    url: "https://upload.wikimedia.org/wikipedia/en/e/ee/God_of_War_Ragnar%C3%B6k_cover.jpg",
    page: enFile("God_of_War_Ragnar%C3%B6k_cover.jpg"),
    author: "© Santa Monica Studio / Sony Interactive Entertainment",
    ...FAIR_USE,
  },
  "game-black-myth-wukong": {
    url: "https://upload.wikimedia.org/wikipedia/en/a/a6/Black_Myth_Wukong_cover_art.jpg",
    page: enFile("Black_Myth_Wukong_cover_art.jpg"),
    author: "© Game Science",
    ...FAIR_USE,
  },
};

// ---- Đợt bổ sung: 4 PC, 4 laptop, 4 đĩa game, 2 phụ kiện ----
const CC_BY_SA_3 = { license: "CC BY-SA 3.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/" };
Object.assign(imageCredits, {
  "pc-gz-titan": {
    url: thumb("3/36/Gamingrig.JPG/960px-Gamingrig.JPG"),
    page: file("Gamingrig.JPG"), author: "Lukealderton", ...CC_BY_SA_3,
  },
  "pc-gz-setup": {
    url: thumb("3/31/Gaming_PC-Setup_-_Astaroth-_The_Completed_System.jpg/960px-Gaming_PC-Setup_-_Astaroth-_The_Completed_System.jpg"),
    page: file("Gaming_PC-Setup_-_Astaroth-_The_Completed_System.jpg"), author: "Brian Wong", ...CC_BY_SA_2,
  },
  "pc-gz-phantom": {
    url: thumb("7/76/Gaming-PC_20240426_HOF2520-HDR_RAW-Export.png/960px-Gaming-PC_20240426_HOF2520-HDR_RAW-Export.png"),
    page: file("Gaming-PC_20240426_HOF2520-HDR_RAW-Export.png"), author: "PantheraLeo1359531", ...CC_BY_4,
  },
  "pc-gz-classic": {
    url: thumb("a/a6/Flightline_custom_Art_Deco_PC_Casemod.jpg/960px-Flightline_custom_Art_Deco_PC_Casemod.jpg"),
    page: file("Flightline_custom_Art_Deco_PC_Casemod.jpg"), author: "Intel Free Press", ...CC_BY_SA_2,
  },
  "laptop-acer-nitro-5": {
    url: thumb("8/83/Acer_Nitro_5.jpg/960px-Acer_Nitro_5.jpg"),
    page: file("Acer_Nitro_5.jpg"), author: "AnVuong1222004", ...CC_BY_SA_4,
  },
  "laptop-legion-y7000p": {
    url: thumb("7/7d/Lenovo_Legion_Y7000P_Eclipse_Gray_Laptop.jpg/960px-Lenovo_Legion_Y7000P_Eclipse_Gray_Laptop.jpg"),
    page: file("Lenovo_Legion_Y7000P_Eclipse_Gray_Laptop.jpg"), author: "HuangWending18072009", ...CC0,
  },
  "laptop-msi-gf63": {
    url: thumb("5/51/MSI_Thin_GF63_12UC-667_HOF2207-HDR_RAW-Export.png/960px-MSI_Thin_GF63_12UC-667_HOF2207-HDR_RAW-Export.png"),
    page: file("MSI_Thin_GF63_12UC-667_HOF2207-HDR_RAW-Export.png"), author: "PantheraLeo1359531", ...CC_BY_4,
  },
  "laptop-dell-7559-used": {
    url: thumb("f/f6/Dell_Inspiron_15_7000_%287559%29_%281%29.jpg/960px-Dell_Inspiron_15_7000_%287559%29_%281%29.jpg"),
    page: file("Dell_Inspiron_15_7000_(7559)_(1).jpg"), author: "NOAA National Severe Storms Laboratory", ...PD,
  },
  "game-spiderman-2": {
    url: "https://upload.wikimedia.org/wikipedia/en/0/0f/SpiderMan2PS5BoxArt.jpeg",
    page: enFile("SpiderMan2PS5BoxArt.jpeg"), author: "© Insomniac Games / Sony Interactive Entertainment", ...FAIR_USE,
  },
  "game-ff7-rebirth": {
    url: "https://upload.wikimedia.org/wikipedia/en/7/75/Boxart_for_Final_Fantasy_VII_Rebirth.png",
    page: enFile("Boxart_for_Final_Fantasy_VII_Rebirth.png"), author: "© Square Enix", ...FAIR_USE,
  },
  "game-tekken-8": {
    url: "https://upload.wikimedia.org/wikipedia/en/b/b4/Tekken_8_cover_art.jpg",
    page: enFile("Tekken_8_cover_art.jpg"), author: "© Bandai Namco Entertainment", ...FAIR_USE,
  },
  "game-gran-turismo-7": {
    url: "https://upload.wikimedia.org/wikipedia/en/1/14/Gran_Turismo_7_cover_art.jpg",
    page: enFile("Gran_Turismo_7_cover_art.jpg"), author: "© Polyphony Digital / Sony Interactive Entertainment", ...FAIR_USE,
  },
  "mouse-g502-hero": {
    url: thumb("4/42/G502_Hero.jpg/960px-G502_Hero.jpg"),
    page: file("G502_Hero.jpg"), author: "Spiileer", ...CC0,
  },
  "joycon-2": {
    url: thumb("d/d0/Nintendo_Switch_2_Joy-Con_2_Blue_and_Orange.jpg/960px-Nintendo_Switch_2_Joy-Con_2_Blue_and_Orange.jpg"),
    page: file("Nintendo_Switch_2_Joy-Con_2_Blue_and_Orange.jpg"), author: "Crisco 1492", ...CC_BY_SA_4,
  },
  // ---- Linh kiện, màn hình, hàng cũ (similar: ảnh minh họa, có thể khác mẫu thực tế) ----
  "cpu-i5-14400f": { url: "https://upload.wikimedia.org/wikipedia/commons/thumb/0/01/Intel_Core_i5-13600KF_with_LGA_1700_socket.jpg/960px-Intel_Core_i5-13600KF_with_LGA_1700_socket.jpg", page: "https://commons.wikimedia.org/wiki/File:Intel_Core_i5-13600KF_with_LGA_1700_socket.jpg", author: "Pathfinbird", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0", similar: true },
  "cpu-i7-14700k": { url: "https://upload.wikimedia.org/wikipedia/commons/thumb/0/0c/Intel_Core_i7_13700K.jpg/960px-Intel_Core_i7_13700K.jpg", page: "https://commons.wikimedia.org/wiki/File:Intel_Core_i7_13700K.jpg", author: "4300streetcar", license: "CC BY 4.0", licenseUrl: "https://creativecommons.org/licenses/by/4.0", similar: true },
  "cpu-ryzen5-7600": { url: "https://upload.wikimedia.org/wikipedia/commons/thumb/3/3d/AMD_Ryzen_5_7600_top_IMGP6773_smial_wp.jpg/960px-AMD_Ryzen_5_7600_top_IMGP6773_smial_wp.jpg", page: "https://commons.wikimedia.org/wiki/File:AMD_Ryzen_5_7600_top_IMGP6773_smial_wp.jpg", author: "Smial", license: "FAL", licenseUrl: "https://artlibre.org/licence/lal/en" },
  "cpu-ryzen7-7800x3d": { url: "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a4/AMD%405nmCCD%286nmIOD%29%40Zen4%40Raphael%40Ryzen_5_7600%40100-000001015_BQ_2246SUY_9LS4795W20142_DSC01886-DSC02002.jpg/960px-AMD%405nmCCD%286nmIOD%29%40Zen4%40Raphael%40Ryzen_5_7600%40100-000001015_BQ_2246SUY_9LS4795W20142_DSC01886-DSC02002.jpg", page: "https://commons.wikimedia.org/wiki/File:AMD@5nmCCD(6nmIOD)@Zen4@Raphael@Ryzen_5_7600@100-000001015_BQ_2246SUY_9LS4795W20142_DSC01886-DSC02002.jpg", author: "FritzchensFritz", license: "CC0", licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/deed.en" },
  "main-z790-ddr5": { url: "https://upload.wikimedia.org/wikipedia/commons/thumb/7/7b/Asus-ROG-Strix-Z390-F-Gaming-Motherboard_20201120_DSC6025.jpg/960px-Asus-ROG-Strix-Z390-F-Gaming-Motherboard_20201120_DSC6025.jpg", page: "https://commons.wikimedia.org/wiki/File:Asus-ROG-Strix-Z390-F-Gaming-Motherboard_20201120_DSC6025.jpg", author: "PantheraLeo1359531", license: "CC BY 4.0", licenseUrl: "https://creativecommons.org/licenses/by/4.0", similar: true },
  "main-b650-itx": { url: "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e7/ASUS_ROG_STRIX_Z490-I_GAMING.png/960px-ASUS_ROG_STRIX_Z490-I_GAMING.png", page: "https://commons.wikimedia.org/wiki/File:ASUS_ROG_STRIX_Z490-I_GAMING.png", author: "ASUS", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0", similar: true },
  "ram-ddr4-16gb": { url: "https://upload.wikimedia.org/wikipedia/commons/thumb/7/75/HX318C10FB-8_rear_20160503.jpg/960px-HX318C10FB-8_rear_20160503.jpg", page: "https://commons.wikimedia.org/wiki/File:HX318C10FB-8_rear_20160503.jpg", author: "Kenming Wang", license: "CC BY-SA 2.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/2.0", similar: true },
  "ram-ddr5-32gb": { url: "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d1/Tridentz_red_RAM.JPG/960px-Tridentz_red_RAM.JPG", page: "https://commons.wikimedia.org/wiki/File:Tridentz_red_RAM.JPG", author: "Geni", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0", similar: true },
  "ram-ddr5-64gb": { url: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/53/2023_Pami%C4%99ci_Corsair_Vengeance_RGB.jpg/960px-2023_Pami%C4%99ci_Corsair_Vengeance_RGB.jpg", page: "https://commons.wikimedia.org/wiki/File:2023_Pami%C4%99ci_Corsair_Vengeance_RGB.jpg", author: "Jacek Halicki", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0", similar: true },
  "vga-rtx4060": { url: "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d6/RTX4060TI%E8%AF%84%E6%B5%8B%EF%BC%9A%E5%8F%AA%E6%AF%943060TI%E5%BF%AB10%25_%28%E6%9E%81%E5%AE%A2%E6%B9%BEGeekerwan%29_03.png/960px-RTX4060TI%E8%AF%84%E6%B5%8B%EF%BC%9A%E5%8F%AA%E6%AF%943060TI%E5%BF%AB10%25_%28%E6%9E%81%E5%AE%A2%E6%B9%BEGeekerwan%29_03.png", page: "https://commons.wikimedia.org/wiki/File:RTX4060TI%E8%AF%84%E6%B5%8B%EF%BC%9A%E5%8F%AA%E6%AF%943060TI%E5%BF%AB10%25_(%E6%9E%81%E5%AE%A2%E6%B9%BEGeekerwan)_03.png", author: "极客湾Geekerwan", license: "CC BY 3.0", licenseUrl: "https://creativecommons.org/licenses/by/3.0", similar: true },
  "vga-rtx4070s": { url: "https://upload.wikimedia.org/wikipedia/commons/thumb/b/ba/RTX4060TI%E8%AF%84%E6%B5%8B%EF%BC%9A%E5%8F%AA%E6%AF%943060TI%E5%BF%AB10%25_%28%E6%9E%81%E5%AE%A2%E6%B9%BEGeekerwan%29_06.png/960px-RTX4060TI%E8%AF%84%E6%B5%8B%EF%BC%9A%E5%8F%AA%E6%AF%943060TI%E5%BF%AB10%25_%28%E6%9E%81%E5%AE%A2%E6%B9%BEGeekerwan%29_06.png", page: "https://commons.wikimedia.org/wiki/File:RTX4060TI%E8%AF%84%E6%B5%8B%EF%BC%9A%E5%8F%AA%E6%AF%943060TI%E5%BF%AB10%25_(%E6%9E%81%E5%AE%A2%E6%B9%BEGeekerwan)_06.png", author: "极客湾Geekerwan", license: "CC BY 3.0", licenseUrl: "https://creativecommons.org/licenses/by/3.0", similar: true },
  "vga-rx7800xt": { url: "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a0/7900XT_1.jpg/960px-7900XT_1.jpg", page: "https://commons.wikimedia.org/wiki/File:7900XT_1.jpg", author: "Shinobara", license: "CC BY 4.0", licenseUrl: "https://creativecommons.org/licenses/by/4.0", similar: true },
  "vga-rtx4080s": { url: "https://upload.wikimedia.org/wikipedia/commons/thumb/9/95/RTX_4070_Ti_SUPER_im_Vergleich_mit_anderen_RTX_40er-Karten_%28%E6%9E%81%E5%AE%A2%E6%B9%BEGeekerwan%29_014.png/960px-RTX_4070_Ti_SUPER_im_Vergleich_mit_anderen_RTX_40er-Karten_%28%E6%9E%81%E5%AE%A2%E6%B9%BEGeekerwan%29_014.png", page: "https://commons.wikimedia.org/wiki/File:RTX_4070_Ti_SUPER_im_Vergleich_mit_anderen_RTX_40er-Karten_(%E6%9E%81%E5%AE%A2%E6%B9%BEGeekerwan)_014.png", author: "极客湾Geekerwan", license: "CC BY 3.0", licenseUrl: "https://creativecommons.org/licenses/by/3.0", similar: true },
  "psu-650w-bronze": { url: "https://upload.wikimedia.org/wikipedia/commons/thumb/6/63/Computer_power_supply_units_5399.jpg/960px-Computer_power_supply_units_5399.jpg", page: "https://commons.wikimedia.org/wiki/File:Computer_power_supply_units_5399.jpg", author: "Henry Kellner", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0", similar: true },
  "psu-850w-gold": { url: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/ca/CMPSU-620HX.jpg/960px-CMPSU-620HX.jpg", page: "https://commons.wikimedia.org/wiki/File:CMPSU-620HX.jpg", author: "Reubentg", license: "Public domain", licenseUrl: "", similar: true },
  "case-atx-o11": { url: "https://upload.wikimedia.org/wikipedia/commons/thumb/a/af/PC-Geh%C3%A4use_%22Lian_Li_O11_Dynamic_Evo_XL%22_%28der8auer-Edition%29_20240407_HOF1986-HDR-1_RAW-Export_000213.png/960px-PC-Geh%C3%A4use_%22Lian_Li_O11_Dynamic_Evo_XL%22_%28der8auer-Edition%29_20240407_HOF1986-HDR-1_RAW-Export_000213.png", page: "https://commons.wikimedia.org/wiki/File:PC-Geh%C3%A4use_%22Lian_Li_O11_Dynamic_Evo_XL%22_(der8auer-Edition)_20240407_HOF1986-HDR-1_RAW-Export_000213.png", author: "PantheraLeo1359531", license: "CC BY 4.0", licenseUrl: "https://creativecommons.org/licenses/by/4.0", similar: true },
  "cooler-ak620": { url: "https://upload.wikimedia.org/wikipedia/commons/thumb/3/38/NH-D15_with_classic_fans.jpg/960px-NH-D15_with_classic_fans.jpg", page: "https://commons.wikimedia.org/wiki/File:NH-D15_with_classic_fans.jpg", author: "Kaleb Kloppe", license: "CC BY 2.0", licenseUrl: "https://creativecommons.org/licenses/by/2.0", similar: true },
  "cooler-aio-360": { url: "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e3/NZXT_Kraken_X52_cooler_in_H500i.jpg/960px-NZXT_Kraken_X52_cooler_in_H500i.jpg", page: "https://commons.wikimedia.org/wiki/File:NZXT_Kraken_X52_cooler_in_H500i.jpg", author: "Saucy", license: "CC BY 4.0", licenseUrl: "https://creativecommons.org/licenses/by/4.0", similar: true },
  "ssd-990-1tb": { url: "https://upload.wikimedia.org/wikipedia/commons/thumb/8/81/SSD_Samsung_990_EVO_Plus_2TB%2C_Model_MZ-V9S2T0-2800.jpg/960px-SSD_Samsung_990_EVO_Plus_2TB%2C_Model_MZ-V9S2T0-2800.jpg", page: "https://commons.wikimedia.org/wiki/File:SSD_Samsung_990_EVO_Plus_2TB,_Model_MZ-V9S2T0-2800.jpg", author: "Raimond Spekking", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0" },
  "monitor-msi-oled-4k": { url: "https://upload.wikimedia.org/wikipedia/commons/thumb/1/12/MSI_monitor_2025.jpg/960px-MSI_monitor_2025.jpg", page: "https://commons.wikimedia.org/wiki/File:MSI_monitor_2025.jpg", author: "Rakoon", license: "CC0", licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/deed.en", similar: true },
  "laptop-tuf-f15-used": { url: "https://upload.wikimedia.org/wikipedia/commons/thumb/7/7f/Laptop_Asus.jpg/960px-Laptop_Asus.jpg", page: "https://commons.wikimedia.org/wiki/File:Laptop_Asus.jpg", author: "Losstreak", license: "CC BY 4.0", licenseUrl: "https://creativecommons.org/licenses/by/4.0", similar: true },
  "vga-rtx3060-used": { url: "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4b/MSI_GeForce_RTX_2080_VENTUS_OC_Radiatoren_20201120_DSC6344.jpg/960px-MSI_GeForce_RTX_2080_VENTUS_OC_Radiatoren_20201120_DSC6344.jpg", page: "https://commons.wikimedia.org/wiki/File:MSI_GeForce_RTX_2080_VENTUS_OC_Radiatoren_20201120_DSC6344.jpg", author: "PantheraLeo1359531", license: "CC BY 4.0", licenseUrl: "https://creativecommons.org/licenses/by/4.0", similar: true },
  "main-b760m-ddr4": { url: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c7/Intel_Core_i7-12700K_installed_in_a_computer.jpg/960px-Intel_Core_i7-12700K_installed_in_a_computer.jpg", page: "https://commons.wikimedia.org/wiki/File:Intel_Core_i7-12700K_installed_in_a_computer.jpg", author: "4300streetcar", license: "CC BY 4.0", licenseUrl: "https://creativecommons.org/licenses/by/4.0", similar: true },
  "main-b650m-ddr5": { url: "https://upload.wikimedia.org/wikipedia/commons/thumb/3/3b/Gigabyte_B550_UD_AC-Y1_-_Front.png/960px-Gigabyte_B550_UD_AC-Y1_-_Front.png", page: "https://commons.wikimedia.org/wiki/File:Gigabyte_B550_UD_AC-Y1_-_Front.png", author: "Nicolasfoster", license: "CC0", licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/deed.en", similar: true },
  "case-matx-mesh": { url: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/57/Das_Innenleben_eines_Gaming-PCs_aus_2021_20211126_HOF08246_RAW-Export_20220714004138.png/960px-Das_Innenleben_eines_Gaming-PCs_aus_2021_20211126_HOF08246_RAW-Export_20220714004138.png", page: "https://commons.wikimedia.org/wiki/File:Das_Innenleben_eines_Gaming-PCs_aus_2021_20211126_HOF08246_RAW-Export_20220714004138.png", author: "PantheraLeo1359531", license: "CC BY 4.0", licenseUrl: "https://creativecommons.org/licenses/by/4.0", similar: true },
  "monitor-samsung-g5-32": { url: "https://upload.wikimedia.org/wikipedia/commons/thumb/4/42/ASUS_curved_monitor_20170603.jpg/960px-ASUS_curved_monitor_20170603.jpg", page: "https://commons.wikimedia.org/wiki/File:ASUS_curved_monitor_20170603.jpg", author: "Devan Hsu", license: "CC BY-SA 2.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/2.0", similar: true },
  "monitor-asus-xg27acs": { url: "https://upload.wikimedia.org/wikipedia/commons/thumb/0/0b/ASUS_ROG_Strix_XG32VQR_monitor.jpg/960px-ASUS_ROG_Strix_XG32VQR_monitor.jpg", page: "https://commons.wikimedia.org/wiki/File:ASUS_ROG_Strix_XG32VQR_monitor.jpg", author: "Evan0512", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0", similar: true },
  "monitor-aoc-24g2": { url: "https://upload.wikimedia.org/wikipedia/commons/thumb/0/02/Minitor_led_de_aoc_%2B_rat%C3%B3n.jpg/960px-Minitor_led_de_aoc_%2B_rat%C3%B3n.jpg", page: "https://commons.wikimedia.org/wiki/File:Minitor_led_de_aoc_%2B_rat%C3%B3n.jpg", author: "EEIM", license: "CC BY-SA 3.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0", similar: true },
  "monitor-lg-27gr75q": { url: "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1f/Dell_S3423DWC_unboxing%2C_LG_comparison_front.png/960px-Dell_S3423DWC_unboxing%2C_LG_comparison_front.png", page: "https://commons.wikimedia.org/wiki/File:Dell_S3423DWC_unboxing,_LG_comparison_front.png", author: "XALIRATE", license: "CC BY 4.0", licenseUrl: "https://creativecommons.org/licenses/by/4.0", similar: true },
});

// Hàng cũ dùng chung ảnh với bản mới cùng mẫu
imageCredits["ps5-slim-used"] = imageCredits["ps5-slim"];

/** Ảnh cho banner trang chủ (kèm nguồn). */
export const bannerImages = {
  pc: imageCredits["pc-gz-starter"],
  ps5: {
    url: thumb("1/1b/PlayStation_5_and_DualSense_with_transparent_background.png/960px-PlayStation_5_and_DualSense_with_transparent_background.png"),
    page: file("PlayStation_5_and_DualSense_with_transparent_background.png"),
    author: "Soberian (chỉnh sửa), Osh33m (ảnh gốc)",
    ...CC_BY_SA_4,
  },
  controller: imageCredits["dualsense"],
  kakarot: imageCredits["game-dbz-kakarot"],
  elden: imageCredits["game-elden-ring"],
  bestSeller: imageCredits["switch-2"],
};
