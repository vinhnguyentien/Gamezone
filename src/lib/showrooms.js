// Hệ thống showroom (địa chỉ minh họa cho đồ án – cửa hàng không có thật).
// map: tọa độ trung tâm quận để hiện bản đồ OpenStreetMap.
import { CONTACT } from "./contact";

export const SHOWROOMS = [
  {
    id: "hn-cau-giay",
    city: "Hà Nội",
    name: "GameZone Cầu Giấy",
    address: "Quận Cầu Giấy, Hà Nội (địa chỉ minh họa)",
    hours: CONTACT.hours,
    phone: CONTACT.phoneDisplay,
    lat: 21.0333,
    lon: 105.7944,
  },
  {
    id: "hn-dong-da",
    city: "Hà Nội",
    name: "GameZone Đống Đa",
    address: "Quận Đống Đa, Hà Nội (địa chỉ minh họa)",
    hours: CONTACT.hours,
    phone: CONTACT.phoneDisplay,
    lat: 21.0181,
    lon: 105.8297,
  },
  {
    id: "hcm-q10",
    city: "TP. Hồ Chí Minh",
    name: "GameZone Quận 10",
    address: "Quận 10, TP. Hồ Chí Minh (địa chỉ minh họa)",
    hours: CONTACT.hours,
    phone: CONTACT.phoneDisplay,
    lat: 10.7727,
    lon: 106.668,
  },
  {
    id: "dn-hai-chau",
    city: "Đà Nẵng",
    name: "GameZone Hải Châu",
    address: "Quận Hải Châu, Đà Nẵng (địa chỉ minh họa)",
    hours: CONTACT.hours,
    phone: CONTACT.phoneDisplay,
    lat: 16.0544,
    lon: 108.2022,
  },
];

/** Link bản đồ nhúng OpenStreetMap (miễn phí, không cần khóa API). */
export function mapEmbedUrl({ lat, lon }, zoom = 0.02) {
  const bbox = [lon - zoom, lat - zoom, lon + zoom, lat + zoom].join(",");
  return `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat},${lon}`;
}

export function mapLink({ lat, lon }) {
  return `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lon}#map=15/${lat}/${lon}`;
}
