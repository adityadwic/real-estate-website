import { Router } from 'express';
import { createOrGetRoom, getRoomMessages } from '../controllers/chatController';
import { authenticateToken } from '../middlewares/auth';

const router = Router();

// @ts-ignore
router.post('/rooms', authenticateToken, createOrGetRoom);
// @ts-ignore
router.get('/rooms/:id/messages', authenticateToken, getRoomMessages);

export default router;
