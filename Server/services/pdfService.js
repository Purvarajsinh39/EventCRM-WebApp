import PDFDocument from 'pdfkit';
import { logger } from '../utils/logger.js';
import QRCode from 'qrcode';

export const generateTicketsPDF = async (booking, event, tickets) => {
  return new Promise(async (resolve, reject) => {
    try {
      const doc = new PDFDocument({ margin: 50, size: 'A4' });
      const buffers = [];

      doc.on('data', buffers.push.bind(buffers));
      doc.on('end', () => {
        const pdfData = Buffer.concat(buffers);
        resolve(pdfData);
      });

      for (let i = 0; i < tickets.length; i++) {
        const ticket = tickets[i];
        if (i > 0) doc.addPage();

        // Background
        doc.rect(0, 0, doc.page.width, doc.page.height).fill('#FEF0D1');

        // Header
        doc.rect(0, 0, doc.page.width, 120).fill('#1F2328');
        
        doc.fillColor('#F7A23B')
           .fontSize(32)
           .font('Helvetica-Bold')
           .text('EventCRM', 50, 45, { align: 'center' });

        // Event Title
        doc.fillColor('#1F2328')
           .fontSize(28)
           .font('Helvetica-Bold')
           .text(event.title, 50, 160, { align: 'center' });

        // Date and Time
        const eventDate = new Date(event.startDate).toLocaleDateString('en-US', {
          weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
        });
        const startTime = new Date(event.startDate).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
        const endTime = new Date(event.endDate).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
        
        doc.fontSize(14)
           .font('Helvetica')
           .text(`${eventDate} | ${startTime} - ${endTime}`, 50, 210, { align: 'center' });

        // Venue
        doc.fontSize(16)
           .font('Helvetica-Bold')
           .text(event.venue?.name || 'Venue TBA', 50, 250, { align: 'center' });
        doc.fontSize(12)
           .font('Helvetica')
           .text(event.venue?.address || '', 50, 270, { align: 'center' });

        // Divider
        doc.moveTo(100, 310).lineTo(doc.page.width - 100, 310).strokeColor('#F7A23B').lineWidth(2).stroke();

        // Ticket Info Container
        doc.rect(100, 340, doc.page.width - 200, 250).fillOpacity(0.5).fill('#FFFFFF');
        doc.fillOpacity(1);

        // Buyer Info
        doc.fillColor('#1F2328')
           .fontSize(14)
           .font('Helvetica-Bold')
           .text('Attendee Details:', 120, 360);
        
        doc.fontSize(12)
           .font('Helvetica')
           .text(`Name: ${booking.buyer.fullName}`, 120, 385, { width: 180, height: 14, ellipsis: true })
           .text(`Phone: ${booking.buyer.phone}`, 120, 410, { width: 180, height: 14, ellipsis: true });

        // Ticket Type
        doc.fontSize(14)
           .font('Helvetica-Bold')
           .text('Ticket Details:', 120, 460);
        
        doc.fontSize(12)
           .font('Helvetica')
           .text(`Type: ${ticket.ticketTypeName}`, 120, 485)
           .text(`Price: ${ticket.price === 0 ? 'Free' : `Rs. ${ticket.price}`}`, 120, 505)
           .text(`Booking Ref: ${booking.bookingCode}`, 120, 525)
           .text(`Ticket ID: ${ticket.ticketCode}`, 120, 545);

        // QR Code
        const qrBuffer = await QRCode.toBuffer(ticket.qrData, {
            errorCorrectionLevel: 'H',
            margin: 1,
            width: 150
        });

        doc.image(qrBuffer, doc.page.width - 240, 370, { width: 120 });

        // Footer note
        doc.fontSize(12)
           .font('Helvetica-Oblique')
           .fillColor('#1F2328')
           .text('Please present this QR code at the event entrance.', 50, 630, { align: 'center' });
           
        doc.fontSize(10)
           .text(`Generated on: ${new Date().toLocaleString()}`, 50, 750, { align: 'center' });
      }

      doc.end();
    } catch (error) {
      logger.error('Failed to generate PDF', { module: 'PDF_SERVICE', error: error.message });
      reject(error);
    }
  });
};

/**
 * Generate PDF Payment Invoice / Receipt
 * Modern Manrope-styled executive layout matching the receipt design:
 * - Brand Mark + Document #
 * - Hero amount block with "Payment verified" pill
 * - Perforation dashed cut line
 * - 2-column Parties (Billed To vs Issued By)
 * - Clean tabular item lines with muted unit price
 * - Right-aligned totals with bold grand total
 * - Payment Details card with Razorpay Order ID & Payment ID
 * - Computer-generated guarantee footer
 */
