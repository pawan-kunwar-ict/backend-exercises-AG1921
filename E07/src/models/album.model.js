import mongoose from 'mongoose';

const albumSchema = new mongoose.Schema({
  artistName: {
    type: String,
    required: true
  },
  albumTitle: {
    type: String,
    required: true
  },
  trackCount: {
    type: Number,
    required: true
  },
  releaseYear: {
    type: Number,
    required: true
  },
  genre: {
    type: String,
    required: true
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for age in years
albumSchema.virtual('ageInYears').get(function() {
  const currentYear = new Date().getFullYear();
  return currentYear - this.releaseYear;
});

const Album = mongoose.model('Album', albumSchema);
export default Album;