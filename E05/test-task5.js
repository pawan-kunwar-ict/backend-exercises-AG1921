// ===== TASK 5: PREVENT DUPLICATE ALBUMS =====
// Add unique compound index
albumSchema.index({ artistName: 1, albumTitle: 1 }, { unique: true });

// Pre-save middleware to handle duplicate error message
albumSchema.pre('save', function(next) {
    // This will trigger the unique index error if duplicate exists
    next();
});

// Pre-update middleware
albumSchema.pre('findOneAndUpdate', function(next) {
    next();
});

// Handle duplicate key error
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