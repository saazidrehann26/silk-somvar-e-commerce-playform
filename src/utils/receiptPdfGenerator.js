import { jsPDF } from 'jspdf';

// Company Information as specified by user requirements
export const COMPANY_INFO = {
  name: 'SILK SOMVAR & HANDYCRAFTS',
  tagline: 'Heritage Bangladeshi Handloom & Artisanal Craftsmanship',
  address: 'Dhaka, Bangladesh',
  phone: '+8801768762300',
  email: 'sohelysharmin85@gmail.com',
  website: 'www.silksomvar.com'
};

/**
 * Format currency amount cleanly for PDF rendering
 */
export function formatCurrency(amount) {
  const num = Number(amount) || 0;
  return `BDT ${num.toLocaleString('en-US')}`;
}

/**
 * Format date cleanly for receipt
 */
export function formatReceiptDate(dateStr) {
  if (!dateStr) return new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  } catch {
    return dateStr;
  }
}

/**
 * Generates an elegant, Aarong-style PDF receipt for a given order
 * @param {Object} order - The order data
 * @param {Object} [options] - Optional configurations
 * @param {Object} [options.specificItem] - If generating for a specific product item
 * @param {boolean} [options.download=true] - Whether to trigger browser download
 * @returns {jsPDF} The jsPDF document instance
 */
