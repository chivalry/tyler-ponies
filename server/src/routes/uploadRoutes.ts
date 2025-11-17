import { Router } from 'express';
import { upload } from '../config/multer';
import { uploadPonyImage } from '../controllers/uploadController';

const router = Router();

// Upload pony image
router.post('/pony-image', upload.single('image'), uploadPonyImage);

export default router;
