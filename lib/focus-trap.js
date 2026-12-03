// Where Tab should go inside a modal dialog. Returns the index of the control
// to focus when the key press would leave the dialog, or null to let the
// browser move focus normally. `current` is the index of the focused control
// in the dialog's focusable list, or -1 when focus is outside that list.
export function trapTabTarget(count, current, shift) {
  if (count <= 0) return null;
  if (current < 0) return shift ? count - 1 : 0;
  if (shift && current === 0) return count - 1;
  if (!shift && current === count - 1) return 0;
  return null;
}

export const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
