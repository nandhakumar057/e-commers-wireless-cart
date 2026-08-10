import { v2 as cloudinary } from 'cloudinary';
import { config, cloudinaryConfigured } from './index.js';

if (cloudinaryConfigured) {
  cloudinary.config({
    cloud_name: config.cloudinary.cloudName,
    api_key: config.cloudinary.apiKey,
    api_secret: config.cloudinary.apiSecret,
  });
}

/**
 * Upload a buffer/stream to Cloudinary.
 * Falls back to returning null (callers then keep plain image URLs).
 */
export const uploadToCloudinary = async (fileBuffer, { folder = 'shopsphere', publicId } = {}) => {
  if (!cloudinaryConfigured) return null;
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        public_id: publicId,
        resource_type: 'auto',
        transformation: [{ width: 1200, crop: 'limit', quality: 'auto' }],
      },
      (error, result) => {
        if (error) reject(error);
        else resolve({ url: result.secure_url, publicId: result.public_id });
      }
    );
    stream.end(fileBuffer);
  });
};

export const deleteFromCloudinary = async (publicId) => {
  if (!cloudinaryConfigured || !publicId) return;
  await cloudinary.uploader.destroy(publicId);
};
