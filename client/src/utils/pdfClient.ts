import { jsPDF } from 'jspdf';
import { CurrencyCode } from '../types';
import { formatMoney } from './formatters';

export function downloadConfigurationPdf(params: {
  referenceCode?: string;
  homeName: string;
  floorAreaSqm: number;
  exteriorFinish: string;
  roofDesign: string;
  windowsAndDoors: string;
  interiorPackage: string;
  additionalFeatures: string[];
  country: string;
  currency: CurrencyCode;
  basePrice: number;
  optionsPrice: number;
  totalEstimate: number;
}) {
  const doc = new jsPDF();
  doc.setFillColor(24, 40, 32);
  doc.rect(0, 0, 210, 36, 'F');
  doc.setTextColor(245, 243, 238);
  doc.setFontSize(15);
  doc.text('PASSIVHAUS MICRO HOMES', 18, 18);
  doc.setTextColor(193, 173, 145);
  doc.setFontSize(9);
  doc.text('DESIGNED FOR LIFE. BUILT FOR TOMORROW.', 18, 26);

  doc.setTextColor(24, 40, 32);
  doc.setFontSize(15);
  doc.text(`Configuration Summary — ${params.homeName}`, 18, 52);

  doc.setFontSize(10);
  doc.setTextColor(60, 60, 60);
  if (params.referenceCode) {
    doc.text(`Reference: ${params.referenceCode}`, 18, 60);
  }
  doc.text(`Target Country: ${params.country} | Floor Area: ${params.floorAreaSqm} m²`, 18, 67);

  let y = 82;
  const rows: [string, string][] = [
    ['Home Model', params.homeName],
    ['Exterior Finish', params.exteriorFinish],
    ['Roof Architecture', params.roofDesign],
    ['Windows & Glazing', params.windowsAndDoors],
    ['Interior Package', params.interiorPackage],
    [
      'Additional Features',
      params.additionalFeatures.length ? params.additionalFeatures.join(', ') : 'None selected',
    ],
    ['Illustrative Base Price', formatMoney(params.basePrice, params.currency)],
    ['Selected Options', formatMoney(params.optionsPrice, params.currency)],
    ['Indicative Subtotal', formatMoney(params.totalEstimate, params.currency)],
  ];

  rows.forEach(([k, v]) => {
    doc.setTextColor(24, 40, 32);
    doc.text(k, 18, y);
    doc.setTextColor(36, 36, 36);
    const wrapped = doc.splitTextToSize(v, 110);
    doc.text(wrapped, 82, y);
    y += Math.max(9, wrapped.length * 6 + 3);
  });

  doc.setFontSize(8.5);
  doc.setTextColor(100, 100, 100);
  doc.text(
    'Disclaimer: Conceptual configuration and indicative pricing only. Excludes land, site preparation, foundations, utilities, and applicable regional taxes. Subject to site assessment.',
    18,
    272,
    { maxWidth: 174 }
  );

  doc.save(`Passivhaus-Micro-Homes-${params.homeName.replace(/\s+/g, '-')}-Configuration.pdf`);
}
