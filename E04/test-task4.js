const mongoose = require('mongoose');
const connectDB = require('./db');
const Album = require('./src/models/album.model');

const testTask4 = async () => {
    try {
        await connectDB();

        // Create some test albums
        const album1 = await Album.create({
            artistName: 'The Classics',
            albumTitle: 'Old School',
            trackCount: 12,
            releaseYear: 1990, // 36 years old (in 2026)
            genre: 'Rock'
        });

        const album2 = await Album.create({
            artistName: 'Modern Band',
            albumTitle: 'New Hits',
            trackCount: 10,
            releaseYear: 2020, // 6 years old
            genre: 'Pop'
        });

        const album3 = await Album.create({
            artistName: 'Jazz Masters',
            albumTitle: 'Smooth Jazz',
            trackCount: 8,
            releaseYear: 2000, // 26 years old
            genre: 'Jazz'
        });

        console.log('\n=== TESTING VIRTUAL PROPERTY ageInYears ===');
        console.log(`${album1.albumTitle} (${album1.releaseYear}) is ${album1.ageInYears} years old`);
        console.log(`${album2.albumTitle} (${album2.releaseYear}) is ${album2.ageInYears} years old`);
        console.log(`${album3.albumTitle} (${album3.releaseYear}) is ${album3.ageInYears} years old`);

        console.log('\n=== TESTING INSTANCE METHOD isClassic() ===');
        console.log(`${album1.albumTitle} is classic? ${album1.isClassic() ? 'YES' : 'NO'}`);
        console.log(`${album2.albumTitle} is classic? ${album2.isClassic() ? 'YES' : 'NO'}`);
        console.log(`${album3.albumTitle} is classic? ${album3.isClassic() ? 'YES' : 'NO'}`);

        console.log('\n=== TESTING STATIC METHOD findByGenre() ===');
        const rockAlbums = await Album.findByGenre('Rock');
        console.log(`Rock albums found: ${rockAlbums.length}`);
        rockAlbums.forEach(album => {
            console.log(`- ${album.artistName}: ${album.albumTitle}`);
        });

        const popAlbums = await Album.findByGenre('Pop');
        console.log(`\nPop albums found: ${popAlbums.length}`);
        popAlbums.forEach(album => {
            console.log(`- ${album.artistName}: ${album.albumTitle}`);
        });

    } catch (error) {
        console.error('Error:', error.message);
    } finally {
        await mongoose.connection.close();
        console.log('\n✅ Test completed, database connection closed');
    }
};

testTask4();