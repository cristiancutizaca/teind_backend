export enum Role {
  SUPER_ADMIN = 'SUPER_ADMIN',
  ADMIN = 'ADMIN',
  CASHIER = 'CASHIER',
}

export enum PaymentMethod {
  CASH = 'CASH',
  YAPE = 'YAPE',
  PLIN = 'PLIN',
  CARD = 'CARD',
  TRANSFER = 'TRANSFER',
  OTHER = 'OTHER',
}

export enum SaleStatus {
  PENDING = 'PENDING',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
  REFUNDED = 'REFUNDED',
}

export enum SaleChannel {
  POS = 'POS',
  ONLINE = 'ONLINE',
}

export enum DocType {
  TICKET = 'TICKET',
  BOLETA = 'BOLETA',
  FACTURA = 'FACTURA',
}

export enum CashDayStatus {
  OPEN = 'OPEN',
  CLOSED = 'CLOSED',
}

export enum CashMovementType {
  IN = 'IN',
  OUT = 'OUT',
}

export enum CashCategory {
  VENTAS = 'VENTAS',
  INGRESO_EXTRA = 'INGRESO_EXTRA',
  GASTO_REPOSICION = 'GASTO_REPOSICION',
  GASTO_VIATICOS = 'GASTO_VIATICOS',
  GASTO_PERSONAL = 'GASTO_PERSONAL',
  GASTO_SERVICIOS = 'GASTO_SERVICIOS',
  GASTO_OTROS = 'GASTO_OTROS',
}

export enum ExtDocType {
  NONE = 'NONE',
  BOLETA = 'BOLETA',
  FACTURA = 'FACTURA',
  RECIBO = 'RECIBO',
  VALE = 'VALE',
  OTRO = 'OTRO',
}

export enum InventoryMovementType {
  IN = 'IN',
  OUT = 'OUT',
  ADJUST = 'ADJUST',
  TRANSFER = 'TRANSFER',
}

export enum LocationType {
  STORE_MAIN = 'STORE_MAIN',
  CENTRAL_WAREHOUSE = 'CENTRAL_WAREHOUSE',
  STORE_WAREHOUSE = 'STORE_WAREHOUSE',
  STORE_FRONT = 'STORE_FRONT',
  ONLINE_RESERVE = 'ONLINE_RESERVE',
  OTHER = 'OTHER',
}

export enum PersonDocType {
  DNI = 'DNI',
  RUC = 'RUC',
  OTHER = 'OTHER',
}
