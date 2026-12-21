import { CurrencyCode, ExchangeRates, Shipment } from '../types';

export function formatPKR(amount: number): string {
  const rounded = Math.round(amount);
  const abs = Math.abs(rounded);
  const formatted = abs.toLocaleString('en-PK');
  return `${rounded < 0 ? '-' : ''}Rs. ${formatted}`;
}

export function formatLakhCrore(amount: number): string {
  const abs = Math.abs(amount);
  const sign = amount < 0 ? '-' : '';
  if (abs >= 10_000_000) {
    return `${sign}${(abs / 10_000_000).toFixed(2)} Crore`;
  }
  if (abs >= 100_000) {
    return `${sign}${(abs / 100_000).toFixed(2)} Lakh`;
  }
  return formatPKR(amount);
}

export function formatForeignCurrency(amount: number, currency: CurrencyCode): string {
  const symbol = currency === 'USD' ? '$' : currency === 'CNY' ? '¥' : '€';
  return `${symbol}${amount.toLocaleString('en-US', { maximumFractionDigits: 0 })}`;
}

export function convertToPKR(
  amount: number,
  currency: CurrencyCode,
  rates: ExchangeRates
): number {
  return Math.round(amount * rates[currency]);
}

export function calculateShipmentLandedCost(shipment: Shipment) {
  const purchaseTotalPkr = Math.round(
    shipment.unitForeignPrice * shipment.quantity * shipment.exchangeRate
  );
  const extraExpensesPkr =
    shipment.freightPkr +
    shipment.customsDutyPkr +
    shipment.clearingAgentPkr +
    shipment.truckRentPkr;
  const totalLandedPkr = purchaseTotalPkr + extraExpensesPkr;
  const perMachineLandedPkr = Math.round(totalLandedPkr / Math.max(1, shipment.quantity));
  const perMachinePurchasePkr = Math.round(purchaseTotalPkr / Math.max(1, shipment.quantity));
  const perMachineExtraPkr = Math.round(extraExpensesPkr / Math.max(1, shipment.quantity));

  return {
    purchaseTotalPkr,
    extraExpensesPkr,
    totalLandedPkr,
    perMachineLandedPkr,
    perMachinePurchasePkr,
    perMachineExtraPkr,
  };
}

export function getWarrantyRemaining(warrantyExpiryDate?: string): {
  isActive: boolean;
  daysLeft: number;
  percentRemaining: number;
} {
  if (!warrantyExpiryDate) {
    return { isActive: false, daysLeft: 0, percentRemaining: 0 };
  }
  const now = new Date();
  const expiry = new Date(warrantyExpiryDate);
  const diffMs = expiry.getTime() - now.getTime();
  const daysLeft = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  const isActive = daysLeft > 0;
  const percentRemaining = Math.max(0, Math.min(100, Math.round((daysLeft / 365) * 100)));
  return { isActive, daysLeft, percentRemaining };
}

export function addMonthsToDate(dateStr: string, months: number): string {
  const d = new Date(dateStr);
  d.setMonth(d.getMonth() + months);
  return d.toISOString().split('T')[0];
}
