import { MON_TO_FRI, Weekday } from "../../domain/weekday";

import type { InsertAbsence, InsertCleaner, InsertCustomer } from "../../types";
import type { SeedVisit, SeedWeeklyVisit } from "./types";

export const CLEANERS: InsertCleaner[] = [
  {
    id: 1,
    name: "Anna Virtanen",
    area: "Kallio",
    workDays: MON_TO_FRI,
    workStart: "08:00",
    workEnd: "16:00",
  },
  {
    id: 2,
    name: "Mikko Laine",
    area: "Kallio",
    workDays: MON_TO_FRI,
    workStart: "08:00",
    workEnd: "16:00",
  },
  {
    id: 3,
    name: "Laura Nieminen",
    area: "Espoo keskus",
    workDays: MON_TO_FRI,
    workStart: "08:00",
    workEnd: "16:00",
  },
  {
    id: 4,
    name: "Pekka Korhonen",
    area: "Espoo keskus",
    workDays: MON_TO_FRI,
    workStart: "08:00",
    workEnd: "16:00",
  },
  {
    id: 5,
    name: "Sari Mäkinen",
    area: "Tikkurila",
    workDays: [Weekday.Mon, Weekday.Tue, Weekday.Wed],
    workStart: "08:00",
    workEnd: "16:00",
  },
  {
    id: 6,
    name: "Timo Heikkinen",
    area: "Tikkurila",
    workDays: MON_TO_FRI,
    workStart: "08:00",
    workEnd: "16:00",
  },
  {
    id: 7,
    name: "Jari Koskinen",
    area: "Lauttasaari",
    workDays: MON_TO_FRI,
    workStart: "10:00",
    workEnd: "18:00",
  },
  {
    id: 8,
    name: "Elina Järvinen",
    area: "Lauttasaari",
    workDays: MON_TO_FRI,
    workStart: "08:00",
    workEnd: "16:00",
  },
];

// Street addresses are made up; postal codes and cities are real for each area
export const CUSTOMERS: InsertCustomer[] = [
  {
    id: 2,
    firstName: "Katja",
    lastName: "Lindholm",
    streetAddress: "Kalliorinne 5 A 3",
    postalCode: "00530",
    city: "Helsinki",
    area: "Kallio",
    squareMeters: 90,
    notes: "Koira, ystävällinen",
    regularCleanerId: 1, // Anna
  },
  {
    id: 3,
    firstName: "Matti",
    lastName: "Ahonen",
    streetAddress: "Torkkelinrinne 8 C 14",
    postalCode: "00500",
    city: "Helsinki",
    area: "Kallio",
    squareMeters: 85,
    notes: "",
    regularCleanerId: 2, // Mikko
  },
  {
    id: 4,
    firstName: "Mikael",
    lastName: "Rantanen",
    streetAddress: "Kirkkojärvenpolku 3",
    postalCode: "02770",
    city: "Espoo",
    area: "Espoo keskus",
    squareMeters: 85,
    notes: "Koira, ystävällinen",
    regularCleanerId: 3, // Laura
  },
  {
    id: 5,
    firstName: "Sanna",
    lastName: "Lehto",
    streetAddress: "Siltakuja 6 A 2",
    postalCode: "02770",
    city: "Espoo",
    area: "Espoo keskus",
    squareMeters: 45,
    notes: "Ovikoodi asiakkaalta",
    regularCleanerId: 3, // Laura
  },
  {
    id: 6,
    firstName: "Kari",
    lastName: "Hakala",
    streetAddress: "Lähdeniitty 14",
    postalCode: "02770",
    city: "Espoo",
    area: "Espoo keskus",
    squareMeters: 60,
    notes: "",
    regularCleanerId: 4, // Pekka
  },
  {
    id: 7,
    firstName: "Hanna",
    lastName: "Salo",
    streetAddress: "Jokirantakuja 4 B 9",
    postalCode: "01300",
    city: "Vantaa",
    area: "Tikkurila",
    squareMeters: 50,
    notes: "Allergia: ei hajusteita",
    regularCleanerId: 5, // Sari
  },
  {
    id: 8,
    firstName: "Liisa",
    lastName: "Turunen",
    streetAddress: "Lähdepolku 2 A 4",
    postalCode: "01300",
    city: "Vantaa",
    area: "Tikkurila",
    squareMeters: 80,
    notes: "Avain naapurilla (A 3)",
    regularCleanerId: 6, // Timo
  },
  {
    id: 9,
    firstName: "Juha",
    lastName: "Peltonen",
    streetAddress: "Ratapihankuja 11",
    postalCode: "01300",
    city: "Vantaa",
    area: "Tikkurila",
    squareMeters: 70,
    notes: "",
    regularCleanerId: 6, // Timo
  },
  {
    id: 10,
    firstName: "Antti",
    lastName: "Aaltonen",
    streetAddress: "Merituulentie 3 C 15",
    postalCode: "00200",
    city: "Helsinki",
    area: "Lauttasaari",
    squareMeters: 55,
    notes: "Kissa, ei saa päästää parvekkeelle",
    regularCleanerId: 7, // Jari
  },
  {
    id: 11,
    firstName: "Riitta",
    lastName: "Kivinen",
    streetAddress: "Saarenkärjenpolku 7",
    postalCode: "00210",
    city: "Helsinki",
    area: "Lauttasaari",
    squareMeters: 40,
    notes: "Parketti, vain nihkeäpyyhintä",
    regularCleanerId: 8, // Elina
  },
  {
    id: 12,
    firstName: "Ville",
    lastName: "Manninen",
    streetAddress: "Ulapankuja 9 A 6",
    postalCode: "00200",
    city: "Helsinki",
    area: "Lauttasaari",
    squareMeters: 35,
    notes: "Etätöissä kotona, työhuone siivotaan viimeisenä",
    regularCleanerId: 8, // Elina
  },
];

