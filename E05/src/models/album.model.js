const mongoose = require('mongoose');

// Define the allowed genres
const allowedGenres = [
    'Rock', 'Pop', 'Hip Hop', 'Jazz', 'Classical', 
    'Electronic', 'R&B', 'Country', 'Folk', 'Metal'
];

// FIRST: Define the schema
const albumSchema = new mongoose.Schema({
    artistName: {
        type: String,
        required: [true, 'Artist name is required'],
        minlength: [3, 'Artist name must be at least 3 characters long'],
        maxlength: [50, 'Artist name cannot exceed 50 characters'],
        trim: true
    },
    albumTitle: {
        type: String,
        required: [true, 'Album title is required'],
        minlength: [3, 'Album title must be at least 3 characters long'],
        maxlength: [50, 'Album title cannot exceed 50 characters'],
        trim: true
    },
    trackCount: {
        type: Number,
        required: [true, 'Track count is required'],
        min: [1, 'Track count must be at least 1'],
        max: [100, 'Track count cannot exceed 100']
    },
    releaseYear: {
        type: Number,
        required: [true, 'Release year is required'],
        min: [1900, 'Release year must be 1900 or later'],
        validate: {
            validator: function(value) {
                const currentYear = new Date().getFullYear();
                return value <= currentYear;
            },
            message: function(props) {
                const currentYear = new Date().getFullYear();
                return `${props.value} is in the future! Release year cannot be later than ${currentYear}`;
            }
        }
    },
    genre: {
        type: String,
        required: [true, 'Genre is required'],
        enum: {
            values: allowedGenres,
            message: '{VALUE} is not a supported genre'
        }
    }
}, {
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

// SECOND: Add virtuals and methods
albumSchema.virtual('ageInYears').get(function() {
    const currentYear = new Date().getFullYear();
    return currentYear - this.releaseYear;
});

albumSchema.methods.isClassic = function() {
    const currentYear = new Date().getFullYear();
    const age = currentYear - this.releaseYear;
    return age > 25;
};

albumSchema.statics.findByGenre = function(genre) {
    return this.find({ genre: genre });
};

// THIRD: Add indexes (MUST come after schema definition)
albumSchema.index({ artistName: 1, albumTitle: 1 }, { unique: true });

// FOURTH: Add middleware (post hooks)
albumSchema.post('save', function(error, doc, next) {
    if (error.name === 'MongoServerError' && error.code === 11000) {
        next(new Error(`Duplicate album: An album with artist "${doc.artistName}" and title "${doc.albumTitle}" already exists`));
    } else {
        next(error);
    }
});

albumSchema.post('findOneAndUpdate', function(error, res, next) {
    if (error.name === 'MongoServerError' && error.code === 11000) {
        next(new Error('Duplicate album: This artist and album title combination already exists'));
    } else {
        next(error);
    }
});

// FIFTH: Create and export the model
const Album = mongoose.model('Album', albumSchema);

module.exports = Album;