import mongoose from 'mongoose';

const petSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Nome do pet é obrigatório'],
      trim: true,
    },
    species: {
      type: String,
      required: [true, 'Espécie é obrigatória'],
      trim: true,
    },
    breed: {
      type: String,
      default: 'SRD',
      trim: true,
    },
    birthDate: {
      type: Date,
      default: null,
    },
    weightKg: {
      type: Number,
      min: [0, 'Peso não pode ser negativo'],
      default: null,
    },
    notes: {
      type: String,
      default: '',
      trim: true,
    },
    tutors: {
      type: [
        {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Tutor',
        },
      ],
      validate: {
        validator: (arr) => arr.length >= 1 && arr.length <= 2,
        message: 'Um pet deve ter entre 1 e 2 tutores vinculados.',
      },
    },
  },
  { timestamps: true }
);

export const Pet = mongoose.model('Pet', petSchema);