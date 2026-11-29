import { Pet } from '../models/Pet.js';
import { Tutor } from '../models/Tutor.js';

function isTutorOfPet(pet, tutorId) {
  return pet.tutors.some((id) => id.toString() === tutorId.toString());
}

// POST /api/pets
export async function createPet(req, res) {
  try {
    // RN05: exige e-mail verificado para cadastrar pet
    if (!req.tutor.emailVerified) {
      return res.status(403).json({
        message: 'Verifique seu e-mail antes de cadastrar um pet (RN05).',
      });
    }

    const { name, species, breed, birthDate, weightKg, notes } = req.body;

    if (!name || !species) {
      return res.status(400).json({ message: 'Nome e espécie do pet são obrigatórios.' });
    }

    const pet = await Pet.create({
      name,
      species,
      breed: breed || 'SRD',
      birthDate: birthDate || null,
      weightKg: weightKg ?? null,
      notes: notes || '',
      tutors: [req.tutor._id],
    });

    const populated = await pet.populate('tutors', 'name email emailVerified');

    return res.status(201).json({
      message: 'Pet cadastrado com sucesso.',
      pet: populated,
    });
  } catch (error) {
    return res.status(500).json({ message: 'Erro ao cadastrar pet.', error: error.message });
  }
}

// GET /api/pets
export async function getMyPets(req, res) {
  try {
    const pets = await Pet.find({ tutors: req.tutor._id })
      .populate('tutors', 'name email emailVerified')
      .sort({ createdAt: -1 });

    return res.status(200).json({ pets });
  } catch (error) {
    return res.status(500).json({ message: 'Erro ao listar pets.', error: error.message });
  }
}

// GET /api/pets/:id
export async function getPetById(req, res) {
  try {
    const pet = await Pet.findById(req.params.id).populate('tutors', 'name email emailVerified');
    if (!pet) {
      return res.status(404).json({ message: 'Pet não encontrado.' });
    }

    if (!pet.tutors.some((t) => t._id.toString() === req.tutor._id.toString())) {
      return res.status(403).json({ message: 'Acesso negado a este pet.' });
    }

    return res.status(200).json({ pet });
  } catch (error) {
    return res.status(500).json({ message: 'Erro ao buscar pet.', error: error.message });
  }
}

// PUT /api/pets/:id
export async function updatePet(req, res) {
  try {
    const pet = await Pet.findById(req.params.id);
    if (!pet) {
      return res.status(404).json({ message: 'Pet não encontrado.' });
    }

    // RN01: ambos os tutores vinculados possuem permissão administrativa igual
    if (!isTutorOfPet(pet, req.tutor._id)) {
      return res.status(403).json({ message: 'Apenas tutores vinculados podem editar o pet.' });
    }

    const { name, species, breed, birthDate, weightKg, notes } = req.body;
    if (name !== undefined) pet.name = name;
    if (species !== undefined) pet.species = species;
    if (breed !== undefined) pet.breed = breed;
    if (birthDate !== undefined) pet.birthDate = birthDate;
    if (weightKg !== undefined) pet.weightKg = weightKg;
    if (notes !== undefined) pet.notes = notes;

    await pet.save();
    const populated = await pet.populate('tutors', 'name email emailVerified');

    return res.status(200).json({
      message: 'Pet atualizado com sucesso.',
      pet: populated,
    });
  } catch (error) {
    return res.status(500).json({ message: 'Erro ao atualizar pet.', error: error.message });
  }
}

// DELETE /api/pets/:id
export async function deletePet(req, res) {
  try {
    const pet = await Pet.findById(req.params.id);
    if (!pet) {
      return res.status(404).json({ message: 'Pet não encontrado.' });
    }

    if (!isTutorOfPet(pet, req.tutor._id)) {
      return res.status(403).json({ message: 'Apenas tutores vinculados podem remover o pet.' });
    }

    await pet.deleteOne();
    return res.status(200).json({ message: 'Pet removido com sucesso.' });
  } catch (error) {
    return res.status(500).json({ message: 'Erro ao remover pet.', error: error.message });
  }
}

// POST /api/pets/:id/tutors (vincular cotutor por e-mail)
export async function linkTutor(req, res) {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ message: 'Informe o e-mail do tutor a ser vinculado.' });
    }

    const pet = await Pet.findById(req.params.id);
    if (!pet) {
      return res.status(404).json({ message: 'Pet não encontrado.' });
    }

    if (!isTutorOfPet(pet, req.tutor._id)) {
      return res.status(403).json({ message: 'Apenas tutores vinculados podem adicionar um cotutor.' });
    }

    // RN01: limite máximo de 2 tutores por pet
    if (pet.tutors.length >= 2) {
      return res.status(400).json({
        message: 'Limite atingido: um pet pode ter no máximo 2 tutores vinculados (RN01).',
      });
    }

    const coTutor = await Tutor.findOne({ email: email.toLowerCase().trim() });
    if (!coTutor) {
      return res.status(404).json({ message: 'Nenhum tutor encontrado com este e-mail.' });
    }

    // RN05: cotutor também precisa ter e-mail verificado
    if (!coTutor.emailVerified) {
      return res.status(403).json({
        message: 'O cotutor precisa verificar o e-mail antes de ser vinculado ao pet (RN05).',
      });
    }

    if (isTutorOfPet(pet, coTutor._id)) {
      return res.status(409).json({ message: 'Este tutor já está vinculado ao pet.' });
    }

    pet.tutors.push(coTutor._id);
    await pet.save();

    const populated = await pet.populate('tutors', 'name email emailVerified');

    return res.status(200).json({
      message: 'Cotutor vinculado com sucesso.',
      pet: populated,
    });
  } catch (error) {
    return res.status(500).json({ message: 'Erro ao vincular cotutor.', error: error.message });
  }
}

// DELETE /api/pets/:id/tutors/:tutorId (desvincular cotutor)
export async function unlinkTutor(req, res) {
  try {
    const pet = await Pet.findById(req.params.id);
    if (!pet) {
      return res.status(404).json({ message: 'Pet não encontrado.' });
    }

    if (!isTutorOfPet(pet, req.tutor._id)) {
      return res.status(403).json({ message: 'Acesso negado a este pet.' });
    }

    if (pet.tutors.length <= 1) {
      return res.status(400).json({
        message: 'Não é possível desvincular o único tutor do pet.',
      });
    }

    const beforeCount = pet.tutors.length;
    pet.tutors = pet.tutors.filter((id) => id.toString() !== req.params.tutorId);

    if (pet.tutors.length === beforeCount) {
      return res.status(404).json({ message: 'Tutor informado não está vinculado a este pet.' });
    }

    await pet.save();
    const populated = await pet.populate('tutors', 'name email emailVerified');

    return res.status(200).json({
      message: 'Tutor desvinculado com sucesso.',
      pet: populated,
    });
  } catch (error) {
    return res.status(500).json({ message: 'Erro ao desvincular tutor.', error: error.message });
  }
}