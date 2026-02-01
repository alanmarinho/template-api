import { Router } from 'express';
import authController from '@controllers/authController';
import authMiddleware from '@middlewares/authMiddleware';

const router = Router();

router.post('/login', authController.login);
router.post('/register', authController.register);
router.post('/logout', authMiddleware, authController.logout);
router.post('/teste',  authMiddleware, authController.teste);

export default router;