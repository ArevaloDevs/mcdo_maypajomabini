/*
  McDonald's Maypajo Mabini configuration.
  IMPORTANT:
  This GitHub Pages version is a frontend-only system. Data is stored in each
  browser's localStorage. For shared staff/customer data across devices,
  connect the same UI to a backend such as Firebase/Supabase later.
*/
window.MAYPAJO_CONFIG = {
  adminPassword: "MaypajoAdmin2026!",
  storeName: "McDonald's Maypajo Mabini",
  defaultSlots: [
    { id: "default-1", start: "09:00", end: "11:00", capacity: 1, active: true },
    { id: "default-2", start: "11:00", end: "13:00", capacity: 1, active: true },
    { id: "default-3", start: "13:00", end: "15:00", capacity: 1, active: true },
    { id: "default-4", start: "15:00", end: "17:00", capacity: 1, active: true },
    { id: "default-5", start: "17:00", end: "19:00", capacity: 1, active: true },
    { id: "default-6", start: "19:00", end: "21:00", capacity: 1, active: true }
  ],
  blockedDates: []
};
