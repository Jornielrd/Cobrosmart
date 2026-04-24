/**
 * Motor de cálculos para CobroSmart RD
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
 * @param amount Principal
 * @param annualRate Tasa de interés anual (ej: 0.20 para 20%)
 * @param periods Cantidad de cuotas
 * @param frequency Frecuencia de pago (días entre cuotas)
 */
export function calculateFixedLoan(
  amount: number,
  ratePerPeriod: number, // Tasa ya ajustada al periodo (ej: 5% mensual)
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
    const capitalPayment = installmentAmount - interestPayment;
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

  return {
    installmentAmount: Number(installmentAmount.toFixed(2)),
    totalInterest: Number(totalInterest.toFixed(2)),
    totalToPay: Number((amount + totalInterest).toFixed(2)),
    schedule
  };
}

/**
 * Calcula un préstamo de Rédito (Interés puro)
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
