import { collection, doc, getDocs, setDoc, type Firestore } from 'firebase/firestore';
import { AppState, MachineUnit, Shipment, UserRole } from '../types';
import { ROLE_PROFILES } from '../data/roles';

/**
 * Database-Level Cost & Profit Privacy Split
 * ------------------------------------------
 * Enforces strict separation between Operational data and Restricted Financial data:
 *
 *   1. `machines/{id}`         -> Operational fields ONLY (NO landedCostPkr!)
 *   2. `machineCosts/{id}`     -> STRICTLY owner & importer ONLY (landedCostPkr, FX, customs)
 *   3. `suppliers/{id}`, `purchaseOrders/{id}`, `overseasPayments/{id}`, `documents/{id}`,
 *      `settings/exchangeRates` -> STRICTLY owner & importer ONLY
 *   4. `expenses/{id}`         -> STRICTLY owner ONLY
 *
 * Non-authorized roles NEVER read or write restricted collections over the wire,
 * AND `sanitizeStateForRole()` redacts restricted fields in browser memory so F12 DevTools
 * cannot inspect foreign prices, customs duties, landed costs, or profit margins.
 */

export function sanitizeStateForRole(fullState: AppState, role: UserRole): AppState {
  const profile = ROLE_PROFILES[role];

  const scopedMachines: MachineUnit[] = fullState.machines.map((m) => ({
    ...m,
    landedCostPkr: profile.canSeeLandedCost ? m.landedCostPkr : 0,
  }));

  const scopedShipments: Shipment[] =
    role === 'owner' || role === 'importer'
      ? fullState.shipments
      : role === 'godown'
      ? fullState.shipments.map((s) => ({
          ...s,
          unitForeignPrice: 0,
          exchangeRate: 0,
          freightPkr: 0,
          customsDutyPkr: 0,
          clearingAgentPkr: 0,
          truckRentPkr: 0,
        }))
      : [];

  return {
    ...fullState,
    suppliers: profile.canSeeForeignPrice ? fullState.suppliers : [],
    purchaseOrders: profile.canSeeForeignPrice ? fullState.purchaseOrders : [],
    overseasPayments: profile.canSeeForeignPrice ? fullState.overseasPayments : [],
    documents: profile.canSeeForeignPrice ? fullState.documents : [],
    shipments: scopedShipments,
    machines: scopedMachines,
    deals: role === 'owner' || role === 'sales' ? fullState.deals : [],
    expenses: profile.canSeeExpenses ? fullState.expenses : [],
  };
}

/**
 * Syncs role-permitted slices into segregated Firestore collections that match `firestore.rules`.
 * Never dumps costs/profits into a single shared document.
 */
export async function syncSplitCollectionsToFirestore(
  db: Firestore,
  state: AppState,
  role: UserRole,
  uid: string
): Promise<void> {
  const nowIso = new Date().toISOString();
  const profile = ROLE_PROFILES[role];

  // 1. Operational Machines (STRICTLY stripped of `landedCostPkr`)
  if (role === 'owner' || role === 'godown') {
    await Promise.all(
      state.machines.map((m) => {
        const { landedCostPkr: _redacted, ...operationalMachine } = m;
        void _redacted;
        return setDoc(
          doc(db, 'machines', m.id),
          {
            ...operationalMachine,
            updatedAt: nowIso,
            updatedBy: uid,
          },
          { merge: true }
        );
      })
    );
  }

  // 2. Restricted Machine Landed Costs — SEPARATE `machineCosts` collection (owner & importer ONLY)
  if (profile.canSeeLandedCost && (role === 'owner' || role === 'importer')) {
    await Promise.all(
      state.machines.map((m) =>
        setDoc(
          doc(db, 'machineCosts', m.id),
          {
            machineId: m.id,
            serialNumber: m.serialNumber,
            shipmentId: m.shipmentId,
            landedCostPkr: m.landedCostPkr,
            updatedAt: nowIso,
            updatedBy: uid,
          },
          { merge: true }
        )
      )
    );
  }

  // 3. Restricted Foreign Buying & Exchange Rates (owner & importer ONLY)
  if (profile.canSeeForeignPrice && (role === 'owner' || role === 'importer')) {
    await setDoc(
      doc(db, 'settings', 'exchangeRates'),
      { ...state.exchangeRates, updatedAt: nowIso, updatedBy: uid },
      { merge: true }
    );
  }

  // 4. Restricted Daily Expenses (STRICTLY owner ONLY)
  if (profile.canSeeExpenses && role === 'owner') {
    await Promise.all(
      state.expenses.map((exp) =>
        setDoc(
          doc(db, 'expenses', exp.id),
          {
            ...exp,
            updatedAt: nowIso,
            updatedBy: uid,
          },
          { merge: true }
        )
      )
    );
  }
}

/**
 * Loads ONLY collections authorized for the signed-in role from Firestore.
 * Restricted staff never query `machineCosts`, `suppliers`, `purchaseOrders`, `overseasPayments`, or `expenses`.
 */
export async function loadRoleScopedFromFirestore(
  db: Firestore,
  role: UserRole
): Promise<Partial<AppState>> {
  const result: Partial<AppState> = {};
  const profile = ROLE_PROFILES[role];

  try {
    if (role === 'owner' || role === 'godown' || role === 'sales' || role === 'technician') {
      const machinesSnap = await getDocs(collection(db, 'machines'));
      if (!machinesSnap.empty) {
        const costMap = new Map<string, number>();

        // ONLY owner/importer can read the separate `machineCosts` collection
        if (profile.canSeeLandedCost) {
          const costsSnap = await getDocs(collection(db, 'machineCosts'));
          costsSnap.forEach((cDoc) => {
            const cData = cDoc.data() as { machineId?: string; landedCostPkr?: number };
            if (cData.machineId && typeof cData.landedCostPkr === 'number') {
              costMap.set(cData.machineId, cData.landedCostPkr);
            }
          });
        }

        result.machines = machinesSnap.docs.map((d) => {
          const raw = d.data() as MachineUnit;
          return {
            ...raw,
            id: d.id,
            landedCostPkr: profile.canSeeLandedCost ? costMap.get(d.id) ?? 0 : 0,
          };
        });
      }
    }
  } catch {
    // Graceful fallback to local data if Firestore rules or network reject
  }

  return result;
}
