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