export function generateReceiptPdf(order, options = {}) {
  const { specificItem = null, download = true } = options;

  // Initialize jsPDF document (Portrait, millimeters, A4: 210 x 297 mm)
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  const pageWidth = 210;
  const pageHeight = 297;
  const margin = 15;
  const contentWidth = pageWidth - margin * 2; // 180mm

  // Colors
  const MAROON = [91, 20, 33]; // #5B1421
  const GOLD = [212, 175, 55];  // #D4AF37
  const CREAM = [255, 248, 238]; // #FFF8EE
  const DARK_TEXT = [44, 24, 16]; // #2C1810
  const MUTED_TEXT = [140, 109, 88]; // #8C6D58
  const BORDER_COLOR = [223, 200, 168]; // #DFC8A8

  // 1. Top Decorative Brand Banner Header
  doc.setFillColor(...MAROON);
  doc.rect(0, 0, pageWidth, 28, 'F');

  // Gold accent line under header
  doc.setFillColor(...GOLD);
  doc.rect(0, 28, pageWidth, 1.5, 'F');

  // Company Name
  doc.setFont('times', 'bold');
  doc.setFontSize(18);
  doc.setTextColor(255, 242, 223); // Cream text
  doc.text(COMPANY_INFO.name, margin, 12);

  // Tagline
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(212, 175, 55); // Gold
  doc.text(COMPANY_INFO.tagline.toUpperCase(), margin, 17);

  // Official Receipt Badge on Right of Banner
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(255, 255, 255);
  doc.text('OFFICIAL RECEIPT', pageWidth - margin, 12, { align: 'right' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(255, 242, 223);
  doc.text('Original Customer Invoice', pageWidth - margin, 17, { align: 'right' });

  // 2. Metadata Section: Company Info (Left) & Order Details (Right)
  let y = 37;

  // Company Details (Left)
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(...MAROON);
  doc.text('ISSUED BY:', margin, y);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(...DARK_TEXT);
  doc.text(COMPANY_INFO.name, margin, y + 5);
  doc.text(`Address: ${COMPANY_INFO.address}`, margin, y + 10);
  doc.text(`Phone: ${COMPANY_INFO.phone}`, margin, y + 15);
  doc.text(`Email: ${COMPANY_INFO.email}`, margin, y + 20);

  // Order Details (Right Box)
  const rightColX = 120;
  doc.setFillColor(...CREAM);
  doc.setDrawColor(...BORDER_COLOR);
  doc.roundedRect(rightColX, y - 2, pageWidth - margin - rightColX, 26, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(...MUTED_TEXT);
  doc.text('ORDER ID:', rightColX + 4, y + 3);

  doc.setFont('courier', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(...MAROON);
  doc.text(String(order.id || 'N/A'), rightColX + 26, y + 3.2);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...DARK_TEXT);
  doc.text('Date:', rightColX + 4, y + 9);
  doc.setFont('helvetica', 'bold');
  doc.text(formatReceiptDate(order.purchaseDate), rightColX + 26, y + 9);

  // Payment Method
  const paymentMethod = order.paymentMethod || 
    (order.paymentStatus === 'Paid' ? 'QR Payment' : 'Cash on Delivery');
  
  doc.setFont('helvetica', 'normal');
  doc.text('Payment:', rightColX + 4, y + 15);
  doc.setFont('helvetica', 'bold');
  doc.text(String(paymentMethod), rightColX + 26, y + 15);

  doc.setFont('helvetica', 'normal');
  doc.text('Status:', rightColX + 4, y + 21);
  doc.setFont('helvetica', 'bold');
  if (order.paymentStatus === 'Paid') {
    doc.setTextColor(22, 101, 52); // Emerald
    doc.text('PAID', rightColX + 26, y + 21);
  } else {
    doc.setTextColor(180, 83, 9); // Amber
    doc.text('PENDING', rightColX + 26, y + 21);
  }

  y += 32;

  // 3. Customer / Delivery Information Card
  doc.setFillColor(250, 245, 238);
  doc.setDrawColor(...BORDER_COLOR);
  doc.roundedRect(margin, y, contentWidth, 23, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(...MAROON);
  doc.text('BILL TO & DELIVERY ADDRESS:', margin + 4, y + 5);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(...DARK_TEXT);
  doc.text(String(order.customer || 'Valued Patron'), margin + 4, y + 10.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...DARK_TEXT);
  const phoneText = order.phone ? `Phone: ${order.phone}` : '';
  const emailText = order.email ? `  |  Email: ${order.email}` : '';
  doc.text(`${phoneText}${emailText}`, margin + 4, y + 15);

  const addressText = order.address ? `Address: ${order.address}` : 'Address: In-store / Express Courier Dhaka';
  // Truncate address if too long
  const splitAddress = doc.splitTextToSize(addressText, contentWidth - 8);
  doc.text(splitAddress[0] || addressText, margin + 4, y + 19.5);

  y += 30;

  // 4. Products Table
  // Prepare items
  let itemsToRender = [];
  if (specificItem) {
    itemsToRender = [specificItem];
  } else if (Array.isArray(order.itemsList) && order.itemsList.length > 0) {
    itemsToRender = order.itemsList;
  } else {
    // Fallback for orders without structured itemsList
    itemsToRender = [
      {
        id: order.productId || 'PROD-101',
        name: order.items || 'Handcrafted Heritage Item',
        selectedSize: 'Standard',
        quantity: 1,
        price: order.amount || 0
      }
    ];
  }

  // Table Column Positions & Widths (Total: 180mm)
  // Col 1: Product ID (25mm)
  // Col 2: Product Name & Option/Dimensions (85mm)
  // Col 3: Qty (18mm)
  // Col 4: Unit Price (26mm)
  // Col 5: Total (26mm)
  const colX = {
    id: margin + 3,
    desc: margin + 28,
    qty: margin + 115,
    unitPrice: margin + 133,
    total: margin + 160
  };

  // Table Header Bar
  doc.setFillColor(...MAROON);
  doc.rect(margin, y, contentWidth, 8, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(255, 255, 255);
  doc.text('PRODUCT ID', colX.id, y + 5.5);
  doc.text('ITEM NAME & SPECIFICATIONS', colX.desc, y + 5.5);
  doc.text('QTY', colX.qty, y + 5.5, { align: 'center' });
  doc.text('UNIT PRICE', colX.unitPrice + 12, y + 5.5, { align: 'right' });
  doc.text('TOTAL', colX.total + 18, y + 5.5, { align: 'right' });

  y += 8;

  // Table Rows
  let subtotalCalculated = 0;

  itemsToRender.forEach((item, index) => {
    const itemQty = Number(item.quantity) || 1;
    const itemPrice = Number(item.price) || 0;
    const lineTotal = itemQty * itemPrice;
    subtotalCalculated += lineTotal;

    // Alternating row background
    const isEven = index % 2 === 0;
    if (isEven) {
      doc.setFillColor(255, 255, 255);
    } else {
      doc.setFillColor(252, 247, 240);
    }
    doc.rect(margin, y, contentWidth, 12, 'F');

    // Bottom border for each row
    doc.setDrawColor(235, 222, 206);
    doc.setLineWidth(0.2);
    doc.line(margin, y + 12, margin + contentWidth, y + 12);

    // Product ID
    doc.setFont('courier', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(...MAROON);
    const prodId = item.id || `PROD-${index + 1}`;
    doc.text(String(prodId), colX.id, y + 6);

    // Product Name & Selected Option/Dimension
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(...DARK_TEXT);
    const itemName = item.name || 'Silk Somvar Creation';
    // Truncate name if long
    const truncatedName = itemName.length > 42 ? itemName.substring(0, 40) + '...' : itemName;
    doc.text(truncatedName, colX.desc, y + 5);

    // Option / Dimension
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(...MUTED_TEXT);
    const optionText = item.selectedSize ? `Option: ${item.selectedSize}` : (item.options || 'Standard Handloom');
    doc.text(optionText, colX.desc, y + 9.5);

    // Qty
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(...DARK_TEXT);
    doc.text(String(itemQty), colX.qty, y + 6.5, { align: 'center' });

    // Unit Price
    doc.text(formatCurrency(itemPrice), colX.unitPrice + 12, y + 6.5, { align: 'right' });

    // Line Total
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(...MAROON);
    doc.text(formatCurrency(lineTotal), colX.total + 18, y + 6.5, { align: 'right' });

    y += 12;
  });

  // Table Bottom Border
  doc.setDrawColor(...BORDER_COLOR);
  doc.setLineWidth(0.4);
  doc.line(margin, y, margin + contentWidth, y);

  y += 6;

  // 5. Financial Summary Box (Right-aligned)
  const summaryBoxWidth = 85;
  const summaryBoxX = pageWidth - margin - summaryBoxWidth;

  doc.setFillColor(...CREAM);
  doc.setDrawColor(...BORDER_COLOR);
  doc.roundedRect(summaryBoxX, y, summaryBoxWidth, 38, 2, 2, 'FD');

  const summaryLeftX = summaryBoxX + 4;
  const summaryRightX = summaryBoxX + summaryBoxWidth - 4;

  let sumY = y + 6;

  // Subtotal
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(...DARK_TEXT);
  doc.text('Subtotal:', summaryLeftX, sumY);
  doc.setFont('helvetica', 'bold');
  const finalSubtotal = subtotalCalculated > 0 ? subtotalCalculated : (Number(order.amount) || 0);
  doc.text(formatCurrency(finalSubtotal), summaryRightX, sumY, { align: 'right' });

  sumY += 6;

  // Delivery Fee
  doc.setFont('helvetica', 'normal');
  doc.text('Delivery Fee:', summaryLeftX, sumY);
  doc.setFont('helvetica', 'bold');
  // If order.amount is greater than finalSubtotal, delivery fee is the difference, otherwise 0
  const deliveryCharge = order.amount && order.amount > finalSubtotal ? (order.amount - finalSubtotal) : 0;
  doc.text(deliveryCharge > 0 ? formatCurrency(deliveryCharge) : 'Free Delivery', summaryRightX, sumY, { align: 'right' });

  sumY += 5;
  doc.setDrawColor(...BORDER_COLOR);
  doc.line(summaryLeftX, sumY, summaryRightX, sumY);
  sumY += 6;

  // Final Total Amount
  const totalAmount = order.amount || (finalSubtotal + deliveryCharge);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(...MAROON);
  doc.text('Total Amount:', summaryLeftX, sumY);
  doc.text(formatCurrency(totalAmount), summaryRightX, sumY, { align: 'right' });

  // Payment Method Note on Left side of summary
  const noteX = margin;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(...MAROON);
  doc.text('PAYMENT & TRANSACTION DETAILS:', noteX, y + 6);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...DARK_TEXT);
  doc.text(`Payment Method: ${paymentMethod}`, noteX, y + 12);
  doc.text(`Payment Status: ${order.paymentStatus === 'Paid' ? 'PAID in Full' : 'Cash on Delivery (Pending)'}`, noteX, y + 17);
  doc.text(`Order Status: ${order.deliveryStatus || 'Processing'}`, noteX, y + 22);

  y += 42;

  // 6. Bengali Heritage Artisan Guarantee Seal & Notes
  doc.setFillColor(252, 248, 242);
  doc.setDrawColor(...GOLD);
  doc.setLineWidth(0.3);
  doc.roundedRect(margin, y, contentWidth, 26, 2, 2, 'FD');

  doc.setFont('times', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(...MAROON);
  doc.text('AUTHENTIC BANGLADESHI HANDLOOM PROVENANCE', margin + 6, y + 6);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(...DARK_TEXT);
  const note1 = 'Thank you for patronizing rural handloom artisans and weavers across Bengal.';
  const note2 = 'Each piece is intricately woven on heritage pit looms. Retain this official receipt for live order tracking & delivery verification.';
  doc.text(note1, margin + 6, y + 11.5);
  doc.text(note2, margin + 6, y + 16);

  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...MAROON);
  doc.text(`Queries or assistance: ${COMPANY_INFO.phone}  |  ${COMPANY_INFO.email}`, margin + 6, y + 21);

  // 7. Footer
  const footerY = pageHeight - 12;
  doc.setDrawColor(...BORDER_COLOR);
  doc.setLineWidth(0.2);
  doc.line(margin, footerY - 3, pageWidth - margin, footerY - 3);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(...MUTED_TEXT);
  doc.text(`Receipt Generated on ${new Date().toLocaleDateString('en-US')}  |  Order #${order.id}`, margin, footerY);
  doc.text(COMPANY_INFO.name, pageWidth - margin, footerY, { align: 'right' });

  // Save / Download PDF if requested
  if (download) {
    const filename = `Receipt-${order.id || 'Order'}.pdf`;
    doc.save(filename);
  }

  return doc;
}
