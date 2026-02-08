import { Schema, model } from 'mongoose';

const todoSchema = new Schema({
  description: {
    type: String,
    required: true
  },
  completed: {
    type: Boolean,
    default: false
  }
});

export default model('Todo', todoSchema);