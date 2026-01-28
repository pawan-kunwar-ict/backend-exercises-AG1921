// Simple album data (in memory for this example)
let albums = [
  { "id": 1, "title": "Abbey Road", "artist": "The Beatles", "year": 1969, "genre": "Rock", "tracks": 17 },
  { "id": 2, "title": "Thriller", "artist": "Michael Jackson", "year": 1982, "genre": "Pop", "tracks": 9 },
  { "id": 3, "title": "The Dark Side of the Moon", "artist": "Pink Floyd", "year": 1973, "genre": "Progressive Rock", "tracks": 10 }
];

// Get all albums
export const getAllAlbums = (req, res) => {
  res.json({
    count: albums.length,
    albums: albums
  });
};

// Get album by ID
export const getAlbumById = (req, res) => {
  const albumId = parseInt(req.params.id);
  const album = albums.find(a => a.id === albumId);

  if (!album) {
    return res.status(404).json({ error: 'Album not found' });
  }

  res.json(album);
};

// Create new album
export const createAlbum = (req, res) => {
  const { title, artist, year, genre, tracks } = req.body;
  
  if (!title || !artist || !year || !genre) {
    return res.status(400).json({ 
      error: 'Title, artist, year, and genre are required' 
    });
  }

  const newAlbum = {
    id: albums.length > 0 ? Math.max(...albums.map(a => a.id)) + 1 : 1,
    title,
    artist,
    year: parseInt(year),
    genre,
    tracks: tracks ? parseInt(tracks) : 0
  };

  albums.push(newAlbum);
  
  res.status(201).json({
    message: 'Album created successfully',
    album: newAlbum
  });
};

// Delete album
export const deleteAlbum = (req, res) => {
  const albumId = parseInt(req.params.id);
  const albumIndex = albums.findIndex(a => a.id === albumId);

  if (albumIndex === -1) {
    return res.status(404).json({ error: 'Album not found' });
  }

  const deletedAlbum = albums[albumIndex];
  albums.splice(albumIndex, 1);
  
  res.json({
    message: 'Album deleted successfully',
    album: deletedAlbum,
    debugMode: req.debugMode || false  // Shows if debug mode was used
  });
};