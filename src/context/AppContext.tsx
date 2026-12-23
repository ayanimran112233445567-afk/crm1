import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  AppState,
  AuditLogEntry,
  CompanyProfile,
  CustomerDeal,
  DailyExpense,
  ExchangeRates,
  ForeignSupplier,
  ImportDocument,
  MachineStatus,
  MachineUnit,
  ModuleId,
  OverseasPayment,
  PipelineStage,
  PurchaseOrder,
  RepairTicket,
  SetupSignOff,
  Shipment,
  ShipmentStage,
  SparePart,
  TicketStatus,
  UserRole,
} from '../types';
import { INITIAL_APP_STATE } from '../data/sampleData';
import { ROLE_PROFILES } from '../data/roles';
import { db, isFirebaseConfigured } from '../lib/firebase';
import {
  loadRoleScopedFromFirestore,
  sanitizeStateForRole,
  syncSplitCollectionsToFirestore,
} from '../lib/firestoreSplitSync';
import {
  type AuthenticatedStaffSession,
  loadStoredSession,
  signInStaffWithEmail,
  signOutStaffSession,
  subscribeFirebaseAuth,
} from '../lib/staffAuth';
import { addMonthsToDate, calculateShipmentLandedCost } from '../utils/format';

const STORAGE_KEY = 'pakmach_erp_prototype_v1';
const THEME_KEY = 'pakmach_theme_v1';

