const multer = require('multer');
const ImageKit = require('imagekit');
const AppError = require('../utils/AppError');
require('dotenv').config();
const imagekit = new ImageKit({
  publicKey: process.env.IMAGEKIT_PUBLIC_KEY,
  privateKey: process.env.IMAGEKIT_PRIVATE_KEY,
  urlEndpoint: process.env.IMAGEKIT_URL_ENDPOINT,
});


const storage = multer.memoryStorage();
const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/')) {
    
    cb(null, true);
  } else {
    
    cb(new AppError('Only image files are allowed!', 400), false);
  }
};

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, 
  },
});

const uploadOnImageKit = async (req, res, next) => {
  try {
    if (!req.files || req.files.length === 0) {
      return next(new AppError('Please upload at least one image', 400));
    }
    const uploadPromises = req.files.map((file) => {
      return imagekit.upload({
        file: file.buffer,         
        fileName: `${Date.now()}-${file.originalname}`, 
        folder: '/blog-posts',    
      });
    });

    const uploadResults = await Promise.all(uploadPromises);
    req.uploadedImages = uploadResults.map((result) => ({
      url: result.url,
      fileId: result.fileId,
    }));

    next();
  } catch (error) {
    next(new AppError(`Image upload failed: ${error.message}`, 500));
  }
};

module.exports = {
  multerUpload: upload.array('images', 10),
  uploadOnImageKit,
};
