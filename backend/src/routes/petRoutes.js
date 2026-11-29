import { Router } from 'express';
import { protect } from '../middlewares/authMiddleware.js';
import {
  createPet,
  deletePet,
  getMyPets,
  getPetById,
  linkTutor,
  unlinkTutor,
  updatePet,
} from '../controllers/petController.js';

const router = Router();

router.use(protect);

router.post('/', createPet);
router.get('/', getMyPets);
router.get('/:id', getPetById);
router.put('/:id', updatePet);
router.delete('/:id', deletePet);

router.post('/:id/tutors', linkTutor);
router.delete('/:id/tutors/:tutorId', unlinkTutor);

export default router;