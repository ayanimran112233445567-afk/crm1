export type UserRole = 'owner' | 'importer' | 'godown' | 'sales' | 'technician';

export type CurrencyCode = 'USD' | 'CNY' | 'EUR';

export interface ExchangeRates {
  USD: number;
  CNY: number;
  EUR: number;
  updatedAt: string;
}

export interface RoleProfile {
  role: UserRole;
  title: string;
  localTitle: string;
  userName: string;
  email: string;
  phone: string;
  description: string;
  privacyNote: string;
  accentColor: string;
  allowedModules: ModuleId[];
  canSeeLandedCost: boolean;
  canSeeForeignPrice: boolean;
  canSeeSalesProfit: boolean;
  canSeeExpenses: boolean;
}

export type ModuleId =
  | 'overview'
  | 'dashboard'
  | 'buying'
  | 'shipping'
  | 'godown'
  | 'sales'
  | 'service'
  | 'expenses';

export interface ForeignSupplier {
  id: string;
  companyName: string;
  country: 'China' | 'Germany' | 'Turkey' | 'Japan' | 'Italy';
  city: string;
  contactPerson: string;
  phone: string;
  whatsapp: string;
  bankName: string;
  swiftOrIban: string;
  catalog: string[];
  rating: number;
}

export type OverseasPaymentMethod = 'Advance Token' | 'Bank Wire (TT)' | 'Bank Guarantee (LC)';

export interface OverseasPayment {
  id: string;
  poId: string;
  date: string;
  method: OverseasPaymentMethod;
  amountForeign: number;
  currency: CurrencyCode;
  exchangeRateUsed: number;
  referenceNo: string;
  notes?: string;
}

export interface PurchaseOrder {
  id: string;
  poNumber: string;
  supplierId: string;
  supplierName: string;
  country: string;
  machineModel: string;
  category: string;
  quantity: number;
  unitPriceForeign: number;
  currency: CurrencyCode;
  /** Exchange rate locked on order date so future FX updates never shift historical PO cost/profit */
  lockedExchangeRate: number;
  orderDate: string;
  readyToShipDate: string;
  status: 'Ordered' | 'In Production' | 'Ready to Ship' | 'Shipped';
}

export type ShipmentStage =
  | 'On the Way'
  | 'Reached Port'
  | 'Customs Checking'
  | 'Cleared';

export interface ImportDocument {
  id: string;
  shipmentId: string;
  type: 'Supplier Invoice' | 'Packing List' | 'Bill of Lading' | 'Customs GD Paper';
  fileName: string;
  uploadedAt: string;
  uploadedBy: string;
  fileSize: string;
  storageUrl?: string;
}

export interface Shipment {
  id: string;
  containerNo: string;
  poId: string;
  poNumber: string;
  machineModel: string;
  quantity: number;
  transportMode: 'Sea Cargo' | 'Air Cargo';
  vesselName: string;
  portName: 'Karachi Port (KICT)' | 'Port Qasim' | 'Lahore Dry Port';
  stage: ShipmentStage;
  etaDate: string;
  unitForeignPrice: number;
  currency: CurrencyCode;
  exchangeRate: number;
  freightPkr: number;
  customsDutyPkr: number;
  clearingAgentPkr: number;
  truckRentPkr: number;
  unloadedToGodown: boolean;
}

export type MachineStatus =
  | 'Ready in Godown'
  | 'Booked'
  | 'On the Way to Customer'
  | 'Installed at Factory'
  | 'Under Repair';

export interface MachineUnit {
  id: string;
  serialNumber: string;
  modelName: string;
  category: string;
  originCountry: string;
  shipmentId: string;
  containerNo: string;
  godownLocation: string;
  status: MachineStatus;
  landedCostPkr: number;
  sellingPricePkr: number;
  receivedDate: string;
  customerId?: string;
  customerName?: string;
  warrantyMonths?: 12 | 24;
  warrantyStartDate?: string;
  warrantyExpiryDate?: string;
  specs: string;
  imageEmoji: string;
}