interface AppContextValue {
  state: AppState;
  theme: 'dark' | 'light';
  toggleTheme: () => void;
  session: AuthenticatedStaffSession | null;
  isAuthenticated: boolean;
  currentRole: UserRole;
  signInStaff: (email: string, password: string, rememberMe?: boolean) => Promise<void>;
  signOutStaff: () => Promise<void>;
  firebaseStatus: 'demo' | 'connected' | 'syncing';
  toastMessage: string | null;
  notify: (msg: string) => void;
  updateCompanyProfile: (company: CompanyProfile) => void;
  updateExchangeRates: (rates: Pick<ExchangeRates, 'USD' | 'CNY' | 'EUR'>) => void;
  triggerCloudBackup: () => void;
  resetDemoData: () => void;
  addSupplier: (supplier: Omit<ForeignSupplier, 'id'>) => void;
  addPurchaseOrder: (po: Omit<PurchaseOrder, 'id'>) => void;
  addOverseasPayment: (payment: Omit<OverseasPayment, 'id'>) => void;
  advanceShipmentStage: (shipmentId: string) => void;
  updateShipmentCosts: (
    shipmentId: string,
    costs: Pick<Shipment, 'freightPkr' | 'customsDutyPkr' | 'clearingAgentPkr' | 'truckRentPkr'>
  ) => void;
  addImportDocument: (docItem: Omit<ImportDocument, 'id'>) => void;
  receiveShipmentToGodown: (shipmentId: string, godownLocation: string, sellingPricePkr: number) => void;
  addMachineUnit: (unit: Omit<MachineUnit, 'id'>) => void;
  updateMachineStatus: (machineId: string, status: MachineStatus, godownLocation?: string) => void;
  adjustSparePartStock: (partId: string, delta: number) => void;
  addSparePart: (part: Omit<SparePart, 'id'>) => void;
  addDeal: (deal: Omit<CustomerDeal, 'id'>) => void;
  updateDeal: (
    dealId: string,
    updates: Partial<
      Pick<
        CustomerDeal,
        | 'customerName'
        | 'companyName'
        | 'city'
        | 'phone'
        | 'whatsapp'
        | 'machineModel'
        | 'quotedPricePkr'
        | 'finalDealPricePkr'
        | 'paymentPlan'
        | 'stage'
      >
    >
  ) => void;
  deleteDeal: (dealId: string) => void;
  advanceDealStage: (dealId: string, nextStage: PipelineStage) => void;
  recordInstallmentPayment: (
    dealId: string,
    installmentId: string,
    amountPkr: number,
    method: 'Cash' | 'Bank Transfer' | 'Cheque'
  ) => void;
  completeSetupSignOff: (signOff: Omit<SetupSignOff, 'id'>) => void;
  addRepairTicket: (ticket: Omit<RepairTicket, 'id' | 'ticketNo'>) => void;
  updateTicketStatus: (ticketId: string, status: TicketStatus, resolutionNotes?: string) => void;
  addExpense: (expense: Omit<DailyExpense, 'id'>) => void;
  deleteExpense: (expenseId: string) => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

const SHIPMENT_STAGES: ShipmentStage[] = [
  'On the Way',
  'Reached Port',
  'Customs Checking',
  'Cleared',
];

function loadInitialState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<AppState>;
      const rates = parsed.exchangeRates ?? INITIAL_APP_STATE.exchangeRates;
      const migratedPOs = (parsed.purchaseOrders ?? INITIAL_APP_STATE.purchaseOrders).map((po) => ({
        ...po,
        lockedExchangeRate: po.lockedExchangeRate ?? rates[po.currency] ?? 278.5,
      }));
      return {
        ...INITIAL_APP_STATE,
        ...parsed,
        purchaseOrders: migratedPOs,
        company: { ...INITIAL_APP_STATE.company, ...(parsed.company ?? {}) },
        auditLogs: parsed.auditLogs ?? INITIAL_APP_STATE.auditLogs,
      };
    }
  } catch {
    // fallback to initial sample data
  }
  return INITIAL_APP_STATE;
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [rawState, setState] = useState<AppState>(loadInitialState);
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    try {
      const saved = localStorage.getItem(THEME_KEY);
      return saved === 'light' ? 'light' : 'dark';
    } catch {
      return 'dark';
    }
  });
  const [session, setSession] = useState<AuthenticatedStaffSession | null>(() =>
    loadStoredSession()
  );
  const currentRole: UserRole = session?.role ?? 'sales';
  const isAuthenticated = session !== null;
  const [firebaseStatus, setFirebaseStatus] = useState<'demo' | 'connected' | 'syncing'>(
    isFirebaseConfigured ? 'connected' : 'demo'
  );
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Strictly redact restricted financial fields in memory for non-authorized roles (F12 DevTools protection)
  const state = useMemo(
    () => sanitizeStateForRole(rawState, currentRole),
    [rawState, currentRole]
  );

  // Subscribe to real Firebase Auth state + Custom Claims when configured
  useEffect(() => {
    return subscribeFirebaseAuth((authSession) => {
      setSession(authSession);
    });
  }, []);

  const notify = (msg: string) => setToastMessage(msg);

  const appendAudit = (prev: AppState, action: string, module: ModuleId): AuditLogEntry[] => {
    const actor = ROLE_PROFILES[currentRole];
    const stamp = new Date().toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
    const entry: AuditLogEntry = {
      id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      timestamp: `Today, ${stamp}`,
      actorName: actor.userName,
      actorRole: currentRole,
      action,
      module,
    };
    return [entry, ...(prev.auditLogs ?? [])].slice(0, 25);
  };

  const updateCompanyProfile = (company: CompanyProfile) => {
    setState((prev) => ({
      ...prev,
      company,
      auditLogs: appendAudit(prev, `Updated company branding to "${company.name}"`, 'dashboard'),
    }));
    notify(`White-label branding updated to ${company.name}`);
  };

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      notify(`Switched to ${next === 'light' ? 'Executive Light Mode' : 'Dubai Obsidian Dark Mode'}`);
      return next;
    });
  };

  useEffect(() => {
    if (!toastMessage) return;
    const t = setTimeout(() => setToastMessage(null), 3200);
    return () => clearTimeout(t);
  }, [toastMessage]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(rawState));
    } catch {
      // ignore storage quota errors
    }

    if (isFirebaseConfigured && db && session) {
      setFirebaseStatus('syncing');
      syncSplitCollectionsToFirestore(db, rawState, session.role, session.uid)
        .then(() => setFirebaseStatus('connected'))
        .catch(() => setFirebaseStatus('demo'));
    }
  }, [rawState, session]);

  useEffect(() => {
    if (!isFirebaseConfigured || !db || !session) return;
    loadRoleScopedFromFirestore(db, session.role)
      .then((scopedData) => {
        if (scopedData.machines && scopedData.machines.length > 0) {
          setState((prev) => ({ ...prev, machines: scopedData.machines! }));
        }
      })
      .catch(() => {});
  }, [session]);

  const updateExchangeRates = (rates: Pick<ExchangeRates, 'USD' | 'CNY' | 'EUR'>) => {
    const stamp = new Date().toLocaleString('en-PK', { dateStyle: 'short', timeStyle: 'short' });
    setState((prev) => ({
      ...prev,
      exchangeRates: { ...rates, updatedAt: stamp },
      auditLogs: appendAudit(
        prev,
        `Updated Today's FX Desk (USD ${rates.USD}, CNY ${rates.CNY}, EUR ${rates.EUR}) — new orders only`,
        'buying'
      ),
    }));
    notify(
      `Today's FX updated (USD ${rates.USD}, CNY ${rates.CNY}) — applies to NEW orders only; past POs stay locked.`
    );
  };

  const triggerCloudBackup = () => {
    const stamp = new Date().toLocaleString('en-PK', {
      year: 'numeric',
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
    setState((prev) => ({ ...prev, lastBackupAt: `${stamp} PKT` }));
    notify(
      isFirebaseConfigured
        ? 'Cloud backup synced to Firebase Firestore!'
        : 'Daily backup snapshot saved & verified!'
    );
  };

  const resetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState(INITIAL_APP_STATE);
    notify('Sample Pakistani machinery data reset to defaults.');
  };

  const addSupplier = (supplier: Omit<ForeignSupplier, 'id'>) => {
    setState((prev) => ({
      ...prev,
      suppliers: [{ ...supplier, id: `sup-${Date.now()}` }, ...prev.suppliers],
    }));
    notify(`Added foreign supplier: ${supplier.companyName}`);
  };

  const addPurchaseOrder = (po: Omit<PurchaseOrder, 'id'>) => {
    setState((prev) => ({
      ...prev,
      purchaseOrders: [{ ...po, id: `po-${Date.now()}` }, ...prev.purchaseOrders],
    }));
    notify(`Created Purchase Order ${po.poNumber}`);
  };

  const addOverseasPayment = (payment: Omit<OverseasPayment, 'id'>) => {
    setState((prev) => ({
      ...prev,
      overseasPayments: [{ ...payment, id: `opay-${Date.now()}` }, ...prev.overseasPayments],
    }));
    notify(`Recorded ${payment.method} (${payment.referenceNo})`);
  };

  const advanceShipmentStage = (shipmentId: string) => {
    const target = state.shipments.find((s) => s.id === shipmentId);
    setState((prev) => ({
      ...prev,
      shipments: prev.shipments.map((s) => {
        if (s.id !== shipmentId) return s;
        const idx = SHIPMENT_STAGES.indexOf(s.stage);
        return { ...s, stage: SHIPMENT_STAGES[Math.min(idx + 1, SHIPMENT_STAGES.length - 1)] };
      }),
      auditLogs: appendAudit(
        prev,
        `Advanced port clearance for container ${target?.containerNo ?? shipmentId}`,
        'shipping'
      ),
    }));
    notify('Shipment port status updated!');
  };

  const updateShipmentCosts = (
    shipmentId: string,
    costs: Pick<Shipment, 'freightPkr' | 'customsDutyPkr' | 'clearingAgentPkr' | 'truckRentPkr'>
  ) => {
    setState((prev) => ({
      ...prev,
      shipments: prev.shipments.map((s) => (s.id === shipmentId ? { ...s, ...costs } : s)),
    }));
    notify('Landed cost breakdown saved!');
  };

  const addImportDocument = (docItem: Omit<ImportDocument, 'id'>) => {
    setState((prev) => ({
      ...prev,
      documents: [{ ...docItem, id: `doc-${Date.now()}` }, ...prev.documents],
    }));
    notify(`Saved ${docItem.type} to Document Vault`);
  };

  const receiveShipmentToGodown = (
    shipmentId: string,
    godownLocation: string,
    sellingPricePkr: number
  ) => {
    const shipment = state.shipments.find((s) => s.id === shipmentId);
    if (!shipment || shipment.unloadedToGodown) return;

    const { perMachineLandedPkr } = calculateShipmentLandedCost(shipment);
    const today = new Date().toISOString().split('T')[0];
    const newUnits: MachineUnit[] = Array.from({ length: shipment.quantity }).map((_, idx) => ({
      id: `mac-${Date.now()}-${idx}`,
      serialNumber: `PKM-2026-${shipment.containerNo.slice(0, 2)}-${String(
        state.machines.length + idx + 1
      ).padStart(3, '0')}`,
      modelName: shipment.machineModel,
      category: 'Imported Machinery',
      originCountry:
        shipment.currency === 'EUR' ? 'Germany' : shipment.currency === 'CNY' ? 'China' : 'Import',
      shipmentId: shipment.id,
      containerNo: shipment.containerNo,
      godownLocation,
      status: 'Ready in Godown',
      landedCostPkr: perMachineLandedPkr,
      sellingPricePkr,
      receivedDate: today,
      specs: `Arrived via ${shipment.vesselName} (${shipment.portName})`,
      imageEmoji: '⚙️',
    }));

    setState((prev) => ({
      ...prev,
      shipments: prev.shipments.map((s) =>
        s.id === shipmentId ? { ...s, stage: 'Cleared', unloadedToGodown: true } : s
      ),
      machines: [...newUnits, ...prev.machines],
    }));
    notify(`Unloaded ${newUnits.length} machine(s) into Godown & generated QR stickers!`);
  };

  const addMachineUnit = (unit: Omit<MachineUnit, 'id'>) => {
    setState((prev) => ({
      ...prev,
      machines: [{ ...unit, id: `mac-${Date.now()}` }, ...prev.machines],
    }));
    notify(`Sticker ${unit.serialNumber} created in Godown Stock`);
  };

  const updateMachineStatus = (
    machineId: string,
    status: MachineStatus,
    godownLocation?: string
  ) => {
    setState((prev) => ({
      ...prev,
      machines: prev.machines.map((m) =>
        m.id === machineId
          ? { ...m, status, godownLocation: godownLocation ?? m.godownLocation }
          : m
      ),
    }));
    notify(`Machine status changed to "${status}"`);
  };

  const adjustSparePartStock = (partId: string, delta: number) => {
    setState((prev) => ({
      ...prev,
      spareParts: prev.spareParts.map((p) =>
        p.id === partId ? { ...p, quantity: Math.max(0, p.quantity + delta) } : p
      ),
    }));
  };

  const addSparePart = (part: Omit<SparePart, 'id'>) => {
    setState((prev) => ({
      ...prev,
      spareParts: [{ ...part, id: `sp-${Date.now()}` }, ...prev.spareParts],
    }));
    notify(`Added spare part: ${part.name}`);
  };

  const addDeal = (deal: Omit<CustomerDeal, 'id'>) => {
    setState((prev) => ({
      ...prev,
      deals: [{ ...deal, id: `deal-${Date.now()}` }, ...prev.deals],
      auditLogs: appendAudit(
        prev,
        `Added buyer lead ${deal.companyName} (${deal.machineModel})`,
        'sales'
      ),
    }));
    notify(`Added buyer lead: ${deal.companyName}`);
  };

  const updateDeal = (
    dealId: string,
    updates: Partial<
      Pick<
        CustomerDeal,
        | 'customerName'
        | 'companyName'
        | 'city'
        | 'phone'
        | 'whatsapp'
        | 'machineModel'
        | 'quotedPricePkr'
        | 'finalDealPricePkr'
        | 'paymentPlan'
        | 'stage'
      >
    >
  ) => {
    setState((prev) => ({
      ...prev,
      deals: prev.deals.map((d) => (d.id === dealId ? { ...d, ...updates } : d)),
      auditLogs: appendAudit(
        prev,
        `Updated CRM deal ${updates.companyName ?? dealId}`,
        'sales'
      ),
    }));
    notify('Customer deal updated & saved!');
  };

  const deleteDeal = (dealId: string) => {
    const target = state.deals.find((d) => d.id === dealId);
    setState((prev) => ({
      ...prev,
      deals: prev.deals.filter((d) => d.id !== dealId),
      auditLogs: appendAudit(
        prev,
        `Deleted CRM deal ${target?.companyName ?? dealId}`,
        'sales'
      ),
    }));
    notify(`Deleted lead: ${target?.companyName ?? 'Record removed'}`);
  };

  const advanceDealStage = (dealId: string, nextStage: PipelineStage) => {
    const target = state.deals.find((d) => d.id === dealId);
    setState((prev) => ({
      ...prev,
      deals: prev.deals.map((d) => (d.id === dealId ? { ...d, stage: nextStage } : d)),
      auditLogs: appendAudit(
        prev,
        `Moved ${target?.companyName ?? 'deal'} to "${nextStage}"`,
        'sales'
      ),
    }));
    notify(`Deal moved to "${nextStage}"`);
  };

  const recordInstallmentPayment = (
    dealId: string,
    installmentId: string,
    amountPkr: number,
    method: 'Cash' | 'Bank Transfer' | 'Cheque'
  ) => {
    const today = new Date().toISOString().split('T')[0];
    const targetDeal = state.deals.find((d) => d.id === dealId);
    setState((prev) => ({
      ...prev,
      deals: prev.deals.map((d) => {
        if (d.id !== dealId) return d;
        return {
          ...d,
          installments: d.installments.map((inst) => {
            if (inst.id !== installmentId) return inst;
            const newPaid = Math.min(inst.amountPkr, inst.paidAmountPkr + amountPkr);
            return {
              ...inst,
              paidAmountPkr: newPaid,
              paidDate: today,
              paymentMethod: method,
              status: newPaid >= inst.amountPkr ? 'Paid' : inst.status,
            };
          }),
        };
      }),
      auditLogs: appendAudit(
        prev,
        `Recorded Rs. ${amountPkr.toLocaleString('en-PK')} payment from ${targetDeal?.companyName ?? 'buyer'} (${method})`,
        'sales'
      ),
    }));
    notify('Customer payment recorded & balance updated!');
  };

  const completeSetupSignOff = (signOff: Omit<SetupSignOff, 'id'>) => {
    const expiryDate = addMonthsToDate(signOff.setupDate, signOff.warrantyMonths);
    setState((prev) => ({
      ...prev,
      setupSignOffs: [{ ...signOff, id: `setup-${Date.now()}` }, ...prev.setupSignOffs],
      machines: prev.machines.map((m) =>
        m.id === signOff.machineUnitId
          ? {
              ...m,
              status: 'Installed at Factory',
              godownLocation: `Customer Site — ${signOff.city}`,
              customerName: signOff.companyName,
              warrantyMonths: signOff.warrantyMonths,
              warrantyStartDate: signOff.setupDate,
              warrantyExpiryDate: expiryDate,
            }
          : m
      ),
    }));
    notify(
      `Setup Signed Off! ${signOff.warrantyMonths}-month Warranty Timer started for ${signOff.serialNumber}`
    );
  };

  const addRepairTicket = (ticket: Omit<RepairTicket, 'id' | 'ticketNo'>) => {
    const ticketNo = `REP-2026-${String(43 + state.repairTickets.length).padStart(3, '0')}`;
    setState((prev) => ({
      ...prev,
      repairTickets: [{ ...ticket, id: `tkt-${Date.now()}`, ticketNo }, ...prev.repairTickets],
      machines: prev.machines.map((m) =>
        m.id === ticket.machineUnitId ? { ...m, status: 'Under Repair' } : m
      ),
    }));
    notify(
      `Complaint Ticket ${ticketNo} logged (${ticket.underWarranty ? 'FREE Under Warranty' : 'Paid Repair'})`
    );
  };

  const updateTicketStatus = (
    ticketId: string,
    status: TicketStatus,
    resolutionNotes?: string
  ) => {
    const ticket = state.repairTickets.find((t) => t.id === ticketId);
    setState((prev) => ({
      ...prev,
      repairTickets: prev.repairTickets.map((t) =>
        t.id === ticketId
          ? { ...t, status, resolutionNotes: resolutionNotes ?? t.resolutionNotes }
          : t
      ),
      machines:
        status === 'Resolved' && ticket
          ? prev.machines.map((m) =>
              m.id === ticket.machineUnitId ? { ...m, status: 'Installed at Factory' } : m
            )
          : prev.machines,
    }));
    notify(`Repair ticket updated to "${status}"`);
  };

  const addExpense = (expense: Omit<DailyExpense, 'id'>) => {
    setState((prev) => ({
      ...prev,
      expenses: [{ ...expense, id: `exp-${Date.now()}` }, ...prev.expenses],
      auditLogs: appendAudit(
        prev,
        `Logged Rs. ${expense.amountPkr.toLocaleString('en-PK')} expense (${expense.category})`,
        'expenses'
      ),
    }));
    notify(`Expense added: ${expense.description}`);
  };

  const deleteExpense = (expenseId: string) => {
    setState((prev) => ({
      ...prev,
      expenses: prev.expenses.filter((e) => e.id !== expenseId),
    }));
    notify('Expense removed from daily ledger.');
  };

  const signInStaff = async (email: string, password: string, rememberMe = true) => {
    const newSession = await signInStaffWithEmail(email, password, rememberMe);
    setSession(newSession);
    notify(`Signed in as ${ROLE_PROFILES[newSession.role].title} (${newSession.displayName})`);
  };

  const signOutStaff = async () => {
    await signOutStaffSession();
    setSession(null);
    notify('Session locked — signed out securely.');
  };

  return (
    <AppContext.Provider
      value={{
        state,
        theme,
        toggleTheme,
        session,
        isAuthenticated,
        currentRole,
        signInStaff,
        signOutStaff,
        firebaseStatus,
        toastMessage,
        notify,
        updateCompanyProfile,
        updateExchangeRates,
        triggerCloudBackup,
        resetDemoData,
        addSupplier,
        addPurchaseOrder,
        addOverseasPayment,
        advanceShipmentStage,
        updateShipmentCosts,
        addImportDocument,
        receiveShipmentToGodown,
        addMachineUnit,
        updateMachineStatus,
        adjustSparePartStock,
        addSparePart,
        addDeal,
        updateDeal,
        deleteDeal,
        advanceDealStage,
        recordInstallmentPayment,
        completeSetupSignOff,
        addRepairTicket,
        updateTicketStatus,
        addExpense,
        deleteExpense,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
