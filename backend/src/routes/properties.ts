import { Router } from 'express';
import { createProperty, getProperties, getMyProperties, getPropertyById, updateProperty, deleteProperty, toggleFavorite, getFavorites } from '../controllers/propertyController';
import { authenticateToken } from '../middlewares/auth';

const router = Router();

router.get('/', getProperties);
// @ts-ignore
router.get('/mine', authenticateToken, getMyProperties);
// @ts-ignore
router.get('/saved/me', authenticateToken, getFavorites);
router.get('/:id', getPropertyById);

// @ts-ignore
router.post('/', authenticateToken, createProperty);
// @ts-ignore
router.put('/:id', authenticateToken, updateProperty);
// @ts-ignore
router.delete('/:id', authenticateToken, deleteProperty);
// @ts-ignore
router.post('/:id/favorite', authenticateToken, toggleFavorite);

export default router;
