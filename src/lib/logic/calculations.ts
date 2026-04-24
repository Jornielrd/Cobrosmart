/**
 * Motor de cálculos para CobroSmart RD
 * 
 * Dos modos de préstamo:
 * - Cuota Fija (Método Francés): Capital + Interés mezclados en cuota constante
 * - Rédito (Interés Puro): Solo se paga interés, capital se abona por separado
 */

export interface LoanCalculation {
  installmentAmount: number;
  totalInterest: number;
  totalToPay: number;
  schedule: AmortizationPeriod[];
}

export interface AmortizationPeriod {
  period: number;
  payment: number;
  interest: number;
  capital: number;
  balance: number;
}

/**
 * Calcula un préstamo de Cuota Fija (Método Francés / Amortización estándar)
 * 
 * Ejemplo: Préstamo de $10,000 a 5% mensual en 12 cuotas
 *   calculateFixedLoan(10000, 5, 12)
 * 
 * @param amount - Capital del préstamo (ej: 10000)
 * @param ratePerPeriod - Tasa de interés por periodo en porcentaje (ej: 5 para 5%)
 * @param periods - Cantidad total de cuotas
 * @returns Objeto con monto de cuota, interés total, total a pagar y cronograma
 */
export function calculateFixedLoan(
  amount: number,
  ratePerPeriod: number,
  periods: number
): LoanCalculation {
  // Fórmula de cuota fija: A = P * [i(1+i)^n] / [(1+i)^n - 1]
  const i = ratePerPeriod / 100;
  const n = periods;
  
  let installmentAmount: number;
  
  if (i === 0) {
    installmentAmount = amount / n;
  } else {
    installmentAmount = (amount * i * Math.pow(1 + i, n)) / (Math.pow(1 + i, n) - 1);
  }

  const schedule: AmortizationPeriod[] = [];
  let remainingBalance = amount;
  let totalInterest = 0;

  for (let p = 1; p <= n; p++) {
    const interestPayment = remainingBalance * i;
    let capitalPayment = installmentAmount - interestPayment;
    
    // Última cuota: ajustar para eliminar errores de redondeo
    if (p === n) {
      capitalPayment = remainingBalance;
      installmentAmount = capitalPayment + interestPayment;
    }

    remainingBalance -= capitalPayment;
    totalInterest += interestPayment;

    schedule.push({
      period: p,
      payment: Number(installmentAmount.toFixed(2)),
      interest: Number(interestPayment.toFixed(2)),
      capital: Number(capitalPayment.toFixed(2)),
      balance: Number(Math.max(0, remainingBalance).toFixed(2))
    });
  }

  // Recalcular cuota estándar (sin ajuste de última cuota)
  const standardInstallment = i === 0 
    ? amount / n 
    : (amount * i * Math.pow(1 + i, n)) / (Math.pow(1 + i, n) - 1);

  return {
    installmentAmount: Number(standardInstallment.toFixed(2)),
    totalInterest: Number(totalInterest.toFixed(2)),
    totalToPay: Number((amount + totalInterest).toFixed(2)),
    schedule
  };
}

/**
 * Calcula la cuota de un préstamo de Rédito (Interés puro)
 * En este modelo solo se cobra interés. El capital se abona por separado.
 * 
 * Ejemplo: Préstamo de $10,000 a 5% mensual
 *   calculateCreditLoan(10000, 5) → cuota de interés = $500
 * 
 * @param amount - Capital actual del préstamo
 * @param ratePerPeriod - Tasa de interés por periodo en porcentaje (ej: 5 para 5%)
 * @returns Objeto con el monto de la cuota de interés
 */
export function calculateCreditLoan(
  amount: number,
  ratePerPeriod: number
): { installmentAmount: number } {
  const interestOnly = amount * (ratePerPeriod / 100);
  return {
    installmentAmount: Number(interestOnly.toFixed(2))
  };
}

/**
 * Recalcula el interés después de un abono a capital en un préstamo de Rédito
 * 
 * @param currentBalance - Balance actual del capital
 * @param capitalPayment - Abono a capital realizado
 * @param ratePerPeriod - Tasa de interés por periodo en porcentaje
 * @returns Nuevo balance y nueva cuota de interés
 */
export function recalculateCreditAfterCapitalPayment(
  currentBalance: number,
  capitalPayment: number,
  ratePerPeriod: number
): { newBalance: number; newInstallment: number } {
  const newBalance = Math.max(0, currentBalance - capitalPayment);
  const newInstallment = newBalance * (ratePerPeriod / 100);
  return {
    newBalance: Number(newBalance.toFixed(2)),
    newInstallment: Number(newInstallment.toFixed(2))
  };
}
