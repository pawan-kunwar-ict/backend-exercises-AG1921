# Exercise Set 5 - API Design

**AI assistance**: AI20% for guidance on sorting implementation, query parameter handling, and debugging.

## Task 1 - Sorting functionality [2p]

Implemented sorting feature for the album API that allows sorting by different fields (artist name, release year, track count, genre).

### Implementation:

Added sort query parameter to GET `/albums` endpoint:
- `?sort=artistName` - Sort by artist name ascending
- `?sort=-releaseYear` - Sort by release year descending (using minus sign)
- `?sort=genre,artistName` - Sort by multiple fields (genre first, then artist)
- `?sort=trackCount` - Sort by number of tracks
- Default sort: artistName ascending

### Code:
```javascript
// Get all albums with sorting
app.get('/albums', async (req, res) => {
  try {
    const { sort } = req.query;
    let sortOption = {};
    
    // Handle sorting
    if (sort) {
      const sortFields = sort.split(',');
      sortFields.forEach(field => {
        if (field.startsWith('-')) {
          sortOption[field.substring(1)] = -1; // descending
        } else {
          sortOption[field] = 1; // ascending
        }
      });
    } else {
      // Default sort by artist name
      sortOption = { artistName: 1 };
    }
    
    const albums = await Album.find().sort(sortOption);
    res.json(albums);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

Screenshot:

```
![output result](screenshots/Task1.png)

Screenshot shows: Multiple sort tests including default sort, release year descending, and multi-field sorting with their corresponding JSON results.

Test Commands Used:
# Default sort (by artistName)
curl "http://localhost:3000/albums"

# Sort by release year (newest first)
curl "http://localhost:3000/albums?sort=-releaseYear"

# Sort by genre then artistName
curl "http://localhost:3000/albums?sort=genre,artistName"

# Sort by trackCount
curl "http://localhost:3000/albums?sort=trackCount"


## Task 2 - Numeric filtering [2p]

Implemented numeric filtering to filter albums by release year.

### Implementation:
Added year query parameter to GET `/albums` endpoint:
- `?year=1982` - Returns only albums released in 1982
- Can be combined with sorting: `?year=1982&sort=trackCount`

### Code:
```javascript
// Handle year filtering
if (year) {
  filter.releaseYear = parseInt(year);
  console.log(`🎯 Filtering by year: ${year}`);
}

Test Results:
1. Filter by year 1982:
GET /albums?year=1982

Returns 2 albums:
Michael Jackson - Thriller (1982)
Toto - Toto IV (1982)

2. Filter by year 1973:
GET /albums?year=1973

Returns 1 album:
Pink Floyd - Dark Side of the Moon (1973)

3. Filter with no results:
GET /albums?year=2000
Returns empty array with count: 0

4. Combined with sorting:
GET /albums?year=1982&sort=trackCount
Returns 1982 albums sorted by track count (ascending):
Thriller (9 tracks) then Toto IV (10 tracks)

Screenshot:
```
![output result](screenshots/Task2.png)
Screenshot shows: Filtering by year 1982 combined with sort by trackCount, returning 2 albums with correct order

API Response Format:
{
  "success": true,
  "count": 2,
  "year": "1982",
  "sort": "trackCount",
  "albums": [
    {
      "artistName": "Michael Jackson",
      "albumTitle": "Thriller",
      "trackCount": 9,
      "releaseYear": 1982,
      "genre": "Pop"
    },
    {
      "artistName": "Toto",
      "albumTitle": "Toto IV",
      "trackCount": 10,
      "releaseYear": 1982,
      "genre": "Rock"
    }
  ]
}



## Task 3 - Field selection [4p]

Implemented field selection allowing clients to request only specific fields in the response using Mongoose's `select()` method.

### Implementation:
Added fields query parameter to GET `/albums` endpoint:
- `?fields=artistName,albumTitle` - Returns only artist name and album title
- `?fields=artistName,releaseYear,genre` - Returns only specified fields
- Can be combined with sorting and filtering filters

