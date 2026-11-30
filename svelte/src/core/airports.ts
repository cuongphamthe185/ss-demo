import type { Airport, Locale } from './types'

const airport = (
  code: string,
  cityEn: string,
  cityVi: string,
  nameEn: string,
  nameVi: string,
  country: string,
  timeZone: string,
  lat: number,
  lon: number,
): Airport => ({
  code,
  city: { en: cityEn, vi: cityVi },
  name: { en: nameEn, vi: nameVi },
  country,
  timeZone,
  lat,
  lon,
})

const LIST: readonly Airport[] = [
  airport('HAN', 'Hanoi', 'Hà Nội', 'Noi Bai International', 'Sân bay quốc tế Nội Bài', 'VN', 'Asia/Ho_Chi_Minh', 21.221, 105.807),
  airport('LHR', 'London', 'London', 'Heathrow', 'Sân bay Heathrow', 'GB', 'Europe/London', 51.47, -0.454),
  airport('LGW', 'London', 'London', 'Gatwick', 'Sân bay Gatwick', 'GB', 'Europe/London', 51.153, -0.182),
  airport('STN', 'London', 'London', 'Stansted', 'Sân bay Stansted', 'GB', 'Europe/London', 51.885, 0.235),
  airport('DOH', 'Doha', 'Doha', 'Hamad International', 'Sân bay quốc tế Hamad', 'QA', 'Asia/Qatar', 25.273, 51.608),
  airport('DXB', 'Dubai', 'Dubai', 'Dubai International', 'Sân bay quốc tế Dubai', 'AE', 'Asia/Dubai', 25.253, 55.364),
  airport('AUH', 'Abu Dhabi', 'Abu Dhabi', 'Zayed International', 'Sân bay quốc tế Zayed', 'AE', 'Asia/Dubai', 24.433, 54.651),
  airport('IST', 'Istanbul', 'Istanbul', 'Istanbul Airport', 'Sân bay Istanbul', 'TR', 'Europe/Istanbul', 41.262, 28.742),
  airport('SIN', 'Singapore', 'Singapore', 'Changi', 'Sân bay Changi', 'SG', 'Asia/Singapore', 1.364, 103.991),
  airport('HKG', 'Hong Kong', 'Hồng Kông', 'Hong Kong International', 'Sân bay quốc tế Hồng Kông', 'HK', 'Asia/Hong_Kong', 22.308, 113.918),
  airport('BKK', 'Bangkok', 'Bangkok', 'Suvarnabhumi', 'Sân bay Suvarnabhumi', 'TH', 'Asia/Bangkok', 13.69, 100.75),
  airport('ICN', 'Seoul', 'Seoul', 'Incheon International', 'Sân bay quốc tế Incheon', 'KR', 'Asia/Seoul', 37.46, 126.441),
  airport('CAN', 'Guangzhou', 'Quảng Châu', 'Baiyun International', 'Sân bay quốc tế Bạch Vân', 'CN', 'Asia/Shanghai', 23.392, 113.299),
  airport('PVG', 'Shanghai', 'Thượng Hải', 'Pudong International', 'Sân bay quốc tế Phố Đông', 'CN', 'Asia/Shanghai', 31.144, 121.808),
  airport('PEK', 'Beijing', 'Bắc Kinh', 'Capital International', 'Sân bay quốc tế Thủ đô Bắc Kinh', 'CN', 'Asia/Shanghai', 40.08, 116.585),
  airport('TPE', 'Taipei', 'Đài Bắc', 'Taoyuan International', 'Sân bay quốc tế Đào Viên', 'TW', 'Asia/Taipei', 25.077, 121.233),
  airport('HND', 'Tokyo', 'Tokyo', 'Haneda', 'Sân bay Haneda', 'JP', 'Asia/Tokyo', 35.552, 139.78),
  airport('KUL', 'Kuala Lumpur', 'Kuala Lumpur', 'Kuala Lumpur International', 'Sân bay quốc tế Kuala Lumpur', 'MY', 'Asia/Kuala_Lumpur', 2.746, 101.71),
  airport('CDG', 'Paris', 'Paris', 'Charles de Gaulle', 'Sân bay Charles de Gaulle', 'FR', 'Europe/Paris', 49.01, 2.548),
  airport('FRA', 'Frankfurt', 'Frankfurt', 'Frankfurt Airport', 'Sân bay Frankfurt', 'DE', 'Europe/Berlin', 50.033, 8.571),
]

export const AIRPORTS: Readonly<Record<string, Airport>> = Object.fromEntries(
  LIST.map((a) => [a.code, a]),
)

/** The search's origin and the three London airports the demo arrives at. */
export const ORIGIN = 'HAN'
export const LONDON_AIRPORTS = ['LHR', 'LGW', 'STN'] as const

export function getAirport(code: string): Airport {
  const found = AIRPORTS[code]
  if (!found) throw new Error(`Unknown airport ${code}`)
  return found
}

/**
 * The airport's name without the generic words, for tight spots:
 * "Sân bay quốc tế Nội Bài" → "Nội Bài", "Noi Bai International" → "Noi Bai",
 * "Sân bay Heathrow" → "Heathrow", "Istanbul Airport" → "Istanbul".
 */
export function airportShortName(code: string, locale: Locale): string {
  return getAirport(code)
    .name[locale].replace(/^Sân bay\s+(quốc tế\s+)?/i, '')
    .replace(/\s+(International|Airport)$/, '')
}
