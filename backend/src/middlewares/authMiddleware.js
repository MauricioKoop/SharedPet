import jwt from 'jsonwebtoken';
import { Tutor } from '../models/Tutor.js';

export async function protect(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Token não fornecido.' });
  }

  try {
    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const tutor = await Tutor.findById(decoded.id).select('-passwordHash');

    if (!tutor) {
      return res.status(401).json({ message: 'Tutor não autorizado.' });
    }

    req.tutor = tutor;
    next();
  } catch {
    return res.status(401).json({ message: 'Token inválido ou expirado.' });
  }
}