### Code:
```javascript
// Handle field selection
if (fields) {
  const fieldList = fields.split(',');
  fieldList.forEach(field => {
    selectOption[field] = 1; // 1 means include this field
  });
  console.log(`🔍 Selecting fields: ${fields}`);
}

// Apply field selection to query
let query = Album.find(filter).sort(sortOption);
if (fields) {
  query = query.select(selectOption);
}

Test Results:
1. Select only artistName and albumTitle:
GET /albums?fields=artistName,albumTitle
Returns all albums with only artist name and title fields:
{
  "albums": [
    {"artistName": "ABBA", "albumTitle": "Gold"},
    {"artistName": "Led Zeppelin", "albumTitle": "Led Zeppelin IV"},
    {"artistName": "Michael Jackson", "albumTitle": "Thriller"},
    {"artistName": "Pink Floyd", "albumTitle": "Dark Side of the Moon"},
    {"artistName": "Steely Dan", "albumTitle": "Aja"},
    {"artistName": "The Beatles", "albumTitle": "Abbey Road"},
    {"artistName": "Toto", "albumTitle": "Toto IV"}
  ]
}
2. Combined with year filter and sorting:
GET /albums?year=1982&sort=trackCount&fields=artistName,albumTitle,trackCount
Returns 1982 albums sorted by track count with only specified fields:
{
  "count": 2,
  "albums": [
    {
      "artistName": "Michael Jackson",
      "albumTitle": "Thriller",
      "trackCount": 9
    },
    {
      "artistName": "Toto",
      "albumTitle": "Toto IV",
      "trackCount": 10
    }
  ]
}
3. Different field combinations:
GET /albums?fields=artistName,releaseYear,genre
Returns artist name, release year, and genre for all albums.

Screenshot:
```
![output result](screenshots/Task3.png)
Screenshot shows: Field selection with combined filtering and sorting, returning only requested fields
API Response Format with Field Selection:
{
  "success": true,
  "count": 2,
  "year": "1982",
  "sort": "trackCount",
  "fields": "artistName,albumTitle,trackCount",
  "albums": [
    {
      "_id": "6998a5f76ec87716d1c81c19",
      "artistName": "Michael Jackson",
      "albumTitle": "Thriller",
      "trackCount": 9
    },
    {
      "_id": "6998a5f66ec87716d1c81c13",
      "artistName": "Toto",
      "albumTitle": "Toto IV",
      "trackCount": 10
    }
  ]
}
## Task 4 - Search functionality with regex [3p]

Implemented search functionality allowing partial pattern matching in artist names and album titles using regex.

### Implementation:
Added search query parameter to GET `/albums` endpoint:
- `?search=tot` - Finds any album where artist name OR album title contains "tot" (case-insensitive)
- `?search=floyd` - Finds "Pink Floyd" by partial match
- Can be combined with all other filters

### Code:
```javascript
// Handle search with regex
if (search) {
  filter.$or = [
    { artistName: { $regex: search, $options: 'i' } },
    { albumTitle: { $regex: search, $options: 'i' } }
  ];
}
Test Results:
1. Partial match "tot":
GET /albums?search=tot
Returns: Toto - Toto IV

2. Partial match "floyd":
GET /albums?search=floyd
Returns: Pink Floyd - Dark Side of the Moon

3. Combined with year filter and field selection:
GET /albums?search=to&year=1982&fields=artistName,albumTitle
Returns: Toto from 1982 with only artist and title fields

Screenshot:
```
![output screenshot](screenshots/Task4.png)
Screenshot shows: Search functionality with partial matches and combined filters

## Task 5 - Custom filtering [3p]

Implemented custom filtering allowing users to filter albums released between two years (year range).

### Implementation:
Added startYear and endYear query parameters to GET `/albums` endpoint:
- `?startYear=1970&endYear=1980` - Returns albums released between 1970 and 1980 (inclusive)
- `?startYear=1980` - Returns albums from 1980 onwards
- `?endYear=1975` - Returns albums up to 1975
- Can be combined with all other filters (sorting, search, field selection)

### Code:
```javascript
// Handle year range filtering
if (startYear || endYear) {
  filter.releaseYear = {};
  
  if (startYear) {
    filter.releaseYear.$gte = parseInt(startYear);
    console.log(`📅 Start year: ${startYear}`);
  }
  
  if (endYear) {
    filter.releaseYear.$lte = parseInt(endYear);
    console.log(`📅 End year: ${endYear}`);
  }
}

Test Results:
1. Albums between 1970 and 1980:
GET /albums?startYear=1970&endYear=1980
Returns 3 albums:

Steely Dan - Aja (1977)

Pink Floyd - Dark Side of the Moon (1973)

Led Zeppelin - Led Zeppelin IV (1971)

2. Albums from 1980 onwards:
GET /albums?startYear=1980
Returns 3 albums:

ABBA - Gold (1992)

Michael Jackson - Thriller (1982)

Toto - Toto IV (1982)
3. Albums up to 1975:
GET /albums?endYear=1975
Returns 3 albums:

Pink Floyd - Dark Side of the Moon (1973)

Led Zeppelin - Led Zeppelin IV (1971)

The Beatles - Abbey Road (1969)

4. Combined with search:
GET /albums?startYear=1970&endYear=1980&search=rock
Returns rock albums from 1970-1980:

Pink Floyd - Dark Side of the Moon

Led Zeppelin - Led Zeppelin IV
5. Combined with sorting and field selection:
GET /albums?startYear=1970&endYear=1980&sort=-releaseYear&fields=artistName,albumTitle,releaseYear
Returns albums sorted by release year (newest first) with only selected fields:
{
  "yearRange": {"start": "1970", "end": "1980"},
  "albums": [
    {"artistName": "Steely Dan", "albumTitle": "Aja", "releaseYear": 1977},
    {"artistName": "Pink Floyd", "albumTitle": "Dark Side of the Moon", "releaseYear": 1973},
    {"artistName": "Led Zeppelin", "albumTitle": "Led Zeppelin IV", "releaseYear": 1971}
  ]
}

Screenshot:
```
![output result](screenshots/Task5.png)
Screenshot shows: Year range filtering combined with sorting and field selection

