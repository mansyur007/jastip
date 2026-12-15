// Halaman detail memakai query ?id= supaya data baru (yang tidak ada saat build) tetap bisa dibuka.
export const tripHref = (id: string) => `/sesi/detail/?id=${encodeURIComponent(id)}`;
export const orderHref = (id: string) => `/pesanan/detail/?id=${encodeURIComponent(id)}`;
export const newOrderHref = (tripId?: string) => (tripId ? `/pesanan/baru/?sesi=${encodeURIComponent(tripId)}` : "/pesanan/baru/");
