import { Schema, model } from 'mongoose';

const albumSchema = new Schema({
  title: {
    type: String,
    required: [true, 'Album title is required'],
    trim: true
  },
  artist: {
    type: String,
    required: [true, 'Artist name is required'],
    trim: true
  },
  year: {
    type: Number,
    required: [true, 'Release year is required'],
    min: [1900, 'Year must be after 1900'],
    max: [new Date().getFullYear(), 'Year cannot be in the future']
  },
  genre: {
    type: String,
    trim: true
  },
  tracks: {
    type: Number,
    min: [1, 'Album must have at least 1 track']
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

export default model('Album', albumSchema);