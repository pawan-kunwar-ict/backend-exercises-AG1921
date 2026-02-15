# Exercise Set 4 - Validation and Linting

**AI assistance**: AI20% for guidance on ESLint configuration, schema validation, custom validators, and debugging duplicate validation issues.

## Task 1 - ESLint setup and configuration [3p]

Set up ESLint for the album collection project and fixed all linting errors.

### ESLint Configuration:
```javascript
// eslint.config.mjs
import globals from "globals";
import pluginJs from "@eslint/js";

export default [
  { files: ["**/*.js"], languageOptions: { sourceType: "commonjs" } },
  { languageOptions: { globals: globals.node } },
  pluginJs.configs.recommended,
  {
    rules: {
      "no-console": "off"
    }
  }
];

```

Output screenshot
![Output result](screenshots/Task1.png)

It shows ESLint configuration and successful linting test. 

## Task 2 - Mongoose schema validation [5p]

Added comprehensive validation to the album schema including:
- Artist name (required, min 3, max 50)
- Album title (required, min 3, max 50)
- Track count (min 1, max 100)
- Release year (1900 - current year)
- Genre (predefined list: Rock, Pop, Hip Hop, Jazz, Classical, Electronic, R&B, Country, Folk, Metal)

### Screenshot:
![Task 2 - Schema Validation](screenshots/task2.png)

it shows Album schema with all validations. 


## Task 3 - Custom validation methods [4p]

Created a custom validator to ensure the album release year is not in the future.

### Screenshot:
![Task 3 - Custom Validator](screenshots/task3.png)

it shows Custom validator for future year validation. 

## Task 4 - Schema methods and virtuals [4p]

Enhanced the album schema with:
- Virtual property `ageInYears` - calculates album age
- Instance method `isClassic()` - returns true if album > 25 years old
- Static method `findByGenre(genre)` - finds albums by genre

### Screenshot:
![Task 4 - Methods and Virtuals](screenshots/task4.png)

it shows: Virtual property, instance method, and static method implementation.

## Task 5 - Advanced validation with async validators [4p]

Implemented async validation to prevent duplicate albums (same artist and title combination).

### Screenshot:
![Task 5 - Async Validator](screenshots/task5.png)

it shows Duplicate album validation with error message. 