export interface Part {
  name: string;
  supplier: string;
  stock: number | null;
  /** An ISO date, such as `2026-03-09`, or `null` if the part has never been ordered. */
  lastOrdered: string | null;
}

export const parts: readonly Part[] = [
  { name: 'Hex bolt M6', supplier: 'Northgate Fixings', stock: 1240, lastOrdered: '2026-11-02' },
  { name: 'Hex bolt M10', supplier: 'Northgate Fixings', stock: 860, lastOrdered: '2026-10-19' },
  { name: 'Hex nut M6', supplier: 'Northgate Fixings', stock: 2100, lastOrdered: '2026-11-02' },
  { name: 'Spring washer M6', supplier: 'Coil and Co', stock: 95, lastOrdered: '2026-06-14' },
  { name: 'Ball bearing 608', supplier: 'Rollwell', stock: 312, lastOrdered: '2026-09-28' },
  { name: 'Ball bearing 6204', supplier: 'Rollwell', stock: 48, lastOrdered: '2026-08-05' },
  { name: 'Drive belt 5 mm', supplier: 'Tensor Belts', stock: 27, lastOrdered: '2026-12-01' },
  { name: 'Timing pulley 20T', supplier: 'Tensor Belts', stock: 64, lastOrdered: '2026-07-22' },
  { name: 'Stepper motor', supplier: 'Axis Supply', stock: 18, lastOrdered: '2026-12-10' },
  { name: 'Limit switch', supplier: 'Axis Supply', stock: 140, lastOrdered: '2026-05-30' },
  { name: 'Power supply 24 V', supplier: 'Brightline', stock: 9, lastOrdered: '2026-11-25' },
  { name: 'Terminal block', supplier: 'Brightline', stock: 430, lastOrdered: '2026-04-11' },
  { name: 'Cable gland', supplier: 'Brightline', stock: 0, lastOrdered: '2025-12-18' },
  { name: 'Aluminium rail 1 m', supplier: 'Profile Works', stock: 36, lastOrdered: '2026-10-07' },
  { name: 'Corner bracket', supplier: 'Profile Works', stock: 275, lastOrdered: '2026-10-07' },
  { name: 'Rubber foot', supplier: 'Profile Works', stock: 180, lastOrdered: '2026-02-16' },
  { name: 'Compression spring', supplier: 'Coil and Co', stock: 72, lastOrdered: '2026-03-09' },
  { name: 'Torsion spring', supplier: 'Coil and Co', stock: null, lastOrdered: null },
  { name: 'Flange coupling', supplier: 'Rollwell', stock: 15, lastOrdered: '2026-01-27' },
  { name: 'Emergency stop', supplier: 'Axis Supply', stock: null, lastOrdered: null },
];
