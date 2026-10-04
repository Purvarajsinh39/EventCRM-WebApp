import { v2 as cloudinary } from 'cloudinary';
import { logger } from '../utils/logger.js';

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export const uploadQRImage = async (base64Image, eventCode) => {
  try {
    const result = await cloudinary.uploader.upload(base64Image, {
      folder: 'eventcrm/event-qr',
      public_id: `qr_${eventCode}`,
      format: 'png',
    });
    return result.secure_url;
  } catch (error) {
    logger.error('Cloudinary upload failed', {
      module: 'CLOUDINARY',
      operation: 'UPLOAD_QR',
      error: error.message,
    });
    throw error;
  }
};

export const uploadBannerImage = async (base64Image, eventCode) => {
  try {
    const result = await cloudinary.uploader.upload(base64Image, {
      folder: 'eventcrm/event-banner',
      public_id: `banner_${eventCode}_${Date.now()}`,
    });
    return result.secure_url;
  } catch (error) {
    logger.error('Cloudinary upload failed', {
      module: 'CLOUDINARY',
      operation: 'UPLOAD_BANNER',
      error: error.message,
    });
    throw error;
  }
};

export const deleteQRImage = async (eventCode) => {
  try {
    await cloudinary.uploader.destroy(`eventcrm/event-qr/qr_${eventCode}`);
  } catch (error) {
    logger.error('Cloudinary delete failed', {
      module: 'CLOUDINARY',
      operation: 'DELETE_QR',
      error: error.message,
    });
  }
};