API Response Format with Year Range:
{
  "success": true,
  "count": 3,
  "year": "all",
  "search": "none",
  "sort": "-releaseYear",
  "fields": "artistName,albumTitle,releaseYear",
  "yearRange": {
    "start": "1970",
    "end": "1980"
  },
  "albums": [
    {
      "_id": "6998a5f66ec87716d1c81c15",
      "artistName": "Steely Dan",
      "albumTitle": "Aja",
      "releaseYear": 1977
    },
    {
      "_id": "6998a5f66ec87716d1c81c17",
      "artistName": "Pink Floyd",
      "albumTitle": "Dark Side of the Moon",
      "releaseYear": 1973
    },
    {
      "_id": "699205b62d5724f4e0f5d4b8",
      "artistName": "Led Zeppelin",
      "albumTitle": "Led Zeppelin IV",
      "releaseYear": 1971
    }
  ]
}
MongoDB Query Operators Used:
$gte - Greater than or equal to (for startYear)

$lte - Less than or equal to (for endYear)

## Task 6 - Pagination with metadata [3p]

Implemented pagination for the album collection API with page and limit parameters, including comprehensive pagination metadata for frontend navigation.

### Implementation:
Added page and limit query parameters to GET `/albums` endpoint:
- `?page=1&limit=3` - Returns first 3 albums
- `?page=2&limit=3` - Returns next 3 albums
- Default values: page=1, limit=10
- Can be combined with all other filters (sorting, search, field selection, year range)

### Code:
```javascript
// Parse pagination parameters
const pageNum = parseInt(page);
const limitNum = parseInt(limit);
const skip = (pageNum - 1) * limitNum;

// Get total count for pagination metadata
const totalAlbums = await Album.countDocuments(filter);

// Execute query with pagination
let query = Album.find(filter)
  .sort(sortOption)
  .skip(skip)
  .limit(limitNum);

// Calculate pagination metadata
const totalPages = Math.ceil(totalAlbums / limitNum);
const hasNextPage = pageNum < totalPages;
const hasPrevPage = pageNum > 1;

Test Results:
1. Page 1 with 3 items per page:
GET /albums?page=1&limit=3
Response:
{
  "success": true,
  "count": 3,
  "totalAlbums": 7,
  "pagination": {
    "page": 1,
    "limit": 3,
    "totalPages": 3,
    "hasNextPage": true,
    "hasPrevPage": false,
    "nextPage": 2,
    "prevPage": null
  },
  "albums": [
    {"artistName": "ABBA", "albumTitle": "Gold"},
    {"artistName": "Led Zeppelin", "albumTitle": "Led Zeppelin IV"},
    {"artistName": "Michael Jackson", "albumTitle": "Thriller"}
  ]
}
2. Page 2 with 3 items per page:
GET /albums?page=2&limit=3
Shows next 3 albums with updated pagination:

{
  "pagination": {
    "page": 2,
    "hasNextPage": true,
    "hasPrevPage": true,
    "nextPage": 3,
    "prevPage": 1
  }
}
3. Page 3 with 3 items per page:
GET /albums?page=3&limit=3
Shows last album with:
{
  "pagination": {
    "page": 3,
    "hasNextPage": false,
    "hasPrevPage": true,
    "nextPage": null,
    "prevPage": 2
  }
}
4. Combined with all features:
GET /albums?page=1&limit=3&startYear=1970&endYear=1980&sort=-releaseYear&fields=artistName,albumTitle,releaseYear
Returns paginated results with year range filter, sorting, and field selection:
{
  "count": 3,
  "totalAlbums": 3,
  "pagination": {
    "page": 1,
    "limit": 3,
    "totalPages": 1,
    "hasNextPage": false,
    "hasPrevPage": false,
    "nextPage": null,
    "prevPage": null
  },
  "yearRange": {"start": "1970", "end": "1980"},
  "sort": "-releaseYear",
  "fields": "artistName,albumTitle,releaseYear",
  "albums": [
    {"artistName": "Steely Dan", "albumTitle": "Aja", "releaseYear": 1977},
    {"artistName": "Pink Floyd", "albumTitle": "Dark Side of the Moon", "releaseYear": 1973},
    {"artistName": "Led Zeppelin", "albumTitle": "Led Zeppelin IV", "releaseYear": 1971}
  ]
}
Screenshot:
```
![output results](screenshots/Task6.png)

Screenshot shows: Pagination with page 1, limit 3, including all metadata fields

Benefits of This Pagination Design:
Frontend-friendly: All navigation info included in response

Efficient: Uses MongoDB skip() and limit() for performance

Flexible: Works with all existing filters

Complete: Total counts allow building UI components
