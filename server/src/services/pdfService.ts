import PDFDocument from 'pdfkit';
import { Response } from 'express';

export function streamQuotationPdf(
  res: Response,
  data: {
    referenceNumber: string;
    customerName: string;
    customerEmail: string;
    country: string;
    homeModelName: string;
    currency: string;
    lineItems: { label: string; category: string; amount: number }[];
    subtotal: number;
    taxAmount: number;
    totalEstimate: number;
    disclaimer: string;
  }
): void {
  const doc = new PDFDocument({ margin: 50, size: 'A4' });
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader(
    'Content-Disposition',
    `attachment; filename="Passivhaus-Micro-Homes-Estimate-${data.referenceNumber}.pdf"`
  );
  doc.pipe(res);

  // Forest Header
  doc.rect(0, 0, doc.page.width, 110).fill('#182820');
  doc
    .fillColor('#F5F3EE')
    .fontSize(15)
    .text('PASSIVHAUS MICRO HOMES', 50, 38, { characterSpacing: 3.5 });
  doc
    .fillColor('#C1AD91')
    .fontSize(9)
    .text('DESIGNED FOR LIFE. BUILT FOR TOMORROW.', 50, 66, { characterSpacing: 1.5 });
  doc
    .fillColor('#F5F3EE')
    .fontSize(10)
    .text(`REF: ${data.referenceNumber}`, 360, 45, { align: 'right', width: 185 });

  doc.moveDown(4);
  doc.fillColor('#182820').fontSize(16).text('Illustrative Project Estimate Summary', 50, 135);

  doc
    .fontSize(10)
    .fillColor('#242424')
    .text(`Prepared for: ${data.customerName} (${data.customerEmail})`, 50, 165)
    .text(`Project Country: ${data.country}`, 50, 182)
    .text(`Selected Home Model: ${data.homeModelName}`, 50, 199)
    .text(`Currency: ${data.currency}`, 50, 216);

  let y = 255;
  doc.rect(50, y, 495, 24).fill('#F5F3EE');
  doc
    .fillColor('#182820')
    .fontSize(9)
    .text('ITEM DESCRIPTION', 60, y + 8)
    .text('CATEGORY', 300, y + 8)
    .text('ESTIMATE', 450, y + 8, { width: 85, align: 'right' });

  y += 32;
  const formatVal = (n: number) => `${data.currency} ${n.toLocaleString('en-GB')}`;

  for (const item of data.lineItems) {
    if (y > 700) {
      doc.addPage();
      y = 50;
    }
    doc
      .fillColor('#242424')
      .fontSize(10)
      .text(item.label, 60, y, { width: 230 })
      .text(item.category, 300, y, { width: 140 })
      .text(formatVal(item.amount), 450, y, { width: 85, align: 'right' });
    y += 22;
    doc.moveTo(50, y - 4).lineTo(545, y - 4).strokeColor('#EAE5DC').stroke();
  }

  y += 14;
  doc
    .fontSize(10)
    .fillColor('#242424')
    .text('Subtotal (Excl. Tax)', 300, y)
    .text(formatVal(data.subtotal), 450, y, { width: 85, align: 'right' });
  y += 18;
  doc
    .text('Estimated Applicable Tax', 300, y)
    .text(formatVal(data.taxAmount), 450, y, { width: 85, align: 'right' });
  y += 22;
  doc.rect(290, y - 4, 255, 28).fill('#182820');
  doc
    .fillColor('#F5F3EE')
    .fontSize(11)
    .text('Total Indicative Estimate', 300, y + 4)
    .text(formatVal(data.totalEstimate), 450, y + 4, { width: 85, align: 'right' });

  y += 52;
  doc
    .fillColor('#555555')
    .fontSize(8.5)
    .text(`IMPORTANT NOTICE: ${data.disclaimer}`, 50, y, { width: 495, lineGap: 3 });

  doc.end();
}

export function streamHomeBrochurePdf(
  res: Response,
  home: {
    name: string;
    tagline: string;
    summary: string;
    description: string;
    floorAreaSqm: number;
    footprintDimensions: string;
    bedrooms: number;
    bathrooms: number;
    category: string;
    illustrativeNote: string;
    structuralSystem?: string;
    glazingSystem?: string;
    heatingAndVentilation?: string;
    roofSystem?: string;
  }
): void {
  const doc = new PDFDocument({ margin: 50, size: 'A4' });
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader(
    'Content-Disposition',
    `attachment; filename="Passivhaus-Micro-Homes-${home.name.replace(/\s+/g, '-')}-Specification.pdf"`
  );
  doc.pipe(res);

  doc.rect(0, 0, doc.page.width, 125).fill('#182820');
  doc.fillColor('#C1AD91').fontSize(9).text('ARCHITECTURAL CONCEPT DOSSIER', 50, 32, {
    characterSpacing: 2,
  });
  doc.fillColor('#F5F3EE').fontSize(20).text(home.name, 50, 52);
  doc.fillColor('#F5F3EE').fontSize(11).text(home.tagline, 50, 86);

  doc.fillColor('#182820').fontSize(14).text('Spatial Overview', 50, 155);
  doc
    .fillColor('#242424')
    .fontSize(10.5)
    .text(home.summary, 50, 178, { width: 495, lineGap: 4 });
  doc.moveDown(0.8);
  doc.text(home.description, { width: 495, lineGap: 4 });

  let y = doc.y + 24;
  doc.rect(50, y, 495, 76).fill('#F5F3EE');
  doc
    .fillColor('#182820')
    .fontSize(10)
    .text(`Category: ${home.category}`, 66, y + 14)
    .text(`Floor Area: ${home.floorAreaSqm} m²`, 66, y + 34)
    .text(`Footprint: ${home.footprintDimensions}`, 66, y + 54)
    .text(`Bedrooms: ${home.bedrooms}`, 310, y + 14)
    .text(`Bathrooms: ${home.bathrooms}`, 310, y + 34)
    .text('Status: Illustrative Concept', 310, y + 54);

  y += 100;
  doc.fillColor('#182820').fontSize(14).text('Technical Concept Systems', 50, y);
  y += 24;
  const specs = [
    ['Structural Frame', home.structuralSystem || 'Precision Cross-Laminated Timber (CLT)'],
    ['Glazing', home.glazingSystem || 'Triple-glazed architectural timber-aluminium units'],
    ['Climate & Ventilation', home.heatingAndVentilation || 'Low-energy heat pump & MVHR concept'],
    ['Roof System', home.roofSystem || 'Insulated flat architectural membrane / sedum-ready'],
  ];

  for (const [k, v] of specs) {
    doc.fillColor('#182820').fontSize(10).text(k, 50, y);
    doc.fillColor('#242424').fontSize(10).text(v, 200, y, { width: 345 });
    y += 26;
  }

  doc
    .fillColor('#666666')
    .fontSize(8.5)
    .text(`NOTICE: ${home.illustrativeNote}`, 50, 730, { width: 495 });

  doc.end();
}
