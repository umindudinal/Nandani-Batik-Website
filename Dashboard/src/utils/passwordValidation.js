/**
 * Evaluate strong password criteria consistently across Admin Registration and Admin Profile password updates.
 */
export function evaluatePasswordStrength(password = '') {
  const passwordRules = [
    { id: 'length', label: '8+ characters', met: password.length >= 8 },
    { id: 'upper', label: 'Uppercase (A-Z)', met: /[A-Z]/.test(password) },
    { id: 'lower', label: 'Lowercase (a-z)', met: /[a-z]/.test(password) },
    { id: 'number', label: 'Number (0-9)', met: /[0-9]/.test(password) },
    { id: 'special', label: 'Symbol (!@#$...)', met: /[^A-Za-z0-9]/.test(password) },
  ];

  const passedRuleCount = passwordRules.filter((rule) => rule.met).length;
  const isStrongPassword = passedRuleCount === passwordRules.length;

  const strengthMeta =
    passedRuleCount <= 2
      ? { label: 'Weak', barClass: 'bg-rose-500', textClass: 'text-rose-600' }
      : passedRuleCount === 3
        ? { label: 'Fair', barClass: 'bg-amber-500', textClass: 'text-amber-600' }
        : passedRuleCount === 4
          ? { label: 'Good', barClass: 'bg-sky-500', textClass: 'text-sky-600' }
          : { label: 'Strong', barClass: 'bg-emerald-500', textClass: 'text-emerald-600' };

  return {
    passwordRules,
    passedRuleCount,
    isStrongPassword,
    strengthMeta,
  };
}
