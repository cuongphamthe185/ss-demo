// The demo's 22 HAN → London itineraries (illustrative, not real schedules or
// fares). Times are derived in itinerary.ts from `departLocal` (HAN, UTC+7),
// the block minutes and the layovers; core.test.ts checks every arrival and
// total against the plan's table.
import type { Baggage, ItineraryData, SegmentData, Weekday } from './types'

const DAILY: readonly Weekday[] = [0, 1, 2, 3, 4, 5, 6]

function seg(
  carrier: string,
  number: string,
  from: string,
  to: string,
  blockMin: number,
  aircraft: string,
  operatedBy?: string,
): SegmentData {
  return operatedBy
    ? { carrier, number, from, to, blockMin, aircraft, operatedBy }
    : { carrier, number, from, to, blockMin, aircraft }
}

const pieces = (n: number, kg: number, cabinKg: number): Baggage => ({ pieces: n, kg, cabinKg })
const weight = (kg: number, cabinKg: number): Baggage => ({ pieces: null, kg, cabinKg })

export const FLIGHTS: readonly ItineraryData[] = [
  {
    id: '01', // Vietnam Airlines nonstop, Tue/Thu/Sat/Sun
    departLocal: '00:35',
    segments: [seg('VN', '55', 'HAN', 'LHR', 815, 'Boeing 787-10')],
    layoverMin: [],
    priceUsd: 742,
    operatingDays: [0, 2, 4, 6],
    baggage: pieces(1, 23, 12),
  },
  {
    id: '02',
    departLocal: '18:20',
    segments: [
      seg('QR', '977', 'HAN', 'DOH', 415, 'Boeing 787-8'),
      seg('QR', '15', 'DOH', 'LHR', 445, 'Airbus A380-800'),
    ],
    layoverMin: [210],
    priceUsd: 612,
    operatingDays: DAILY,
    baggage: weight(30, 7),
  },
  {
    id: '03', // Gatwick
    departLocal: '18:20',
    segments: [
      seg('QR', '977', 'HAN', 'DOH', 415, 'Boeing 787-8'),
      seg('QR', '327', 'DOH', 'LGW', 440, 'Boeing 787-9'),
    ],
    layoverMin: [355],
    priceUsd: 574,
    operatingDays: DAILY,
    baggage: weight(30, 7),
  },
  {
    id: '04',
    departLocal: '00:25',
    segments: [
      seg('EK', '395', 'HAN', 'DXB', 405, 'Boeing 777-300ER'),
      seg('EK', '1', 'DXB', 'LHR', 465, 'Airbus A380-800'),
    ],
    layoverMin: [215],
    priceUsd: 655,
    operatingDays: DAILY,
    baggage: weight(30, 7),
  },
  {
    id: '05', // Stansted
    departLocal: '00:25',
    segments: [
      seg('EK', '395', 'HAN', 'DXB', 405, 'Boeing 777-300ER'),
      seg('EK', '65', 'DXB', 'STN', 455, 'Boeing 777-300ER'),
    ],
    layoverMin: [335],
    priceUsd: 588,
    operatingDays: [0, 1, 3, 5, 6],
    baggage: weight(30, 7),
  },
  {
    id: '06',
    departLocal: '22:05',
    segments: [
      seg('TK', '165', 'HAN', 'IST', 680, 'Airbus A350-900'),
      seg('TK', '1979', 'IST', 'LHR', 255, 'Airbus A321neo'),
    ],
    layoverMin: [140],
    priceUsd: 598,
    operatingDays: DAILY,
    baggage: weight(30, 8),
  },
  {
    id: '07', // Gatwick
    departLocal: '22:05',
    segments: [
      seg('TK', '165', 'HAN', 'IST', 680, 'Airbus A350-900'),
      seg('TK', '1999', 'IST', 'LGW', 250, 'Boeing 737 MAX 8'),
    ],
    layoverMin: [215],
    priceUsd: 561,
    operatingDays: [0, 2, 3, 5, 6],
    baggage: weight(30, 8),
  },
  {
    id: '08', // long layover in Singapore
    departLocal: '12:35',
    segments: [
      seg('SQ', '193', 'HAN', 'SIN', 200, 'Airbus A350-900'),
      seg('SQ', '322', 'SIN', 'LHR', 865, 'Airbus A380-800'),
    ],
    layoverMin: [375],
    priceUsd: 705,
    operatingDays: DAILY,
    baggage: weight(30, 7),
  },
  {
    id: '09', // short connection in Hong Kong
    departLocal: '11:05',
    segments: [
      seg('CX', '790', 'HAN', 'HKG', 120, 'Airbus A321neo'),
      seg('CX', '255', 'HKG', 'LHR', 865, 'Airbus A350-1000'),
    ],
    layoverMin: [90],
    priceUsd: 689,
    operatingDays: DAILY,
    baggage: pieces(1, 23, 7),
  },
  {
    id: '10', // two oneworld airlines
    departLocal: '11:05',
    segments: [
      seg('CX', '790', 'HAN', 'HKG', 120, 'Airbus A321neo'),
      seg('BA', '32', 'HKG', 'LHR', 870, 'Boeing 777-300ER'),
    ],
    layoverMin: [535],
    priceUsd: 633,
    operatingDays: DAILY,
    baggage: pieces(1, 23, 7),
  },
  {
    id: '11',
    departLocal: '10:35',
    segments: [
      seg('TG', '561', 'HAN', 'BKK', 110, 'Airbus A321neo'),
      seg('TG', '916', 'BKK', 'LHR', 790, 'Airbus A350-900'),
    ],
    layoverMin: [65],
    priceUsd: 668,
    operatingDays: DAILY,
    baggage: weight(30, 7),
  },
  {
    id: '12', // Korean Air, `since` 1984 in the Lab
    departLocal: '23:15',
    segments: [
      seg('KE', '440', 'HAN', 'ICN', 275, 'Airbus A330-300'),
      seg('KE', '907', 'ICN', 'LHR', 885, 'Boeing 777-300ER'),
    ],
    layoverMin: [290],
    priceUsd: 721,
    operatingDays: DAILY,
    baggage: pieces(1, 23, 10),
  },
  {
    id: '13', // Etihad: no icon file, fallback badge
    departLocal: '19:45',
    segments: [
      seg('EY', '433', 'HAN', 'AUH', 415, 'Boeing 787-9'),
      seg('EY', '11', 'AUH', 'LHR', 460, 'Airbus A380-800'),
    ],
    layoverMin: [180],
    priceUsd: 579,
    operatingDays: DAILY,
    baggage: weight(25, 7),
  },
  {
    id: '14', // cheapest, tail
    departLocal: '14:10',
    segments: [
      seg('CZ', '3048', 'HAN', 'CAN', 110, 'Airbus A321'),
      seg('CZ', '303', 'CAN', 'LHR', 850, 'Boeing 787-9'),
    ],
    layoverMin: [390],
    priceUsd: 498,
    operatingDays: DAILY,
    baggage: pieces(2, 23, 8),
  },
  {
    id: '15', // China Eastern to Gatwick, light tile
    departLocal: '13:20',
    segments: [
      seg('MU', '2058', 'HAN', 'PVG', 220, 'Airbus A320neo'),
      seg('MU', '551', 'PVG', 'LGW', 845, 'Airbus A350-900'),
    ],
    layoverMin: [410],
    priceUsd: 512,
    operatingDays: [0, 1, 2, 4, 6],
    baggage: pieces(2, 23, 8),
  },
  {
    id: '16',
    departLocal: '15:55',
    segments: [
      seg('CA', '904', 'HAN', 'PEK', 225, 'Airbus A321'),
      seg('CA', '937', 'PEK', 'LHR', 715, 'Boeing 777-300ER'),
    ],
    layoverMin: [270],
    priceUsd: 535,
    operatingDays: DAILY,
    baggage: pieces(2, 23, 5),
  },
  {
    id: '17', // EVA Air, two stops, tail
    departLocal: '12:15',
    segments: [
      seg('BR', '398', 'HAN', 'TPE', 165, 'Airbus A321'),
      seg('BR', '67', 'TPE', 'BKK', 225, 'Boeing 777-300ER'),
      seg('BR', '67', 'BKK', 'LHR', 790, 'Boeing 777-300ER'),
    ],
    layoverMin: [285, 80],
    priceUsd: 542,
    operatingDays: DAILY,
    baggage: weight(30, 7),
  },
  {
    id: '18',
    departLocal: '11:15',
    segments: [
      seg('CI', '792', 'HAN', 'TPE', 160, 'Airbus A321neo'),
      seg('CI', '69', 'TPE', 'LHR', 930, 'Airbus A350-900'),
    ],
    layoverMin: [435],
    priceUsd: 549,
    operatingDays: DAILY,
    baggage: weight(30, 7),
  },
  {
    id: '19', // ANA: no icon file, fallback badge
    departLocal: '23:35',
    segments: [
      seg('NH', '858', 'HAN', 'HND', 305, 'Boeing 787-9'),
      seg('NH', '211', 'HND', 'LHR', 890, 'Boeing 777-300ER'),
    ],
    layoverMin: [280],
    priceUsd: 779,
    operatingDays: [0, 1, 3, 5, 6],
    baggage: pieces(2, 23, 10),
  },
  {
    id: '20',
    departLocal: '14:45',
    segments: [
      seg('MH', '753', 'HAN', 'KUL', 190, 'Boeing 737-800'),
      seg('MH', '2', 'KUL', 'LHR', 845, 'Airbus A350-900'),
    ],
    layoverMin: [265],
    priceUsd: 566,
    operatingDays: DAILY,
    baggage: weight(30, 7),
  },
  {
    id: '21', // Air France codeshare, first flight operated by Vietnam Airlines
    departLocal: '23:25',
    segments: [
      seg('AF', '5097', 'HAN', 'CDG', 820, 'Boeing 787-10', 'VN'),
      seg('AF', '1680', 'CDG', 'LHR', 75, 'Airbus A220-300'),
    ],
    layoverMin: [95],
    priceUsd: 698,
    operatingDays: [0, 1, 3, 5, 6],
    baggage: pieces(1, 23, 12),
  },
  {
    id: '22', // SkyTeam + Star Alliance
    departLocal: '23:05',
    segments: [
      seg('VN', '37', 'HAN', 'FRA', 770, 'Boeing 787-9'),
      seg('LH', '920', 'FRA', 'LHR', 100, 'Airbus A320neo'),
    ],
    layoverMin: [155],
    priceUsd: 676,
    operatingDays: [0, 2, 4, 5, 6],
    baggage: pieces(1, 23, 8),
  },
]