export const ABSENCES: InsertAbsence[] = [
  {
    cleanerId: 1, // Anna
    startDate: "2027-01-11",
    endDate: "2027-01-22",
    type: "VACATION",
  },
  {
    cleanerId: 7, // Jari
    startDate: "2027-02-15",
    endDate: "2027-02-19",
    type: "SICK",
  },
  {
    cleanerId: 4, // Pekka
    startDate: "2026-12-14",
    endDate: "2026-12-15",
    type: "OTHER",
  },
];

export const ONE_OFF_VISITS: SeedVisit[] = [
  {
    cleanerId: 3, // Laura
    customerId: 4, // Rantanen
    date: "2026-12-02",
    startTime: "08:00",
    durationMin: 180,
  },
  {
    cleanerId: 4, // Pekka
    customerId: 6, // Hakala
    date: "2026-12-03",
    startTime: "12:00",
    durationMin: 120,
  },
  {
    cleanerId: 5, // Sari
    customerId: 7, // Salo
    date: "2026-12-07",
    startTime: "09:00",
    durationMin: 120,
  },
  {
    cleanerId: 6, // Timo
    customerId: 9, // Peltonen
    date: "2026-12-09",
    startTime: "13:00",
    durationMin: 150,
  },
  {
    cleanerId: 7, // Jari
    customerId: 10, // Aaltonen
    date: "2026-12-10",
    startTime: "16:00",
    durationMin: 120,
  },
  {
    cleanerId: 8, // Elina
    customerId: 11, // Kivinen
    date: "2026-12-11",
    startTime: "08:30",
    durationMin: 120,
  },
  {
    cleanerId: 2, // Mikko
    customerId: 3, // Ahonen
    date: "2026-12-16",
    startTime: "13:00",
    durationMin: 120,
  },
  {
    cleanerId: 3, // Laura
    customerId: 5, // Lehto
    date: "2027-01-05",
    startTime: "10:00",
    durationMin: 120,
  },
  {
    cleanerId: 2, // Mikko
    customerId: 2, // Lindholm
    date: "2027-01-13",
    startTime: "13:00",
    durationMin: 180,
  },
  {
    cleanerId: 6, // Timo
    customerId: 8, // Turunen
    date: "2027-01-27",
    startTime: "09:00",
    durationMin: 180,
  },
  {
    cleanerId: 3, // Laura
    customerId: 4, // Rantanen
    date: "2027-02-03",
    startTime: "10:00",
    durationMin: 120,
  },
  {
    cleanerId: 8, // Elina
    customerId: 12, // Manninen
    date: "2027-02-10",
    startTime: "12:00",
    durationMin: 120,
  },
  {
    cleanerId: 5, // Sari
    customerId: 7, // Salo
    date: "2027-03-08",
    startTime: "09:00",
    durationMin: 120,
  },
];

export const WEEKLY_VISITS: SeedWeeklyVisit[] = [
  {
    cleanerId: 1, // Anna
    customerId: 2, // Lindholm
    firstDate: "2026-12-01",
    lastDate: "2027-06-29",
    startTime: "09:00",
    durationMin: 180,
  },
  // As many weekly hours as Anna, so a new Kallio customer is offered Anna first (tie -> name)
  {
    cleanerId: 2, // Mikko
    customerId: 3, // Ahonen
    firstDate: "2026-12-01",
    lastDate: "2027-06-29",
    startTime: "13:00",
    durationMin: 180,
  },
];