export interface SparePart {
  id: string;
  sku: string;
  name: string;
  category: 'Blades & Cutters' | 'Belts & Bearings' | 'Motors & Sensors' | 'Lubricants & Tools';
  compatibleWith: string;
  quantity: number;
  minStockAlert: number;
  unitPricePkr: number;
  shelfLocation: string;
}

export type PipelineStage =
  | 'New Call / Inquiry'
  | 'Meeting / Demo'
  | 'Rate Sheet Sent'
  | 'Final Deal Done';

export interface InstallmentRecord {
  id: string;
  label: string;
  dueDate: string;
  amountPkr: number;
  paidAmountPkr: number;
  status: 'Paid' | 'Due Soon' | 'Overdue' | 'Upcoming';
  paidDate?: string;
  paymentMethod?: 'Cash' | 'Bank Transfer' | 'Cheque';
}

export interface CustomerDeal {
  id: string;
  customerName: string;
  companyName: string;
  city: string;
  phone: string;
  whatsapp: string;
  machineModel: string;
  machineUnitId?: string;
  serialNumber?: string;
  stage: PipelineStage;
  quotedPricePkr: number;
  finalDealPricePkr: number;
  warrantyMonths: 12 | 24;
  deliveryDays: string;
  paymentPlan: 'Full Cash' | 'Advance + Delivery' | 'Monthly Installments';
  installments: InstallmentRecord[];
  createdAt: string;
  salesRep: string;
  notes?: string;
}

export interface SetupSignOff {
  id: string;
  machineUnitId: string;
  serialNumber: string;
  modelName: string;
  customerName: string;
  companyName: string;
  city: string;
  technicianName: string;
  setupDate: string;
  warrantyMonths: 12 | 24;
  checklist: {
    unpackedAndInspected: boolean;
    powerWiringChecked: boolean;
    lubricationCalibrated: boolean;
    testRunPassed: boolean;
    operatorTrained: boolean;
  };
  signatureDataUrl: string;
  notes: string;
}

export type TicketStatus = 'Open' | 'Technician Dispatched' | 'Resolved';

export interface RepairTicket {
  id: string;
  ticketNo: string;
  machineUnitId: string;
  serialNumber: string;
  modelName: string;
  customerName: string;
  companyName: string;
  phone: string;
  reportedDate: string;
  issueDescription: string;
  assignedTechnician: string;
  status: TicketStatus;
  underWarranty: boolean;
  estimatedChargePkr: number;
  resolutionNotes?: string;
}

export type ExpenseCategory =
  | 'Office & Godown Rent'
  | 'Staff Salaries'
  | 'Electricity & Utilities'
  | 'Mechanic Petrol & Travel'
  | 'Marketing & Misc';

export interface DailyExpense {
  id: string;
  date: string;
  category: ExpenseCategory;
  description: string;
  amountPkr: number;
  paidBy: string;
}

export interface CompanyProfile {
  name: string;
  shortBrand: string;
  hubSubtitle: string;
  address: string;
  phone: string;
  ntnNumber: string;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actorName: string;
  actorRole: UserRole;
  action: string;
  module: ModuleId;
}

export interface AppState {
  company: CompanyProfile;
  exchangeRates: ExchangeRates;
  suppliers: ForeignSupplier[];
  purchaseOrders: PurchaseOrder[];
  overseasPayments: OverseasPayment[];
  shipments: Shipment[];
  documents: ImportDocument[];
  machines: MachineUnit[];
  spareParts: SparePart[];
  deals: CustomerDeal[];
  setupSignOffs: SetupSignOff[];
  repairTickets: RepairTicket[];
  expenses: DailyExpense[];
  auditLogs: AuditLogEntry[];
  lastBackupAt: string;
}