export const generateInvoicePDF = async (invoice) => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ margin: 40, size: 'A4' });
      const buffers = [];

      doc.on('data', buffers.push.bind(buffers));
      doc.on('end', () => {
        const pdfData = Buffer.concat(buffers);
        resolve(pdfData);
      });

      const pageWidth = doc.page.width;
      const leftMargin = 40;
      const rightMargin = pageWidth - 40;
      const contentWidth = rightMargin - leftMargin;

      // 1. Head: Brand & Document Number
      let y = 52;
      
      // Brand Title matching sidebar: "Event" in dark #1F2328, "CRM" in #F7A23B
      doc.font('Helvetica-Bold')
         .fontSize(20)
         .fillColor('#1F2328')
         .text('Event', leftMargin + 24, y, { continued: true })
         .fillColor('#F7A23B')
         .text('CRM');

      // Doc No on right
      doc.font('Courier')
         .fontSize(11)
         .fillColor('#6B6F78')
         .text(invoice.invoiceNumber, rightMargin - 180, y + 5, { width: 156, align: 'right' });

      // 2. Hero Section
      y += 42;

      // "Payment verified" Pill with vector checkmark
      doc.roundedRect(leftMargin + 24, y, 134, 22, 11).fill('#E6F4EE');
      
      // Draw smooth vector checkmark icon
      doc.save();
      doc.strokeColor('#0E7A55')
         .lineWidth(1.8)
         .lineCap('round')
         .lineJoin('round');
      doc.moveTo(leftMargin + 36, y + 11)
         .lineTo(leftMargin + 40, y + 15)
         .lineTo(leftMargin + 47, y + 7)
         .stroke();
      doc.restore();

      doc.fillColor('#0E7A55')
         .fontSize(9.5)
         .font('Helvetica-Bold')
         .text('Payment verified', leftMargin + 50, y + 6);

      // Big Hero Amount
      y += 32;
      doc.fillColor('#16181D')
         .fontSize(38)
         .font('Helvetica-Bold')
         .text(`Rs. ${invoice.totalAmount.toFixed(2)}`, leftMargin + 24, y);

      // Sub-description under amount
      y += 44;
      const paidDate = new Date(invoice.paidAt || invoice.createdAt || Date.now()).toLocaleDateString('en-US', {
        year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
      });

      doc.fontSize(10)
         .font('Helvetica-Bold')
         .fillColor('#16181D')
         .text('Paid in full ', leftMargin + 24, y, { continued: true })
         .font('Helvetica')
         .fillColor('#6B6F78')
         .text(`on ${paidDate} through Razorpay. No further action needed.`);

      // 3. Perforation (Dashed Line)
      y += 28;
      doc.moveTo(leftMargin + 10, y)
         .lineTo(rightMargin - 10, y)
         .dash(4, { space: 4 })
         .strokeColor('#E8E6E1')
         .lineWidth(1.5)
         .stroke();
      doc.undash();

      // 4. Parties Grid (Billed To vs Issued By)
      y += 22;
      const colWidth = (contentWidth - 60) / 2;
      const col1X = leftMargin + 24;
      const col2X = col1X + colWidth + 12;

      // Col 1: Billed to
      doc.fontSize(9)
         .font('Helvetica-Bold')
         .fillColor('#9A9DA5')
         .text('BILLED TO', col1X, y);

      doc.fontSize(13)
         .font('Helvetica-Bold')
         .fillColor('#16181D')
         .text(invoice.customer.name, col1X, y + 14);

      let custY = y + 30;
      if (invoice.customer.orgName) {
        doc.fontSize(10)
           .font('Helvetica-Bold')
           .fillColor('#1F2328')
           .text(invoice.customer.orgName, col1X, custY);
        custY += 14;
      }

      doc.fontSize(9.5)
         .font('Helvetica')
         .fillColor('#6B6F78')
         .text(invoice.customer.email, col1X, custY);

      if (invoice.customer.phone) {
        doc.text(invoice.customer.phone, col1X, custY + 13);
      }

      // Col 2: Issued by
      doc.fontSize(9)
         .font('Helvetica-Bold')
         .fillColor('#9A9DA5')
         .text('ISSUED BY', col2X, y);

      doc.fontSize(13)
         .font('Helvetica-Bold')
         .fillColor('#16181D')
         .text('EventCRM Platform', col2X, y + 14);

      doc.fontSize(9.5)
         .font('Helvetica')
         .fillColor('#6B6F78')
         .text('Electronic Payment Receipt', col2X, y + 30)
         .text(`Invoice Date: ${paidDate.split(',')[0]}`, col2X, y + 43);

      // 5. Items Table
      y += 82;
      const tableLeft = leftMargin + 24;
      const tableRight = rightMargin - 24;
      const tWidth = tableRight - tableLeft;

      // Table Header Line
      doc.fontSize(9)
         .font('Helvetica-Bold')
         .fillColor('#9A9DA5')
         .text('ITEM', tableLeft, y)
         .text('QTY', tableLeft + 250, y, { width: 45, align: 'center' })
         .text('UNIT PRICE', tableLeft + 300, y, { width: 85, align: 'right' })
         .text('AMOUNT', tableRight - 85, y, { width: 85, align: 'right' });

      y += 14;
      doc.moveTo(tableLeft, y)
         .lineTo(tableRight, y)
         .strokeColor('#E8E6E1')
         .lineWidth(1)
         .stroke();

      // Table Rows
      y += 12;
      for (const item of invoice.items) {
        const itemStartY = y;
        doc.fontSize(10.5)
           .font('Helvetica-Bold')
           .fillColor('#16181D')
           .text(item.description, tableLeft, y, { width: 240 });

        // Item sub-description
        const subDesc = invoice.invoiceType === 'event_capacity_purchase'
          ? 'High-scale event publishing capacity for your organizer account'
          : 'Verified attendee event entry pass';

        doc.fontSize(8.5)
           .font('Helvetica')
           .fillColor('#6B6F78')
           .text(subDesc, tableLeft, y + 14, { width: 240 });

        doc.fontSize(10)
           .font('Helvetica')
           .fillColor('#16181D')
           .text(String(item.quantity), tableLeft + 250, itemStartY + 4, { width: 45, align: 'center' });

        doc.fillColor('#6B6F78')
           .text(`Rs. ${item.unitPrice.toFixed(2)}`, tableLeft + 300, itemStartY + 4, { width: 85, align: 'right' });

        doc.font('Helvetica-Bold')
           .fillColor('#16181D')
           .text(`Rs. ${item.total.toFixed(2)}`, tableRight - 85, itemStartY + 4, { width: 85, align: 'right' });

        y += 34;
      }

      doc.moveTo(tableLeft, y)
         .lineTo(tableRight, y)
         .strokeColor('#E8E6E1')
         .lineWidth(1)
         .stroke();

      // 6. Totals Box (Right Aligned)
      y += 14;
      const totalsW = 200;
      const totalsX = tableRight - totalsW;

      doc.fontSize(9.5)
         .font('Helvetica')
         .fillColor('#6B6F78')
         .text('Subtotal', totalsX, y)
         .fillColor('#16181D')
         .font('Helvetica-Bold')
         .text(`Rs. ${invoice.subtotal.toFixed(2)}`, tableRight - 85, y, { width: 85, align: 'right' });

      y += 15;
      doc.fontSize(9.5)
         .font('Helvetica')
         .fillColor('#6B6F78')
         .text('Tax (0%)', totalsX, y)
         .fillColor('#16181D')
         .font('Helvetica-Bold')
         .text('Rs. 0.00', tableRight - 85, y, { width: 85, align: 'right' });

      y += 14;
      doc.moveTo(totalsX, y)
         .lineTo(tableRight, y)
         .strokeColor('#E8E6E1')
         .lineWidth(1)
         .stroke();

      y += 8;
      doc.fontSize(11)
         .font('Helvetica-Bold')
         .fillColor('#16181D')
         .text('Total paid', totalsX, y)
         .fontSize(13)
         .fillColor('#16181D')
         .text(`Rs. ${invoice.totalAmount.toFixed(2)}`, tableRight - 95, y, { width: 95, align: 'right' });

      // 7. Payment Details Box
      y += 30;
      const payBoxY = y;
      doc.roundedRect(tableLeft, payBoxY, tWidth, 76, 10)
         .fill('#F8F7F4');

      doc.fontSize(10)
         .font('Helvetica-Bold')
         .fillColor('#16181D')
         .text('Payment details', tableLeft + 16, payBoxY + 11);

      // KV 1: Gateway
      doc.fontSize(9)
         .font('Helvetica')
         .fillColor('#6B6F78')
         .text('Gateway', tableLeft + 16, payBoxY + 29)
         .font('Helvetica-Bold')
         .fillColor('#16181D')
         .text('Razorpay', tableLeft + 90, payBoxY + 29);

      // KV 2: Payment ID
      if (invoice.razorpayPaymentId) {
        doc.font('Helvetica')
           .fillColor('#6B6F78')
           .text('Payment ID', tableLeft + 16, payBoxY + 44)
           .font('Courier')
           .fillColor('#16181D')
           .text(invoice.razorpayPaymentId, tableLeft + 90, payBoxY + 44);
      }

      // KV 3: Order ID
      if (invoice.razorpayOrderId) {
        doc.font('Helvetica')
           .fillColor('#6B6F78')
           .text('Order ID', tableLeft + 16, payBoxY + 58)
           .font('Courier')
           .fillColor('#16181D')
           .text(invoice.razorpayOrderId, tableLeft + 90, payBoxY + 58);
      }

      // 8. Footer (Placed right below payment details box with clean spacing)
      const footerY = payBoxY + 76 + 26;
      doc.moveTo(tableLeft, footerY)
         .lineTo(tableRight, footerY)
         .strokeColor('#E8E6E1')
         .lineWidth(1)
         .stroke();

      doc.fontSize(8.5)
         .font('Helvetica')
         .fillColor('#9A9DA5')
         .text('Computer-generated receipt. No signature required.', tableLeft, footerY + 12)
         .text('Secured by Razorpay • EventCRM', tableRight - 200, footerY + 12, { width: 200, align: 'right' });

      // Enclose outer paper card border snugly around content
      const cardTotalHeight = footerY + 36 - 30;
      doc.roundedRect(leftMargin, 30, contentWidth, cardTotalHeight, 16)
         .strokeColor('#E8E6E1')
         .lineWidth(1)
         .stroke();

      doc.end();
    } catch (err) {
      logger.error('Failed to generate Invoice PDF', { module: 'PDF_SERVICE', error: err.message });
      reject(err);
    }
  });
};
