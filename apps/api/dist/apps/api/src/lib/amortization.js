"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);
var amortization_exports = {};
__export(amortization_exports, {
  calculateAmortizationSchedule: () => calculateAmortizationSchedule
});
module.exports = __toCommonJS(amortization_exports);
function round2(n) {
  return Math.round(n * 100) / 100;
}
function calculateAmortizationSchedule(principal, monthlyRate, termMonths, startDate) {
  const r = monthlyRate;
  const n = termMonths;
  const monthlyPayment = r === 0 ? principal / n : principal * r / (1 - Math.pow(1 + r, -n));
  const schedule = [];
  let remainingBalance = round2(principal);
  for (let i = 1; i <= n; i++) {
    const interestDue = round2(remainingBalance * r);
    const principalDue = i === n ? remainingBalance : round2(monthlyPayment - interestDue);
    const feesDue = 0;
    const totalDue = round2(principalDue + interestDue + feesDue);
    const dueDate = new Date(startDate);
    dueDate.setMonth(dueDate.getMonth() + i);
    schedule.push({
      installmentNumber: i,
      dueDate,
      principalDue: principalDue.toFixed(2),
      interestDue: interestDue.toFixed(2),
      feesDue: feesDue.toFixed(2),
      totalDue: totalDue.toFixed(2)
    });
    remainingBalance = round2(remainingBalance - principalDue);
  }
  return schedule;
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  calculateAmortizationSchedule
});
//# sourceMappingURL=amortization.js.map
