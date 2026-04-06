import mongoose from 'mongoose';

const albumSchema = new mongoose.Schema({
  artist: String,
  title: String,
  year: Number
});

export default mongoose.model('Album', albumSchema);