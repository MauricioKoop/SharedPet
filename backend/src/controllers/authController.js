import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { Tutor } from '../models/Tutor.js';

function generateToken(tutor) {
  return jwt.sign(
    { id: tutor._id, email: tutor.email, emailVerified: tutor.emailVerified },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );
}

// POST /api/auth/register
export async function register(req, res) {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Nome, e-mail e senha são obrigatórios.' });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: 'A senha deve ter no mínimo 6 caracteres.' });
    }

    const existing = await Tutor.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      return res.status(409).json({ message: 'E-mail já cadastrado.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const tutor = await Tutor.create({
      name,
      email,
      passwordHash,
      emailVerified: false,
    });

    const token = generateToken(tutor);

    return res.status(201).json({
      message: 'Tutor cadastrado com sucesso. Verifique o e-mail para liberar o cadastro de pets.',
      token,
      tutor: {
        id: tutor._id,
        name: tutor.name,
        email: tutor.email,
        emailVerified: tutor.emailVerified,
      },
    });
  } catch (error) {
    return res.status(500).json({ message: 'Erro ao cadastrar tutor.', error: error.message });
  }
}

// PATCH /api/auth/verify-email/:id
export async function verifyEmail(req, res) {
  try {
    const tutor = await Tutor.findByIdAndUpdate(
      req.params.id,
      { emailVerified: true },
      { new: true }
    );

    if (!tutor) {
      return res.status(404).json({ message: 'Tutor não encontrado.' });
    }

    const token = generateToken(tutor);

    return res.status(200).json({
      message: 'E-mail verificado com sucesso.',
      token,
      tutor: {
        id: tutor._id,
        name: tutor.name,
        email: tutor.email,
        emailVerified: tutor.emailVerified,
      },
    });
  } catch (error) {
    return res.status(500).json({ message: 'Erro ao verificar e-mail.', error: error.message });
  }
}

// POST /api/auth/login
export async function login(req, res) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'E-mail e senha são obrigatórios.' });
    }

    const tutor = await Tutor.findOne({ email: email.toLowerCase().trim() });
    if (!tutor) {
      return res.status(401).json({ message: 'Credenciais inválidas.' });
    }

    const isMatch = await bcrypt.compare(password, tutor.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ message: 'Credenciais inválidas.' });
    }

    const token = generateToken(tutor);

    return res.status(200).json({
      message: 'Login realizado com sucesso.',
      token,
      tutor: {
        id: tutor._id,
        name: tutor.name,
        email: tutor.email,
        emailVerified: tutor.emailVerified,
      },
    });
  } catch (error) {
    return res.status(500).json({ message: 'Erro ao realizar login.', error: error.message });
  }
}

// POST /api/auth/forgot-password
export async function forgotPassword(req, res) {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ message: 'Informe o e-mail cadastrado.' });
    }

    const tutor = await Tutor.findOne({ email: email.toLowerCase().trim() });
    if (!tutor) {
      return res.status(404).json({ message: 'Nenhum tutor encontrado com este e-mail.' });
    }

    const resetToken = crypto.randomBytes(20).toString('hex');
    tutor.resetPasswordToken = resetToken;
    tutor.resetPasswordExpires = new Date(Date.now() + 3600 * 1000);
    await tutor.save();

    return res.status(200).json({
      message: 'Token de recuperação gerado com sucesso.',
      resetToken,
    });
  } catch (error) {
    return res.status(500).json({ message: 'Erro ao solicitar recuperação de senha.', error: error.message });
  }
}

// POST /api/auth/reset-password
export async function resetPassword(req, res) {
  try {
    const { token, newPassword } = req.body;

    if (!token || !newPassword) {
      return res.status(400).json({ message: 'Token e nova senha são obrigatórios.' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ message: 'A nova senha deve ter no mínimo 6 caracteres.' });
    }

    const tutor = await Tutor.findOne({
      resetPasswordToken: token,
      resetPasswordExpires: { $gt: new Date() },
    });

    if (!tutor) {
      return res.status(400).json({ message: 'Token inválido ou expirado.' });
    }

    tutor.passwordHash = await bcrypt.hash(newPassword, 10);
    tutor.resetPasswordToken = null;
    tutor.resetPasswordExpires = null;
    await tutor.save();

    return res.status(200).json({ message: 'Senha redefinida com sucesso.' });
  } catch (error) {
    return res.status(500).json({ message: 'Erro ao redefinir senha.', error: error.message });
  }
}