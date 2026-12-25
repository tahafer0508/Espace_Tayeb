/**
 * Order lifecycle, shared by the admin UI and the API.
 *   PENDING → PREPARING → SHIPPED → DELIVERED   (+ CANCELLED anytime before delivery)
 */
export const ORDER_STATUSES = [
  "PENDING",
  "PREPARING",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const STATUS_LABELS: Record<OrderStatus, string> = {
  PENDING: "À traiter",
  PREPARING: "En préparation",
  SHIPPED: "Expédiée",
  DELIVERED: "Livrée",
  CANCELLED: "Annulée",
};

export const STATUS_STYLES: Record<OrderStatus, string> = {
  PENDING: "bg-amber-100 text-amber-800",
  PREPARING: "bg-blue-100 text-blue-800",
  SHIPPED: "bg-violet-100 text-violet-800",
  DELIVERED: "bg-green-100 text-green-800",
  CANCELLED: "bg-red-100 text-red-700",
};

export const STATUS_ICONS: Record<OrderStatus, string> = {
  PENDING: "fa-hourglass-half",
  PREPARING: "fa-box-open",
  SHIPPED: "fa-truck",
  DELIVERED: "fa-circle-check",
  CANCELLED: "fa-ban",
};
