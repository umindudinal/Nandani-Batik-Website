import { Router } from 'express';
import { getAdminStatus, registerAdmin, loginAdmin } from '../controllers/adminController.js';

const router = Router();

router.get('/status', getAdminStatus);
router.post('/register', registerAdmin);
router.post('/login', loginAdmin);

export default router;
