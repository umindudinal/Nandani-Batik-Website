import { Router } from 'express';
import {
  getAdminStatus,
  registerAdmin,
  loginAdmin,
  getAdminProfile,
  updateAdminProfile,
  changeAdminPassword,
} from '../controllers/adminController.js';

const router = Router();

router.get('/status', getAdminStatus);
router.post('/register', registerAdmin);
router.post('/login', loginAdmin);
router.get('/profile', getAdminProfile);
router.put('/profile', updateAdminProfile);
router.put('/password', changeAdminPassword);

export default router;
